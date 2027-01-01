import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, getLenis, holdIntro, liftIntro, scrollToTop, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { startZoom } from '../lib/zoom';
import Preloader from './Preloader';
import Logo from './Logo';

const Ctx = createContext({ go: () => {} });
export const useTransitionNav = () => useContext(Ctx);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

/**
 * Moving between pages. A project opens out of its card: the picture grows into the main picture of its page
 * (lib/zoom.js). The logo goes straight home, with no more than a short fade. Everything else gets a
 * full-screen curtain that wipes up.
 */
export function TransitionProvider({ children }) {
  const curtain = useRef(null);
  const label = useRef(null);
  const busy = useRef(false);
  const first = useRef(true);
  const zoom = useRef(null); // the zoom on screen: { to, end(), … }
  const plainTo = useRef(null); // where a plain move (no curtain) is heading
  const probe = useRef(null);
  const [head, setHead] = useState(null); // the top of the page a zoom is heading for, laid out unseen
  const navigate = useNavigate();
  const location = useLocation();

  /** Opens a project from the picture frame of its card. False if that cannot be done. */
  const zoomFrom = useCallback(
    async (frame, to) => {
      const page = await Promise.race([import('../pages/ProjectDetail').catch(() => null), wait(1500)]);
      if (!page || !frame.isConnected) return false;
      flushSync(() => setHead({ Head: page.DetailHead, slug: to.split('/').pop() }));
      await null; // a picture that is in memory already is ready after this
      const target = probe.current.querySelector('[data-zoom-to]');
      if (!target) return false;
      holdIntro();
      getLenis()?.stop();
      const run = startZoom(frame, target);
      const z = {
        ...run,
        to,
        end() {
          zoom.current = null;
          run.end();
          setHead(null);
          getLenis()?.start();
          liftIntro(0);
          busy.current = false;
        },
      };
      zoom.current = z;
      z.covered.then(() => zoom.current === z && navigate(to));
      return true;
    },
    [navigate]
  );

  /** The new page is mounted under the zoom: hand over to it once the picture has landed and is ready there. */
  const settle = useCallback(async (z) => {
    let target = null;
    for (const from = performance.now(); !target && performance.now() - from < 4000; await nextFrame()) target = document.querySelector('main [data-zoom-to]');
    if (zoom.current !== z) return;
    ScrollTrigger.refresh();
    const img = target?.querySelector('img');
    if (img) {
      // the text comes in while the picture is still settling
      target.style.visibility = 'hidden';
      z.clear();
      await z.nearly;
      if (zoom.current !== z) return;
      liftIntro(0);
    }
    await z.landed;
    if (img) {
      if (img.complete) await img.decode().catch(() => {});
      else z.stay(target, img);
    }
    if (target) target.style.visibility = '';
    await nextFrame();
    if (zoom.current === z) z.end();
  }, []);

  const go = useCallback(
    async (to, title, frame, plain) => {
      if (busy.current) return;
      if (to === location.pathname) {
        scrollToTop();
        return;
      }
      if (prefersReducedMotion()) return navigate(to);
      if (plain) {
        // straight there, as the browser's own back button goes; the new page only fades in (see global.css)
        plainTo.current = to;
        return navigate(to);
      }
      busy.current = true;
      if (frame && (await zoomFrom(frame, to))) return;
      setHead(null);
      if (label.current) label.current.textContent = title || '';
      gsap.set(curtain.current, { yPercent: 100, visibility: 'visible' });
      gsap.to(curtain.current, {
        yPercent: 0,
        duration: isLite() ? 0.5 : 0.75,
        ease: isLite() ? 'power3.inOut' : 'expo.inOut',
        onComplete: () => navigate(to),
      });
    },
    [location.pathname, navigate, zoomFrom]
  );

  useLayoutEffect(() => {
    scrollToTop();
    if (first.current) {
      // first load is covered by the tower preloader, not the curtain
      first.current = false;
      curtain.current.style.visibility = 'hidden';
      return;
    }
    if (zoom.current?.to === location.pathname) {
      settle(zoom.current);
      return;
    }
    zoom.current?.end(); // somebody went back while a project was still opening
    if (plainTo.current === location.pathname) {
      plainTo.current = null;
      document.documentElement.dataset.nav = 'plain'; // set with the new page, so that it is the one that fades in
      const t = setTimeout(() => {
        delete document.documentElement.dataset.nav;
        ScrollTrigger.refresh();
      }, 400);
      return () => clearTimeout(t);
    }
    plainTo.current = null;
    delete document.documentElement.dataset.nav;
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
  }, [location.pathname, settle]);

  const nav = useMemo(() => ({ go }), [go]);
  return (
    <Ctx.Provider value={nav}>
      {children}
      <Preloader />
      <div ref={curtain} className="curtain">
        <Logo className="curtain__mark" />
        <span ref={label} className="curtain__label" />
      </div>
      <div ref={probe} className="zoom-probe" aria-hidden="true" inert>
        {head && <head.Head slug={head.slug} />}
      </div>
    </Ctx.Provider>
  );
}

/**
 * Internal link. A project's card (it holds a `data-zoom-from` frame) zooms open, other links play the curtain.
 * `frame` names the picture to zoom from when it is not inside the link (it gets the click and returns the
 * element); `plain` goes there with no curtain.
 */
export function TLink({ to, title, children, className, onClick, frame, plain, ...rest }) {
  const { go } = useTransitionNav();
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        onClick?.(e);
        go(to, title, frame ? frame(e) : e.currentTarget.querySelector('[data-zoom-from]'), plain);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
