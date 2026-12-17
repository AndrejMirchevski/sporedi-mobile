import { useState } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, motion } from '@/theme';

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
/** With "reduce motion" on, a press dims instead of shrinking. */
const REDUCED_PRESS_OPACITY = 0.8;
const PRESS = { duration: motion.fast, easing: Easing.out(Easing.cubic) };

/**
 * A Pressable that shrinks slightly while held, so every tap gets instant feedback.
 * Shows a focus ring when reached with a keyboard or switch control.
 */
export function PressableScale({ style, onPressIn, onPressOut, onFocus, onBlur, disabled, ...rest }: Props) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const [focused, setFocused] = useState(false);

  const feedback = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: 1 - pressed.value * (1 - REDUCED_PRESS_OPACITY) }
      : { transform: [{ scale: 1 - pressed.value * (1 - motion.pressScale) }] },
  );

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        pressed.value = withTiming(1, PRESS);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.value = withTiming(0, PRESS);
        onPressOut?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[style, focused && focusRing.ring, feedback]}
    />
  );
}

/** The focus ring every pressable shows when reached with a keyboard or switch control. */
export const focusRing = StyleSheet.create({
  ring: { outlineWidth: 2, outlineStyle: 'solid', outlineColor: colors.primaryLight, outlineOffset: 2 },
});
