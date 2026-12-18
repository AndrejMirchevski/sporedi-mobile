import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney, formatPercent, formatRateType } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Card } from '@/ui/Card';
import { BestChip } from '@/ui/BestChip';
import { Chip } from '@/ui/Chip';

type Props = {
  loan: Loan;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** Lowest СВТ in the current list: shows the gold "Најниска СВТ" chip. */
  isBest?: boolean;
  /** Picked for comparison: navy edge and a check mark. */
  selected?: boolean;
  /** Gets the press event, e.g. for where the finger was. */
  onPress: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
};

/**
 * One loan offer on the list: bank, nominal rate with СВТ under it, key facts as chips and the maximum amount.
 * The best mark says "lowest СВТ", because that is what it is picked by (the big number is the nominal rate).
 */
export function LoanCard({ loan, logoUri, isBest = false, selected = false, onPress, onLongPress }: Props) {
  const t = useStrings();
  const rate = formatPercent(loan.nominalRate);
  // A missing or zero СВТ means the bank did not publish it: never show "0,00%".
  const totalCost = loan.totalCostRate > 0 ? formatPercent(loan.totalCostRate) : '—';
  const totalCostText = `${t.card.totalCost} ${totalCost}`;

  return (
    <Card
      onPress={onPress}
      onLongPress={onLongPress}
      selected={selected}
      accessibilityLabel={[loan.bankName, rate, totalCostText, isBest && t.card.lowestTotalCost].filter(Boolean).join(', ')}
    >
      <View style={styles.top}>
        <BankAvatar name={loan.bankName} logoUri={logoUri} />
        <Text style={styles.bank} numberOfLines={3}>
          {loan.bankName}
        </Text>
        <View style={styles.rates}>
          <Text style={styles.rate}>{rate}</Text>
          <Text style={styles.totalCost}>{totalCostText}</Text>
        </View>
      </View>

      <View style={styles.chips}>
        {isBest && <BestChip label={t.card.lowestTotalCost} />}
        <Chip label={loan.loanType} />
        <Chip label={loan.currency} />
        <Chip label={formatRateType(loan.rateType)} />
        {loan.fxClause && <Chip label={t.card.fxClause} />}
      </View>

      <Text style={styles.amount}>
        {t.card.maxAmount}: {formatMoney(loan.maxAmount, loan.currency)}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  rates: { flexShrink: 0, alignItems: 'flex-end' },
  rate: { ...typography.rate, color: colors.primary, textAlign: 'right' },
  totalCost: { ...typography.captionStrong, color: colors.text, textAlign: 'right', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  amount: { ...typography.caption, color: colors.textMuted },
});
