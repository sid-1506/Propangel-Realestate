import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PillButton, Eyebrow } from '../components/ui';
import { TLink } from '../components/Transition';
import { usePageFX } from '../lib/usePageFX';
import { gsap, ScrollTrigger, prefersReducedMotion, introTimeline } from '../lib/gsap';
import { isLite } from '../lib/device';
import { projects, company } from '../data/site';
import { ProjectPhoto, FactPanel } from '../components/ProjectPhoto';
import ProjectPage, { ProjectHead } from './ProjectPage';
import NotFound from './NotFound';

function Accordion({ groups }) {
  const [open, setOpen] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 520);
    return () => clearTimeout(t);
  }, [open]);
  return (
    <div className="accordion">
      {groups.map((g, i) => (
        <div key={g.title} className={`accordion__item ${open === i ? 'is-open' : ''}`}>
          <button className="accordion__head" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span>{g.title}</span>
            <i aria-hidden="true" />
          </button>
          <div className="accordion__body">
            <ul>
              {g.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projects.find((x) => x.slug === slug && x.detail);
  const list = projects.filter((x) => x.detail);
  const group = list.filter((x) => Boolean(x.fresh) === Boolean(p?.fresh)); // current projects lead to current projects
  const next = p ? group[(group.indexOf(p) + 1) % group.length] : null;

  useEffect(() => {
    if (p) document.title = `${p.name}, ${p.location} | PropAngel`;
  }, [p]);

  if (!p) return <NotFound />;
  return p.fresh ? <ProjectPage p={p} next={next} /> : <EarlierProject p={p} next={next} />;
}

/** The top of a project's page by itself, to measure where its picture will be before the page opens. */
export function DetailHead({ slug }) {
  const p = projects.find((x) => x.slug === slug && x.detail);
  if (!p) return null;
  return <div className={p.fresh ? 'page pp' : 'page page--detail'}>{p.fresh ? <ProjectHead p={p} /> : <EarlierHead p={p} />}</div>;
}

function EarlierHead({ p }) {
  return (
    <section className="dhero" data-zoom-to>
      <div className="dhero__content container">
        <TLink to="/projects" title="Projects" className="back-link">
          ← All projects
        </TLink>
        <h1 className="dhero__title">
          {p.name.split(' ').map((w, i) => (
            <span className="mask" key={i}>
              <span className="word">{w}</span>
            </span>
          ))}
        </h1>
        <div className="dhero__meta">
          <span className="chip chip--glass">{p.type}</span>
          <span className="chip chip--glass">{p.location}</span>
          <span className="chip chip--glass">{p.tagline}</span>
        </div>
      </div>
    </section>
  );
}

/** Page for the earlier projects in site.js. The only pictures it can show are those of a related newer project. */
function EarlierProject({ p, next }) {
  const root = useRef(null);
  const related = p.related && { ...p.related, project: projects.find((x) => x.slug === p.related.slug) };

  usePageFX(root, () => {
    if (prefersReducedMotion()) return;
    introTimeline()
      .from('.dhero__title .word', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.08 })
      .from('.dhero__meta > *', { opacity: 0, y: 16, stagger: 0.08, duration: 0.8 }, '-=0.9');
    if (isLite()) return;
    gsap.to('.dhero__content', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.dhero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  return (
    <div ref={root} className="page page--detail">
      <EarlierHead p={p} />

      <section className="section">
        <div className="container">
          <div className="fact-cards" data-stagger>
            {p.facts.map(([k, v]) => (
              <div key={k} className="fact-card">
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container two-col">
          <div>
            <Eyebrow>Project overview</Eyebrow>
            <h2 className="h2" data-reveal>
              {p.tagline}
            </h2>
          </div>
          <div className="stack-text">
            {p.overview.map((t, i) => (
              <p key={i} className={i === 0 ? 'lead' : ''} data-fade>
                {t}
              </p>
            ))}
            {p.note && <p className="fineprint">{p.note}</p>}
          </div>
        </div>
      </section>

      {related && (
        <section className="section section--tight">
          <div className="container">
            <div className="section-head section-head--row">
              <h2 className="h2" data-reveal>
                {related.title}
              </h2>
              <p className="lead" data-fade>
                {related.text}{' '}
                <TLink to={`/projects/${related.slug}`} title={related.project.name} className="link-underline">
                  See {related.project.name}
                </TLink>
              </p>
            </div>
            <div className="gallery">
              {related.keys.map((k, i) => (
                <figure key={k} className={`gallery__item--${i}`}>
                  <div className="frame" data-clip>
                    <ProjectPhoto slug={related.slug} k={k} data-parallax="8" sizes="(max-width: 899px) 90vw, 60vw" />
                  </div>
                  <figcaption>{related.project.name}, artist’s impression</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {p.amenities?.length > 0 && (
        <section className="section dark">
          <div className="container two-col">
            <div>
              <Eyebrow light>Amenities</Eyebrow>
              <h2 className="h2" data-reveal>
                Designed around everyday comfort
              </h2>
            </div>
            <ul className="amenities" data-stagger>
              {p.amenities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {p.highlights && (
        <section className="section">
          <div className="container highlights">
            {p.highlights.map((h) => (
              <div key={h.title}>
                <Eyebrow>{h.title}</Eyebrow>
                <ul className="checklist checklist--dark" data-stagger>
                  {h.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.connectivity && (
        <section className="section section--tight">
          <div className="container two-col">
            <div>
              <Eyebrow>Location &amp; connectivity</Eyebrow>
              <h2 className="h2" data-reveal>
                Everything within reach of Mira Road East
              </h2>
            </div>
            <Accordion groups={p.connectivity} />
          </div>
        </section>
      )}

      {p.mapEmbed && (
        <section className="section section--tight">
          <div className="container">
            <Eyebrow>Address</Eyebrow>
            <p className="lead">{p.address}</p>
            <div className="map" data-clip>
              <iframe title={`${p.name} location`} src={p.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </section>
      )}

      <section className="section enquire-band">
        <div className="container enquire-band__inner">
          <h2 className="h1" data-reveal>
            Interested in {p.name}?
          </h2>
          <div className="btn-row">
            <PillButton href={p.enquire}>Enquire on WhatsApp</PillButton>
            <a className="icon-link" href={company.phoneHref}>
              Call {company.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {next && (
        <TLink to={`/projects/${next.slug}`} title={next.name} className="container pp-next">
          <span className="pp-next__pic" data-zoom-from>
            {next.related ? <ProjectPhoto slug={next.related.slug} alt="" phoneSizes="64vw" sizes="50vw" /> : <FactPanel lines={next.panel} />}
          </span>
          <span className="pp-next__copy">
            <small>Next project</small>
            <strong>{next.name}</strong>
            <span>
              {next.location}
              {next.related && <><br />Pictured: {projects.find((x) => x.slug === next.related.slug).name}, artist’s impression</>}
            </span>
          </span>
        </TLink>
      )}
    </div>
  );
}
