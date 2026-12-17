/**
 * Motion tokens. Short, ease-out entrances; quick press feedback; very slow ambient drift.
 * Every animation is skipped when the phone's "reduce motion" setting is on.
 */
export const motion = {
  /** Press feedback (scale down) – must feel instant. */
  press: 120,
  /** Small UI changes: chips, toggles, bars appearing. */
  fast: 200,
  /** Cards and content entering the screen. */
  enter: 320,
  /** Count-up of a big number (rate, calculator result). */
  countUp: 650,
  /** Delay between cards of a list entering one after another. */
  stagger: 45,
  /** Only the first few cards are staggered; the rest enter together so the list never feels slow. */
  maxStaggered: 6,
  /** One full loop of the slow gradient drift on big coloured surfaces. */
  drift: 12000,
  /** One sweep of the skeleton shimmer. */
  shimmer: 1300,
  /** Scale of a pressed button or card. */
  pressScale: 0.97,
} as const;
