import { useEffect } from 'react';
import { useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '@/theme';

/**
 * A Reanimated value that grows from 0 to `target` when the component appears and glides to the
 * new target whenever it changes. With "reduce motion" on, it jumps straight to the target.
 */
export function useTimedValue(target: number) {
  const reduceMotion = useReducedMotion();
  const value = useSharedValue(reduceMotion ? target : 0);

  useEffect(() => {
    value.value = reduceMotion ? target : withTiming(target, { duration: motion.enter });
  }, [target, reduceMotion, value]);

  return value;
}
