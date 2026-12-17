import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, spacing, typography } from '@/theme';

type Props = {
  /** Number of offers picked for comparison; the bar is hidden at 0. */
  count: number;
  onPress: () => void;
  /** Clears the selection (the ✕ button). */
  onClear: () => void;
};

const ICON_SIZE = 20;
const MIN_TOUCH = 44;
const ACCENT_LINE = 2;

/** Bar under an offers list: "Избрани 2/3 · Спореди". Tapping it opens the compare screen. */
export function CompareBar({ count, onPress, onClear }: Props) {
  if (count === 0) return null;

  const label = mk.compare.selectedBar(count);

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        >
          <Text style={styles.label}>{label}</Text>
          <Ionicons name="git-compare" size={ICON_SIZE} color={colors.accent} />
        </Pressable>
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={mk.compare.cancelSelection}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={ICON_SIZE} color={colors.onPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderTopWidth: ACCENT_LINE,
    borderTopColor: colors.accent,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: spacing.sm,
  },
  main: {
    flex: 1,
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  close: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  label: { ...typography.body, color: colors.onPrimary, fontWeight: '600' },
});
