import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { TLink } from './Transition';
import Logo from './Logo';
import { company } from '../data/site';
import { gsap, getLenis } from '../lib/gsap';
import { isLite } from '../lib/device';
import { toneBehind } from '../lib/tone';

// within this distance of the top nothing on any page reaches the nav yet
const TOP = 8;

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
  const [solid, setSolid] = useState(false);
  const [tone, setTone] = useState('light');
  const menu = useRef(null);
  const brand = useRef(null);

  // hide on scroll down, show on scroll up. Away from the top the nav has a bar behind it, so the page's text
  // never shows through; at the top it lies open on the page
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= TOP) {
        setHidden(false);
        setSolid(false);
        last = y;
        return;
      }
      if (Math.abs(y - last) < 6) return; // ignore finger jitter
      setHidden(y > last);
      if (y < last) setSolid(true);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // the logo keeps its gold, in a deeper shade on light backgrounds
  useEffect(() => {
    // reading what is behind the logo makes the browser measure the page, so do it a few times a second at most
    let timer = 0;
    const check = () => {
      if (timer) return;
      timer = setTimeout(
        () => {
          timer = 0;
          if (brand.current) setTone(toneBehind(brand.current.firstElementChild));
        },
        isLite() ? 260 : 90
      );
    };
    check();
    const settle = setTimeout(check, 700);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      clearTimeout(timer);
      clearTimeout(settle);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    document.documentElement.classList.toggle('is-locked', open);
    if (open) {
      lenis?.stop();
      gsap.fromTo(
        menu.current.querySelectorAll('.menu__link, .menu__foot > *'),
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.9, ease: 'expo.out', delay: 0.15 }
      );
    } else lenis?.start();
  }, [open]);

  const place = `${hidden && !open ? 'nav--hidden' : ''} ${solid && !open ? 'nav--solid' : ''}`;

  return (
    <>
      <header>
        <div className={`nav nav--bar ${place}`} aria-hidden="true" />
        {/* the logo has its own layer: the links' difference blend would turn the gold blue */}
        <div className={`nav nav--brand ${place}`}>
          <div className="nav__bar" ref={brand}>
            <TLink to="/" title="Home" plain className={`logo logo--${open || solid ? 'light' : tone}`} aria-label="PropAngel home">
              <Logo />
            </TLink>
          </div>
        </div>
        <div className={`nav nav--links ${place} ${open ? 'nav--menu' : ''}`}>
          <div className="nav__bar">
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
