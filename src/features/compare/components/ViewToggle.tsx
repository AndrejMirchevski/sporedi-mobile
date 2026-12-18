import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';
import { PressableScale } from '@/ui/PressableScale';

export type CompareView = 'table' | 'byBank';

type Props = { value: CompareView; onChange: (view: CompareView) => void };

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ICON_SIZE = 16;
const MIN_TOUCH = 44;

/** Two-part switch at the top of the compare screen: one table with a column per bank, or tables with a row per bank. */
export function ViewToggle({ value, onChange }: Props) {
  const t = useStrings();
  const options: { view: CompareView; label: string; icon: IconName }[] = [
    { view: 'table', label: t.compare.viewTable, icon: 'grid-outline' },
    { view: 'byBank', label: t.compare.viewByBank, icon: 'list-outline' },
  ];

  return (
    <View style={styles.group} accessibilityLabel={t.compare.viewLabel}>
      {options.map(({ view, label, icon }) => {
        const active = view === value;
        const color = active ? colors.onPrimary : colors.text;
        return (
          <PressableScale
            key={view}
            onPress={() => onChange(view)}
            accessibilityRole="button"
            accessibilityLabel={`${t.compare.viewLabel}: ${label}`}
            accessibilityState={{ selected: active }}
            style={[styles.option, active && styles.active]}
          >
            <Ionicons name={icon} size={ICON_SIZE} color={color} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    borderWidth,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  active: { backgroundColor: colors.primary },
  label: typography.captionStrong,
});
