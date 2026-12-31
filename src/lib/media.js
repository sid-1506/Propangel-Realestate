import media from '../data/media.json';

/*
 * Everything a project page can show, generated from the developers' files:
 *   media[slug] = { hero, gallery: [], plans: [], files: [] }
 * hero.m.at, when the two hero crops come from one picture, is where the portrait crop lies in the wide one
 * ([x, y, width, height] as parts of the wide picture; it may stick out). lib/zoom.js lines them up with it.
 * Each picture has a key, its size, the widths that exist on disk and a caption.
 */
export const mediaOf = (slug) => media[slug] || { hero: null, gallery: [], plans: [], files: [] };

const set = (slug, key, widths, ext) => widths.map((w) => `/projects/${slug}/${key}-${w}.${ext} ${w}w`).join(', ');

/** Props for a gallery picture or floor plan. */
export function shot(slug, item, sizes) {
  const widths = item.s;
  return {
    src: `/projects/${slug}/${item.k}-${widths[Math.min(1, widths.length - 1)]}.webp`,
    srcSet: set(slug, item.k, widths, 'webp'),
    sizes,
    width: item.w,
    height: item.h,
    decoding: 'async',
  };
}

/** The four art-directed sources of a hero picture: phone crop and desktop crop, AVIF first. */
export function heroSources(slug) {
  const { m, d } = mediaOf(slug).hero;
  const phone = '(max-width: 899px)';
  return [
    { media: phone, type: 'image/avif', srcSet: set(slug, 'hero-m', m.s, 'avif'), width: m.w, height: m.h },
    { media: phone, type: 'image/webp', srcSet: set(slug, 'hero-m', m.s, 'webp'), width: m.w, height: m.h },
    { type: 'image/avif', srcSet: set(slug, 'hero-d', d.s, 'avif'), width: d.w, height: d.h },
    { type: 'image/webp', srcSet: set(slug, 'hero-d', d.s, 'webp'), width: d.w, height: d.h },
  ];
}
