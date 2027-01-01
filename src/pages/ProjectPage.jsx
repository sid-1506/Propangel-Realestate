import { useCallback, useEffect, useRef, useState } from 'react';
import { Arrow, CubeIcon, PillButton, Eyebrow, WhatsAppIcon } from '../components/ui';
import { has3D, warm3D } from '../data/models';
import { TLink } from '../components/Transition';
import HeroPicture from '../components/HeroPicture';
import Rail from '../components/Rail';
import Lightbox from '../components/Lightbox';
import { usePageFX } from '../lib/usePageFX';
import { mediaOf, shot } from '../lib/media';
import { prefersReducedMotion, introTimeline } from '../lib/gsap';
import { isZooming } from '../lib/zoom';
import { company, whatsapp } from '../data/site';

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19.5h14" />
  </svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M6.6 4h2.7l1.5 4-2 1.5a11 11 0 0 0 5.7 5.7l1.5-2 4 1.5v2.7a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 6.2 2 2 0 0 1 6.6 4Z" />
  </svg>
);

/** The map is a heavy third-party page, so it loads only when somebody asks for it. */
function MapCard({ p }) {
  const [open, setOpen] = useState(false);
  const q = encodeURIComponent(p.mapQuery);
  return (
    <div className="pp-map">
      {open ? (
        <iframe title={`${p.name} on the map`} src={`https://maps.google.com/maps?q=${q}&t=m&z=15&output=embed&iwloc=near`} referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <button className="pp-map__open" onClick={() => setOpen(true)}>
          <span className="pp-map__pin" aria-hidden="true" />
          Show map
        </button>
      )}
    </div>
  );
}

/** Areas in the table carry their unit in the heading, so the figures stay on one line on a phone. */
const figure = (area) => area?.replace(/ sq\.ft$/, '');

/**
 * The top of the page. It is also laid out by itself, out of sight, when a project zooms open from its card:
 * that is how the card's picture knows where to land (see lib/zoom.js).
 */
export function ProjectHead({ p, actions }) {
  const brochure = mediaOf(p.slug).files[0];
  const askBrochure = whatsapp(`Hi PropAngel, please send me the brochure for ${p.name}.`);
  return (
    <header className="container pp-head">
      <div className="pp-hero" data-zoom-to>
        <HeroPicture slug={p.slug} alt={`${p.name} by ${p.developer}`} phoneSizes="64vw" sizes="(min-width: 1440px) 1330px, 94vw" priority />
        <span className="hs__tag">Artist’s impression</span>
        {has3D(p.slug) && (
          <TLink to={`/projects/${p.slug}/3d`} title={`${p.name} in 3D`} className="hs__3d hs__3d--tab" onPointerDown={() => warm3D(p.slug)}>
            <CubeIcon />
            View in 3D
          </TLink>
        )}
      </div>
      <div className="pp-head__in">
        <TLink to="/projects" title="Projects" className="pp-back">
          ← All projects
        </TLink>
        <h1 className="pp-title">{p.name}</h1>
        <p className="pp-by">
          by {p.developer} · {p.location}
        </p>
        {has3D(p.slug) && (
          <TLink to={`/projects/${p.slug}/3d`} title={`${p.name} in 3D`} className="pp-3d" onPointerDown={() => warm3D(p.slug)}>
            <span className="pp-3d__cube">
              <CubeIcon />
            </span>
            <span className="pp-3d__text">
              <b>View in 3D</b>
              <small>Turn it, zoom in, look around</small>
            </span>
            <span className="pp-3d__go">
              <Arrow />
            </span>
          </TLink>
        )}
        <div className="pp-price">
          <div>
            <span>{p.from ? `Starting ${p.fromNote || 'price'}` : 'Price'}</span>
            <b>{p.from || 'On request'}</b>
          </div>
          <div>
            <span>Homes</span>
            <b>{p.config}</b>
          </div>
        </div>
        <div className="pp-actions" ref={actions}>
          <PillButton href={p.enquire}>Enquire on WhatsApp</PillButton>
          {brochure ? (
            <a className="pp-dl" href={brochure.href} download>
              <DownloadIcon /> Brochure <small>{brochure.size}</small>
            </a>
          ) : (
            <a className="pp-dl" href={askBrochure} target="_blank" rel="noreferrer">
              <DownloadIcon /> Ask for brochure
            </a>
          )}
        </div>
        <p className="pp-rera">
          MahaRERA {p.reraNote || p.rera.join(' · ')}
          <br />
          PropAngel MahaRERA {company.rera}
        </p>
      </div>
    </header>
  );
}

/** Project page for the projects in data/projects.js. */
export default function ProjectPage({ p, next }) {
  const root = useRef(null);
  const actions = useRef(null);
  const { gallery, plans, files } = mediaOf(p.slug);
  const [viewer, setViewer] = useState(null); // { items, start }
  const [bar, setBar] = useState(false);
  const close = useCallback(() => setViewer(null), []);
  const brochure = files[0];
  const askBrochure = whatsapp(`Hi PropAngel, please send me the brochure for ${p.name}.`);
  const askPrice = whatsapp(`Hi PropAngel, please share the latest price of ${p.name}.`);
  const maps = p.mapsLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery)}`;
  const areaLabel = p.areaLabel || 'Carpet area';
  const hasTotal = p.units?.some((u) => u[2]);
  const unit = p.units?.some((u) => /sq\.ft$/.test(u[1])) && <small>sq.ft</small>;

  // somebody reading about a project that has a 3D model may well open it: have it ready
  useEffect(() => {
    if (!has3D(p.slug)) return;
    const t = setTimeout(() => warm3D(p.slug), 2500);
    return () => clearTimeout(t);
  }, [p.slug]);

  // the phone's action bar slides in once the buttons at the top have scrolled away
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(actions.current);
    return () => io.disconnect();
  }, []);

  usePageFX(root, () => {
    if (prefersReducedMotion()) return;
    const tl = introTimeline().from('.pp-head__in > *', { opacity: 0, y: 22, duration: 0.8, ease: 'power3.out', stagger: 0.07 });
    // opened from its card, the picture is already in place
    if (!isZooming()) tl.from('.pp-hero', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' }, 0.05);
  });

  return (
    <div ref={root} className="page pp">
      <ProjectHead p={p} actions={actions} />

      <section className="container pp-sec">
        <dl className="pp-facts" data-stagger>
          {p.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container pp-sec pp-two">
        <h2 className="h2" data-reveal>
          {p.tagline}
        </h2>
        <div className="stack-text">
          {p.overview.map((t, i) => (
            <p key={i} className={i === 0 ? 'lead' : ''} data-fade>
              {t}
            </p>
          ))}
          <ul className="checklist checklist--dark" data-stagger>
            {p.points.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pp-sec">
        <div className="container pp-sec__head">
          <h2 className="h2" data-reveal>
            Gallery
          </h2>
          <p>{gallery.length} pictures. Tap one to see it full screen.</p>
        </div>
        <Rail label={`${p.name} pictures`} className="rail--photos">
          {gallery.map((it, i) => (
            <button key={it.k} className="shot" onClick={() => setViewer({ items: gallery, start: i })} style={{ '--ar': Math.max(0.72, Math.min(1.78, it.w / it.h)) }}>
              <span className="shot__frame">
                <img {...shot(p.slug, it, '(max-width: 899px) 84vw, 900px')} alt={it.t} loading="lazy" />
              </span>
              <span className="shot__cap">
                {it.t}
                <small>{it.tag}</small>
              </span>
            </button>
          ))}
        </Rail>
      </section>

      {p.units && (
        <section className="container pp-sec pp-two">
          <div>
            <h2 className="h2" data-reveal>
              Homes and prices
            </h2>
            <p className="fineprint">{p.unitsNote}</p>
          </div>
          <div data-fade>
            <table className="pp-table">
              <thead>
                <tr>
                  <th>Home</th>
                  <th>
                    {areaLabel} {unit}
                  </th>
                  {hasTotal && (
                    <th>
                      Total area {unit}
                    </th>
                  )}
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {p.units.map(([type, carpet, total, price], i) => (
                  <tr key={type + i}>
                    <th scope="row">{type}</th>
                    <td>{figure(carpet)}</td>
                    {hasTotal && <td>{figure(total)}</td>}
                    <td>
                      {price || (
                        <a href={askPrice} target="_blank" rel="noreferrer">
                          Ask price
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="pp-sec">
        <div className="container pp-sec__head">
          <h2 className="h2" data-reveal>
            {plans.length > 1 ? 'Floor plans' : plans.length ? 'Layout plan' : 'Floor plans'}
          </h2>
          {plans.length ? (
            <p>Tap a plan to open it, tap again to zoom in.</p>
          ) : (
            <p>
              Floor plans are shared on request.{' '}
              <a className="link-underline" href={whatsapp(`Hi PropAngel, please send me the floor plans for ${p.name}.`)} target="_blank" rel="noreferrer">
                Ask on WhatsApp
              </a>
            </p>
          )}
        </div>
        {plans.length > 0 && (
          <Rail label={`${p.name} floor plans`} className="rail--plans">
            {plans.map((it, i) => (
              <button key={it.k} className="shot shot--plan" onClick={() => setViewer({ items: plans, start: i })}>
                <span className="shot__frame">
                  <img {...shot(p.slug, it, '(max-width: 899px) 84vw, 620px')} alt={`${p.name}, ${it.t}`} loading="lazy" />
                </span>
                <span className="shot__cap">{it.t}</span>
              </button>
            ))}
          </Rail>
        )}
      </section>

      <section className="section dark pp-dark">
        <div className="container pp-two">
          <div>
            <h2 className="h2" data-reveal>
              Amenities
            </h2>
          </div>
          <ul className="pp-amen" data-fade>
            {p.amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container pp-sec">
        <div className="pp-sec__head">
          <h2 className="h2" data-reveal>
            What’s nearby
          </h2>
          {p.nearby[0].items[0][1] && <p>Times and distances as given by the developer.</p>}
        </div>
        <div className="pp-near" data-stagger>
          {p.nearby.map((g) => (
            <div key={g.title}>
              <h3>{g.title}</h3>
              <ul>
                {g.items.map(([place, dist]) => (
                  <li key={place}>
                    <span>{place}</span>
                    {dist && <b>{dist}</b>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container pp-sec pp-two pp-two--map">
        <div>
          <Eyebrow>Address</Eyebrow>
          <p className="pp-addr">{p.address}</p>
          <a className="link-underline" href={maps} target="_blank" rel="noreferrer">
            Open in Google Maps
          </a>
        </div>
        <MapCard p={p} />
      </section>

      <section className="container pp-sec" id="downloads">
        <div className="pp-sec__head">
          <h2 className="h2" data-reveal>
            Downloads
          </h2>
        </div>
        <div className="pp-files" data-stagger>
          {files.map((f) => (
            <a key={f.href} className="pp-file" href={f.href} download>
              <span className="pp-file__icon">
                <DownloadIcon />
              </span>
              <span>
                <b>{f.label}</b>
                <small>
                  PDF · {f.pages} pages · {f.size}
                </small>
              </span>
            </a>
          ))}
          {!brochure && (
            <a className="pp-file" href={askBrochure} target="_blank" rel="noreferrer">
              <span className="pp-file__icon">
                <WhatsAppIcon />
              </span>
              <span>
                <b>Get the brochure</b>
                <small>We send it to you on WhatsApp</small>
              </span>
            </a>
          )}
        </div>
        <p className="fineprint pp-note">
          {p.disclaimer && <>{p.disclaimer} </>}
          Pictures are artist’s impressions or representational images. Areas, prices, amenities and timelines are as shared by the
          developer and can change without notice. Please check the project’s details on the MahaRERA website, maharera.maharashtra.gov.in,
          before you book. PropAngel is a real estate agent registered with MahaRERA, No. {company.rera}.
        </p>
      </section>

      <section className="section enquire-band">
        <div className="container enquire-band__inner">
          <h2 className="h1" data-reveal>
            Visit {p.name} with us
          </h2>
          <div className="btn-row">
            <PillButton href={whatsapp(`Hi PropAngel, I would like to book a site visit for ${p.name}.`)}>Book a site visit</PillButton>
            <a className="icon-link" href={company.phoneHref}>
              Call {company.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {next && (
        <TLink to={`/projects/${next.slug}`} title={next.name} className="container pp-next">
          <span className="pp-next__pic" data-zoom-from>{next.fresh && <HeroPicture slug={next.slug} alt="" phoneSizes="64vw" sizes="50vw" />}</span>
          <span className="pp-next__copy">
            <small>Next project</small>
            <strong>{next.name}</strong>
            <span>{next.location}</span>
          </span>
        </TLink>
      )}

      <div className={`pp-bar ${bar ? 'is-on' : ''}`} inert={!bar}>
        <a href={p.enquire} target="_blank" rel="noreferrer" className="pp-bar__main">
          <WhatsAppIcon /> WhatsApp
        </a>
        <a href={company.phoneHref}>
          <PhoneIcon /> Call
        </a>
        {brochure ? (
          <a href={brochure.href} download>
            <DownloadIcon /> Brochure
          </a>
        ) : (
          <a href={askBrochure} target="_blank" rel="noreferrer">
            <DownloadIcon /> Brochure
          </a>
        )}
      </div>

      {viewer && <Lightbox slug={p.slug} items={viewer.items} start={viewer.start} onClose={close} />}
    </div>
  );
}
