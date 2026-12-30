import { projects } from '../data/site';
import { heroSources, mediaOf, shot } from '../lib/media';
import HeroPicture from './HeroPicture';
import { TLink } from './Transition';

/*
 * A project's picture used elsewhere on the site (Home, About, Contact).
 *   <ProjectPhoto slug="forest-vista" k="pool" sizes="100vw" />
 * `k` is the picture's key in data/media.json; without it the project's main picture is used.
 * `phoneHero` shows the project's portrait crop on phones, for wide pictures that would lose the building there.
 */
export function ProjectPhoto({ slug, k, phoneHero, sizes, phoneSizes = '64vw', alt, ...rest }) {
  const name = projects.find((p) => p.slug === slug).name;
  if (!k) return <HeroPicture slug={slug} alt={alt ?? name} sizes={sizes} phoneSizes={phoneSizes} {...rest} />;
  const { gallery, extra = [] } = mediaOf(slug);
  const item = [...gallery, ...extra].find((g) => g.k === k);
  const img = <img {...shot(slug, item, sizes)} alt={alt ?? `${name}, ${item.t.toLowerCase()}`} loading="lazy" draggable="false" {...rest} />;
  if (!phoneHero) return img;
  return (
    <picture>
      {heroSources(slug)
        .filter((s) => s.media)
        .map((s) => (
          <source key={s.type} sizes={phoneSizes} {...s} />
        ))}
      {img}
    </picture>
  );
}

/** The small tag on such a picture: which project it is and where. It opens the project's page. */
export function PhotoTag({ slug, link = true, className = '' }) {
  const p = projects.find((x) => x.slug === slug);
  const body = (
    <>
      <b>{p.name}</b>
      <span>{p.location}</span>
      <small>Artist’s impression</small>
    </>
  );
  if (!link) return <span className={`ptag ${className}`}>{body}</span>;
  return (
    <TLink to={`/projects/${slug}`} title={p.name} className={`ptag ${className}`}>
      {body}
    </TLink>
  );
}

/** Stands in for the picture of a project we have no pictures of: its key facts on a dark panel. */
export function FactPanel({ lines }) {
  return (
    <span className="fpanel">
      <b>{lines[0]}</b>
      {lines[1] && <span>{lines[1]}</span>}
    </span>
  );
}
