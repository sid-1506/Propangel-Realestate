import {
  CanvasTexture,
  Color,
  DirectionalLight,
  HemisphereLight,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Spherical,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Builder } from './builder';

/*
 * Shows a model (see umiya-oasis.js) and lets a finger or a mouse turn it.
 *
 * Why it stays smooth on a phone:
 *  - the whole model is one mesh with one plain material, and the ground is one picture: two draw calls a frame
 *  - shadows are worked out once, when the model opens, because nothing in the scene moves, only the camera.
 *    Those on the ground are printed into the ground's picture, so no see-through layer is laid over another
 *  - a frame is drawn only when the camera has moved. A picture that stands still costs nothing
 *  - if frames start to take too long, the picture is drawn with fewer pixels while it moves, and sharpened
 *    again the moment it rests
 */

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const SLOW = 20; // a frame longer than this, in ms, has missed its turn on a 60 Hz screen

export function createViewer({ host, model, bg, lite, still, labels = [], compass, onTouch, onLost }) {
  // a canvas of its own each time: a graphics context that has been given up cannot be taken again
  const canvas = document.createElement('canvas');
  host.append(canvas);
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.remove();
    throw e; // no WebGL here: the page says so
  }
  const full = Math.min(window.devicePixelRatio || 1, 2);
  const least = Math.min(full, 1);
  let moving = full; // the pixel ratio used while the camera moves
  let ratio = full;
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  scene.background = new Color(bg);
  const camera = new PerspectiveCamera(32, 1, 3, 1600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !still;
  controls.dampingFactor = 0.085;
  controls.rotateSpeed = lite ? 0.62 : 0.55;
  controls.zoomSpeed = 0.9;
  controls.panSpeed = 0.9;
  controls.screenSpacePanning = false; // two fingers slide the model along the ground
  controls.minPolarAngle = 0.03;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // never under the ground
  controls.minDistance = 26;
  controls.maxTargetRadius = model.reach * 0.75;

  let width = 1;
  let height = 1;
  let dead = false;
  let raf = 0;
  let inTick = false;
  let dirty = true;
  let held = false; // a finger or a button is down
  let idle = 0;
  let last = 0;
  let flight = null;
  let view = model.views[0];
  let ready = false;
  let opened = still; // the opening move has been made
  let own = false; // the visitor has moved the camera, so a resize must not put it back
  const times = [];
  const parts = []; // things to free at the end

  const hemi = new HemisphereLight('#f4f7ff', '#c2b8aa', 1.75);
  const sun = new DirectionalLight('#fff3e0', 2.15);
  const dir = new Vector3(...model.sun).normalize();
  sun.position.copy(dir).multiplyScalar(320);
  sun.castShadow = true;
  const reach = model.reach * 1.32;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 40, far: 640 });
  sun.shadow.mapSize.setScalar(lite ? 2048 : 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.06;
  // a little light from the other side, so the walls in shade still show their shape
  const fill = new DirectionalLight('#dfe8ff', 0.9);
  fill.position.set(-dir.x, 0.25, -dir.z);
  scene.add(hemi, sun, sun.target, fill);

  /* ---------- the camera ---------- */

  const pose = (wide) => {
    const v = camera.aspect < 1 && wide.narrow ? { ...wide, ...wide.narrow } : wide;
    const vf = (camera.fov * Math.PI) / 180;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const dist = Math.max(v.fit / 2 / Math.tan(hf / 2), v.tall / 2 / Math.tan(vf / 2));
    const up = (v.up * Math.PI) / 180;
    const len = Math.hypot(v.from[0], v.from[1]) || 1;
    const target = new Vector3(...v.at);
    const offset = new Vector3((v.from[0] / len) * Math.cos(up), Math.sin(up), (v.from[1] / len) * Math.cos(up)).multiplyScalar(dist);
    return { target, offset };
  };
  const put = (target, offset) => {
    controls.target.copy(target);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
  };

  /** Where the opening move starts: a little to one side of a view, and further back. */
  const aside = (p) => ({ target: p.target, offset: p.offset.clone().applyAxisAngle(new Vector3(0, 1, 0), -0.5).multiplyScalar(1.16) });

  const a = new Spherical();
  const b = new Spherical();
  const mix = new Vector3();
  const fly = (to, ms) => {
    const start = { target: controls.target.clone(), offset: camera.position.clone().sub(controls.target) };
    a.setFromVector3(start.offset);
    b.setFromVector3(to.offset);
    // the short way round
    let turn = b.theta - a.theta;
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    flight = { t0: 0, ms, from: start.target, to: to.target, r0: a.radius, r1: b.radius, p0: a.phi, p1: b.phi, th0: a.theta, turn };
    wake();
  };
  const stepFlight = (now) => {
    const f = flight;
    if (!f.t0) f.t0 = now;
    const k = Math.min(1, (now - f.t0) / f.ms);
    const e = ease(k);
    a.set(f.r0 + (f.r1 - f.r0) * e, f.p0 + (f.p1 - f.p0) * e, f.th0 + f.turn * e);
    mix.lerpVectors(f.from, f.to, e);
    put(mix, new Vector3().setFromSpherical(a));
    dirty = true;
    if (k >= 1) flight = null;
  };

  /* ---------- labels and the compass ---------- */

  const byRank = labels.slice().sort((p, q) => p.rank - q.rank);
  const v = new Vector3();
  const o = new Vector3();
  /** Does one of the big blocks stand between the camera and this point? */
  const hidden = (at) => {
    for (const k of model.blocks) {
      // the sight line in the block's own frame, where the block is a plain box
      const sx = camera.position.x - k.x;
      const sz = camera.position.z - k.z;
      const ex = at[0] - k.x;
      const ez = at[2] - k.z;
      const p0 = [sx * k.cos + sz * k.sin, camera.position.y, -sx * k.sin + sz * k.cos];
      const p1 = [ex * k.cos + ez * k.sin, at[1], -ex * k.sin + ez * k.cos];
      const lo = [-k.hx, 0, -k.hz];
      const hi = [k.hx, k.h, k.hz];
      let t0 = 0;
      let t1 = 0.985; // stop just short of the point itself
      let hit = true;
      for (let i = 0; i < 3 && hit; i++) {
        const d = p1[i] - p0[i];
        if (Math.abs(d) < 1e-6) hit = p0[i] >= lo[i] && p0[i] <= hi[i];
        else {
          let n = (lo[i] - p0[i]) / d;
          let f = (hi[i] - p0[i]) / d;
          if (n > f) [n, f] = [f, n];
          t0 = Math.max(t0, n);
          t1 = Math.min(t1, f);
          hit = t0 <= t1;
        }
      }
      if (hit) return true;
    }
    return false;
  };
  const placeLabels = () => {
    const taken = [];
    // a name far behind what is being looked at would seem to belong to whatever stands in front of it
    const far = camera.position.distanceTo(controls.target) * 1.3 + 10;
    for (const L of byRank) {
      v.set(L.at[0], L.at[1], L.at[2]);
      const away = v.distanceTo(camera.position);
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (0.5 - v.y * 0.5) * height;
      let show = away < far && v.z < 1 && x > L.w / 2 + 6 && x < width - L.w / 2 - 6 && y > L.h + 26 && y < height - 4 && !hidden(L.at);
      if (show) {
        const box = [x - L.w / 2 - 5, y - L.h - 24, x + L.w / 2 + 5, y + 4];
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) show = false;
        else taken.push(box);
      }
      if (show) L.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if (show !== L.on) {
        L.on = show;
        L.el.classList.toggle('is-on', show);
      }
    }
    if (compass) {
      // which way north points on the screen
      o.copy(controls.target).sub(camera.position);
      const fl = Math.hypot(o.x, o.z) || 1;
      const fx = o.x / fl;
      const fz = o.z / fl;
      const ahead = model.north[0] * fx + model.north[1] * fz;
      const right = model.north[0] * -fz + model.north[1] * fx;
      compass.style.transform = `rotate(${((Math.atan2(right, ahead) * 180) / Math.PI).toFixed(1)}deg)`;
    }
  };

  /* ---------- drawing, only when something changed ---------- */

  const setRatio = (r) => {
    if (r === ratio) return;
    ratio = r;
    renderer.setPixelRatio(r);
  };
  const draw = () => {
    renderer.render(scene, camera);
    placeLabels();
  };
  /** Frames that take too long while the camera moves: draw the moving picture with fewer pixels. */
  const pace = (dt) => {
    if (dt <= 0 || dt > 120) return (times.length = 0);
    times.push(dt);
    if (times.length < 10) return;
    const mid = times.slice().sort((p, q) => p - q)[5];
    times.length = 0;
    if (mid > SLOW && moving > least) {
      moving = Math.max(least, moving * 0.82);
      setRatio(moving);
    }
  };
  function tick(now) {
    raf = 0;
    if (dead) return;
    const dt = last ? now - last : 0;
    last = now;
    inTick = true;
    if (flight) stepFlight(now);
    controls.update();
    inTick = false;
    if (dirty) {
      dirty = false;
      idle = 0;
      setRatio(moving);
      pace(dt);
      draw();
    } else idle++;
    if (flight || held || idle < 3) raf = requestAnimationFrame(tick);
    else {
      // at rest: one sharp picture, then nothing until the next touch
      last = 0;
      times.length = 0;
      if (ratio !== full) {
        setRatio(full);
        draw();
      }
    }
  }
  function wake() {
    if (!raf && !inTick && !dead && ready) raf = requestAnimationFrame(tick);
  }

  controls.addEventListener('change', () => {
    dirty = true;
    wake();
  });
  controls.addEventListener('start', () => {
    held = true;
    flight = null;
    if (!own) {
      own = true;
      onTouch?.();
    }
    wake();
  });
  controls.addEventListener('end', () => {
    held = false;
    wake();
  });
  const wheel = () => {
    flight = null;
    if (!own) {
      own = true;
      onTouch?.();
    }
  };
  canvas.addEventListener('wheel', wheel, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 40 : 32; // an upright screen needs a wider lens to hold the towers
    camera.updateProjectionMatrix();
    controls.maxDistance = Math.max(...model.views.map((x) => pose(x).offset.length())) * 1.25;
    if (!own && !flight && opened) {
      const p = pose(view);
      put(p.target, p.offset);
    }
    for (const L of labels) {
      L.w = L.el.firstElementChild.offsetWidth;
      L.h = L.el.firstElementChild.offsetHeight;
    }
    dirty = true;
    if (ready && !raf) draw();
  };
  const watch = new ResizeObserver(resize);

  // the phone took the graphics memory back (it does that to pages left in the background): start again
  const lost = (e) => {
    e.preventDefault();
    onLost?.();
  };
  canvas.addEventListener('webglcontextlost', lost);

  /* ---------- building it, a piece per frame so nothing on screen stutters ---------- */

  const took = {}; // how long each step of the build took, in ms
  const done = (async () => {
    await nextFrame(); // not inside the page's own first draw
    if (dead) return false;
    let t = performance.now();
    const lap = (k) => {
      took[k] = Math.round(performance.now() - t);
      t = performance.now();
    };
    const B = new Builder(130000);
    model.build(B);
    const geometry = B.geometry();
    const skin = new MeshLambertMaterial({ vertexColors: true });
    const mesh = new Mesh(geometry, skin);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    parts.push(geometry, skin);
    lap('model');
    await nextFrame();
    if (dead) return false;
    t = performance.now();

    const size = Math.min(lite ? 2048 : 4096, renderer.capabilities.maxTextureSize);
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = size;
    model.paintGround(sheet.getContext('2d'), size);
    const map = new CanvasTexture(sheet);
    map.colorSpace = SRGBColorSpace;
    map.generateMipmaps = false;
    const span = model.ground.size;
    const flat = new PlaneGeometry(span, span).rotateX(-Math.PI / 2);
    const paper = new MeshBasicMaterial({ map, toneMapped: false });
    const ground = new Mesh(flat, paper);
    ground.matrixAutoUpdate = false;
    scene.add(ground);
    parts.push(flat);
    lap('ground');
    await nextFrame();
    if (dead) return false;
    t = performance.now();

    // Print the shadows into the ground: look straight down once, with the painted sheet, the shadows on it
    // and the fade into the page, and keep that picture as the ground.
    const shade = new ShadowMaterial({ color: '#1f2a3c', opacity: 0.27 });
    const shadows = new Mesh(flat, shade);
    shadows.receiveShadow = true;
    const fade = document.createElement('canvas');
    fade.width = fade.height = 256;
    const g = fade.getContext('2d');
    const ring = g.createRadialGradient(128, 128, 256 * 0.29, 128, 128, 256 * 0.485);
    ring.addColorStop(0, bg + '00');
    ring.addColorStop(1, bg);
    g.fillStyle = ring;
    g.fillRect(0, 0, 256, 256);
    const mist = new CanvasTexture(fade);
    mist.colorSpace = SRGBColorSpace;
    const veil = new Mesh(flat, new MeshBasicMaterial({ map: mist, transparent: true, toneMapped: false }));
    shadows.renderOrder = 1;
    veil.renderOrder = 2;
    scene.add(shadows, veil);
    const print = new WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
    print.texture.colorSpace = SRGBColorSpace;
    print.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const above = new OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 1, 400);
    above.position.set(0, 200, 0);
    above.up.set(0, 0, -1);
    above.lookAt(0, 0, 0);
    // the graphics card prepares its programs in the background; drawing before it is done would make the page wait
    await renderer.compileAsync(scene, above);
    if (dead) return false;
    lap('programs');
    skin.colorWrite = false; // the buildings throw their shadows but are not in this picture
    scene.background = null;
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(print);
    renderer.render(scene, above);
    renderer.setRenderTarget(null);
    scene.background = new Color(bg);
    skin.colorWrite = true;
    scene.remove(shadows, veil);
    ground.material = new MeshBasicMaterial({ map: print.texture, toneMapped: false });
    [map, paper, shade, mist, veil.material].forEach((x) => x.dispose());
    sheet.width = sheet.height = 0;
    parts.push(print, ground.material);
    lap('shadows');
    await nextFrame();
    if (dead) return false;
    t = performance.now();

    watch.observe(canvas);
    resize();
    const p = still ? pose(view) : aside(pose(view));
    put(p.target, p.offset);
    controls.update();
    ready = true;
    dirty = false;
    draw();
    lap('first');
    return true;
  })();

  return {
    ready: done,
    /** Fly to one of the model's views. */
    go(id, instant) {
      const next = model.views.find((x) => x.id === id);
      if (!next || !ready) return;
      view = next;
      own = false;
      opened = true;
      const p = pose(next);
      if (instant || still) {
        flight = null;
        put(p.target, p.offset);
        dirty = true;
        wake();
      } else fly(p, lite ? 1000 : 1200);
    },
    /** The opening move: come round to the first view from a little to one side. */
    open() {
      if (opened) return;
      opened = true;
      if (ready && !own) fly(pose(view), 1900);
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      canvas.removeEventListener('wheel', wheel);
      canvas.removeEventListener('webglcontextlost', lost);
      controls.dispose();
      sun.shadow.map?.dispose();
      parts.forEach((x) => x.dispose());
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss(); // hand the graphics memory back now
      canvas.remove();
    },
    // for measuring
    stats: () => ({ ratio, moving, full, took, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  };
}
