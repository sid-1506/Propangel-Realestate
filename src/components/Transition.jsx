import { createContext, useCallback, useContext, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, scrollToTop, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import Preloader from './Preloader';
import Logo from './Logo';

const Ctx = createContext({ go: () => {} });
export const useTransitionNav = () => useContext(Ctx);

/** Full-screen curtain that wipes up between pages (and acts as the intro loader). */
export function TransitionProvider({ children }) {
  const curtain = useRef(null);
  const label = useRef(null);
  const busy = useRef(false);
  const first = useRef(true);
  const navigate = useNavigate();
  const location = useLocation();

  const go = useCallback(
    (to, title) => {
      if (busy.current) return;
      if (to === location.pathname) {
        scrollToTop();
        return;
      }
      if (prefersReducedMotion()) return navigate(to);
      busy.current = true;
      if (label.current) label.current.textContent = title || '';
      gsap.set(curtain.current, { yPercent: 100, visibility: 'visible' });
      gsap.to(curtain.current, {
        yPercent: 0,
        duration: isLite() ? 0.5 : 0.75,
        ease: isLite() ? 'power3.inOut' : 'expo.inOut',
        onComplete: () => navigate(to),
      });
    },
    [location.pathname, navigate]
  );

  useLayoutEffect(() => {
    scrollToTop();
    if (first.current) {
      // first load is covered by the tower preloader, not the curtain
      first.current = false;
      curtain.current.style.visibility = 'hidden';
      return;
    }
    const delay = isLite() ? 0.08 : 0.15;
    const tween = gsap.to(curtain.current, {
      yPercent: -100,
      duration: isLite() ? 0.6 : 0.9,
      delay,
      ease: isLite() ? 'power3.inOut' : 'expo.inOut',
      onComplete: () => {
        gsap.set(curtain.current, { visibility: 'hidden' });
        busy.current = false;
        ScrollTrigger.refresh();
      },
    });
    return () => tween.kill();
  }, [location.pathname]);

  return (
    <Ctx.Provider value={{ go }}>
      {children}
      <Preloader />
      <div ref={curtain} className="curtain">
        <Logo className="curtain__mark" />
        <span ref={label} className="curtain__label" />
      </div>
    </Ctx.Provider>
  );
}

/** Internal link that plays the curtain transition. */
export function TLink({ to, title, children, className, onClick, ...rest }) {
  const { go } = useTransitionNav();
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        onClick?.(e);
        go(to, title);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
