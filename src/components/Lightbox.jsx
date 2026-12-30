import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { shot } from '../lib/media';
import { getLenis } from '../lib/gsap';

/** Full-screen viewer for photos and floor plans: swipe between them, tap to zoom, Back or Esc to close. */
export default function Lightbox({ slug, items, start, onClose }) {
  const box = useRef(null);
  const track = useRef(null);
  const [at, setAt] = useState(start);
  const [zoom, setZoom] = useState(false);

  // the phone's Back button should close the viewer, not leave the page
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    if (!window.history.state?.viewer) window.history.pushState({ ...window.history.state, viewer: true }, '');
    window.addEventListener('popstate', onClose);
    return () => {
      mounted.current = false;
      window.removeEventListener('popstate', onClose);
      // closed with the button: take our own history entry away again
      setTimeout(() => !mounted.current && window.history.state?.viewer && window.history.back(), 0);
    };
  }, [onClose]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el.open) el.showModal();
    track.current.scrollLeft = start * track.current.clientWidth;
    getLenis()?.stop();
    document.documentElement.classList.add('is-locked');
    return () => {
      document.documentElement.classList.remove('is-locked');
      getLenis()?.start();
    };
  }, [start]);

  const go = useCallback(
    (i) => {
      const next = Math.max(0, Math.min(items.length - 1, i));
      track.current.scrollTo({ left: next * track.current.clientWidth, behavior: 'smooth' });
    },
    [items.length]
  );

  const onScroll = (e) => {
    if (zoom || e.target !== track.current) return;
    const i = Math.round(track.current.scrollLeft / track.current.clientWidth);
    if (i !== at) setAt(i);
  };

  const toggle = (e) => {
    const pane = e.currentTarget;
    const r = e.target.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    const on = !zoom;
    setZoom(on);
    if (on)
      requestAnimationFrame(() => {
        pane.scrollLeft = pane.scrollWidth * fx - pane.clientWidth / 2;
        pane.scrollTop = pane.scrollHeight * fy - pane.clientHeight / 2;
      });
  };

  return (
    <dialog
      ref={box}
      className="lb"
      aria-label="Picture viewer"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(at + 1);
        if (e.key === 'ArrowLeft') go(at - 1);
      }}
    >
      <div className={`lb__track ${zoom ? 'is-zoomed' : ''}`} ref={track} onScroll={onScroll}>
        {items.map((it, i) => (
          <figure key={it.k} className={`lb__pane ${zoom && i === at ? 'is-zoomed' : ''}`} onClick={toggle}>
            {Math.abs(i - at) < 2 && <img {...shot(slug, it, zoom && i === at ? '250vw' : '100vw')} alt={it.t} style={{ '--ar': it.w / it.h }} />}
          </figure>
        ))}
      </div>
      <div className="lb__bar">
        <p>
          <b>{items[at].t}</b>
          <span>
            {at + 1} / {items.length}
            {items[at].tag ? ` · ${items[at].tag}` : ''}
          </span>
        </p>
        <button onClick={() => go(at - 1)} disabled={at === 0 || zoom} aria-label="Previous">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
        </button>
        <button onClick={() => go(at + 1)} disabled={at === items.length - 1 || zoom} aria-label="Next">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
        </button>
      </div>
      <button className="lb__close" onClick={onClose} aria-label="Close" autoFocus>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
      </button>
    </dialog>
  );
}
