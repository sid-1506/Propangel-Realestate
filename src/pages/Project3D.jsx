import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { TLink } from '../components/Transition';
import { afterIntro, prefersReducedMotion } from '../lib/gsap';
import { isLite } from '../lib/device';
import { projects } from '../data/site';
import { has3D, models } from '../data/models';
import { createViewer } from '../three/Viewer';
import NotFound from './NotFound';

const BG = '#efeae2'; // the page's own colour: the ground fades into it

export default function Project3D() {
  const { slug } = useParams();
  const p = projects.find((x) => x.slug === slug);
  if (!p || !has3D(slug)) return <NotFound />;
  return <Model p={p} key={slug} />;
}

function Model({ p }) {
  const host = useRef(null);
  const needle = useRef(null);
  const marks = useRef([]);
  const viewer = useRef(null);
  const [model, setModel] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | failed
  const [view, setView] = useState(null);
  const hint = useRef(null);
  const [near, setNear] = useState(false);
  const [round, setRound] = useState(0); // goes up when the model has to be built again
  const places = p.nearby?.flatMap((g) => g.items) || [];

  useEffect(() => {
    document.title = `${p.name} in 3D | PropAngel`;
  }, [p]);

  useEffect(() => {
    let off = false;
    models[p.slug]()
      .then((m) => !off && setModel(m))
      .catch(() => !off && setState('failed'));
    return () => (off = true);
  }, [p]);

  useEffect(() => {
    if (!model) return;
    let off = false;
    let v = null;
    let undo = null;
    try {
      v = createViewer({
        host: host.current,
        model,
        bg: BG,
        lite: isLite(),
        still: prefersReducedMotion(),
        labels: model.labels.map((l, i) => ({ ...l, el: marks.current[i] })),
        compass: needle.current,
        // straight on the element: the first touch must not cost a re-render
        onTouch: () => hint.current?.classList.add('is-off'),
        onLost: () => {
          // a phone may take the graphics memory back while the page is in the background: build again on return
          if (off) return;
          if (round > 1) return setState('failed');
          setState('loading');
          const again = () => {
            if (document.hidden) return;
            document.removeEventListener('visibilitychange', again);
            if (!off) setRound((r) => r + 1);
          };
          document.addEventListener('visibilitychange', again);
          undo = () => document.removeEventListener('visibilitychange', again);
          again();
        },
      });
    } catch {
      queueMicrotask(() => !off && setState('failed')); // no WebGL on this device
      return () => (off = true);
    }
    viewer.current = v;
    if (import.meta.env.DEV) window.__v3d = v; // for measuring while developing
    v.ready
      .then((ok) => {
        if (!ok || off) return;
        setState('ready');
        setView(model.views[0].id);
        // come round to the first view once the page can be seen
        afterIntro().then(() => setTimeout(() => !off && v.open(), 450));
      })
      .catch(() => !off && setState('failed'));
    return () => {
      off = true;
      undo?.();
      viewer.current = null;
      v.dispose();
    };
  }, [model, round]);

  const show = (id) => {
    setView(id);
    viewer.current?.go(id);
  };

  return (
    <div className={`page v3d is-${state}`}>
      <div className="v3d__head">
        <div>
          <TLink to={`/projects/${p.slug}`} title={p.name} className="v3d__back">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
            Project details
          </TLink>
          <h1 className="v3d__title">
            {p.name} <span>in 3D</span>
          </h1>
          <p className="v3d__sub">
            {model?.summary && `${model.summary} · `}
            {p.location}
          </p>
        </div>
      </div>

      <div className="v3d__stage" data-lenis-prevent>
        <div ref={host} className="v3d__gl" role="img" aria-label={`3D model of ${p.name}. Drag to turn it, pinch or scroll to zoom.`} />

        <div className="v3d__marks" aria-hidden="true">
          {model?.labels.map((l, i) => (
            <span key={l.text} className="v3d__mark" ref={(el) => (marks.current[i] = el)}>
              <b>{l.text}</b>
            </span>
          ))}
        </div>

        <div className="v3d__compass" aria-hidden="true">
          <em>N</em>
          <i ref={needle}>
            <svg viewBox="0 0 12 12"><path d="M6 1 10 10H2z" /></svg>
          </i>
        </div>

        {places.length > 0 && (
          <button className={`v3d__near ${near ? 'is-on' : ''}`} onClick={() => setNear((n) => !n)} aria-expanded={near}>
            What’s nearby
          </button>
        )}
        {near && (
          <div className="v3d__places">
            <h2>From {p.name}</h2>
            <ul>
              {places.map(([name, time]) => (
                <li key={name}>
                  <span>{name}</span>
                  <b>{time}</b>
                </li>
              ))}
            </ul>
            <p>Travel times as given by the developer.</p>
          </div>
        )}

        {state === 'loading' && (
          <p className="v3d__wait" role="status">
            <i />
            Building the model
          </p>
        )}
        {state === 'failed' && (
          <div className="v3d__wait v3d__wait--failed" role="status">
            <p>This device could not open the 3D view.</p>
            <TLink to={`/projects/${p.slug}`} title={p.name} className="v3d__chip is-on">
              See the project’s pictures
            </TLink>
          </div>
        )}

        <p ref={hint} className={`v3d__hint ${state !== 'ready' ? 'is-off' : ''}`} aria-hidden="true">
          {isLite() ? 'Drag to turn · Pinch to zoom · Two fingers to move' : 'Drag to turn · Scroll to zoom · Right-drag to move'}
        </p>
      </div>

      <div className="v3d__foot">
        <div className="v3d__views" role="group" aria-label="Views">
          {model?.views.map((x) => (
            <button key={x.id} className={`v3d__chip ${view === x.id ? 'is-on' : ''}`} onClick={() => show(x.id)} disabled={state !== 'ready'}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="v3d__note">
          Artist’s impression, modelled from the site plan, floor plan and elevations of {p.developer}. Sizes are approximate. MahaRERA {p.rera[0]}
        </p>
      </div>
    </div>
  );
}
