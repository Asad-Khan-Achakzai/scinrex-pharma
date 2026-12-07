import { cn } from '@/lib/utils/cn';

import { LOGO_ACCENT_PATHS, LOGO_HEIGHT, LOGO_PRIMARY_PATHS, LOGO_VIEWBOX, LOGO_WIDTH } from './logo-paths';

type LogoProps = {
  /** "color" for light surfaces, "reversed" for dark surfaces. */
  variant?: 'color' | 'reversed';
  /** Accessible name. Pass an empty string when the logo sits inside a labelled link. */
  title?: string;
  className?: string;
};

/**
 * The Scinrex Pharma wordmark as inline SVG, so it renders with the page and
 * costs no extra request. Size it with a height class; the width follows.
 */
export function Logo({ variant = 'color', title = 'Scinrex Pharma', className }: LogoProps) {
  const decorative = title === '';
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      className={cn('block h-9 w-auto', className)}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <g fill={variant === 'reversed' ? '#FFFFFF' : '#21409A'}>
        {LOGO_PRIMARY_PATHS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
      <g fill="#29ABE2">
        {LOGO_ACCENT_PATHS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
    </svg>
  );
}
