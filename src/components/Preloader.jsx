import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { gsap, getLenis, liftIntro, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { intro } from '../data/intro';
import { projects } from '../data/site';

const TowerScene = lazy(() => import('./TowerScene'));
const STILL = { current: 0 };
const NAMES = projects.map((p) => p.name); // each one is written in a lit window of the tower
const PAUSE_MS = intro.pause * 1000; // a beat after the last floor lands, before the camera moves
const FLY_S = intro.fly; // then the camera dives into one lit window
const MAX_MS = 4200; // if the 3D scene can't load in time (slow connection), just open the site
const BUILD_CAP_MS = 2600; // once the scene is up, the fly-in starts by this point even on a slow device

/**
 * First-load screen: the night tower builds itself with the projects' names in its lit windows, then the
 * camera flies into one glowing window and the site opens out of that light (about 3.5 seconds in all).
 * Phones play a recording of this, so after any change here record it again: scripts/intro-film/record.mjs
 */
function TowerPreloader() {
  const el = useRef(null);
  const fly = useRef({ current: 0 }).current;
  const started = useRef(false);
  const sceneUp = useRef(false);
  const [gone, setGone] = useState(() => prefersReducedMotion());

  const reveal = useCallback(() => {
    liftIntro();
    getLenis()?.start();
    gsap.to(el.current, { opacity: 0, duration: 0.45, ease: 'power2.out', onComplete: () => setGone(true) });
  }, []);

  const run = useCallback(
    (withFlight) => {
      if (started.current || !el.current) return;
      started.current = true;
      const tl = gsap.timeline();
      if (withFlight) {
        tl.to(el.current.querySelector('.preloader__mark'), { opacity: 0, y: 10, duration: 0.3, ease: 'power2.in' }, 0)
          .to(fly, { current: 1, duration: FLY_S, ease: 'none' }, 0)
          // the window's warm glow fills the screen and turns into the page colour, so the hand-off is invisible
          .to(el.current.querySelector('.preloader__flash'), { opacity: 1, duration: 0.3, ease: 'power1.in' }, FLY_S - 0.28)
          .add(reveal, FLY_S + 0.02);
      } else {
        tl.add(reveal);
      }
    },
    [fly, reveal]
  );

  useEffect(() => {
    if (gone) {
      // once the preloader is gone (or skipped for reduced motion) never touch scrolling again
      if (!started.current) liftIntro();
      return;
    }
    const raf = requestAnimationFrame(() => getLenis()?.stop());
    const cap = setTimeout(() => !sceneUp.current && run(false), MAX_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(cap);
    };
  }, [gone, run]);

  // timing at 60fps: build ~1.45s + pause 0.5s + fly-in 1.3s + fade ~0.3s = about 3.5s (numbers: data/intro.js)
  // the fly-in starts only once the last floor has landed
  const onBuilt = useCallback(() => setTimeout(() => run(true), PAUSE_MS), [run]);
  const onReady = useCallback(() => {
    sceneUp.current = true;
    setTimeout(() => run(true), BUILD_CAP_MS);
  }, [run]);

  if (gone) return null;
  return (
    <div ref={el} className="preloader" aria-hidden="true">
      <Suspense fallback={null}>
        <TowerScene progress={STILL} variant="night" className="preloader__tower" speed={intro.speed} distance={intro.distance} floors={intro.floors} names={NAMES} fly={fly} onReady={onReady} onBuilt={onBuilt} />
      </Suspense>
      <span className="preloader__flash" />
      <span className="preloader__mark">
        <Logo />
      </span>
    </div>
  );
}

/**
 * Phones play the same intro as a short film. It is part of index.html (see scripts/first-paint.js), so it
 * starts before this code has even loaded; all that is left to do here is wait for it to finish.
 */
function FilmPreloader() {
  useEffect(() => {
    if (window.introFilm) window.introFilm.then(liftIntro);
    else liftIntro();
  }, []);
  return null;
}

const Preloader = isLite() ? FilmPreloader : TowerPreloader;
export default Preloader;
