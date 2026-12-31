import { TLink } from './Transition';
import HeroPicture from './HeroPicture';
import { Arrow } from './ui';

/** A project in the list: its picture and just enough to decide whether to open it. */
export default function ProjectCard({ p }) {
  return (
    <TLink to={`/projects/${p.slug}`} title={p.name} className="pcard">
      <span className="pcard__frame" data-zoom-from>
        <HeroPicture slug={p.slug} alt={`${p.name} by ${p.developer}`} phoneSizes="64vw" sizes="(min-width: 1440px) 660px, 47vw" />
      </span>
      <div className="pcard__top">
        <div>
          <p className="pcard__by">{p.developer}</p>
          <h2>{p.name}</h2>
          <p className="pcard__loc">{p.location}</p>
        </div>
        <span className="round-btn">
          <Arrow />
        </span>
      </div>
      <div className="pcard__facts">
        <span>{p.config}</span>
        <b>{p.from ? `From ${p.from}` : 'Price on request'}</b>
      </div>
      <p className="pcard__rera">MahaRERA {p.rera.join(' · ')}</p>
    </TLink>
  );
}
