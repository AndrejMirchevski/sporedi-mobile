import { useEffect, useRef, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { motion } from '@/theme';

type Props = {
  value: number;
  /** Turns the number into text, e.g. `formatPercent`. */
  format: (value: number) => string;
  style?: StyleProp<TextStyle>;
};

/**
 * A number that counts up to its value (ease-out), like an odometer, and counts again when it changes.
 * Screen readers always hear the final value; with "reduce motion" the final value shows at once.
 */
export function CountUp({ value, format, style }: Props) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const from = current.current;
    const start = Date.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / motion.countUp);
      const eased = 1 - (1 - t) ** 3;
      current.current = from + (value - from) * eased;
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);

  return (
    <Text style={style} accessibilityLabel={format(value)}>
      {format(reduceMotion ? value : shown)}
    </Text>
  );
}
