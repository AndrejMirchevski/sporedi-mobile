import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { PressableScale } from '@/ui/PressableScale';

/** Anything with a label: a flow chip, or a quick amount. `action` tone = navy filled button. */
type ChipLike = { label: string; tone?: 'action' };

type Props<T extends ChipLike> = {
  chips: readonly T[];
  onPress: (chip: T) => void;
};

const MIN_TOUCH = 44;
const OUTLINE = 1.5;

/** The answers under the assistant's message, wrapping onto as many lines as needed. */
export function ChipRow<T extends ChipLike>({ chips, onPress }: Props<T>) {
  return (
    <View style={styles.row}>
      {chips.map((chip) => {
        const isAction = chip.tone === 'action';
        return (
          <PressableScale
            key={chip.label}
            onPress={() => onPress(chip)}
            accessibilityRole="button"
            accessibilityLabel={chip.label}
            style={[styles.chip, isAction ? styles.action : styles.answer]}
          >
            <Text style={[styles.label, isAction ? styles.actionLabel : styles.answerLabel]}>{chip.label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: OUTLINE,
  },
  answer: { backgroundColor: colors.surface, borderColor: colors.primaryLight },
  action: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { ...typography.body, fontWeight: '600' },
  answerLabel: { color: colors.primary },
  actionLabel: { color: colors.onPrimary },
});
