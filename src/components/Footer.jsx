import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { company, whatsapp, defaultEnquiry, localities } from '../data/site';
import { TLink } from './Transition';
import Logo from './Logo';
import { PillButton } from './ui';

export default function Footer() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (isLite() || prefersReducedMotion()) return;
      gsap.from('.footer__word .brand', {
        yPercent: 100,
        ease: 'none',
        scrollTrigger: { trigger: '.footer__word', start: 'top bottom', end: 'bottom bottom', scrub: true, refreshPriority: -10 },
      });
    },
    { scope: root }
  );

  return (
    <footer ref={root} className="footer">
      <div className="container footer__top">
        <div className="footer__cta">
          <TLink to="/" title="Home" plain className="footer__logo" aria-label="PropAngel home">
            <Logo />
          </TLink>
          <p className="footer__kicker">Ready to take the next step in Mumbai real estate?</p>
          <h2 className="footer__title">Let’s find the address you’ll call home.</h2>
          <div className="footer__actions">
            <PillButton href={whatsapp(defaultEnquiry)} variant="light">
              Chat on WhatsApp
            </PillButton>
            <a className="footer__phone" href={company.phoneHref}>
              {company.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="footer__cols">
          <div>
            <h4>Explore</h4>
            <TLink to="/" title="Home">Home</TLink>
            <TLink to="/about" title="About">About</TLink>
            <TLink to="/projects" title="Projects">Projects</TLink>
            <TLink to="/contact" title="Contact">Contact</TLink>
          </div>
          <div>
            <h4>Office</h4>
            <a href={company.mapsLink} target="_blank" rel="noreferrer">
              {company.address}
            </a>
          </div>
          <div>
            <h4>Connect</h4>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            {company.social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
          <div>
            <h4>We cover</h4>
            <p>{localities.join(' · ')}</p>
          </div>
        </div>
      </div>

      <div className="footer__word" aria-hidden="true">
        <Logo />
      </div>

      <div className="container footer__legal">
        <span>© {new Date().getFullYear()} PropAngel · MahaRERA Reg. No. {company.rera}</span>
        <span>
          Images are for representation only. Project details, prices and availability are subject to change. Please verify
          with the respective MahaRERA registration before purchase.
        </span>
      </div>

      <div className="container footer__credit">
        <a href="https://voyagerstudio.vercel.app/" target="_blank" rel="noreferrer" aria-label="Designed by Voyager">
          <span>Designed by</span>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path
              fill="currentColor"
              d="M88 50C88 66.37 77.517 80.9 61.982 86.061C46.448 91.223 29.353 85.856 19.557 72.742C9.76 59.627 9.462 41.713 18.819 28.281C28.175 14.848 45.082 8.917 60.779 13.561C62.898 14.188 64.107 16.413 63.48 18.531C62.854 20.65 60.628 21.859 58.51 21.232C46.117 17.566 32.77 22.249 25.383 32.853C17.997 43.458 18.231 57.601 25.966 67.954C33.7 78.308 47.196 82.545 59.46 78.47C71.724 74.394 80 62.923 80 50C80 47.791 81.791 46 84 46C86.209 46 88 47.791 88 50ZM84 29.1C84 32.69 81.09 35.6 77.5 35.6C73.91 35.6 71 32.69 71 29.1C71 25.51 73.91 22.6 77.5 22.6C81.09 22.6 84 25.51 84 29.1Z"
            />
          </svg>
          <b>Voyager</b>
        </a>
      </div>
    </footer>
  );
}
