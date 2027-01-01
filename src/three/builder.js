import { BufferAttribute, BufferGeometry, Color } from 'three';

/*
 * Collects a whole model into one mesh: every box, panel and tree is written into the same three
 * arrays (position, normal, colour), so the phone draws the complete scene in a single call.
 * Colours are given as '#rrggbb' and stored in the renderer's working (linear) space.
 */

export const F = { PX: 1, NX: 2, PY: 4, NY: 8, PZ: 16, NZ: 32 };
F.SIDES = F.PX | F.NX | F.PZ | F.NZ;
F.ALL = F.SIDES | F.PY | F.NY;
F.TOP = F.SIDES | F.PY; // everything but the underside, for things that stand on something

const cache = new Map();
const scratch = new Color();
export function rgb(hex) {
  let c = cache.get(hex);
  if (!c) {
    scratch.set(hex);
    c = [scratch.r, scratch.g, scratch.b];
    cache.set(hex, c);
  }
  return c;
}

export class Builder {
  constructor(vertices = 120000) {
    this.cap = vertices;
    this.pos = new Float32Array(vertices * 3);
    this.nor = new Float32Array(vertices * 3);
    this.col = new Float32Array(vertices * 3);
    this.idx = new Uint32Array(vertices * 2);
    this.nv = 0;
    this.ni = 0;
    // local (x, z) to world: a turn about the vertical axis, an optional mirror, then a move
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
  }

  grow(v, i) {
    if (this.nv + v > this.cap) {
      this.cap = Math.max(this.cap * 2, this.nv + v);
      for (const k of ['pos', 'nor', 'col']) {
        const next = new Float32Array(this.cap * 3);
        next.set(this[k]);
        this[k] = next;
      }
    }
    if (this.ni + i > this.idx.length) {
      const next = new Uint32Array(Math.max(this.idx.length * 2, this.ni + i));
      next.set(this.idx);
      this.idx = next;
    }
  }

  /** Work in a frame placed at (x, z), turned by `deg` (clockwise seen from above), mirrored if asked. */
  push(x, z, deg = 0, mirrorX = 1, mirrorZ = 1) {
    this.stack.push(this.m);
    const [a, b, c, d, tx, tz] = this.m;
    const r = (deg * Math.PI) / 180;
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    // child matrix: rotation times mirror
    const ca = cos * mirrorX;
    const cb = sin * mirrorX;
    const cc = -sin * mirrorZ;
    const cd = cos * mirrorZ;
    this.m = [a * ca + c * cb, b * ca + d * cb, a * cc + c * cd, b * cc + d * cd, a * x + c * z + tx, b * x + d * z + tz];
    return this;
  }
  pop() {
    this.m = this.stack.pop();
    return this;
  }

  /** A flat four-cornered face. `n` is the side it faces, in local space; the corner order is fixed up to match. */
  quad(p0, p1, p2, p3, n, c0, c1 = c0, c2 = c1, c3 = c0) {
    this.grow(4, 6);
    const [a, b, c, d, tx, tz] = this.m;
    const nx = a * n[0] + c * n[2];
    const nz = b * n[0] + d * n[2];
    const ny = n[1];
    const ps = [p0, p1, p2, p3];
    const cs = [c0, c1, c2, c3];
    const base = this.nv;
    for (let k = 0; k < 4; k++) {
      const p = ps[k];
      const o = (base + k) * 3;
      this.pos[o] = a * p[0] + c * p[2] + tx;
      this.pos[o + 1] = p[1];
      this.pos[o + 2] = b * p[0] + d * p[2] + tz;
      this.nor[o] = nx;
      this.nor[o + 1] = ny;
      this.nor[o + 2] = nz;
      this.col[o] = cs[k][0];
      this.col[o + 1] = cs[k][1];
      this.col[o + 2] = cs[k][2];
    }
    // which way do the corners turn, seen from the side the face looks at?
    const P = this.pos;
    const i0 = base * 3;
    const ux = P[i0 + 3] - P[i0];
    const uy = P[i0 + 4] - P[i0 + 1];
    const uz = P[i0 + 5] - P[i0 + 2];
    const vx = P[i0 + 6] - P[i0];
    const vy = P[i0 + 7] - P[i0 + 1];
    const vz = P[i0 + 8] - P[i0 + 2];
    const facing = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz;
    const I = this.idx;
    if (facing >= 0) {
      I[this.ni++] = base;
      I[this.ni++] = base + 1;
      I[this.ni++] = base + 2;
      I[this.ni++] = base;
      I[this.ni++] = base + 2;
      I[this.ni++] = base + 3;
    } else {
      I[this.ni++] = base;
      I[this.ni++] = base + 2;
      I[this.ni++] = base + 1;
      I[this.ni++] = base;
      I[this.ni++] = base + 3;
      I[this.ni++] = base + 2;
    }
    this.nv += 4;
  }

  /**
   * A box between two corners. `faces` says which of its six sides to draw (hidden ones are left out);
   * `low` darkens the bottom edge of its walls a little, which reads as the shade near the ground.
   */
  box(x0, y0, z0, x1, y1, z1, hex, faces = F.TOP, low = 1) {
    if (x0 > x1) [x0, x1] = [x1, x0];
    if (z0 > z1) [z0, z1] = [z1, z0];
    const c = typeof hex === 'string' ? rgb(hex) : hex;
    const cl = low === 1 ? c : [c[0] * low, c[1] * low, c[2] * low];
    if (faces & F.PX) this.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], cl, cl, c, c);
    if (faces & F.NX) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], cl, cl, c, c);
    if (faces & F.PZ) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], cl, cl, c, c);
    if (faces & F.NZ) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], cl, cl, c, c);
    if (faces & F.PY) this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], c);
    if (faces & F.NY) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], cl);
  }

  /** A wall of the given height and thickness along a line on the ground. */
  wall(x0, z0, x1, z1, y0, y1, thick, hex) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.01) return;
    const deg = (Math.atan2(z1 - z0, x1 - x0) * 180) / Math.PI;
    this.push(x0, z0, deg);
    this.box(0, y0, -thick / 2, len, y1, thick / 2, hex);
    this.pop();
  }

  /** Any ready-made shape (a tree's crown), placed, scaled and coloured. Keeps its own smooth normals. */
  shape(geometry, x, y, z, sx, sy, sz, hex, turn = 0) {
    const p = geometry.attributes.position;
    const n = geometry.attributes.normal;
    const index = geometry.index;
    const count = p.count;
    this.grow(count, index ? index.count : count);
    const c = typeof hex === 'string' ? rgb(hex) : hex;
    const [a, b, cc, d, tx, tz] = this.m;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const base = this.nv;
    for (let k = 0; k < count; k++) {
      const lx = p.getX(k) * sx;
      const lz = p.getZ(k) * sz;
      const px = x + lx * cos - lz * sin;
      const pz = z + lx * sin + lz * cos;
      const o = (base + k) * 3;
      this.pos[o] = a * px + cc * pz + tx;
      this.pos[o + 1] = y + p.getY(k) * sy;
      this.pos[o + 2] = b * px + d * pz + tz;
      // a squashed shape needs its normals stretched the other way
      let mx = n.getX(k) / sx;
      const my = n.getY(k) / sy;
      let mz = n.getZ(k) / sz;
      [mx, mz] = [mx * cos - mz * sin, mx * sin + mz * cos];
      const wx = a * mx + cc * mz;
      const wz = b * mx + d * mz;
      const len = Math.hypot(wx, my, wz) || 1;
      this.nor[o] = wx / len;
      this.nor[o + 1] = my / len;
      this.nor[o + 2] = wz / len;
      // a little darker underneath, as a crown is
      const shade = 0.78 + 0.22 * Math.max(0, my / len * 0.5 + 0.5);
      this.col[o] = c[0] * shade;
      this.col[o + 1] = c[1] * shade;
      this.col[o + 2] = c[2] * shade;
    }
    const flip = a * d - b * cc < 0;
    const put = (i0, i1, i2) => {
      this.idx[this.ni++] = base + i0;
      this.idx[this.ni++] = base + (flip ? i2 : i1);
      this.idx[this.ni++] = base + (flip ? i1 : i2);
    };
    if (index) for (let k = 0; k < index.count; k += 3) put(index.getX(k), index.getX(k + 1), index.getX(k + 2));
    else for (let k = 0; k < count; k += 3) put(k, k + 1, k + 2);
    this.nv += count;
  }

  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.pos.slice(0, this.nv * 3), 3));
    g.setAttribute('normal', new BufferAttribute(this.nor.slice(0, this.nv * 3), 3));
    g.setAttribute('color', new BufferAttribute(this.col.slice(0, this.nv * 3), 3));
    g.setIndex(new BufferAttribute(this.idx.slice(0, this.ni), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
