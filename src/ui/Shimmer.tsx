import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { gradients, motion, radius as radii } from '@/theme';

import { linearGradient } from './gradient';

/** `tint` = pale gold over white (big Home buttons), `glint` = light gold over the gold best-offer chip. */
export type ShimmerTone = 'tint' | 'glint';

type Props = {
  /** The band sweeps once each time this turns true. */
  play: boolean;
  tone?: ShimmerTone;
  /** Corner radius of the parent, so the band is clipped to it. */
  radius?: number;
  /** Wait before the sweep, e.g. until a page has finished sliding in. */
  delay?: number;
};

/** Band width as a share of the parent's width. */
const BAND_SHARE = 0.6;
const SWEEP = { duration: motion.shimmer, easing: Easing.inOut(Easing.quad) };
const FILLS: Record<ShimmerTone, string> = {
  tint: linearGradient(gradients.shimmer, 90),
  glint: linearGradient(gradients.glint, 90),
};

/**
 * A soft band that crosses its parent once, left to right, behind the parent's content. Put it first inside
 * the parent. Decoration only: hidden from screen readers, and nothing moves with "reduce motion" on.
 */
export function Shimmer({ play, tone = 'tint', radius = radii.lg, delay = 0 }: Props) {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (!play || width === 0 || reduceMotion) return;
    sweep.value = 0;
    sweep.value = withDelay(delay, withTiming(1, SWEEP));
  }, [play, width, reduceMotion, delay, sweep]);

  const band = width * BAND_SHARE;
  const bandMotion = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(sweep.value, [0, 1], [-band, width]) }],
  }));

  return (
    <View
      style={[styles.clip, { borderRadius: radius }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Animated.View style={[styles.band, { width: band, backgroundImage: FILLS[tone] }, bandMotion]} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
