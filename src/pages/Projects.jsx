import { lazy, Suspense, useRef } from 'react';

const TowerScene = lazy(() => import('../components/TowerScene'));
import { PillButton, Eyebrow, Marquee, Arrow, WhatsAppIcon } from '../components/ui';
import { TLink } from '../components/Transition';
import { usePageFX } from '../lib/usePageFX';
import { pic } from '../lib/img';
import { gsap, prefersReducedMotion, introTimeline } from '../lib/gsap';
import { projects, localities } from '../data/site';

export default function Projects() {
  const root = useRef(null);
  const progress = useRef(0);
  const featured = projects.filter((p) => p.detail);
  const more = projects.filter((p) => !p.detail);

  usePageFX(root, () => {
    gsap.to(progress, {
      current: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true },
    });
    if (prefersReducedMotion()) return;
    introTimeline()
      .from('.phero__title span', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.08 })
      .from('.phero__meta > *', { opacity: 0, y: 20, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, '-=0.9');
    gsap.to('.phero__title', { yPercent: 30, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  return (
    <div ref={root} className="page page--projects">
      <section className="phero dark">
        <Suspense fallback={null}>
          <TowerScene progress={progress} variant="night" className="phero__tower" />
        </Suspense>
        <div className="container phero__inner">
          <h1 className="phero__title" aria-label="Projects">
            {'Projects'.split('').map((c, i) => (
              <span key={i} aria-hidden="true">
                {c}
              </span>
            ))}
          </h1>
          <div className="phero__meta">
            <p className="muted-light">
              {String(projects.length).padStart(2, '0')} handpicked addresses across Mira Road and Mira-Bhayandar, from ready-to-move
              homes to new-launch towers and commercial spaces.
            </p>
            <div className="chips chips--light">
              <span className="chip">Residential</span>
              <span className="chip">Commercial</span>
              <span className="chip">RERA verified</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section plist">
        <div className="container">
          {featured.map((p, i) => (
            <article key={p.slug} className={`prow ${i % 2 ? 'prow--flip' : ''}`}>
              <TLink to={`/projects/${p.slug}`} title={p.name} className="frame frame--prow" data-clip zoom>
                <img data-parallax="9" {...pic(p.image, '(max-width: 899px) 100vw, 55vw')} loading="lazy" alt={`${p.name}, ${p.location}`} />
                <span className="pcard__type">{p.type}</span>
              </TLink>
              <div className="prow__info">
                <span className="prow__index">{String(i + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}</span>
                <h2 className="h1" data-reveal>
                  {p.name}
                </h2>
                <p className="prow__loc">{p.location}</p>
                <p className="prow__tag">{p.tagline}</p>
                <dl className="facts facts--compact" data-stagger>
                  {p.facts.slice(0, 4).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="btn-row">
                  <PillButton to={`/projects/${p.slug}`} title={p.name}>
                    View project
                  </PillButton>
                  <a className="icon-link" href={p.enquire} target="_blank" rel="noreferrer">
                    <WhatsAppIcon /> Enquire
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--tight more">
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <Eyebrow>More addresses</Eyebrow>
              <h2 className="h1" data-reveal>
                Also in our portfolio
              </h2>
            </div>
            <p className="lead" data-fade>
              Ask us for current availability, floor plans and pricing for these Mira Road projects.
            </p>
          </div>
          <div className="more__grid" data-stagger>
            {more.map((p) => (
              <a key={p.slug} className="mcard" href={p.enquire} target="_blank" rel="noreferrer">
                <div className="mcard__frame">
                  <img {...pic(p.image, '(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 25vw')} alt={`${p.name}, ${p.location}`} loading="lazy" />
                </div>
                <div className="mcard__meta">
                  <div>
                    <h3>{p.name}</h3>
                    <p>{p.location}</p>
                  </div>
                  <span className="round-btn">
                    <Arrow />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={localities} />
    </div>
  );
}
