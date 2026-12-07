/**
 * Motion tokens (plan Section 10.1).
 *
 * The same values exist as CSS variables in src/styles/globals.css for
 * CSS transitions. Components never define their own durations or easings.
 */

/** Seconds, as Motion expects. */
export const duration = {
  /** Press, colour change. */
  instant: 0.12,
  /** Hover, menu, chevron, fades. */
  fast: 0.2,
  /** Accordion, drawer, card image. */
  moderate: 0.3,
  /** Scroll reveal, hero text. */
  slow: 0.5,
  /** Large image reveal. Maximum. */
  slower: 0.7,
} as const;

type CubicBezier = [number, number, number, number];

export const ease = {
  enter: [0.2, 0, 0, 1] as CubicBezier,
  exit: [0.4, 0, 1, 1] as CubicBezier,
  move: [0.4, 0, 0.2, 1] as CubicBezier,
} as const;

export const distance = {
  /** Scroll-reveal rise in px. */
  revealDesktop: 16,
  revealPhone: 8,
  /** Products menu rise in px. */
  menu: 4,
} as const;

export const stagger = {
  /** Seconds between siblings. */
  step: 0.06,
  maxItemsDesktop: 6,
  maxItemsPhone: 3,
} as const;

/** Hero slider autoplay interval in milliseconds. Matches a 7 second billboard hold. */
export const HERO_AUTOPLAY_MS = 7000;

/** Viewport width from which desktop motion distances apply. */
export const DESKTOP_MOTION_QUERY = '(min-width: 1024px)';
