import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, motion, radius, spacing } from '@/theme';

/** Number of placeholder cards: enough to fill a phone screen. */
const CARD_COUNT = 3;
const AVATAR = 44;
const LINE = 14;
const CHIP = 22;
const CHIP_WIDTH = 64;
const RATE_WIDTH = 72;
const RATE_HEIGHT = 28;

/** One grey card shaped like an offer card. */
function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatar} />
        <View style={styles.lines}>
          <View style={[styles.line, styles.wide]} />
          <View style={[styles.line, styles.narrow]} />
        </View>
        <View style={styles.rate} />
      </View>
      <View style={styles.row}>
        <View style={styles.chip} />
        <View style={styles.chip} />
        <View style={styles.chip} />
      </View>
    </View>
  );
}

type Props = {
  /** Adds the screen's side padding. Use when not inside an already padded list. */
  inset?: boolean;
};

/**
 * Placeholder offer cards while a list loads: shows the layout that is coming, not just a spinner.
 * They pulse gently (the only looping motion in the app) and hold still with "reduce motion".
 */
export function Loading({ inset = false }: Props) {
  const t = useStrings();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return undefined;
    opacity.value = withRepeat(
      withTiming(motion.pulseOpacity, { duration: motion.pulse, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    return () => cancelAnimation(opacity);
  }, [reduceMotion, opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[styles.wrap, inset && styles.inset, pulse]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t.ui.loading}
    >
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.md, paddingTop: spacing.sm },
  inset: { padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, backgroundColor: colors.skeleton },
  lines: { flex: 1, gap: spacing.sm },
  line: { height: LINE, borderRadius: radius.sm, backgroundColor: colors.skeleton },
  wide: { width: '85%' },
  narrow: { width: '55%' },
  rate: { width: RATE_WIDTH, height: RATE_HEIGHT, borderRadius: radius.sm, backgroundColor: colors.skeleton },
  chip: { width: CHIP_WIDTH, height: CHIP, borderRadius: radius.sm, backgroundColor: colors.skeleton },
});
