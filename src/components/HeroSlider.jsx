import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CubeIcon, PillButton } from './ui';
import { TLink } from './Transition';
import HeroPicture from './HeroPicture';
import { mediaOf } from '../lib/media';
import { afterIntro, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { company } from '../data/site';
import { has3D, warm3D } from '../data/models';

/*
 * The landing slideshow.
 *
 * How it stays smooth on a phone:
 *  - only `transform` changes, on the two slides that are on screen; the others are not rendered at all
 *  - automatic moves and the settle after a swipe are Web Animations, so the compositor thread runs them
 *    even while the main thread is busy
 *  - while a finger is down, positions are written at most once per frame and React never re-renders
 *  - the next photo is downloaded and decoded before the slide starts to move
 */
const HOLD = 5200; // how long each project stays before the next one
const DEPTH = 0.2; // the photo moves a little slower than its frame
const GLIDE = 'cubic-bezier(0.62, 0.02, 0.18, 1)';
const SETTLE = 'cubic-bezier(0.2, 0.9, 0.25, 1)';

const still = prefersReducedMotion();
const frameAt = (d) => `translate3d(${(d * 100).toFixed(3)}%, 0, 0)`;
const photoAt = (d) => `translate3d(${(-d * DEPTH * 100).toFixed(3)}%, 0, 0)`;

const Slide = memo(function Slide({ p, i, show, active, setRef, frameOf }) {
  return (
    <div className="hs__slide" ref={(el) => setRef(i, el)} inert={!active} style={{ backgroundColor: mediaOf(p.slug).hero.color }}>
      <TLink to={`/projects/${p.slug}`} title={p.name} className="hs__photo" draggable="false" aria-label={`${p.name} by ${p.developer}, ${p.location}`} frame={() => frameOf(i)}>
        {show && <HeroPicture slug={p.slug} alt="" sizes="(min-width: 1440px) 1400px, 96vw" priority={i === 0} loading="eager" />}
      </TLink>
    </div>
  );
});

export default function HeroSlider({ items }) {
  const n = items.length;
  const stage = useRef(null);
  const slides = useRef([]);
  const pos = useRef(0); // where the strip is, in slides; it keeps counting up so the loop has no end
  const run = useRef(null); // the animation in progress
  const alive = useRef(true);
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false); // the text fades in with every change, but not on arrival
  const [shown, setShown] = useState(() => new Set([0]));
  const [holds, setHolds] = useState({ intro: true, off: false, hidden: false, drag: false, focus: false, leaving: false, user: still });
  const paused = Object.values(holds).some(Boolean);
  const hold = useCallback((k, v) => setHolds((h) => (h[k] === v ? h : { ...h, [k]: v })), []);
  const setRef = useCallback((i, el) => (slides.current[i] = el), []);

  const wrap = useCallback((i) => ((i % n) + n) % n, [n]);
  const offset = useCallback((i, at) => wrap(i - at + n / 2) - n / 2, [n, wrap]);

  /** Put the strip at a position, with no animation. */
  const place = useCallback(
    (at) => {
      pos.current = at;
      slides.current.forEach((el, i) => {
        if (!el) return;
        const d = offset(i, at);
        const on = Math.abs(d) < 0.999;
        el.style.visibility = on ? 'visible' : 'hidden';
        if (!on) return;
        el.style.transform = frameAt(d);
        el.firstElementChild.style.transform = photoAt(d);
      });
    },
    [offset]
  );

  /** Stop a running animation exactly where it is on screen. */
  const freeze = useCallback(() => {
    const r = run.current;
    if (!r) return;
    run.current = null;
    const t = r.far ? 1 : (r.anims[0]?.effect.getComputedTiming().progress ?? 1);
    place(r.from + (r.to - r.from) * t);
    r.anims.forEach((a) => a.cancel());
  }, [place]);

  const slideTo = useCallback(
    (to, ms, easing) => {
      freeze();
      const from = pos.current;
      setIndex(wrap(to));
      if (from === to) return;
      setMoved(true);
      if (still) return place(to);
      // a jump of several projects is still one clean slide: the two pictures simply sit next to each other
      const far = Math.abs(to - from) > 1.5;
      const dir = Math.sign(to - from);
      const anims = [];
      slides.current.forEach((el, i) => {
        if (!el) return;
        let a = offset(i, from);
        let b = a - (to - from);
        if (far) {
          if (i === wrap(to)) [a, b] = [dir, 0];
          else if (i === wrap(from)) [a, b] = [0, -dir];
          else [a, b] = [2, 2];
        }
        const crosses = Math.min(a, b) < 0.999 && Math.max(a, b) > -0.999;
        el.style.visibility = crosses ? 'visible' : 'hidden';
        if (!crosses) return;
        const timing = { duration: ms, easing, fill: 'both' };
        anims.push(el.animate([{ transform: frameAt(a) }, { transform: frameAt(b) }], timing));
        anims.push(el.firstElementChild.animate([{ transform: photoAt(a) }, { transform: photoAt(b) }], timing));
      });
      const r = { from, to, anims, far };
      run.current = r;
      anims[0].onfinish = () => {
        if (run.current !== r) return;
        run.current = null;
        place(to);
        anims.forEach((x) => x.cancel());
      };
    },
    [freeze, offset, place, wrap]
  );

  /** Make sure a project's photo is downloaded and decoded; resolves anyway after a moment on a bad line. */
  const ready = useCallback((i) => {
    setShown((s) => (s.has(i) ? s : new Set(s).add(i)));
    return new Promise((done) => {
      const limit = setTimeout(done, 3500);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const img = slides.current[i]?.querySelector('img');
          (img ? img.decode() : Promise.resolve())
            .catch(() => {})
            .then(() => {
              clearTimeout(limit);
              done();
            });
        })
      );
    });
  }, []);

  const step = useCallback(
    async (by) => {
      const to = Math.round(run.current ? run.current.to : pos.current) + by;
      await ready(wrap(to));
      if (alive.current) slideTo(to, isLite() ? 900 : 1250, GLIDE);
    },
    [ready, slideTo, wrap]
  );

  const jump = useCallback(
    async (i) => {
      const now = Math.round(pos.current);
      const by = offset(i, now);
      if (!by) return;
      await ready(i);
      if (alive.current) slideTo(now + by, isLite() ? 900 : 1250, GLIDE);
    },
    [offset, ready, slideTo]
  );

  /**
   * The picture of a project, for the zoom that opens its page. The strip is brought to rest on that project
   * first and stays there, so the picture grows from where it lies, whole.
   */
  const frameOf = useCallback(
    (i) => {
      freeze();
      const at = Math.round(pos.current);
      place(at + offset(i, at));
      // at once, so that the card is already fading when the picture starts to move
      flushSync(() => {
        setIndex(i);
        hold('leaving', true);
      });
      return slides.current[i]?.firstElementChild;
    },
    [freeze, hold, offset, place]
  );

  useLayoutEffect(() => {
    alive.current = true;
    place(pos.current);
    return () => {
      alive.current = false;
      run.current?.anims.forEach((a) => a.cancel());
      run.current = null;
    };
  }, [place]);

  // fetch the neighbours once the current photo is in, so the network never competes with the first one
  useEffect(() => {
    let off = false;
    const img = slides.current[index]?.querySelector('img');
    (img ? img.decode().catch(() => {}) : Promise.resolve()).then(() => {
      if (off) return;
      setTimeout(() => !off && setShown((s) => new Set(s).add(wrap(index + 1)).add(wrap(index - 1))), 500);
    });
    return () => (off = true);
  }, [index, wrap]);

  // play only when somebody can see it
  useEffect(() => {
    let off = false;
    afterIntro().then(() => !off && hold('intro', false));
    const io = new IntersectionObserver(([e]) => hold('off', e.intersectionRatio < 0.35), { threshold: [0, 0.35, 0.7] });
    io.observe(stage.current);
    const vis = () => hold('hidden', document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => {
      off = true;
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [hold]);

  // swipe
  useEffect(() => {
    const el = stage.current;
    let g = null; // the gesture
    let raf = 0;
    const paint = () => {
      raf = 0;
      if (g?.live) place(g.base - (g.x - g.x0) / g.width);
    };
    const down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, v: 0, live: false, width: el.clientWidth };
    };
    const move = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0;
      if (!g.live) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y0)) return;
        g.live = true;
        g.x0 = e.clientX;
        freeze();
        g.base = pos.current;
        el.setPointerCapture(g.id);
        el.classList.add('is-dragging');
        hold('drag', true);
      }
      const dt = e.timeStamp - g.t;
      if (dt > 0) g.v = 0.6 * ((e.clientX - g.x) / dt) + 0.4 * g.v;
      g.x = e.clientX;
      g.t = e.timeStamp;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const up = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const { live, base, v } = g;
      g = null;
      if (!live) return;
      cancelAnimationFrame(raf);
      raf = 0;
      el.classList.remove('is-dragging');
      const start = Math.round(base);
      let to = Math.round(pos.current);
      if (to === start && Math.abs(v) > 0.25) to = start - Math.sign(v);
      to = Math.max(start - 1, Math.min(start + 1, to));
      const left = Math.abs(to - pos.current);
      slideTo(to, 320 + 380 * Math.min(1, left), SETTLE);
      hold('drag', false);
      // the click that follows a swipe must not open the project
      el.dataset.swiped = '1';
      setTimeout(() => delete el.dataset.swiped, 60);
    };
    const click = (e) => {
      if (!el.dataset.swiped) return;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true);
    };
  }, [freeze, hold, place, slideTo]);

  const p = items[index];
  const in3D = has3D(p.slug);
  // the 3D page is fetched as soon as its button shows, so a tap opens it without a wait
  useEffect(() => {
    if (in3D) warm3D(p.slug);
  }, [in3D, p.slug]);
  const strip = useMemo(
    () => items.map((it, i) => <Slide key={it.slug} p={it} i={i} show={shown.has(i)} active={i === index} setRef={setRef} frameOf={frameOf} />),
    [items, shown, index, setRef, frameOf]
  );

  return (
    <section className={`hs ${holds.leaving ? 'is-leaving' : ''}`} aria-roledescription="carousel" aria-label="Our projects">
      <div className="container hs__top">
        <h1 className="hs__title">Handpicked new homes in Mira Road</h1>
        <p className="hs__kicker">{n} projects · Site visits with PropAngel</p>
      </div>

      <div className={`container hs__body ${paused ? 'is-paused' : ''}`}>
        <div
          className="hs__stage"
          ref={stage}
          data-zoom-round
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
          }}
        >
          {strip}
          <span className="hs__tag">Artist’s impression</span>
          {in3D && (
            <TLink to={`/projects/${p.slug}/3d`} title={`${p.name} in 3D`} className="hs__3d hs__3d--tab" draggable="false">
              <CubeIcon />
              View in 3D
            </TLink>
          )}
        </div>

        <div className="hs__card" onFocus={(e) => e.target.matches(':focus-visible') && hold('focus', true)} onBlur={() => hold('focus', false)}>
          <div className="hs__segs">
            {items.map((it, i) => (
              <button key={it.slug} className={`hs__seg ${i === index ? 'is-on' : ''}`} onClick={() => jump(i)} aria-label={`Show ${it.name}`} aria-current={i === index}>
                <i>{i === index && !still && <b style={{ animationDuration: `${HOLD}ms` }} onAnimationEnd={() => step(1)} />}</i>
              </button>
            ))}
          </div>

          <div className={`hs__info ${moved ? 'is-new' : ''}`} key={p.slug} aria-live={paused ? 'polite' : 'off'}>
            <p className="hs__by">{p.developer}</p>
            <h2 className="hs__name">{p.name}</h2>
            <p className="hs__loc">{p.location}</p>
            <dl className="hs__facts">
              <div>
                <dt>Homes</dt>
                <dd>{p.config}</dd>
              </div>
              <div>
                <dt>{p.from ? 'Starting' : 'Price'}</dt>
                <dd>{p.from || 'On request'}</dd>
              </div>
            </dl>
            <p className="hs__rera">
              MahaRERA {p.rera[0]}
              {p.rera.length > 1 && ` +${p.rera.length - 1}`}
            </p>
          </div>

          <div className="hs__actions">
            <PillButton to={`/projects/${p.slug}`} title={p.name} frame={() => frameOf(index)}>
              View project
            </PillButton>
            {in3D && (
              <TLink to={`/projects/${p.slug}/3d`} title={`${p.name} in 3D`} className="hs__3d hs__3d--pill" aria-label={`View ${p.name} in 3D`}>
                <CubeIcon />
                <span>3D</span>
                <em>View in 3D</em>
              </TLink>
            )}
            <div className="hs__ctrl">
              <button onClick={() => step(-1)} aria-label="Previous project">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
              </button>
              {!still && (
                <button onClick={() => hold('user', !holds.user)} aria-label={holds.user ? 'Play slideshow' : 'Pause slideshow'}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">{holds.user ? <path d="M9 6.5v11l8.5-5.5z" /> : <path d="M9 7v10M15 7v10" />}</svg>
                </button>
              )}
              <button onClick={() => step(1)} aria-label="Next project">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <ul className="hs__trust">
          <li>PropAngel MahaRERA {company.rera}</li>
          <li>15+ years</li>
          <li>3,000+ brokers</li>
        </ul>
      </div>
    </section>
  );
}
