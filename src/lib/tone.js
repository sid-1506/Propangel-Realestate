/** First solid colour in a computed CSS value, as 'dark' or 'light' (null if it is see-through). */
function toneOf(value) {
  for (const [, body] of value.matchAll(/rgba?\(([^)]+)\)/g)) {
    const [r, g, b, a = 1] = body.split(/[\s,/]+/).map(Number);
    if (a >= 0.5) return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? 'light' : 'dark';
  }
  return null;
}

/** What is behind a fixed element: 'light', 'dark' or 'photo'. */
export function toneBehind(el) {
  const r = el.getBoundingClientRect();
  // the nav slides off-screen while scrolling down, so measure where the logo rests, not where it is now
  const slide = el.closest('.nav')?.getBoundingClientRect().top ?? 0;
  for (const node of document.elementsFromPoint(r.left + r.width / 2, r.top - slide + r.height / 2)) {
    // skip the nav itself and the first-load screen, which is still covering the page
    if (node.closest('header, .preloader')) continue;
    if (/^(img|video)$/i.test(node.tagName)) return 'photo';
    const s = getComputedStyle(node);
    const tone = toneOf(s.backgroundImage) || toneOf(s.backgroundColor);
    if (tone) return tone;
  }
  return 'light';
}
