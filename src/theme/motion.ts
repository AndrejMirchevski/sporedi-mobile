/**
 * Motion tokens. Every duration is between 150 and 250 ms; motion only explains a change the user caused.
 * Animate opacity and transform only. Every animation is skipped when the phone's "reduce motion" setting is on.
 */
export const motion = {
  /** Press feedback, chip and toggle changes. */
  fast: 150,
  /** Things changing in place: the compare bar appearing, bars moving to new values. */
  base: 200,
  /** Content appearing, sheets opening. */
  slow: 250,
  /** Scale of a pressed button or card. */
  pressScale: 0.98,
  /** One half-cycle of the skeleton pulse (the only loop, and only while loading). */
  pulse: 800,
  /** Opacity the skeleton pulses down to. */
  pulseOpacity: 0.55,
} as const;
