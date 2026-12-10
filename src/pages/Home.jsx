import { useRef } from 'react';
import { PillButton, Eyebrow, Marquee, Arrow } from '../components/ui';
import { TLink } from '../components/Transition';
import { usePageFX } from '../lib/usePageFX';
import { pic } from '../lib/img';
import { gsap, prefersReducedMotion, scrollToEl, introTimeline } from '../lib/gsap';
import { company, stats, projects, whyUs, services, localities, whatsapp, defaultEnquiry } from '../data/site';

const WORD = 'PROPANGEL';

export default function Home() {
  const root = useRef(null);

  usePageFX(root, (ctx, contextSafe) => {
    const reduced = prefersReducedMotion();

    /* ---------- HERO ---------- */
    const letters = gsap.utils.toArray('.hero__word span');
    if (!reduced) {
      introTimeline()
        .from(letters, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.05 })
        .from('.hero__building', { yPercent: 30, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0.25)
        .from('.hero__tagin, .hero__side > *', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, '-=1.3');
    }
    // parallax scroll-away: every layer leaves at its own speed (no pin).
    // It moves the outer wrappers only, so it never fights the intro above (which animates the inner elements)
    // and the hero comes back exactly as it was when you scroll up again.
    if (!reduced) {
      gsap
        .timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero__word', { yPercent: 70, ease: 'none' }, 0)
        .to(letters, { x: (i) => (i - (letters.length - 1) / 2) * 18, opacity: 0.25, ease: 'none' }, 0)
        .to('.hero__stage', { yPercent: -14, scale: 1.06, ease: 'none' }, 0)
        .to('.hero__tag', { yPercent: -160, opacity: 0, ease: 'none' }, 0)
        .to('.hero__side', { y: -140, opacity: 0, ease: 'none' }, 0)
        .to('.hero__glow', { yPercent: 30, opacity: 0, ease: 'none' }, 0);
    }
    let offHero = () => {};
    // pointer depth: tower drifts with the cursor, the name drifts against it
    if (!reduced && window.matchMedia('(pointer: fine)').matches) {
      const tx = gsap.quickTo('.hero__depth', 'x', { duration: 1.2, ease: 'power3.out' });
      const ty = gsap.quickTo('.hero__depth', 'y', { duration: 1.2, ease: 'power3.out' });
      const wx = gsap.quickTo('.hero__wordwrap', 'x', { duration: 1.4, ease: 'power3.out' });
      const onMove = contextSafe((e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        tx(nx * 28);
        ty(ny * 12);
        wx(nx * -14);
      });
      window.addEventListener('pointermove', onMove);
      offHero = () => window.removeEventListener('pointermove', onMove);
    }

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
          float.querySelectorAll('img').forEach((img, k) => (img.style.opacity = k === i ? 1 : 0));
          gsap.to(float, { scale: 1, opacity: 1, duration: 0.4 });
        });
      });
      list.addEventListener('mouseleave', () => gsap.to(float, { scale: 0.6, opacity: 0, duration: 0.4 }));
      return () => {
        list.removeEventListener('mousemove', onMove);
        offHero();
      };
    }
    return offHero;
  });

  return (
    <div ref={root} className="page page--home">
      {/* HERO */}
      <section className="hero">
        <div className="hero__inner">
          <p className="hero__tag">
            <span className="hero__tagin">Premium residential &amp; commercial towers · Mira Road, Mumbai</span>
          </p>
          <div className="hero__wordwrap">
          <h1 className="hero__word" aria-label="PropAngel">
            {WORD.split('').map((c, i) => (
              <span key={i} aria-hidden="true">
                {c}
              </span>
            ))}
          </h1>
          </div>
          <span className="hero__glow" aria-hidden="true" />
          <div className="hero__stage">
            <div className="hero__depth">
              <span className="hero__shadow" aria-hidden="true" />
              <img
                className="hero__building"
                src="/images/hero-building.webp"
                alt="Premium residential tower with bronze facade and wraparound balconies"
                fetchPriority="high"
              />
            </div>
          </div>
          <div className="hero__side hero__side--left">
            <p>Elevate your lifestyle, embrace our legacy. Your trusted partner for smart real estate decisions.</p>
            <PillButton to="/projects" title="Projects">
              Explore projects
            </PillButton>
          </div>
          <div className="hero__side hero__side--right">
            <ul className="hero__facts">
              <li>MahaRERA Registered</li>
              <li>15+ Years</li>
              <li>3,000+ Brokers</li>
            </ul>
            <button className="link-underline" onClick={() => scrollToEl('#intro')}>
              Scroll to discover
            </button>
          </div>
        </div>
      </section>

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
              <img data-parallax="8" {...pic('/images/tower-waves.jpg', '(max-width: 899px) 100vw, 45vw')} loading="lazy" alt="Curved balconies of a premium residential tower" />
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
          <img className="expand__img" {...pic('/images/hero-tower-fog.jpg', '(max-width: 899px) 150vw, 100vw')} loading="lazy" alt="Premium tower rising into the mist" />
          <div className="expand__text">
            <h2 className="display-thin">
              <span data-speed="0.15">elevated</span>
              <span data-speed="0.05">living</span>
            </h2>
            <p>Redefining urban lifestyles with timeless elegance and world-class experiences.</p>
          </div>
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
                {projects.map((p, i) => {
                  if (i % 3 !== c) return null;
                  const Wrapper = p.detail ? TLink : 'a';
                  const linkProps = p.detail
                    ? { to: `/projects/${p.slug}`, title: p.name, zoom: true }
                    : { href: p.enquire, target: '_blank', rel: 'noreferrer' };
                  return (
                    <Wrapper key={p.slug} className="fcard" style={{ '--o': i }} {...linkProps}>
                      <div className="fcard__frame">
                        <img className="fcard__img" {...pic(p.image, '(max-width: 899px) 100vw, 33vw')} alt={`${p.name}, ${p.location}`} loading="lazy" />
                      </div>
                      <div className="fcard__meta">
                        <span className="fcard__index">{String(i + 1).padStart(2, '0')}</span>
                        <div>
                          <h3>
                            {p.name}
                            <span className="fcard__arrow">
                              <Arrow />
                            </span>
                          </h3>
                          <p>{p.location}</p>
                        </div>
                        {p.type && <span className="fcard__type">{p.type}</span>}
                      </div>
                    </Wrapper>
                  );
                })}
                {c === projects.length % 3 && (
                  <TLink to="/projects" title="Projects" className="fcard fcard--end" style={{ '--o': projects.length }}>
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
              <img className="spotlight__img" {...pic('/images/palace-gold.jpg', '(max-width: 899px) 100vw, 50vw')} loading="lazy" alt="The Palace Gold, luxury residential tower at night" />
              <div className="glass-card">
                <small>Starting</small>
                <b>₹1.15 Cr*</b>
              </div>
            </div>
          </div>
          <div className="spotlight__copy">
            <Eyebrow>Now introducing · The Palace Gold</Eyebrow>
            <h2 className="h1" data-reveal>
              Where dreams meet luxury
            </h2>
            <p className="lead" data-fade>
              PropAngel presents The Palace, a landmark residential tower that epitomizes grandeur, seamlessly blending intelligent
              space utilization, exquisite social infrastructure, and world-class amenities.
            </p>
            <p data-fade>
              Crafted for the discerning, every element elevates lifestyles with effortless luxury and sophistication, with an
              unmatched living experience fit for royalty.
            </p>
            <dl className="facts" data-stagger>
              <div>
                <dt>Residences</dt>
                <dd>2, 3 &amp; 4 Bed</dd>
              </div>
              <div>
                <dt>Starting</dt>
                <dd>₹1.15 Cr*</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>WEH, Mira Road (E)</dd>
              </div>
            </dl>
            <div className="btn-row">
              <PillButton to="/projects/the-palace-gold" title="The Palace Gold">
                View residences
              </PillButton>
              <PillButton href={projects[0].enquire} variant="ghost">
                Enquire
              </PillButton>
            </div>
            <p className="fineprint">*T&amp;C apply. Artist’s impression.</p>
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
                <img key={s.title} {...pic(s.image, '360px')} alt="" loading="lazy" />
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
          <img data-parallax="14" {...pic('/images/warm-terraces-night.jpg')} loading="lazy" alt="Premium residential tower with warm lit terraces at night" />
        </div>
        <div className="band__copy container">
          <h2 className="display-thin display-thin--sm" data-reveal>
            Your partner for smart real estate decisions.
          </h2>
          <PillButton href={whatsapp(defaultEnquiry)} variant="light">
            Start your property journey
          </PillButton>
        </div>
      </section>
    </div>
  );
}
