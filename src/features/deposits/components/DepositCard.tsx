import { StyleSheet, Text, View } from 'react-native';

import type { Deposit } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';

type Props = {
  deposit: Deposit;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** Highest rate in the current list: shows the "Најдобра понуда" chip. */
  isBest?: boolean;
  /** Picked for comparison: navy edge and a check mark. */
  selected?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
};

/** One deposit offer on the list: bank, big rate, key facts as chips and the minimum amount. */
export function DepositCard({ deposit, logoUri, isBest = false, selected = false, onPress, onLongPress }: Props) {
  const t = useStrings();
  const rate = formatPercent(deposit.nominalRate);
  const term = formatTerm(deposit.isSight ? null : deposit.termMonths);

  return (
    <Card
      onPress={onPress}
      onLongPress={onLongPress}
      selected={selected}
      accessibilityLabel={[deposit.bankName, rate, term, isBest && t.card.bestOffer].filter(Boolean).join(', ')}
    >
      <View style={styles.top}>
        <BankAvatar name={deposit.bankName} logoUri={logoUri} />
        <Text style={styles.bank} numberOfLines={3}>
          {deposit.bankName}
        </Text>
        <Text style={styles.rate}>{rate}</Text>
      </View>

      <View style={styles.chips}>
        {isBest && <Chip label={t.card.bestOffer} tone="best" icon="ribbon-outline" />}
        <Chip label={term} />
        <Chip label={deposit.currency} />
        <Chip label={deposit.rateType} />
      </View>

      <Text style={styles.amount}>
        {t.card.minAmount}: {formatMoney(deposit.minAmount, deposit.currency)}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  rate: { ...typography.rate, color: colors.primary, flexShrink: 0, textAlign: 'right' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  amount: { ...typography.caption, color: colors.textMuted },
});
