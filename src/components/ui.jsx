import { TLink } from './Transition';

export const Arrow = ({ dir = 'up-right' }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className={`arrow arrow--${dir}`}>
    <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CubeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3 4.5 7.2v9.1L12 21l7.5-4.7V7.2zM4.5 7.2 12 11.6l7.5-4.4M12 11.6V21" />
  </svg>
);

/** Pill button with a round arrow badge. Internal routes use the page transition. */
export function PillButton({ to, href, children, variant = 'dark', title, ...rest }) {
  const cls = `pill pill--${variant}`;
  const inner = (
    <>
      <span className="pill__text">{children}</span>
      <span className="pill__icon">
        <Arrow />
      </span>
    </>
  );
  if (to)
    return (
      <TLink to={to} title={title} className={cls} {...rest}>
        {inner}
      </TLink>
    );
  return (
    <a href={href} className={cls} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" {...rest}>
      {inner}
    </a>
  );
}

export const Eyebrow = ({ children, light }) => (
  <p className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>
    {children}
  </p>
);

export function Marquee({ items, dark }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee ${dark ? 'marquee--dark' : ''}`} aria-label={items.join(', ')}>
      <div className="marquee__track">
        {[0, 1].map((k) => (
          <div className="marquee__group" key={k} aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="marquee__item">
                {t}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
    />
  </svg>
);
