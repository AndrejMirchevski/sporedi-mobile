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
} as const;
