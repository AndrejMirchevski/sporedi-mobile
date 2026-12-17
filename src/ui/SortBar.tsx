import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { SortOrder } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import { tickHaptic } from './haptics';
import { PressableScale } from './PressableScale';

export type SortOption<K extends string> = {
  key: K;
  label: string;
  /** Order used when the user switches to this option (e.g. rate high→low for deposits). */
  defaultOrder: SortOrder;
};

type Props<K extends string> = {
  options: SortOption<K>[];
  value: K;
  order: SortOrder;
  onChange: (key: K, order: SortOrder) => void;
};

const ICON_SIZE = 14;
const CHIP_HEIGHT = 36;
/** Extends the 36px chip to a 44px touch target. */
const HIT_SLOP = { top: 4, bottom: 4 };

/**
 * "Подреди по" label and a row of sort chips. Tapping another chip sorts by it in its `defaultOrder`;
 * tapping the active chip flips the order (arrow shows the direction).
 */
export function SortBar<K extends string>({ options, value, order, onChange }: Props<K>) {
  const t = useStrings();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{t.sort.label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
        {options.map((option) => {
          const active = option.key === value;
          const flipped: SortOrder = order === 'asc' ? 'desc' : 'asc';
          const direction = order === 'asc' ? t.ui.sortAscending : t.ui.sortDescending;

          return (
            <PressableScale
              key={option.key}
              onPress={() => {
                tickHaptic(); // FLOURISH(haptics)
                onChange(option.key, active ? flipped : option.defaultOrder);
              }}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={active ? `${option.label}, ${direction}` : option.label}
              style={[styles.chip, active && styles.active]}
            >
              <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
              {active ? (
                <Ionicons name={order === 'asc' ? 'arrow-up' : 'arrow-down'} size={ICON_SIZE} color={colors.onPrimary} />
              ) : null}
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.caption, color: colors.textMuted },
  scroll: { flex: 1 },
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    height: CHIP_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth,
    borderColor: colors.border,
  },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { ...typography.captionStrong, color: colors.primary },
  labelActive: { color: colors.onPrimary },
});
