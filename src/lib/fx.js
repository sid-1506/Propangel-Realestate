import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap';
import { isLite } from './device';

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
  if (isLite()) return liteFX(root);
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
    // the frame is what crosses the screen; a <picture> around the image has no height of its own
    const frame = el.parentElement.tagName === 'PICTURE' ? el.parentElement.parentElement : el.parentElement;
    gsap.fromTo(
      el,
      { yPercent: -amt },
      {
        yPercent: amt,
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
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

/**
 * The phone version. The same attributes get one gentle rise-and-fade each, played once by CSS on the
 * compositor. Nothing listens to scrolling, so nothing can hold a scroll frame up. The little parallax that
 * phones have is CSS as well: see "A little parallax for phones" in styles/projects.css.
 */
function liteFX(root) {
  const reduced = prefersReducedMotion();
  const fmt = (el, v) => (el.textContent = el.dataset.format === '1' ? Math.round(v).toLocaleString('en-IN') : Math.round(v));
  const counters = Array.from(root.querySelectorAll('[data-count]'));
  counters.forEach((el) => fmt(el, reduced ? Number(el.dataset.count) : 0));
  if (reduced) return undefined;

  const rise = [];
  root.querySelectorAll('[data-reveal], [data-fade], [data-clip], [data-line], [data-scrub-words]').forEach((el) => rise.push(el));
  root.querySelectorAll('[data-stagger]').forEach((el) => {
    Array.from(el.children).forEach((kid, i) => {
      kid.style.setProperty('--d', `${Math.min(i, 5) * 60}ms`);
      rise.push(kid);
    });
  });
  const tweens = [];
  const io = new IntersectionObserver(
    (list) =>
      list.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.dataset.count) {
          const o = { v: 0 };
          tweens.push(gsap.to(o, { v: Number(e.target.dataset.count), duration: 1.4, ease: 'power2.out', onUpdate: () => fmt(e.target, o.v) }));
        } else e.target.classList.add('fx-in');
      }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  rise.forEach((el) => {
    el.classList.add('fx');
    io.observe(el);
  });
  counters.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    tweens.forEach((t) => t.kill());
    rise.forEach((el) => el.classList.remove('fx', 'fx-in'));
  };
}

/**
 * Phones: the page starts with only its first screens laid out (content-visibility in projects.css), which gets
 * it on screen sooner. The rest is then prepared here, one section per idle moment, so that no layout work is
 * left for the time when somebody is scrolling.
 */
export function prepareSections(root) {
  if (!isLite()) return undefined;
  const idle = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 400 }) : (fn) => setTimeout(fn, 60);
  const queue = [...root.querySelectorAll(':scope > section'), document.querySelector('.footer')].filter(Boolean);
  let off = false;
  const next = () => {
    const el = !off && queue.shift();
    if (!el) return;
    el.style.contentVisibility = 'visible';
    void el.offsetHeight; // lay it out now, in this idle moment
    idle(next);
  };
  const t = setTimeout(() => idle(next), 500);
  return () => {
    off = true;
    clearTimeout(t);
  };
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
