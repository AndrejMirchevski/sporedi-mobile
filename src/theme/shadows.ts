import { colors } from './colors';

/**
 * One shadow, only for layers that float over scrolling content (bottom sheets, the compare bar).
 * Everything that sits in the page uses a 1px `border` edge instead.
 * Android draws `elevation` only on a view that has a background colour.
 */
export const shadows = {
  floating: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
} as const;
