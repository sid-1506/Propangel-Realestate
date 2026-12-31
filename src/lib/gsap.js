import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { isLite } from './device';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Phones: showing/hiding the browser's address bar resizes the viewport on every scroll direction change.
// Without this, each of those resizes re-measures every trigger on the page mid-scroll (the visible hitch).
ScrollTrigger.config({ ignoreMobileResize: true });

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;

/**
 * One Lenis instance for the whole app, driven by GSAP's ticker so ScrollTrigger stays in sync.
 * Phones keep their own scrolling: it runs off the main thread, and nothing can be smoother than that.
 */
export function startSmoothScroll() {
  if (lenis || isLite() || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToEl(target) {
  if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.4 });
  else document.querySelector(target)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/*
 * Intro gate: on the very first load the preloader covers the page, so every page's
 * intro animation waits for it to lift instead of playing unseen behind it.
 */
let releaseIntro = null;
let introGate =
  typeof window !== 'undefined' && !prefersReducedMotion() ? new Promise((r) => (releaseIntro = r)) : null;

/** Resolves when the first-load screen has gone (straight away on later pages). */
export const afterIntro = () => introGate ?? Promise.resolve();

/** Lets the intros play. `delay` is how long they wait after that, when the usual pause does not suit. */
export function liftIntro(delay) {
  releaseIntro?.(delay);
  releaseIntro = null;
  introGate = null;
}

/** Closes the gate again: the next page's intro waits for liftIntro() (used while a project zooms open). */
export function holdIntro() {
  introGate ??= new Promise((r) => (releaseIntro = r));
}

/** Page intro timeline: normal 0.9s delay after a page change, or starts as the preloader lifts. */
export function introTimeline(vars = {}) {
  const tl = gsap.timeline({ delay: isLite() ? 0.5 : 0.9, ...vars });
  if (introGate) {
    tl.pause();
    // skip timelines whose page was already torn down (e.g. React StrictMode's double mount)
    introGate.then((delay) => tl.parent && tl.delay(delay ?? (isLite() ? 0.05 : 0.35)).restart(true));
  }
  return tl;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
