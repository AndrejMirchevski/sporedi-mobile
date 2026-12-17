/**
 * App colours, taken from the CSS of https://www.nbrm.mk (bundle.min.css).
 * Gold (`accent`) is for fills, icons and badges only; use `accentDark` for gold text.
 */
export const colors = {
  /** NBRM navy: header, active tab, main buttons. */
  primary: '#002F6A',
  /** Headings (h1-h3 on nbrm.mk). */
  primaryDark: '#012452',
  /** Light end of the nbrm.mk hero gradient. */
  primaryLight: '#1152AF',
  /** NBRM gold: fills, icons, badges. Not for text. */
  accent: '#D1AC66',
  /** Darker gold for the rare gold text. */
  accentDark: '#AD9D68',
  /** Screen background (pale blue-grey). */
  background: '#F0F3F8',
  /** Cards. */
  surface: '#FFFFFF',
  /** Body text. */
  text: '#1A2342',
  /** Secondary text. nbrm.mk grey #727272, darkened to reach 4.5:1 on `background`. */
  textMuted: '#6B6B6B',
  /** Separators and card borders. */
  border: '#EBEFF5',
  /** Text links. */
  link: '#1E6EDF',
  /** Best offer. */
  success: '#2E7D32',
  /** Errors. */
  danger: '#C62828',
  /** Text and icons on navy or other dark fills. */
  onPrimary: '#FFFFFF',
  /** Pale navy fill: default chips, inactive sort chips. */
  primarySoft: '#E3EAF5',
  /** Very light blue card background while an offer is selected for comparison. */
  selectedBg: '#EAF1FB',
  /** Pale green fill behind success chips. */
  successSoft: '#E5F2E6',
  /** Dimmed backdrop behind bottom sheets. */
  overlay: 'rgba(1, 36, 82, 0.5)',
  /** Card shadows (navy-tinted, like nbrm.mk). */
  shadow: '#012452',
  /** Bank avatar backgrounds; white initials must stay readable on each. */
  avatarPalette: ['#002F6A', '#1152AF', '#00695C', '#6A4C93', '#8C6D2C', '#37474F'],
  /** Light gold, the highlight of the gold gradient (the coin in the NBRM logo). */
  accentLight: '#EBD3A0',
  /** Mid navy between `primary` and `primaryLight`, for gradient stops. */
  primaryMid: '#0A3F86',
  /** Skeleton placeholders while data loads. */
  skeleton: '#E4E9F1',
  /** Highlight that sweeps across skeleton placeholders. */
  skeletonShine: '#F4F7FB',
  /** White at low opacity: glass-like fills on navy (header buttons, hero chips). */
  onPrimarySoft: 'rgba(255, 255, 255, 0.14)',
  /** Secondary text on navy fills. */
  onPrimaryMuted: 'rgba(255, 255, 255, 0.78)',
  /** Soft white glow laid over gradients for depth. */
  sheen: 'rgba(255, 255, 255, 0.12)',
  /** Fully transparent end of `sheen`. */
  clear: 'rgba(255, 255, 255, 0)',
} as const;

/**
 * Colour stops for gradients on big surfaces (header, buttons, hero cards, bars).
 * nbrm.mk uses a navy → blue hero gradient; gold is the logo coin.
 * A gradient that drifts repeats its stops, so keep these as an A, B, A pattern.
 */
export const gradients = {
  /** Header, primary buttons, compare bar. */
  navy: [colors.primaryDark, colors.primaryLight, colors.primaryDark],
  /** Offer hero cards: a little lighter, so white text and gold accents pop. */
  hero: [colors.primary, colors.primaryLight, colors.primaryMid],
  /** Gold line under the header, best-offer accents. */
  gold: [colors.accentDark, colors.accentLight, colors.accent],
} as const;
