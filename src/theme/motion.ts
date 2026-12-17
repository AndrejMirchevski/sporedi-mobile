/**
 * Motion tokens. Every duration is between 150 and 250 ms; motion only explains a change the user caused.
 * Two exceptions: `page` (a full-width slide needs a little longer to read as smooth) and the Home intro,
 * which plays once per app launch (`intro*`, `shimmer`, `iconSpin`). `shimmer` is also the best-chip glint,
 * and `countUp` is the detail screen's big rate.
 * Animate opacity and transform only. Every animation is skipped when the phone's "reduce motion" setting is on.
 */
export const motion = {
  /** Press feedback, chip and toggle changes. */
  fast: 150,
  /** Things changing in place: the compare bar appearing, bars moving to new values. */
  base: 200,
  /** Content appearing, sheets opening. */
  slow: 250,
  /** Switching tabs: the page slides a full screen width and the tab bar's box moves with it. */
  page: 300,
  /** Scale of a pressed button or card. */
  pressScale: 0.98,
  /** One half-cycle of the skeleton pulse (the only loop, and only while loading). */
  pulse: 800,
  /** Opacity the skeleton pulses down to. */
  pulseOpacity: 0.55,
  /** Home intro: how long the logo rests in the middle of the navy screen before it moves. */
  introHold: 300,
  /** Home intro: the logo moving to its place while the navy panel slides up to the hero's edge. */
  introMove: 700,
  /** Home intro: the size the logo starts at, relative to its place in the hero. */
  introLogoScale: 1.3,
  /** After the intro: one gold sweep across each big Home button. */
  shimmer: 900,
  /** After the intro: one turn of the icon in each big Home button, with a small pop. */
  iconSpin: 600,
  /** Peak scale of that pop. */
  iconPopScale: 1.15,
  /** The big rate on a detail screen counting up from 0 to its value. */
  countUp: 800,
  /** FLOURISH(coinFlip): one full flip of the coin in the Home intro. */
  coinFlip: 700,
  /** FLOURISH(goldLineDraw): the hero's gold line drawing outward. */
  lineDraw: 450,
  /** FLOURISH(coinRefresh): one turn of the coin while refreshing (loops only while refreshing, like the skeleton). */
  coinTurn: 900,
  /** FLOURISH(compareFly): the bank logo's flight into the compare bar. */
  fly: 550,
  /** FLOURISH(calcFlash): the pale gold flash on a changed calculator result. */
  flash: 600,
  /** FLOURISH(compareFly) and FLOURISH(tabBounce): peak scale of the small pops. */
  popScale: 1.15,
} as const;
