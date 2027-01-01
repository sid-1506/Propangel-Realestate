import { isLite } from './device';

/*
 * Opening a project from its card: the card's picture grows until it is the main picture of the project's page.
 *
 * Only transforms and opacity are animated, by the browser's compositor, so the motion stays smooth while the
 * new page is being built underneath it. The frame is laid out once at its final size and scaled up to it; the
 * picture inside is scaled the opposite way at every step, so it never looks stretched.
 *
 * `data-zoom-from` marks the picture frame of a card, `data-zoom-to` the place it grows into. A picture that gets
 * its round corners from a box around it (a slide of the landing slideshow) has that box marked `data-zoom-round`.
 */
const STEPS = 48;
const EASE = 'cubic-bezier(0.4, 0, 0.1, 1)';

let zooming = false;
/** True from the tap until the new page has taken over. */
export const isZooming = () => zooming;

const lerp = (a, b, q) => a + (b - a) * q;
const mix = (a, b, q) => ({ x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), w: lerp(a.w, b.w, q), h: lerp(a.h, b.h, q) });
const box = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

/** Width over height of the file an <img> shows (or is about to show, when it is still loading). */
function ratioOf(img) {
  if (img.naturalWidth) return img.naturalWidth / img.naturalHeight;
  const source = [...(img.closest('picture')?.querySelectorAll('source') ?? [])].find((s) => !s.media || window.matchMedia(s.media).matches);
  const el = source ?? img;
  return el.getAttribute('width') / el.getAttribute('height');
}

/** Where a whole picture lies when it covers a box; what sticks out is cropped by the frame. */
function cover(b, ratio, px = 0.5, py = 0.4) {
  const w = Math.max(b.w, b.h * ratio);
  const h = w / ratio;
  return { x: b.x + (b.w - w) * px, y: b.y + (b.h - h) * py, w, h };
}

/** The same for a picture that is on the page now, with whatever scroll or hover effect it has at the moment. */
function pictureBox(img) {
  const [px, py] = getComputedStyle(img)
    .objectPosition.split(' ')
    .map((v) => parseFloat(v) / 100);
  return cover(box(img), ratioOf(img), px, py);
}

/** A crop's place when the wide picture is at `wide`, and the other way round. `at` is hero.m.at in media.json. */
const inside = (wide, [x, y, w, h]) => ({ x: wide.x + x * wide.w, y: wide.y + y * wide.h, w: w * wide.w, h: h * wide.h });
const around = (crop, [x, y, w, h]) => ({ x: crop.x - (x * crop.w) / w, y: crop.y - (y * crop.h) / h, w: crop.w / w, h: crop.h / h });

/**
 * The way of a wide picture whose portrait crop fills the card's frame. The wide one is often less tall than the
 * crop, so on the straight way from `d0` to `d1` it would leave a gap in the frame as that widens. It grows a
 * little faster at first instead, just enough to fill the frame (`f0` to `f1`).
 */
function wideWay(d0, d1, f0, f1) {
  const top = Math.max(0, d0.y - f0.y);
  const bottom = Math.max(0, f0.y + f0.h - d0.y - d0.h);
  const t = top + bottom ? top / (top + bottom) : 0.5; // grow away from the side that has no gap
  return (q) => {
    const f = mix(f0, f1, q);
    const d = mix(d0, d1, q);
    const x = f.x + f.w / 2;
    const y = f.y + f.h * t;
    const need = Math.max(1, (f.w / 2) / (x - d.x), (f.w / 2) / (d.x + d.w - x), t && (f.h * t) / (y - d.y), t < 1 && (f.h * (1 - t)) / (d.y + d.h - y));
    const e = Math.min(1, q / 0.3);
    const k = 1 + (need - 1) * e * e * (3 - 2 * e);
    return { x: x + (d.x - x) * k, y: y + (d.y - y) * k, w: d.w * k, h: d.h * k };
  };
}

/** The left and right edges of a picture as two columns of soft colour: what may lie beyond them, until we have it. */
function haze(img) {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 14;
  const paint = () => {
    const { naturalWidth: w, naturalHeight: h } = img;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, w * 0.02, h, 0, 0, 1, c.height);
    g.drawImage(img, w * 0.98, 0, w * 0.02, h, 1, 0, 1, c.height);
  };
  img.decode().then(paint, () => {});
  return c;
}

const picture = (src) => {
  const img = new Image();
  img.decoding = 'sync';
  img.alt = '';
  if (src) img.src = src;
  return img;
};

/**
 * Starts the zoom. `from` is the card's frame, `to` a hidden copy of the new page's header, laid out where the
 * real one will be. Returns promises for its stages: `covered` (the old page is out of sight), `nearly` and
 * `landed`; `clear()` takes away everything but the picture, `end()` the picture too, unless it was told to `stay()`.
 */
export function startZoom(from, to) {
  const lite = isLite();
  const F0 = box(from);
  const F1 = box(to);
  // A card on a phone is already about as wide as the picture it becomes. So that it still opens towards you,
  // it swells to the edges of the screen on its way and then settles.
  const swell = Math.max(0, 0.15 - Math.max(0, F1.w / F0.w - 1) * 0.6);
  const duration = lite ? 580 + swell * 900 : 820;
  const fromImg = from.querySelector('img');
  const toImg = to.querySelector('img');
  const root = document.createElement('div');
  root.className = 'zoom';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="zoom__back"></div><div class="zoom__frame"></div>';
  const [back, frame] = root.children;
  frame.style.width = `${F1.w}px`;
  frame.style.height = `${F1.h}px`;

  const steps = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
  const timing = { duration, easing: EASE, fill: 'both' };
  const plays = []; // started together at the end, so that they share one clock

  plays.push(() =>
    frame.animate(
      steps.map((q) => {
        const f = mix(F0, F1, q);
        const s = 1 + swell * Math.sin(Math.PI * q ** 1.6);
        return { transform: `translate(${f.x - (f.w * (s - 1)) / 2}px, ${f.y - (f.h * (s - 1)) / 2}px) scale(${(f.w * s) / F1.w}, ${(f.h * s) / F1.h})` };
      }),
      timing
    )
  );

  /** Puts something in the frame that goes from one place on the screen to another. */
  const layer = (el, place, size) => {
    el.classList.add('zoom__layer');
    el.style.width = `${size.w}px`;
    el.style.height = `${size.h}px`;
    frame.append(el);
    plays.push(() =>
      el.animate(
        steps.map((q) => {
          const f = mix(F0, F1, q);
          const c = place(q, f);
          const sx = f.w / F1.w;
          const sy = f.h / F1.h;
          return { transform: `translate(${(c.x - f.x) / sx}px, ${(c.y - f.y) / sy}px) scale(${c.w / size.w / sx}, ${c.h / size.h / sy})` };
        }),
        timing
      )
    );
  };

  // 1. the card's own picture
  const small = fromImg?.currentSrc;
  const end = toImg && pictureBox(toImg);
  const same = fromImg && toImg && Math.abs(ratioOf(fromImg) / ratioOf(toImg) - 1) < 0.02; // the same crop, maybe another size
  // the portrait and the wide crop of one picture: keep the building of one exactly on the building of the other
  const at = small && toImg && !same && ratioOf(fromImg) < 1 && fromImg.dataset.at?.split(' ').map(Number);
  const wide = at && wideWay(around(pictureBox(fromImg), at), end, F0, F1);
  if (small) {
    const card = picture(small);
    const a = pictureBox(fromImg);
    const b = same ? end : at ? inside(end, at) : cover(F1, ratioOf(fromImg));
    if (at) {
      // the crop alone does not fill the wide frame, so its edges go on beside it until the wide picture is there
      layer(haze(card), (q, f) => f, F1);
    }
    layer(card, (q) => (at ? inside(wide(q), at) : mix(a, b, q)), b);
  }

  // 2. what it turns into: the page's larger (or wider) picture, or the dark panel of a page without one
  let fade;
  if (toImg && toImg.currentSrc !== small) {
    const a = same ? pictureBox(fromImg) : cover(F0, ratioOf(toImg));
    const img = picture();
    img.style.opacity = 0;
    layer(img, (q) => (at ? wide(q) : mix(a, end, q)), end);
    // which file it is (size, AVIF or WebP) is known once the browser has it
    const ready = async () => {
      await toImg.decode();
      img.src = toImg.currentSrc;
      await img.decode();
    };
    fade = () => ready().then(() => img.animate({ opacity: [0, 1] }, { duration: duration * 0.35, delay: duration * 0.08, fill: 'both' }));
  } else if (!toImg) {
    const fill = document.createElement('div');
    fill.className = 'zoom__fill';
    fill.style.background = getComputedStyle(to).background;
    frame.append(fill);
    if (small) fade = () => fill.animate({ opacity: [0, 1] }, { duration: duration * 0.6, delay: duration * 0.1, easing: 'ease-in-out', fill: 'both' });
  }

  // 3. the small print on both pictures fades out and in, instead of blinking
  const print = (el, at, opacity, when) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('picture, img').forEach((n) => n.remove());
    copy.removeAttribute('data-zoom-from');
    copy.removeAttribute('data-zoom-to');
    if (!copy.childElementCount) return;
    copy.classList.add('zoom__print');
    layer(copy, (q, f) => ({ x: f.x + (f.w - at.w) * (when ? 1 : 0), y: f.y + f.h - at.h, w: at.w, h: at.h }), at);
    plays.push(() => copy.animate({ opacity }, { duration: duration * 0.25, delay: duration * when, fill: 'both' }));
  };
  print(from, F0, [1, 0], 0);
  if (toImg) print(to, F1, [0, 1], 0.7);

  // the corners keep their shape while the frame changes its own; skipped when nobody could tell
  const r0 = parseFloat(getComputedStyle(from.closest('[data-zoom-round]') ?? from).borderTopLeftRadius) || 0;
  const r1 = parseFloat(getComputedStyle(to).borderTopLeftRadius) || 0;
  frame.style.borderRadius = `${r1}px`;
  if (Math.abs((r1 * F0.w) / F1.w - r0) > 4 || Math.abs((r1 * F0.h) / F1.h - r0) > 4)
    plays.push(() =>
      frame.animate(
        steps.map((q) => {
          const f = mix(F0, F1, q);
          const r = lerp(r0, r1, q);
          return { borderRadius: `${(r * F1.w) / f.w}px / ${(r * F1.h) / f.h}px` };
        }),
        timing
      )
    );

  zooming = true;
  document.body.append(root);
  from.style.visibility = 'hidden';
  const cover0 = back.animate({ opacity: [0, 1] }, { duration: lite ? 220 : 320, easing: 'ease-out', fill: 'both' });
  const [move] = plays.map((play) => play());
  fade?.()?.catch?.(() => {});

  const over = (animation) => animation.finished.catch(() => {});
  return {
    covered: over(cover0),
    nearly: new Promise((r) => setTimeout(r, duration * 0.55)),
    landed: over(move),
    clear: () => back.remove(),
    /** On a slow connection: the frame stays in its place on the new page until the large picture is there. */
    stay(place, img) {
      frame.getAnimations().forEach((a) => a.cancel());
      frame.style.borderRadius = 0;
      place.append(frame);
      const done = () => frame.remove();
      img.decode().then(done, done);
    },
    end() {
      zooming = false;
      root.remove();
      from.style.visibility = '';
    },
  };
}
