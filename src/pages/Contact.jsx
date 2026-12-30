import { useRef, useState } from 'react';
import { Eyebrow, WhatsAppIcon, Arrow } from '../components/ui';
import { ProjectPhoto, PhotoTag } from '../components/ProjectPhoto';
import { usePageFX } from '../lib/usePageFX';
import { prefersReducedMotion, introTimeline } from '../lib/gsap';
import { company, enquiryTypes, projects, whatsapp, localities } from '../data/site';

export default function Contact() {
  const root = useRef(null);
  const [form, setForm] = useState({ name: '', phone: '', type: enquiryTypes[0], project: 'Not sure yet', message: '' });
  const [errors, setErrors] = useState({});

  usePageFX(root, () => {
    if (prefersReducedMotion()) return;
    introTimeline()
      .from('.chero__title .word', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.1 })
      .from('.chero__sub', { opacity: 0, y: 20, duration: 1 }, '-=0.9')
      .from('.contact-card, .enquiry', { opacity: 0, y: 60, duration: 1.1, ease: 'expo.out', stagger: 0.12 }, '-=0.8');
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name';
    if (!/^[+\d][\d\s-]{7,}$/.test(form.phone.trim())) errs.phone = 'Please enter a valid phone number';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const text = [
      'Hi PropAngel, I have an enquiry.',
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Looking to: ${form.type}`,
      `Project: ${form.project}`,
      form.message && `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(whatsapp(text), '_blank', 'noopener');
  };

  return (
    <div ref={root} className="page page--contact">
      <section className="chero">
        <div className="container">
          <h1 className="chero__title" aria-label="Let’s connect">
            {['Let’s', 'connect'].map((w) => (
              <span className="mask" key={w}>
                <span className="word">{w}</span>
              </span>
            ))}
          </h1>
          <p className="chero__sub lead">
            Have a query, need assistance, or want to know more? We’re here to help you every step of the way.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container contact-grid">
          <div className="contact-card">
            <div className="contact-item">
              <span>Corporate office</span>
              <a href={company.mapsLink} target="_blank" rel="noreferrer">
                {company.address}
              </a>
            </div>
            <div className="contact-item">
              <span>Call us</span>
              <a href={company.phoneHref}>{company.phoneDisplay}</a>
            </div>
            <div className="contact-item">
              <span>WhatsApp</span>
              <a href={whatsapp('Hi PropAngel Real Estate, I am interested in a property.')} target="_blank" rel="noreferrer">
                Chat with our team
              </a>
            </div>
            <div className="contact-item">
              <span>Email</span>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </div>
            <div className="contact-item">
              <span>Follow</span>
              <div className="contact-social">
                {company.social.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                    {s.label} <Arrow />
                  </a>
                ))}
              </div>
            </div>
            <p className="fineprint">
              Our team is ready to assist with project details, investments, partnerships, or customer support. MahaRERA No.{' '}
              {company.rera}.
            </p>
          </div>

          <form className="enquiry" onSubmit={submit} noValidate>
            <Eyebrow>Send an enquiry</Eyebrow>
            <div className={`field ${errors.name ? 'has-error' : ''}`}>
              <label htmlFor="f-name">Full name *</label>
              <input id="f-name" value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your name" />
              {errors.name && <small>{errors.name}</small>}
            </div>
            <div className={`field ${errors.phone ? 'has-error' : ''}`}>
              <label htmlFor="f-phone">Phone *</label>
              <input id="f-phone" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+91" />
              {errors.phone && <small>{errors.phone}</small>}
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="f-type">I’m looking to</label>
                <select id="f-type" value={form.type} onChange={set('type')}>
                  {enquiryTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-project">Project</label>
                <select id="f-project" value={form.project} onChange={set('project')}>
                  <option>Not sure yet</option>
                  {projects.map((p) => (
                    <option key={p.slug}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-msg">Message</label>
              <textarea id="f-msg" rows="4" value={form.message} onChange={set('message')} placeholder="Budget, preferred location, timeline…" />
            </div>
            <button type="submit" className="pill pill--dark pill--block">
              <span className="pill__text">Send via WhatsApp</span>
              <span className="pill__icon">
                <WhatsAppIcon />
              </span>
            </button>
            <p className="fineprint">Your enquiry opens in WhatsApp, ready to send to our team.</p>
          </form>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="map map--lg" data-clip>
            <iframe title="PropAngel office location" src={company.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </section>

      <section className="band band--short">
        <div className="band__frame">
          <ProjectPhoto slug="codename-coral" data-parallax="14" sizes="110vw" phoneSizes="80vw" />
        </div>
        <div className="band__copy container">
          <p className="eyebrow eyebrow--light">
            <span className="eyebrow__dot" />
            Active across
          </p>
          <h2 className="display-thin display-thin--sm" data-reveal>
            {localities.map((l) => l.replace(/ /g, '\u00a0')).join('\u00a0· ')}
          </h2>
        </div>
        <PhotoTag slug="codename-coral" className="ptag--wide" />
      </section>
    </div>
  );
}
