import sizesByName from '../data/image-sizes.json';

/**
 * Responsive image props. Every photo in /public/images has smaller copies in /public/images/r
 * (640 / 960 / 1280 / 1920 px wide), so phones download and decode a fraction of the pixels.
 * That keeps parallax and scale-on-scroll smooth on mobile without changing any effect.
 * The last width in each list is the original file.
 *
 *   <img {...pic('/images/kalpataru.jpg', '(max-width: 899px) 100vw, 33vw')} alt="" />
 */
export function pic(src, sizes = '100vw') {
  const m = /^\/images\/([^/]+)\.jpg$/.exec(src || '');
  const widths = m && sizesByName[m[1]];
  if (!widths?.length) return { src };
  const last = widths.length - 1;
  const srcSet = widths.map((w, i) => `${i === last ? src : `/images/r/${m[1]}-${w}.jpg`} ${w}w`).join(', ');
  return { src, srcSet, sizes, decoding: 'async' };
}
