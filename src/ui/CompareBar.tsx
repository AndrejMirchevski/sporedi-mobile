import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, motion, radius, shadows, spacing, typography } from '@/theme';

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

/** Floating navy bar under an offers list: "Избрани 2/3 · Спореди". Tapping it opens the compare screen. */
export function CompareBar({ count, onPress, onClear }: Props) {
  const t = useStrings();
  if (count === 0) return null;

  const label = t.compare.selectedBar(count);

  return (
    <Animated.View entering={FadeIn.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={styles.wrap}>
      <View style={styles.bar}>
        <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.main}>
          <Ionicons name="git-compare-outline" size={ICON_SIZE} color={colors.onPrimary} />
          <Text style={styles.label}>{label}</Text>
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
