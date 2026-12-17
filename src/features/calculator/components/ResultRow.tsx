import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, radius, spacing, typography } from '@/theme';
import { flourishes } from '@/theme/flourishes';

type Props = {
  label: string;
  value: string;
  /** Larger, navy value for the main result. */
  strong?: boolean;
};

const FLASH_IN = { duration: motion.fast, easing: Easing.out(Easing.cubic) };
const FLASH_OUT = { duration: motion.flash - motion.fast, easing: Easing.inOut(Easing.cubic) };

/** One "label … value" line of a calculator result. */
export function ResultRow({ label, value, strong = false }: Props) {
  const reduceMotion = useReducedMotion();
  // FLOURISH(calcFlash): a pale gold wash behind the row each time its value changes (not on first show).
  const flash = useSharedValue(0);
  const lastValue = useRef(value);
  useEffect(() => {
    if (value !== lastValue.current && flourishes.calcFlash && !reduceMotion) {
      flash.value = withSequence(withTiming(1, FLASH_IN), withTiming(0, FLASH_OUT));
    }
    lastValue.current = value;
  }, [value, reduceMotion, flash]);
  const flashMotion = useAnimatedStyle(() => ({ opacity: flash.value }));

  return (
    <View style={styles.row}>
      <Animated.View style={[styles.flash, flashMotion]} pointerEvents="none" />
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  // FLOURISH(calcFlash): reaches a little past the row so the wash doesn't hug the text.
  flash: {
    position: 'absolute',
    top: -spacing.xs,
    bottom: -spacing.xs,
    left: -spacing.sm,
    right: -spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
  },
  label: { ...typography.body, color: colors.textMuted, flexShrink: 1 },
  value: { ...typography.value, color: colors.text, textAlign: 'right' },
  strong: { ...typography.subtitle, fontVariant: ['tabular-nums'], color: colors.primary },
});
