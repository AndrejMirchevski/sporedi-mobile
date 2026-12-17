import { useEffect } from 'react';
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '@/theme';

const TIMING = { duration: motion.slow, easing: Easing.out(Easing.cubic) };

/**
 * A Reanimated value that grows from 0 to `target` when the component appears and glides to the
 * new target whenever it changes. With "reduce motion" on, it jumps straight to the target.
 */
export function useTimedValue(target: number) {
  const reduceMotion = useReducedMotion();
  const value = useSharedValue(reduceMotion ? target : 0);

  useEffect(() => {
    value.value = reduceMotion ? target : withTiming(target, TIMING);
  }, [target, reduceMotion, value]);

  return value;
}
