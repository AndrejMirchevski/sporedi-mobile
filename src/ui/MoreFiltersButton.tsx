import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, gradients, radius, shadows, spacing, typography } from '@/theme';

import { linearGradient } from './gradient';
import { PressableScale } from './PressableScale';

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
  const t = useStrings();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? t.filters.advanced.buttonActive(count) : t.filters.moreFilters}
      style={styles.field}
    >
      <Ionicons name="options-outline" size={ICON_SIZE} color={colors.primary} />
      <Text style={styles.label}>{t.filters.moreFilters}</Text>
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={ICON_SIZE} color={colors.textMuted} />
      )}
    </PressableScale>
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
    ...shadows.field,
  },
  label: { ...typography.body, fontWeight: '600', color: colors.primary, flex: 1 },
  badge: {
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BADGE_SIZE / 2,
    backgroundImage: linearGradient(gradients.gold),
  },
  badgeText: { ...typography.caption, fontWeight: '800', color: colors.primaryDark },
});
