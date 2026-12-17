import { StyleSheet, Text, View } from 'react-native';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney, formatPercent } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';
import { UpdatedAt } from '@/ui/UpdatedAt';

type Props = {
  loan: Loan;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** Lowest СВТ in the current list: shows the "Најдобра понуда" chip. */
  isBest?: boolean;
  /** Picked for comparison: gold border. */
  selected?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  /** Position in the list, for the staggered entrance. */
  index?: number;
};

/** One loan offer on the list: bank, nominal rate with СВТ under it, key facts as chips, maximum amount and data date. */
export function LoanCard({ loan, logoUri, isBest = false, selected = false, onPress, onLongPress, index }: Props) {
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
      enterIndex={index}
      accessibilityLabel={`${loan.bankName}, ${rate}, ${totalCostText}`}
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
        <Chip label={loan.loanType} />
        <Chip label={loan.currency} />
        <Chip label={loan.rateType} />
        {loan.fxClause && <Chip label={t.card.fxClause} />}
        <Chip label={loan.secured ? t.card.secured : t.card.unsecured} />
        {isBest && <Chip label={t.card.bestOffer} tone="success" icon="ribbon" />}
      </View>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <Text style={styles.amount}>
          {t.card.maxAmount}: {formatMoney(loan.maxAmount, loan.currency)}
        </Text>
        <UpdatedAt iso={loan.updatedAt} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  rates: { flexShrink: 0, alignItems: 'flex-end' },
  rate: { ...typography.rate, color: colors.primary, textAlign: 'right' },
  totalCost: { ...typography.caption, color: colors.text, textAlign: 'right' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  footer: { gap: spacing.xs },
  amount: { ...typography.caption, color: colors.text },
});
