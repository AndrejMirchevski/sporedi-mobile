import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion } from '@/theme';

import { linearGradient, periodicGradient } from './gradient';

type Props = {
  /** Colour stops, e.g. `gradients.navy`. Repeat the first colour last for a calm loop. */
  stops: readonly string[];
  /** Slowly slides the colours sideways. Off for small elements; always off with "reduce motion" and off-screen. Needs a navigation screen around it. */
  animated?: boolean;
  /** Adds a soft white glow from the top-left corner, for depth on big surfaces. */
  sheen?: boolean;
  /** Frame style: size, radius, padding. Content is clipped to the radius. */
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

const SHEEN = linearGradient([colors.sheen, colors.clear], 160);

/**
 * A surface filled with a gradient instead of one flat colour (header, buttons, hero cards).
 * The colour layer is twice as wide as the frame and drifts one frame width per loop, so it never jumps.
 */
export function GradientFill({ stops, animated = true, sheen = false, style, children }: Props) {
  const reduceMotion = useReducedMotion();
  // Tabs stay mounted: only the screen in front keeps its colours moving.
  const focused = useIsFocused();
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);
  const moving = animated && focused && !reduceMotion && width > 0;

  useEffect(() => {
    if (!moving) return undefined;
    progress.value = 0;
    progress.value = withRepeat(withTiming(1, { duration: motion.drift, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(progress);
  }, [moving, progress]);

  const layerMotion = useAnimatedStyle(() => ({ transform: [{ translateX: -progress.value * width }] }));

  return (
    <View style={[styles.frame, style]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <Animated.View
        pointerEvents="none"
        style={[styles.layer, { backgroundImage: periodicGradient(stops) }, layerMotion]}
      />
      {sheen ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: SHEEN }]} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  layer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '200%' },
});
