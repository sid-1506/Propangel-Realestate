import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap';

/**
 * Declarative scroll effects. Call inside a useGSAP() callback so everything
 * is cleaned up when the page unmounts.
 *
 *  data-parallax="12"      on an element inside an overflow-hidden frame: moves ±12% while it crosses the viewport
 *  data-speed="0.2"        moves the element itself at a different speed (positive = slower/upwards)
 *  data-reveal             headline: lines slide up from a mask
 *  data-fade               fades + rises in
 *  data-stagger            fades in direct children one after another
 *  data-clip               image frame opens from the bottom
 *  data-scrub-words        paragraph words light up while scrolling
 *  data-count="3000"       counts up (data-format="1" adds thousands separators)
 *  data-line               horizontal rule draws from left to right
 */
export function initScrollFX(scope) {
  const root = scope?.current ?? document;
  const q = (sel) => Array.from(root.querySelectorAll(sel));
  const reduced = prefersReducedMotion();

  q('[data-reveal]').forEach((el) => {
    if (reduced) return;
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        // give each line mask breathing room so descenders and the last glyph's overhang are never clipped
        self.masks?.forEach((m) => {
          m.style.padding = '0.04em 0.12em 0.16em';
          m.style.margin = '-0.04em -0.12em -0.16em';
        });
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.09,
          delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });

  q('[data-scrub-words]').forEach((el) => {
    if (reduced) return;
    SplitText.create(el, {
      type: 'words',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(
          self.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
          }
        );
      },
    });
  });

  q('[data-fade]').forEach((el) => {
    if (reduced) return;
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out',
      delay: Number(el.dataset.delay || 0),
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  q('[data-stagger]').forEach((el) => {
    if (reduced) return;
    gsap.from(el.children, {
      y: 36,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  q('[data-clip]').forEach((el) => {
    if (reduced) return;
    gsap.fromTo(
      el,
      { clipPath: 'inset(100% 0% 0% 0% round 28px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 28px)',
        duration: 1.5,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      }
    );
  });

  q('[data-parallax]').forEach((el) => {
    if (reduced) return;
    const amt = Number(el.dataset.parallax || 10);
    gsap.fromTo(
      el,
      { yPercent: -amt },
      {
        yPercent: amt,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  });

  q('[data-speed]').forEach((el) => {
    if (reduced) return;
    const speed = Number(el.dataset.speed || 0.2);
    gsap.to(el, {
      y: () => -speed * window.innerHeight * 0.5,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  q('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const fmt = el.dataset.format === '1';
    const render = (v) => (el.textContent = fmt ? Math.round(v).toLocaleString('en-IN') : Math.round(v));
    if (reduced) return render(to);
    const obj = { v: 0 };
    render(0);
    gsap.to(obj, {
      v: to,
      duration: 2.2,
      ease: 'power2.out',
      onUpdate: () => render(obj.v),
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  q('[data-line]').forEach((el) => {
    if (reduced) return;
    gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: 1, transformOrigin: 'left center', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
    );
  });
}

/** Refresh trigger positions once every image in the page has loaded. */
export function refreshWhenImagesLoad(container) {
  // Recalculate every scroll position whenever the page height really changes
  // (late images, web fonts, hot reload), so parallax and pins never work from stale offsets.
  let lastH = container.offsetHeight;
  let timer;
  const ro = new ResizeObserver(() => {
    const h = container.offsetHeight;
    if (Math.abs(h - lastH) < 2) return;
    lastH = h;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 150);
  });
  ro.observe(container);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  ScrollTrigger.refresh();
  return () => {
    clearTimeout(timer);
    ro.disconnect();
  };
}
