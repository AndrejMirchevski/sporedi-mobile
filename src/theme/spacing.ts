/** Spacing on a 4px grid. Tight inside a group, looser between groups. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** Empty and error states. */
  xxxl: 48,
} as const;

/**
 * One radius family on the same 4px grid. Circles (avatars, dots) use `size / 2` instead.
 * An inner radius is never larger than the radius around it.
 */
export const radius = {
  /** Fact chips, badges, bar ends, skeleton lines. */
  sm: 4,
  /** Controls: buttons, inputs, selects, tappable chips, rows. */
  md: 8,
  /** Containers: cards, the hero, sheets, the compare bar. */
  lg: 12,
} as const;

/** Width of every edge line (cards, inputs, separators). */
export const borderWidth = 1;
