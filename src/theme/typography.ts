/**
 * Type scale on the platform font (San Francisco / Roboto). Three weights only: 400, 600, 700.
 * Components use these styles as they are; add a style here instead of overriding `fontWeight` in a component.
 */
export const typography = {
  /** Small caps label above a number. At most one per card. */
  overline: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  /** Meta, units, helper text. */
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  /** Chip and sort labels, short emphasised captions. */
  captionStrong: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  /** Tab bar labels: five fit side by side on a 320px phone. */
  tabLabel: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  /** Body text. Smallest size for reading. */
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  /** Row labels, button labels, emphasised body text. */
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  /** A number in a row or table: tabular figures so columns line up. */
  value: { fontSize: 15, lineHeight: 22, fontWeight: '600', fontVariant: ['tabular-nums'] },
  /** Card titles (bank name), section headings. */
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  /** Sheet titles, screen section titles. */
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.2 },
  /** Large screen title in the header. One per screen. */
  display: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.3 },
  /** The rate on an offer card. */
  rate: { fontSize: 28, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  /** The rate on a detail hero. One per screen. */
  hero: { fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: -0.6, fontVariant: ['tabular-nums'] },
} as const;
