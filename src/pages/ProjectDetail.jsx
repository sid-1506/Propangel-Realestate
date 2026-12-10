import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PillButton, Eyebrow } from '../components/ui';
import { TLink } from '../components/Transition';
import { usePageFX } from '../lib/usePageFX';
import { pic } from '../lib/img';
import { gsap, ScrollTrigger, prefersReducedMotion, introTimeline } from '../lib/gsap';
import { projects, company } from '../data/site';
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
  const root = useRef(null);
  const p = projects.find((x) => x.slug === slug && x.detail);
  const list = projects.filter((x) => x.detail);
  const next = p ? list[(list.indexOf(p) + 1) % list.length] : null;

  useEffect(() => {
    if (p) document.title = `${p.name} | PropAngel`;
  }, [p]);

  usePageFX(root, () => {
    if (!p || prefersReducedMotion()) return;
    introTimeline()
      .from('.dhero__title .word', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.08 })
      .from('.dhero__meta > *', { opacity: 0, y: 16, stagger: 0.08, duration: 0.8 }, '-=0.9');
    gsap.fromTo('.dhero__img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.dhero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.dhero__content', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.dhero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  if (!p) return <NotFound />;

  return (
    <div ref={root} className="page page--detail">
      <section className="dhero">
        <div className="dhero__frame">
          <img className="dhero__img" {...pic(p.image)} fetchPriority="high" alt={`${p.name}, ${p.location}`} />
        </div>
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

      <section className="section section--tight">
        <div className="container gallery">
          {p.gallery.map((src, i) => (
            <div key={src + i} className={`frame gallery__item gallery__item--${i}`} data-clip>
              <img data-parallax="8" {...pic(src, '(max-width: 899px) 100vw, 50vw')} alt="" loading="lazy" />
            </div>
          ))}
          <p className="fineprint gallery__note">Representative images.</p>
        </div>
      </section>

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
        <TLink to={`/projects/${next.slug}`} title={next.name} className="next-project" zoom>
          <div className="next-project__frame">
            <img data-parallax="12" {...pic(next.image)} alt="" loading="lazy" />
          </div>
          <div className="container next-project__copy">
            <span>Next project</span>
            <strong>{next.name}</strong>
            <span>{next.location}</span>
          </div>
        </TLink>
      )}
    </div>
  );
}
