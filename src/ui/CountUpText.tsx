import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { motion } from '@/theme';

type Props = {
  /** The number to end on. */
  value: number;
  /** Turns the number into text, e.g. `formatPercent`. */
  format: (value: number) => string;
  /** Use a tabular type token (`rate`, `hero`) so the digits don't jiggle while they change. */
  style?: StyleProp<TextStyle>;
};

/** Ease-out cubic: fast at first, settling gently on the final value. */
function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/**
 * A number that counts up from 0 to `value` when it first shows (and again if `value` changes).
 * Screen readers always hear the final value. Shows the final value at once with "reduce motion" on.
 */
export function CountUpText({ value, format, style }: Props) {
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, (now - start) / motion.countUp);
      setProgress(easeOut(next));
      if (next < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);

  const shown = reduceMotion ? value : value * progress;
  return (
    <Text style={style} accessibilityLabel={format(value)}>
      {format(shown)}
    </Text>
  );
}
