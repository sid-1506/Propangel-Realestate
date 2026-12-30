import { useRef } from 'react';
import { PillButton, Eyebrow } from '../components/ui';
import { ProjectPhoto, PhotoTag } from '../components/ProjectPhoto';
import { usePageFX } from '../lib/usePageFX';
import { gsap, prefersReducedMotion, introTimeline } from '../lib/gsap';
import { isLite } from '../lib/device';
import { company, whyMumbai, compare, servicesAtAGlance, whatsapp } from '../data/site';

export default function About() {
  const root = useRef(null);

  usePageFX(root, () => {
    if (prefersReducedMotion()) return;
    introTimeline()
      .from('.ahero__word', { yPercent: 105, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
      .from('.ahero__note', { opacity: 0, y: 20, duration: 1, ease: 'power3.out' }, '-=0.8');
    if (isLite()) return; // the rest follows the scroll position, which phones do without

    // drift the mask wrappers (not the words) so the mask never clips the letters
    gsap.to('.ahero__type > .mask:first-child', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.ahero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.ahero__type > .mask--right', { xPercent: 3, ease: 'none', scrollTrigger: { trigger: '.ahero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.ahero__img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ahero', start: 'top top', end: 'bottom top', scrub: true } });

    // giant RERA number slides across
    gsap.fromTo(
      '.rera__number',
      { xPercent: 20 },
      { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.rera', start: 'top bottom', end: 'bottom top', scrub: true } }
    );

    gsap.utils.toArray('.vm__card').forEach((card) => {
      gsap.from(card.querySelector('.vm__panel'), {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 70%', once: true },
      });
    });
  });

  return (
    <div ref={root} className="page page--about">
      {/* HERO */}
      <section className="ahero">
        <div className="ahero__frame">
          <ProjectPhoto slug="sunteck-skypark" className="ahero__img" sizes="100vw" phoneSizes="80vw" priority />
        </div>
        <div className="ahero__type">
          <div className="mask">
            <span className="ahero__word ahero__word--a">about</span>
          </div>
          <div className="mask mask--right">
            <span className="ahero__word ahero__word--b">propangel</span>
          </div>
        </div>
        <p className="ahero__note">
          Elevate your lifestyle, embrace our legacy. Redefining urban lifestyles with timeless elegance and world-class
          experiences.
        </p>
        <PhotoTag slug="sunteck-skypark" />
      </section>

      {/* INTRO */}
      <section className="section">
        <div className="container two-col">
          <div>
            <Eyebrow>About PropAngel</Eyebrow>
            <h2 className="h1" data-reveal>
              Top real estate agents in Mumbai you can actually trust
            </h2>
          </div>
          <div className="stack-text">
            <p className="lead" data-fade>
              If you’re looking for a trusted real estate partner in Mumbai, PropAngel is here to help you make the right property
              decisions with confidence.
            </p>
            <p data-fade>
              With a strong understanding of Mumbai’s dynamic real estate market, PropAngel offers personalised guidance for
              buying, selling, and investing in premium residential and commercial properties.
            </p>
          </div>
        </div>
      </section>

      {/* RERA */}
      <section className="rera dark">
        <div className="rera__number" aria-hidden="true">
          {company.rera}
        </div>
        <div className="container two-col">
          <div>
            <Eyebrow light>MahaRERA Registered</Eyebrow>
            <h2 className="h2" data-reveal>
              Why choose a RERA registered real estate partner?
            </h2>
          </div>
          <div className="stack-text">
            <p className="muted-light" data-fade>
              Working with a RERA registered real estate consultant gives you confidence throughout your property journey. From
              transparent transactions and verified project information to legal compliance and ethical business practices, every
              step is designed to protect your investment.
            </p>
            <p className="muted-light" data-fade>
              Our team guides you through every stage of the process, helping you explore RERA-approved projects, understand
              documentation, and make informed decisions with complete transparency.
            </p>
            <p className="rera__reg" data-fade>
              MahaRERA No. <b>{company.rera}</b>
            </p>
          </div>
        </div>
      </section>

      {/* DIFFERENCE */}
      <section className="section">
        <div className="container">
          <Eyebrow>The PropAngel difference</Eyebrow>
          <p className="statement" data-scrub-words>
            Buying or investing in a property is one of life’s most important decisions. We focus on personalised guidance,
            transparent communication, and expert market insights, building lasting relationships based on trust, reliability, and
            exceptional service.
          </p>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="section section--tight">
        <div className="container vm">
          {[
            {
              k: 'Our vision',
              photo: ['umiya-oasis', 'night'],
              t: 'To redefine urban living by creating iconic residential and commercial spaces that combine modern luxury, innovative technology, and sustainable design, delivering unparalleled experiences and enduring value to our residents and stakeholders.',
            },
            {
              k: 'Our mission',
              photo: ['prestige-garden-trails', 'pool'],
              t: 'To lead in building urban environments that blend modern luxury, green living, and Conscious Capitalism, generating enduring value and positive impact.',
            },
          ].map((v) => (
            <article key={v.k} className="vm__card">
              <div className="frame frame--vm">
                <ProjectPhoto slug={v.photo[0]} k={v.photo[1]} data-parallax="10" sizes="(max-width: 899px) 84vw, 55vw" />
                <PhotoTag slug={v.photo[0]} className="ptag--top" />
              </div>
              <div className="vm__panel">
                <Eyebrow>{v.k}</Eyebrow>
                <p>{v.t}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* WHY MUMBAI */}
      <section className="section mumbai">
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <Eyebrow>Mumbai real estate market</Eyebrow>
              <h2 className="h1" data-reveal>
                Why buying in Mumbai is a smart decision right now
              </h2>
            </div>
            <div className="bigstat" data-fade>
              <b>8–12%</b>
              <span>historic annual appreciation of Mumbai property values</span>
            </div>
          </div>
          <div className="grid-6" data-stagger>
            {whyMumbai.map((w, i) => (
              <article key={w.title} className="tile">
                <span className="tile__num">0{i + 1}</span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARE */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <Eyebrow>Choosing the right partner</Eyebrow>
            <h2 className="h1" data-reveal>
              How PropAngel compares
            </h2>
          </div>
          <div className="rows">
            {compare.map((c, i) => (
              <div key={c.title} className="row">
                <i className="row__line" data-line />
                <span className="row__num">0{i + 1}</span>
                <h3 data-fade>{c.title}</h3>
                <p data-fade>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES AT A GLANCE */}
      <section className="section glance dark">
        <div className="container glance__grid">
          <div>
            <Eyebrow light>Services at a glance</Eyebrow>
            <h2 className="h2" data-reveal>
              Everything from site visit to possession, under one roof.
            </h2>
            <ul className="checklist" data-stagger>
              {servicesAtAGlance.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="frame frame--portrait" data-clip>
            <ProjectPhoto slug="forest-vista" k="lobby" data-parallax="10" sizes="(max-width: 899px) 150vw, 115vw" />
            <PhotoTag slug="forest-vista" />
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="section">
        <div className="container founder">
          <Eyebrow>Leadership</Eyebrow>
          <blockquote className="founder__quote" data-reveal>
            “At PropAngel, the founder stays personally involved in every major client engagement.”
          </blockquote>
          <div className="founder__meta" data-fade>
            <span className="founder__avatar" aria-hidden="true">
              PM
            </span>
            <div>
              <b>{company.founder}</b>
              <span>Founder, PropAngel</span>
            </div>
            <PillButton href={whatsapp('Hi PropAngel, I would like to speak with your team.')}>Talk to us</PillButton>
          </div>
        </div>
      </section>
    </div>
  );
}
