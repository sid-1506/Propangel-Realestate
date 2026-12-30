import { Children, useEffect, useRef, useState } from 'react';

/*
 * A row you swipe sideways. It is the browser's own scrolling with snap points,
 * so on a phone it runs on the compositor and follows the finger exactly.
 */
export default function Rail({ children, label, className = '' }) {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const total = Children.count(children);

  useEffect(() => {
    const kids = Array.from(track.current.children);
    const seen = new Map();
    const io = new IntersectionObserver(
      (list) => {
        list.forEach((e) => seen.set(e.target, e.intersectionRatio));
        let best = 0;
        kids.forEach((k, i) => (seen.get(k) || 0) > (seen.get(kids[best]) || 0) + 0.01 && (best = i));
        setAt(best);
      },
      { root: track.current, threshold: [0, 0.25, 0.5, 0.75, 0.98] }
    );
    kids.forEach((k) => io.observe(k));
    return () => io.disconnect();
  }, [total]);

  const go = (by) => {
    const el = track.current;
    const next = el.children[Math.max(0, Math.min(total - 1, at + by))];
    el.scrollTo({ left: next.offsetLeft - el.children[0].offsetLeft, behavior: 'smooth' });
  };

  return (
    <div className={`rail ${className}`} role="group" aria-label={label}>
      <div className="rail__track" ref={track} tabIndex={0}>
        {children}
      </div>
      {total > 1 && (
        <div className="rail__bar">
          <span className="rail__count">
            {String(at + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <span className="rail__line" aria-hidden="true">
            <i style={{ transform: `scaleX(${(at + 1) / total})` }} />
          </span>
          <button className="rail__btn" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
          </button>
          <button className="rail__btn" onClick={() => go(1)} disabled={at === total - 1} aria-label="Next">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
