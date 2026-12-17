import { colors } from './colors';

/** Navy-tinted shadows (like nbrm.mk). Android draws `elevation` only on a view that has a background colour. */
export const shadows = {
  /** Input fields and selects: just lifts them off the page. */
  field: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  /** Offer cards. */
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  /** Coloured surfaces that float: primary button, hero card, compare bar. */
  raised: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  /** Bars fixed to the bottom edge (footer, tab bar): shadow points up. */
  bottomBar: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
} as const;
