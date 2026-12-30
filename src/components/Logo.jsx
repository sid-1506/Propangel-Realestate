import { MARK, WORD } from '../data/logo-paths';

/** The PropAngel logo (mark + wordmark). It fills with `currentColor`; set the size in CSS. */
export default function Logo({ className = '' }) {
  return (
    <svg className={`brand ${className}`} viewBox="302 436 3524 700" aria-hidden="true">
      <g fill="currentColor" transform="translate(0 1504) scale(1 -1)">
        <path d={MARK} />
        <path d={WORD} />
      </g>
    </svg>
  );
}
