import { StyleSheet, Text, View } from 'react-native';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { loanTotalInterest, loanTotalPaid, repaymentMultiple } from '@/lib/calc';
import { formatMoney, formatMultiple } from '@/lib/format';
import { colors, radius, spacing, typography } from '@/theme';
import { Chip } from '@/ui/Chip';

type Props = {
  loan: Loan;
  amount: number;
  months: number;
};

const BAR_HEIGHT = 12;
const SWATCH = 10;

/** What the loan really costs for the typed amount and term: total repaid, the interest part, and a principal/interest bar. */
export function LoanRealCost({ loan, amount, months }: Props) {
  const t = useStrings();
  const text = t.calculator.realCost;
  const totalPaid = loanTotalPaid(amount, loan.nominalRate, months);
  const interest = loanTotalInterest(amount, loan.nominalRate, months);
  const valid = totalPaid !== null && interest !== null;

  const money = (value: number | null) => formatMoney(value, loan.currency, 0);
  const summary = valid
    ? text.summary(money(amount), money(totalPaid), formatMultiple(repaymentMultiple(amount, totalPaid)))
    : t.format.empty;
  const interestLine = valid ? text.interest(money(interest)) : t.format.empty;

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${t.calculator.estimate}: ${summary}. ${interestLine}`}>
      <Chip label={t.calculator.estimate} />
      <Text style={styles.summary}>{summary}</Text>
      <Text style={styles.interest}>{interestLine}</Text>
      {valid ? (
        <>
          <View style={styles.bar}>
            <View style={[styles.principal, { flex: amount }]} />
            <View style={[styles.interestFill, { flex: Math.max(interest, 0) }]} />
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.swatch, styles.principal]} />
              <Text style={styles.legendText}>{text.principal}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.swatch, styles.interestFill]} />
              <Text style={styles.legendText}>{text.interestLabel}</Text>
            </View>
          </View>
        </>
      ) : null}
      <Text style={styles.note}>{text.note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, alignItems: 'flex-start' },
  summary: { ...typography.subtitle, fontVariant: ['tabular-nums'], color: colors.primary },
  interest: { ...typography.body, color: colors.text },
  bar: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    height: BAR_HEIGHT,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  principal: { backgroundColor: colors.primary },
  // Dark gold: it reads apart from navy and passes 3:1 on white, which the bright gold does not.
  interestFill: { backgroundColor: colors.accentDark },
  legend: { flexDirection: 'row', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.sm / 2 },
  legendText: { ...typography.caption, color: colors.textMuted },
  note: { ...typography.caption, color: colors.textMuted },
});
