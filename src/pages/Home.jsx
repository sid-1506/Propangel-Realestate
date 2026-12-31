import { useRef } from 'react';
import { PillButton, Eyebrow, Marquee, Arrow } from '../components/ui';
import { TLink } from '../components/Transition';
import HeroSlider from '../components/HeroSlider';
import HeroPicture from '../components/HeroPicture';
import { ProjectPhoto, PhotoTag } from '../components/ProjectPhoto';
import { usePageFX } from '../lib/usePageFX';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { company, stats, projects, whyUs, services, localities, whatsapp, defaultEnquiry } from '../data/site';

const fresh = projects.filter((p) => p.fresh);
const spot = projects.find((p) => p.slug === 'codename-endgame'); // the project in the spotlight
const palace = projects.find((p) => p.slug === 'the-palace-gold');

export default function Home() {
  const root = useRef(null);

  usePageFX(root, (ctx, contextSafe) => {
    const reduced = prefersReducedMotion();

    // phones: no scroll-linked work at all, see lib/device.js
    if (isLite()) return undefined;

    /* ---------- EXPANDING IMAGE ---------- */
    if (!reduced) {
      gsap.fromTo(
        '.expand__frame',
        { clipPath: 'inset(14% 16% 14% 16% round 32px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: { trigger: '.expand', start: 'top 85%', end: 'top top', scrub: true },
        }
      );
      gsap.fromTo('.expand__img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.expand', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    /* ---------- FEATURED PROPERTIES ---------- */
    // columns drift at different speeds (middle one fastest) and each photo moves inside its frame
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      if (reduced) return;
      const speeds = [30, 110, 60];
      gsap.utils.toArray('.featured__col').forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: speeds[i] },
          { y: -speeds[i], ease: 'none', scrollTrigger: { trigger: '.featured__grid', start: 'top bottom', end: 'bottom top', scrub: true } }
        );
      });
    });
    if (!reduced)
      gsap.utils.toArray('.fcard__img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }
        );
      });

    /* ---------- STACKING CARDS ---------- */
    const cards = gsap.utils.toArray('.stack__card');
    if (!reduced)
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        // scale the card itself (stays opaque so cards beneath never bleed through); fade only its content
        const st = { trigger: cards[i + 1], start: 'top 90%', end: 'top 20%', scrub: true };
        gsap.to(card, { scale: 1 - (cards.length - i) * 0.035, ease: 'none', scrollTrigger: st });
        gsap.to(card.children, { opacity: 0.2, ease: 'none', scrollTrigger: { ...st } });
      });

    /* ---------- SPOTLIGHT ---------- */
    if (!reduced)
      gsap.fromTo('.spotlight__img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.spotlight', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    /* ---------- SERVICES HOVER IMAGE ---------- */
    const float = document.querySelector('.services__float');
    const list = document.querySelector('.services__list');
    if (float && list && window.matchMedia('(hover: hover)').matches) {
      const xTo = gsap.quickTo(float, 'x', { duration: 0.6, ease: 'power3' });
      const yTo = gsap.quickTo(float, 'y', { duration: 0.6, ease: 'power3' });
      const onMove = contextSafe((e) => {
        const r = list.getBoundingClientRect();
        xTo(e.clientX - r.left);
        yTo(e.clientY - r.top);
      });
      list.addEventListener('mousemove', onMove);
      list.querySelectorAll('.service').forEach((row, i) => {
        row.addEventListener('mouseenter', () => {
          Array.from(float.children).forEach((el, k) => (el.style.opacity = k === i ? 1 : 0));
          gsap.to(float, { scale: 1, opacity: 1, duration: 0.4 });
        });
      });
      list.addEventListener('mouseleave', () => gsap.to(float, { scale: 0.6, opacity: 0, duration: 0.4 }));
      return () => list.removeEventListener('mousemove', onMove);
    }
    return undefined;
  });

  return (
    <div ref={root} className="page page--home">
      <HeroSlider items={fresh} />

      {/* INTRO */}
      <section id="intro" className="section intro">
        <div className="container">
          <Eyebrow>Who we are</Eyebrow>
          <p className="statement" data-scrub-words>
            PropAngel is a RERA-registered real estate firm led by {company.founder}, with over 15 years of deep-rooted experience
            across Mumbai’s most vibrant neighbourhoods.
          </p>
          <div className="intro__grid">
            <div className="frame frame--portrait" data-clip>
              <ProjectPhoto slug="codename-coral" k="balcony-tall" data-parallax="8" sizes="(max-width: 899px) 64vw, 45vw" />
              <PhotoTag slug="codename-coral" />
            </div>
            <div className="intro__copy">
              <h2 className="h2" data-reveal>
                Mumbai’s premier real estate brokerage, built on trust.
              </h2>
              <p className="lead" data-fade>
                As one of the most trusted real estate companies in Mira Road, we operate with complete transparency, a personalised
                approach, and an unmatched network of 3,000+ brokers across the city, so you always get the best deal possible.
              </p>
              <ul className="stats" data-stagger>
                {stats.map((s) => (
                  <li key={s.label}>
                    <strong>
                      <span data-count={s.value} data-format={s.format ? '1' : '0'}>
                        {s.format ? s.value.toLocaleString('en-IN') : s.value}
                      </span>
                      {s.suffix}
                    </strong>
                    <span>{s.label}</span>
                  </li>
                ))}
              </ul>
              <div className="rera-badge" data-fade>
                <span>MahaRERA No.</span>
                <b>{company.rera}</b>
              </div>
              <PillButton to="/about" title="About">
                Our story
              </PillButton>
            </div>
          </div>
        </div>
      </section>

      {/* EXPANDING IMAGE */}
      <section className="expand">
        <div className="expand__frame">
          <ProjectPhoto slug="walchand-park-view" k="facade" phoneHero className="expand__img" sizes="100vw" phoneSizes="90vw" />
          <div className="expand__text">
            <h2 className="display-thin">
              <span data-speed="0.15">elevated</span>
              <span data-speed="0.05">living</span>
            </h2>
            <p>Redefining urban lifestyles with timeless elegance and world-class experiences.</p>
          </div>
          <PhotoTag slug="walchand-park-view" className="ptag--wide" />
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="section featured" id="projects">
        <div className="container">
          <div className="featured__head">
            <h2 className="h1" data-reveal>
              Featured properties
            </h2>
            <div className="featured__aside" data-fade>
              <p>Handpicked apartments, homes and commercial spaces with verified documentation in Mira Road’s top neighbourhoods.</p>
              <TLink to="/projects" title="Projects" className="link-underline">
                View all projects
              </TLink>
            </div>
          </div>
          <div className="featured__grid">
            {[0, 1, 2].map((c) => (
              <div key={c} className={`featured__col featured__col--${c}`}>
                {fresh.map((p, i) =>
                  i % 3 !== c ? null : (
                    <TLink key={p.slug} to={`/projects/${p.slug}`} title={p.name} className="fcard" style={{ '--o': i }}>
                      <div className="fcard__frame" data-zoom-from>
                        <HeroPicture slug={p.slug} crop="m" className="fcard__img" phoneSizes="(max-width: 899px) 60vw, 31vw" alt={`${p.name}, ${p.location}`} />
                      </div>
                      <div className="fcard__meta">
                        <div>
                          <h3>{p.name}</h3>
                          <p>{p.location}</p>
                        </div>
                        <p className="fcard__deal">
                          <span>{p.config}</span>
                          <b>{p.from ? `From ${p.from}` : 'Price on request'}</b>
                        </p>
                      </div>
                    </TLink>
                  )
                )}
                {c === fresh.length % 3 && (
                  <TLink to="/projects" title="Projects" className="fcard fcard--end" style={{ '--o': fresh.length }}>
                    <span>
                      View all
                      <br />
                      projects
                    </span>
                    <span className="round-btn round-btn--lg">
                      <Arrow />
                    </span>
                  </TLink>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPOTLIGHT */}
      <section className="section spotlight">
        <div className="container spotlight__grid">
          <div className="spotlight__media">
            <div className="frame frame--sticky">
              <ProjectPhoto slug={spot.slug} crop="m" className="spotlight__img" phoneSizes="(max-width: 899px) 64vw, 50vw" />
              <PhotoTag slug={spot.slug} className="ptag--top" />
              <div className="glass-card">
                <small>Starting</small>
                <b>{spot.from}</b>
              </div>
            </div>
          </div>
          <div className="spotlight__copy">
            <Eyebrow>Now introducing · {spot.name}</Eyebrow>
            <h2 className="h1" data-reveal>
              {spot.tagline}
            </h2>
            <p className="lead" data-fade>
              {spot.overview[0]}
            </p>
            <p data-fade>{spot.overview[1]}</p>
            <dl className="facts" data-stagger>
              <div>
                <dt>Residences</dt>
                <dd>{spot.config}</dd>
              </div>
              <div>
                <dt>Starting</dt>
                <dd>{spot.from}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{spot.location}</dd>
              </div>
            </dl>
            <div className="btn-row">
              <PillButton to={`/projects/${spot.slug}`} title={spot.name}>
                View residences
              </PillButton>
              <PillButton href={spot.enquire} variant="ghost">
                Enquire
              </PillButton>
            </div>
            <p className="fineprint">
              {spot.unitsNote} MahaRERA {spot.rera[0]}.
            </p>
            <TLink to={`/projects/${palace.slug}`} title={palace.name} className="also" data-fade>
              <span>
                <small>Also introducing</small>
                <strong>{palace.name}</strong>
                <span>
                  {palace.panel.join(' · ')} · {palace.location}
                </span>
              </span>
              <span className="round-btn">
                <Arrow />
              </span>
            </TLink>
          </div>
        </div>
      </section>

      {/* WHY — STACKING CARDS */}
      <section className="section why">
        <div className="container">
          <div className="section-head">
            <Eyebrow>Why PropAngel</Eyebrow>
            <h2 className="h1" data-reveal>
              What makes us different
            </h2>
            <p className="lead" data-fade>
              Thousands of buyers, sellers, and investors choose us because we treat every client as our most important one.
            </p>
          </div>
          <div className="stack">
            {whyUs.map((w, i) => (
              <article key={w.title} className="stack__card" style={{ top: `calc(14vh + ${i * 26}px)` }}>
                <span className="stack__num">0{i + 1}</span>
                <div>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section services">
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <Eyebrow>What we offer</Eyebrow>
              <h2 className="h1" data-reveal>
                Services designed for results
              </h2>
            </div>
            <p className="lead" data-fade>
              Minimal, efficient, and fully client-focused support from search to registration.
            </p>
          </div>
          <div className="services__list">
            <div className="services__float" aria-hidden="true">
              {services.map((s) => (
                <span key={s.title}>
                  <ProjectPhoto slug={s.photo[0]} k={s.photo[1]} sizes="440px" alt="" />
                  <PhotoTag slug={s.photo[0]} link={false} />
                </span>
              ))}
            </div>
            {services.map((s, i) => (
              <a key={s.title} className="service" href={whatsapp(`Hi PropAngel, I need help with: ${s.title}.`)} target="_blank" rel="noreferrer">
                <span className="service__num">0{i + 1}</span>
                <h3 className="service__title">{s.title}</h3>
                <p className="service__text">{s.text}</p>
                <span className="round-btn">
                  <Arrow />
                </span>
                <i className="service__line" data-line />
              </a>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={localities} />

      {/* SKYLINE BAND */}
      <section className="band">
        <div className="band__frame">
          <ProjectPhoto slug="forest-vista" k="pool" data-parallax="14" sizes="(max-width: 899px) 160vw, 120vw" className="band__pool" />
        </div>
        <div className="band__copy container">
          <h2 className="display-thin display-thin--sm" data-reveal>
            Your partner for smart real estate decisions.
          </h2>
          <PillButton href={whatsapp(defaultEnquiry)} variant="light">
            Start your property journey
          </PillButton>
        </div>
        <PhotoTag slug="forest-vista" className="ptag--wide" />
      </section>
    </div>
  );
}
