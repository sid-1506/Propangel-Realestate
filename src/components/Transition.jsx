import { createContext, useCallback, useContext, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, scrollToTop, ScrollTrigger, prefersReducedMotion, getLenis } from '../lib/gsap';
import Preloader from './Preloader';

const Ctx = createContext({ go: () => {}, zoom: () => {} });
export const useTransitionNav = () => useContext(Ctx);

/** Full-screen curtain that wipes up between pages (and acts as the intro loader). */
export function TransitionProvider({ children }) {
  const curtain = useRef(null);
  const label = useRef(null);
  const busy = useRef(false);
  const first = useRef(true);
  const zoomer = useRef(null);
  const zoomed = useRef(false);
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
        duration: 0.75,
        ease: 'expo.inOut',
        onComplete: () => navigate(to),
      });
    },
    [location.pathname, navigate]
  );

  /**
   * Shared-image transition: the clicked photo grows from its card to fill the screen,
   * the project page opens underneath with the same photo as its hero, then the overlay fades away.
   */
  const zoom = useCallback(
    (to, title, frame, img) => {
      if (busy.current || !frame || !img || prefersReducedMotion()) return go(to, title);
      busy.current = true;
      const r = frame.getBoundingClientRect();
      const box = zoomer.current;
      const pic = box.querySelector('img');
      pic.src = img.currentSrc || img.src;
      pic.alt = '';
      getLenis()?.stop();
      gsap.set(box, {
        visibility: 'visible',
        opacity: 1,
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        borderRadius: getComputedStyle(frame).borderRadius,
      });
      gsap.set(pic, { scale: 1 });
      gsap.set(box.querySelector('.zoomer__shade'), { opacity: 0 });
      gsap
        .timeline({
          defaults: { duration: 1.1, ease: 'expo.inOut' },
          onComplete: () => {
            zoomed.current = true;
            navigate(to);
          },
        })
        .to(box, { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0 }, 0)
        .to(pic, { scale: 1.2 }, 0) // the project hero starts at scale 1.2, so the hand-off is seamless
        .to(box.querySelector('.zoomer__shade'), { opacity: 1 }, 0.3);
    },
    [go, navigate]
  );

  useLayoutEffect(() => {
    scrollToTop();
    if (first.current) {
      // first load is covered by the tower preloader, not the curtain
      first.current = false;
      gsap.set(curtain.current, { visibility: 'hidden' });
      return;
    }
    if (zoomed.current) {
      // arrived through the image zoom: no curtain, just let the overlay melt into the real hero
      zoomed.current = false;
      const box = zoomer.current;
      const hero = document.querySelector('.dhero__img');
      const ready = hero?.decode ? Promise.race([hero.decode().catch(() => {}), new Promise((r) => setTimeout(r, 600))]) : Promise.resolve();
      let tween;
      ready.then(() => {
        tween = gsap.to(box, {
          opacity: 0,
          duration: 0.6,
          delay: 0.1,
          ease: 'power2.out',
          onComplete: () => {
            gsap.set(box, { visibility: 'hidden' });
            getLenis()?.start();
            busy.current = false;
            ScrollTrigger.refresh();
          },
        });
      });
      return () => tween?.kill();
    }
    const delay = 0.15;
    const tween = gsap.to(curtain.current, {
      yPercent: -100,
      duration: 0.9,
      delay,
      ease: 'expo.inOut',
      onComplete: () => {
        gsap.set(curtain.current, { visibility: 'hidden' });
        busy.current = false;
        ScrollTrigger.refresh();
      },
    });
    return () => tween.kill();
  }, [location.pathname]);

  return (
    <Ctx.Provider value={{ go, zoom }}>
      {children}
      <Preloader />
      <div ref={zoomer} className="zoomer" aria-hidden="true">
        <img alt="" />
        <span className="zoomer__shade" />
      </div>
      <div ref={curtain} className="curtain">
        <span className="curtain__mark">PropAngel</span>
        <span ref={label} className="curtain__label" />
      </div>
    </Ctx.Provider>
  );
}

/** Internal link that plays the curtain transition. */
export function TLink({ to, title, children, className, onClick, zoom: zoomImage, ...rest }) {
  const { go, zoom } = useTransitionNav();
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        onClick?.(e);
        if (zoomImage) {
          const img = e.currentTarget.querySelector('img');
          return zoom(to, title, img?.parentElement, img);
        }
        go(to, title);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
