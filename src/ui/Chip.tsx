import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors, gradients, radius, spacing, typography } from '@/theme';

import { linearGradient } from './gradient';

export type ChipTone = 'default' | 'accent' | 'success';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  /** `default` = pale navy, `accent` = gold gradient, `success` = green (best offer). */
  tone?: ChipTone;
  /** Small icon before the label, e.g. `ribbon` on the best-offer chip. */
  icon?: IconName;
};

const ICON_SIZE = 13;

const TONES: Record<ChipTone, { fill: ViewStyle; color: string }> = {
  default: { fill: { backgroundColor: colors.primarySoft }, color: colors.primary },
  accent: { fill: { backgroundImage: linearGradient(gradients.gold) }, color: colors.primaryDark },
  success: { fill: { backgroundColor: colors.successSoft }, color: colors.success },
};

/** Small rounded label for key facts on a card (term, currency, rate type …). Not tappable. */
export function Chip({ label, tone = 'default', icon }: Props) {
  const { fill, color } = TONES[tone];

  return (
    <View style={[styles.chip, fill]}>
      {icon ? <Ionicons name={icon} size={ICON_SIZE} color={color} /> : null}
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  label: { ...typography.caption, fontWeight: '600' },
});
