/**
 * Builds CSS gradient strings for React Native's `backgroundImage` style
 * (native on the New Architecture, so no gradient library is needed).
 */

/** `linear-gradient(<angle>, a, b, c)` with evenly spaced stops. */
export function linearGradient(stops: readonly string[], angleDeg = 135): string {
  return `linear-gradient(${angleDeg}deg, ${stops.join(', ')})`;
}
