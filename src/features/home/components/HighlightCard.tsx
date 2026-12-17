import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/format';
import { colors, radius, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';

type Props = {
  /** What this card shows, e.g. "Највисока камата на депозит". */
  label: string;
  /** Percent, e.g. 4.5. */
  rate: number;
  bankName: string;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** Context chips under the bank: term, kind of deposit, loan type … */
  context: readonly string[];
  /** Position on the screen, for the entrance animation. */
  enterIndex: number;
  onPress: () => void;
};

const ICON_SIZE = 20;
const AVATAR_SIZE = 36;

/** A tappable "best offer" card: label, big rate, bank and context chips. */
export function HighlightCard({ label, rate, bankName, logoUri, context, enterIndex, onPress }: Props) {
  return (
    <Card
      onPress={onPress}
      enterIndex={enterIndex}
      accessibilityLabel={`${label}: ${formatPercent(rate)}, ${bankName}, ${context.join(', ')}`}
    >
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.rateRow}>
          <Text style={styles.rate}>{formatPercent(rate)}</Text>
          <Ionicons name="chevron-forward" size={ICON_SIZE} color={colors.textMuted} />
        </View>
        <View style={styles.bankRow}>
          <BankAvatar name={bankName} size={AVATAR_SIZE} logoUri={logoUri} />
          <Text style={styles.bank} numberOfLines={2}>
            {bankName}
          </Text>
        </View>
        <View style={styles.chips}>
          {context.map((text) => (
            <Chip key={text} label={text} />
          ))}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  label: { ...typography.overline, color: colors.textMuted },
  rateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rate: { ...typography.hero, color: colors.primary },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, flex: 1, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, borderRadius: radius.sm },
});
