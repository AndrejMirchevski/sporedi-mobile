import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { borderWidth, colors, motion, radius, spacing, typography } from '@/theme';
import { PressableScale } from '@/ui/PressableScale';
import { Shimmer } from '@/ui/Shimmer';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon: IconName;
  title: string;
  /** One line under the title saying what the page is for. */
  hint: string;
  onPress: () => void;
  /** Turns true once, after the launch intro: a gold sweep crosses the button and its icon spins once. */
  celebrate?: boolean;
};

const BADGE = 48;
const ICON_SIZE = 24;
const CHEVRON_SIZE = 24;
const SPIN = { duration: motion.iconSpin, easing: Easing.inOut(Easing.cubic) };

/** A big white button for a main destination: icon badge, title, hint and chevron. */
export function HomeLink({ icon, title, hint, onPress, celebrate = false }: Props) {
  const reduceMotion = useReducedMotion();
  const spin = useSharedValue(0);

  useEffect(() => {
    if (celebrate && !reduceMotion) spin.value = withTiming(1, SPIN);
  }, [celebrate, reduceMotion, spin]);

  // One full turn, growing a little on the way and settling back to its size.
  const iconMotion = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(spin.value, [0, 0.5, 1], [1, motion.iconPopScale, 1]) },
      { rotate: `${spin.value * 360}deg` },
    ],
  }));

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${hint}`}
      style={styles.link}
    >
      <Shimmer play={celebrate} />
      <View style={styles.badge}>
        <Animated.View style={iconMotion}>
          <Ionicons name={icon} size={ICON_SIZE} color={colors.onPrimary} />
        </Animated.View>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <Ionicons name="chevron-forward" size={CHEVRON_SIZE} color={colors.primary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  text: { flex: 1, gap: spacing.xs },
  title: { ...typography.title, color: colors.primaryDark },
  hint: { ...typography.caption, color: colors.textMuted },
});
