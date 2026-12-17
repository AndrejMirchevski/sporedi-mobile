/**
 * App colours, taken from the CSS of https://www.nbrm.mk (bundle.min.css).
 * Navy and gold are the brand; tints and neutrals around them are tuned so every text pair passes WCAG AA.
 * Gold (`accent`) is for fills and marks only; use `accentDark` for gold text or graphics on light surfaces.
 */
export const colors = {
  /** NBRM navy: header, active tab, main buttons. */
  primary: '#002F6A',
  /** Headings (h1-h3 on nbrm.mk); pressed state of navy. */
  primaryDark: '#012452',
  /** Light end of the nbrm.mk hero gradient; focus ring. */
  primaryLight: '#1152AF',
  /** NBRM gold: the header line and the best-offer mark. Not for text on light surfaces. */
  accent: '#D1AC66',
  /** Darker gold for gold text, icons and chart bars on light surfaces (4.8:1 on `background`). */
  accentDark: '#856628',
  /** Pale gold fill behind the best value (e.g. in the compare table). */
  accentSoft: '#F8F0DF',
  /** Screen background (pale blue-grey). */
  background: '#F0F3F8',
  /** Cards, sheets, inputs. */
  surface: '#FFFFFF',
  /** Body text. */
  text: '#1A2342',
  /** Secondary text: a navy-tinted grey, 5:1 or more on every light fill. */
  textMuted: '#596275',
  /** Card edges and separators. */
  border: '#DCE2EB',
  /** Outlines of inputs and selects: 3:1 on `surface` and `background`, as WCAG asks for control edges. */
  borderStrong: '#7D879A',
  /** Text links. */
  link: '#1152AF',
  /** Positive values, rising rates. */
  success: '#2E7D32',
  /** Pale green fill behind success text. */
  successSoft: '#EEF7EF',
  /** Errors, falling rates. */
  danger: '#C62828',
  /** Text and icons on navy fills. */
  onPrimary: '#FFFFFF',
  /** Secondary text on navy fills. */
  onPrimaryMuted: 'rgba(255, 255, 255, 0.78)',
  /** White at low opacity: separators on navy fills. */
  onPrimarySoft: 'rgba(255, 255, 255, 0.14)',
  /** Pale navy fill: fact chips, pressed state of white surfaces. */
  primarySoft: '#E3EAF5',
  /** Card background while an offer is selected for comparison. */
  selectedBg: '#EAF1FB',
  /** Dimmed backdrop behind bottom sheets. */
  overlay: 'rgba(1, 36, 82, 0.5)',
  /** Shadow tint for floating layers (navy, never black). */
  shadow: '#012452',
  /** Bank avatar backgrounds; white initials stay readable on each. */
  avatarPalette: ['#002F6A', '#1152AF', '#00695C', '#6A4C93', '#8C6D2C', '#37474F'],
  /** Light gold, the highlight of the gold header line. */
  accentLight: '#EBD3A0',
  /** Mid navy, for the header gradient. */
  primaryMid: '#0A3F86',
  /** Skeleton placeholders while data loads. */
  skeleton: '#E4E9F1',
} as const;

/** Static gradients. Only the header and the gold line under it use them; everything else is flat. */
export const gradients = {
  /** Header background: navy to mid navy, like the nbrm.mk hero. */
  navy: [colors.primaryDark, colors.primaryMid],
  /** The thin gold line under the header (the coin in the NBRM logo). */
  gold: [colors.accent, colors.accentLight, colors.accent],
} as const;
