import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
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
  onPress: () => void;
};

const ICON_SIZE = 20;

/** A tappable "best right now" card: what it is, then bank and rate laid out like an offer card in the lists. */
export function HighlightCard({ label, rate, bankName, logoUri, context, onPress }: Props) {
  return (
    <Card onPress={onPress} accessibilityLabel={`${label}: ${formatPercent(rate)}, ${bankName}, ${context.join(', ')}`}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Ionicons name="chevron-forward" size={ICON_SIZE} color={colors.textMuted} />
      </View>
      <View style={styles.bankRow}>
        <BankAvatar name={bankName} logoUri={logoUri} />
        <Text style={styles.bank} numberOfLines={2}>
          {bankName}
        </Text>
        <Text style={styles.rate}>{formatPercent(rate)}</Text>
      </View>
      <View style={styles.chips}>
        {context.map((text) => (
          <Chip key={text} label={text} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  label: { ...typography.bodyStrong, flex: 1, color: colors.primaryDark },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, flex: 1, color: colors.text },
  rate: { ...typography.rate, color: colors.primary, flexShrink: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
