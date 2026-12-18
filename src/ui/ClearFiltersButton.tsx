import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';

import { PressableScale } from './PressableScale';

type Props = {
  onPress: () => void;
};

const ICON_SIZE = 16;
const MIN_TOUCH = 44;

/** Text button under the filter fields that puts every filter back to its default. Shown only while one is set. */
export function ClearFiltersButton({ onPress }: Props) {
  const t = useStrings();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={t.ui.resetFilters} style={styles.button}>
      <Ionicons name="close-circle-outline" size={ICON_SIZE} color={colors.primary} />
      <Text style={styles.label}>{t.ui.resetFilters}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
  },
  label: { ...typography.bodyStrong, color: colors.primary },
});
