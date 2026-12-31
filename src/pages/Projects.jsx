import { lazy, Suspense, useRef } from 'react';
import { Eyebrow, Marquee, Arrow } from '../components/ui';
import ProjectCard from '../components/ProjectCard';
import { ProjectPhoto, PhotoTag, FactPanel } from '../components/ProjectPhoto';
import { TLink } from '../components/Transition';
import { usePageFX } from '../lib/usePageFX';
import { gsap, prefersReducedMotion, introTimeline } from '../lib/gsap';
import { isLite } from '../lib/device';
import { projects, localities } from '../data/site';

const TowerScene = lazy(() => import('../components/TowerScene'));

export default function Projects() {
  const root = useRef(null);
  const progress = useRef(0);
  const fresh = projects.filter((p) => p.fresh);
  const more = projects.filter((p) => !p.fresh);

  usePageFX(root, () => {
    if (!isLite())
      gsap.to(progress, {
        current: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true },
      });
    if (prefersReducedMotion()) return;
    introTimeline()
      .from('.phero__title span', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.08 })
      .from('.phero__meta > *', { opacity: 0, y: 20, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, '-=0.9');
    if (isLite()) return;
    gsap.to('.phero__title', { yPercent: 30, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  return (
    <div ref={root} className="page page--projects">
      <section className="phero dark">
        {/* phones get a still of the same tower instead of the live 3D scene */}
        {isLite() ? (
          <img className="phero__still" src="/images/tower-night.webp" width="900" height="1150" alt="" fetchPriority="high" />
        ) : (
          <Suspense fallback={null}>
            <TowerScene progress={progress} variant="night" className="phero__tower" />
          </Suspense>
        )}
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
              {projects.length} handpicked addresses across Mira Road and Mira-Bhayandar, from ready-to-move homes to new-launch towers
              and commercial spaces.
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
        <div className="container plist__grid">
          {fresh.map((p) => (
            <ProjectCard key={p.slug} p={p} />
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
            {more.map((p) => {
              const Card = p.detail ? TLink : 'a';
              const link = p.detail ? { to: `/projects/${p.slug}`, title: p.name } : { href: p.enquire, target: '_blank', rel: 'noreferrer' };
              return (
                <Card key={p.slug} className="mcard" {...link}>
                  <div className="mcard__frame" data-zoom-from>
                    {p.related ? (
                      <>
                        <ProjectPhoto slug={p.related.slug} crop="m" phoneSizes="(max-width: 560px) 64vw, (max-width: 1100px) 50vw, 25vw" />
                        <PhotoTag slug={p.related.slug} link={false} className="ptag--corner" />
                      </>
                    ) : (
                      <FactPanel lines={p.panel} />
                    )}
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
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <Marquee items={localities} />
    </div>
  );
}
