import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, radius, spacing, typography } from '@/theme';

type Props = {
  /** Number of active advanced filters; shown as a badge when above 0. */
  count: number;
  onPress: () => void;
};

const ICON_SIZE = 20;
const MIN_TOUCH = 44;
const BADGE_SIZE = 22;

/** Full-width "Повеќе филтри" field that opens the advanced filters sheet. */
export function MoreFiltersButton({ count, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? mk.filters.advanced.buttonActive(count) : mk.filters.moreFilters}
      style={({ pressed }) => [styles.field, pressed && styles.pressed]}
    >
      <Ionicons name="options-outline" size={ICON_SIZE} color={colors.primary} />
      <Text style={styles.label}>{mk.filters.moreFilters}</Text>
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { backgroundColor: colors.background },
  label: { ...typography.body, fontWeight: '600', color: colors.primary, flex: 1 },
  badge: {
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.primary,
  },
  badgeText: { ...typography.caption, fontWeight: '700', color: colors.onPrimary },
});
