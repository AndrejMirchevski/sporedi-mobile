import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

/** `fact` = pale navy label, `best` = the gold best-offer mark. */
export type ChipTone = 'fact' | 'best';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  tone?: ChipTone;
  /** Small icon before the label, e.g. `ribbon-outline` on the best-offer mark. */
  icon?: IconName;
};

const ICON_SIZE = 14;
/** Keeps the chip at 22px tall, a fact label rather than a button. */
const PADDING_Y = 2;

const TONES: Record<ChipTone, { backgroundColor: string; color: string }> = {
  fact: { backgroundColor: colors.primarySoft, color: colors.primary },
  // Navy on gold: 7:1.
  best: { backgroundColor: colors.accent, color: colors.primaryDark },
};

/** Small square-cornered label for key facts on a card (term, currency, rate type …). Not tappable. */
export function Chip({ label, tone = 'fact', icon }: Props) {
  const { backgroundColor, color } = TONES[tone];

  return (
    <View style={[styles.chip, { backgroundColor }]}>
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
    paddingHorizontal: spacing.sm,
    paddingVertical: PADDING_Y,
    borderRadius: radius.sm,
  },
  label: typography.captionStrong,
});
