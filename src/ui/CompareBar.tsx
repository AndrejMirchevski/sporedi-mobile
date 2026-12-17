import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, motion, radius, shadows, spacing, typography } from '@/theme';
import { flourishes } from '@/theme/flourishes';

import { PressableScale } from './PressableScale';

type Props = {
  /** Number of offers picked for comparison; the bar is hidden at 0. */
  count: number;
  onPress: () => void;
  /** Clears the selection (the ✕ button). */
  onClear: () => void;
};

const ICON_SIZE = 20;
const MIN_TOUCH = 48;
const POP_UP = { duration: motion.fast, easing: Easing.out(Easing.cubic) };
const POP_DOWN = { duration: motion.base, easing: Easing.inOut(Easing.cubic) };

/** Floating navy bar under an offers list: "Избрани 2/3 · Спореди". Tapping it opens the compare screen. */
export function CompareBar({ count, onPress, onClear }: Props) {
  const t = useStrings();
  const reduceMotion = useReducedMotion();
  // FLOURISH(compareFly): the counter pops when an offer is added, timed for the flying logo to land.
  const pop = useSharedValue(1);
  const lastCount = useRef(count);
  useEffect(() => {
    if (count > lastCount.current && flourishes.compareFly && !reduceMotion) {
      pop.value = withDelay(motion.fly, withSequence(withTiming(motion.popScale, POP_UP), withTiming(1, POP_DOWN)));
    }
    lastCount.current = count;
  }, [count, reduceMotion, pop]);
  const popMotion = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  if (count === 0) return null;

  const label = t.compare.selectedBar(count);

  return (
    <Animated.View entering={FadeIn.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={styles.wrap}>
      <View style={styles.bar}>
        <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.main}>
          <Ionicons name="git-compare-outline" size={ICON_SIZE} color={colors.onPrimary} />
          <Animated.Text style={[styles.label, popMotion]}>{label}</Animated.Text>
          <Ionicons name="chevron-forward" size={ICON_SIZE} color={colors.onPrimaryMuted} />
        </PressableScale>
        <View style={styles.divider} />
        <PressableScale
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={t.compare.cancelSelection}
          style={styles.close}
        >
          <Ionicons name="close" size={ICON_SIZE} color={colors.onPrimary} />
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    ...shadows.floating,
  },
  main: {
    flex: 1,
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  label: { ...typography.bodyStrong, flex: 1, color: colors.onPrimary },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: colors.onPrimarySoft },
  close: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
