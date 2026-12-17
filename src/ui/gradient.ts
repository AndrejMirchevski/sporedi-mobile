/**
 * Builds CSS gradient strings for React Native's `backgroundImage` style
 * (native on the New Architecture, so no gradient library is needed).
 */

/** `linear-gradient(<angle>, a, b, c)` with evenly spaced stops. */
export function linearGradient(stops: readonly string[], angleDeg = 135): string {
  return `linear-gradient(${angleDeg}deg, ${stops.join(', ')})`;
}

/**
 * A horizontal gradient that repeats its stops twice across the layer, ending on the first stop.
 * A layer twice as wide as its frame can then slide left by one frame width and loop without a seam.
 */
export function periodicGradient(stops: readonly string[]): string {
  const count = stops.length;
  const parts: string[] = [];
  for (let period = 0; period < 2; period++) {
    stops.forEach((stop, index) => {
      const position = ((period + index / count) / 2) * 100;
      parts.push(`${stop} ${position.toFixed(2)}%`);
    });
  }
  parts.push(`${stops[0]} 100%`);
  return `linear-gradient(90deg, ${parts.join(', ')})`;
}
