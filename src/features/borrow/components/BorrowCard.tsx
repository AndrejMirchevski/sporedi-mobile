import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import type { BorrowOffer } from '@/lib/borrow';
import { formatMoney, formatPercent } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';

type Props = {
  offer: BorrowOffer;
  logoUri?: string;
  /** Shows the "Најдобра понуда" chip. */
  isBest: boolean;
  onPress: () => void;
  /** Position in the list, for the staggered entrance. */
  index: number;
};

/** What one bank could lend: the amount large, its rates under it. */
export function BorrowCard({ offer, logoUri, isBest, onPress, index }: Props) {
  const t = useStrings();
  const { loan, amount, capped } = offer;
  const upTo = t.borrow.upTo(formatMoney(amount, loan.currency, 0));
  const rate = `${t.borrow.nominalRate} ${formatPercent(loan.nominalRate)}`;
  // A СВТ of 0 means the bank did not publish it: never show "0,00%".
  const totalCost = `${t.card.totalCost} ${loan.totalCostRate > 0 ? formatPercent(loan.totalCostRate) : t.format.empty}`;
  const spoken = [
    loan.bankName,
    upTo,
    rate,
    totalCost,
    capped && t.borrow.capped,
    loan.secured && t.card.secured,
    isBest && t.card.bestOffer,
  ];

  return (
    <Card onPress={onPress} enterIndex={index} accessibilityLabel={spoken.filter(Boolean).join(', ')}>
      <View style={styles.top}>
        <BankAvatar name={loan.bankName} logoUri={logoUri} />
        <Text style={styles.bank} numberOfLines={3}>
          {loan.bankName}
        </Text>
      </View>
      <Text style={styles.amount}>{upTo}</Text>
      <View style={styles.rates}>
        <Text style={styles.rate}>{rate}</Text>
        <Text style={styles.rate}>{totalCost}</Text>
      </View>
      {capped ? <Text style={styles.capped}>{t.borrow.capped}</Text> : null}
      {loan.secured || isBest ? (
        <View style={styles.chips}>
          {loan.secured ? <Chip label={t.card.secured} /> : null}
          {isBest ? <Chip label={t.card.bestOffer} tone="success" icon="ribbon" /> : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  amount: { ...typography.rate, color: colors.primary },
  rates: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs },
  rate: { ...typography.body, color: colors.text },
  capped: { ...typography.caption, color: colors.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
