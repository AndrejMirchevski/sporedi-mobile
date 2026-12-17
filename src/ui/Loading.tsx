import { useEffect, useState } from 'react';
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
import { colors, motion, radius, spacing } from '@/theme';

import { linearGradient } from './gradient';

/** Number of placeholder cards: enough to fill a phone screen. */
const CARD_COUNT = 3;
const AVATAR = 44;
const LINE = 14;
const CHIP = 26;
const CHIP_WIDTH = 64;
const RATE_WIDTH = 72;
const RATE_HEIGHT = 28;
const SHINE = linearGradient([colors.clear, colors.skeletonShine, colors.clear], 90);

/** One grey card shaped like an offer card, with a light band sweeping across it. */
function SkeletonCard() {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || width === 0) return undefined;
    progress.value = withRepeat(
      withTiming(1, { duration: motion.shimmer, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
    return () => cancelAnimation(progress);
  }, [reduceMotion, width, progress]);

  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: (progress.value * 2 - 1) * width }] }));

  return (
    <View style={styles.card} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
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
      <Animated.View pointerEvents="none" style={[styles.shine, sweep]} />
    </View>
  );
}

type Props = {
  /** Adds the screen's side padding. Use when not inside an already padded list. */
  inset?: boolean;
};

/** Placeholder offer cards while a list loads: shows the layout that is coming, not just a spinner. */
export function Loading({ inset = false }: Props) {
  const t = useStrings();
  return (
    <View
      style={[styles.wrap, inset && styles.inset]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t.ui.loading}
    >
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.md, paddingTop: spacing.sm },
  inset: { padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, backgroundColor: colors.skeleton },
  lines: { flex: 1, gap: spacing.sm },
  line: { height: LINE, borderRadius: LINE / 2, backgroundColor: colors.skeleton },
  wide: { width: '85%' },
  narrow: { width: '55%' },
  rate: { width: RATE_WIDTH, height: RATE_HEIGHT, borderRadius: radius.sm, backgroundColor: colors.skeleton },
  chip: { width: CHIP_WIDTH, height: CHIP, borderRadius: CHIP / 2, backgroundColor: colors.skeleton },
  shine: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '100%', backgroundImage: SHINE },
});
