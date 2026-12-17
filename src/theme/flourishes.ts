/**
 * On/off switches for the small extra animations ("flourishes"). Each one is independent of the others.
 *
 * - To turn one off: set it to `false`. The app then behaves exactly as it did before that flourish was added.
 * - To remove one for good: every line of its code is tagged `FLOURISH(<name>)`, so
 *   `grep -rn "FLOURISH(coinFlip)" src` lists everything to delete, then delete its switch here.
 *
 * All of them are also skipped when the phone's "reduce motion" setting is on (haptics excepted: they are not motion).
 */
export type Flourish =
  'coinFlip' | 'goldLineDraw' | 'coinRefresh' | 'sortGlide' | 'compareFly' | 'calcFlash' | 'tabBounce' | 'haptics';

export const flourishes: Record<Flourish, boolean> = {
  /** Home intro: the NBRM coin flips once, like a coin toss, before the logo slides up. */
  coinFlip: true,
  /** Home intro: the hero's gold line draws itself outward from the centre at the end. */
  goldLineDraw: true,
  /** Pull-to-refresh on Home and the offer lists shows the gold coin turning instead of the stock spinner. */
  coinRefresh: true,
  /** Changing the sort (or filters) makes offer cards glide to their new places instead of jumping. */
  sortGlide: true,
  /** Long-pressing an offer to compare it: its bank logo arcs into the compare bar, whose counter pops. */
  compareFly: true,
  /** Calculator results flash pale gold when they change. */
  calcFlash: true,
  /** The icon of a newly opened tab bounces once as the tab bar's box lands on it. */
  tabBounce: true,
  /** Light vibration ticks: tab change, sort change, adding to and removing from the comparison. */
  haptics: true,
};
