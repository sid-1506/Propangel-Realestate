import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { TLink } from './Transition';
import { company } from '../data/site';
import { gsap, getLenis } from '../lib/gsap';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menu = useRef(null);

  // hide on scroll down, show on scroll up
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > last);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      gsap.fromTo(
        menu.current.querySelectorAll('.menu__link, .menu__foot > *'),
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.9, ease: 'expo.out', delay: 0.15 }
      );
    } else lenis?.start();
  }, [open]);

  return (
    <>
      <header className={`nav ${hidden && !open ? 'nav--hidden' : ''} ${open ? 'nav--menu' : ''}`}>
        <div className="nav__bar">
          <TLink to="/" title="Home" className="logo" aria-label="PropAngel home">
            <span className="logo__bold">Prop</span>
            <span className="logo__slash" aria-hidden="true" />
            <span className="logo__light">Angel</span>
          </TLink>
          <nav className="nav__links" aria-label="Main">
            {links.map((l) => (
              <TLink key={l.to} to={l.to} title={l.label} className={`nav__link ${pathname === l.to ? 'is-active' : ''}`}>
                {l.label}
              </TLink>
            ))}
          </nav>
          <button className={`nav__burger ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            <span />
            <span />
          </button>
        </div>
      </header>

      <div ref={menu} className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="menu__links">
          {links.map((l, i) => (
            <div className="menu__mask" key={l.to}>
              <TLink to={l.to} title={l.label} className="menu__link">
                <small>0{i + 1}</small>
                {l.label}
              </TLink>
            </div>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={company.phoneHref}>{company.phoneDisplay}</a>
          <a href={`mailto:${company.email}`}>{company.email}</a>
          <span>MahaRERA {company.rera}</span>
        </div>
      </div>
    </>
  );
}
