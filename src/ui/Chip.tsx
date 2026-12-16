import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

export type ChipTone = 'default' | 'accent' | 'success';

type Props = {
  label: string;
  /** `default` = pale navy, `accent` = gold, `success` = green (best offer). */
  tone?: ChipTone;
};

const TONES: Record<ChipTone, { backgroundColor: string; color: string }> = {
  default: { backgroundColor: colors.primarySoft, color: colors.primary },
  accent: { backgroundColor: colors.accent, color: colors.primaryDark },
  success: { backgroundColor: colors.successSoft, color: colors.success },
};

/** Small rounded label for key facts on a card (term, currency, rate type …). Not tappable. */
export function Chip({ label, tone = 'default' }: Props) {
  const { backgroundColor, color } = TONES[tone];

  return (
    <View style={[styles.chip, { backgroundColor }]}>
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
  },
  label: { ...typography.caption, fontWeight: '600' },
});
