import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Deposit, Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney } from '@/lib/format';
import { colors, radius, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';
import { NumberField, parseDigits } from '@/ui/NumberField';

import { CompareChart } from './CompareChart';
import { bestLines, depositLines, loanLines, type CalcLine } from './compareCalc';

const DEFAULT_DEPOSIT_MKD = 100000;
const DEFAULT_LOAN_MKD = 300000;
/** Default for EUR, USD and every other currency. */
const DEFAULT_FOREIGN = 5000;
const DEFAULT_MONTHS = 12;

/** All offers must share one currency (the screen checks that). */
type Props = { kind: 'deposit'; offers: Deposit[] } | { kind: 'loan'; offers: Loan[] };

function defaultAmount(kind: 'deposit' | 'loan', currency: string): number {
  if (currency !== 'MKD') return DEFAULT_FOREIGN;
  return kind === 'deposit' ? DEFAULT_DEPOSIT_MKD : DEFAULT_LOAN_MKD;
}

/** The same amount and period for every selected offer, so the banks can be compared in money. */
export function CompareCalculator(props: Props) {
  const t = useStrings();
  const currency = props.offers[0]?.currency ?? 'MKD';
  const [amountText, setAmountText] = useState(String(defaultAmount(props.kind, currency)));
  const [monthsText, setMonthsText] = useState(String(DEFAULT_MONTHS));

  const amount = parseDigits(amountText);
  const months = parseDigits(monthsText);
  const lines =
    props.kind === 'deposit'
      ? depositLines(props.offers, amount, months)
      : loanLines(props.offers, amount, months);
  const best = bestLines(props.kind, lines);
  const isDeposit = props.kind === 'deposit';

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>{isDeposit ? t.compare.calculatorTitle : t.compare.loanCalculatorTitle}</Text>
        <Chip label={t.calculator.estimate} tone="accent" />
      </View>
      <NumberField onCard label={`${t.calculator.amount} (${currency})`} value={amountText} onChange={setAmountText} />
      <NumberField onCard label={t.calculator.term} value={monthsText} onChange={setMonthsText} />
      {lines.map((line, index) => (
        <ResultBlock key={line.id} line={line} isDeposit={isDeposit} isBest={best.includes(index)} />
      ))}
      <Text style={styles.chartTitle}>{isDeposit ? t.compare.depositChartTitle : t.compare.loanChartTitle}</Text>
      <CompareChart kind={props.kind} lines={lines} best={best} />
      <Text style={styles.note}>{t.calculator.note}</Text>
    </Card>
  );
}

type BlockProps = { line: CalcLine; isDeposit: boolean; isBest: boolean };

function ResultBlock({ line, isDeposit, isBest }: BlockProps) {
  const t = useStrings();
  const mainLabel = isDeposit ? t.calculator.interestEarned : t.calculator.monthlyPayment;
  const totalLabel = isDeposit ? t.calculator.totalAtEnd : t.calculator.totalPaid;
  const rangeNote = line.range === 'below' ? t.compare.belowMin : line.range === 'above' ? t.compare.aboveMax : null;

  return (
    <View style={[styles.block, isBest && styles.bestBlock]}>
      <Text style={styles.bank} numberOfLines={1}>
        {line.bankName}
      </Text>
      <Line label={mainLabel} value={formatMoney(line.main, line.currency)} strong isBest={isBest} />
      <Line label={totalLabel} value={formatMoney(line.total, line.currency)} isBest={false} />
      {rangeNote ? <Text style={styles.note}>{rangeNote}</Text> : null}
    </View>
  );
}

type LineProps = { label: string; value: string; strong?: boolean; isBest: boolean };

function Line({ label, value, strong = false, isBest }: LineProps) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={[styles.lineValue, strong && styles.strong, isBest && styles.bestValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { ...typography.subtitle, color: colors.text, flexShrink: 1 },
  block: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bestBlock: { backgroundColor: colors.successSoft, borderColor: colors.success },
  bank: { ...typography.body, fontWeight: '700', color: colors.text },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  lineLabel: { ...typography.body, color: colors.textMuted, flexShrink: 1 },
  lineValue: { ...typography.body, fontWeight: '600', color: colors.text, textAlign: 'right' },
  strong: { ...typography.subtitle, color: colors.primary },
  bestValue: { color: colors.success },
  chartTitle: { ...typography.subtitle, color: colors.text },
  note: { ...typography.caption, color: colors.textMuted },
});
