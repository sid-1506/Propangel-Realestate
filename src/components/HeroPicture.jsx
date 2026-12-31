import { heroSources, mediaOf } from '../lib/media';

/*
 * A project's main picture. Phones get their own portrait crop, desktops the wide one.
 * On phones `sizes` is a little under the real width: a 3x screen then takes the 2x file,
 * which looks the same in the hand and is about half the download.
 */
export default function HeroPicture({ slug, alt, phoneSizes = '64vw', sizes = '100vw', priority, crop, ...rest }) {
  const { hero } = mediaOf(slug);
  const list = heroSources(slug).filter((s) => !crop || (crop === 'm') === Boolean(s.media));
  return (
    <picture>
      {list.map(({ media, ...s }) => (
        <source key={(media || '') + s.type} media={crop ? undefined : media} sizes={media ? phoneSizes : sizes} {...s} />
      ))}
      <img
        src={`/projects/${slug}/hero-${crop || 'd'}-${hero[crop || 'd'].s[0]}.webp`}
        width={hero[crop || 'd'].w}
        height={hero[crop || 'd'].h}
        alt={alt}
        data-at={hero.m.at?.join(' ')}
        draggable="false"
        decoding={priority ? 'sync' : 'async'}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        {...rest}
      />
    </picture>
  );
}
