import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Deposit, ExchangeRates, Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatDate, formatMoney } from '@/lib/format';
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
const BEST_ICON_SIZE = 16;

/**
 * Offers must share one currency, or `rates` must be given: then the amount is in denars and
 * every offer is calculated in its own currency and shown in denars (the screen checks this).
 */
type Props = ({ kind: 'deposit'; offers: Deposit[] } | { kind: 'loan'; offers: Loan[] }) & {
  rates?: ExchangeRates | null;
};

function defaultAmount(kind: 'deposit' | 'loan', currency: string): number {
  if (currency !== 'MKD') return DEFAULT_FOREIGN;
  return kind === 'deposit' ? DEFAULT_DEPOSIT_MKD : DEFAULT_LOAN_MKD;
}

/** The same amount and period for every selected offer, so the banks can be compared in money. */
export function CompareCalculator(props: Props) {
  const t = useStrings();
  const rates = props.rates ?? null;
  const currency = rates ? 'MKD' : (props.offers[0]?.currency ?? 'MKD');
  const [amountText, setAmountText] = useState(String(defaultAmount(props.kind, currency)));
  const [monthsText, setMonthsText] = useState(String(DEFAULT_MONTHS));

  const amount = parseDigits(amountText);
  const months = parseDigits(monthsText);
  const lines =
    props.kind === 'deposit'
      ? depositLines(props.offers, amount, months, rates)
      : loanLines(props.offers, amount, months, rates);
  const best = bestLines(props.kind, lines);
  const isDeposit = props.kind === 'deposit';

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>{isDeposit ? t.compare.calculatorTitle : t.compare.loanCalculatorTitle}</Text>
        <Chip label={t.calculator.estimate} />
      </View>
      <NumberField onCard label={`${t.calculator.amount} (${currency})`} value={amountText} onChange={setAmountText} />
      <NumberField onCard label={t.calculator.term} value={monthsText} onChange={setMonthsText} />
      {lines.map((line, index) => (
        <ResultBlock key={line.id} line={line} isDeposit={isDeposit} isBest={best.includes(index)} />
      ))}
      <Text style={styles.chartTitle}>{isDeposit ? t.compare.depositChartTitle : t.compare.loanChartTitle}</Text>
      <CompareChart kind={props.kind} lines={lines} best={best} />
      <Text style={styles.note}>{t.calculator.note}</Text>
      {rates ? <Text style={styles.note}>{t.compare.ratesNote(formatDate(rates.date))}</Text> : null}
      {rates || (props.kind === 'loan' && props.offers.some((loan) => loan.fxClause)) ? (
        <Text style={styles.note}>{t.compare.rateMayChange}</Text>
      ) : null}
    </Card>
  );
}

type BlockProps = { line: CalcLine; isDeposit: boolean; isBest: boolean };

function ResultBlock({ line, isDeposit, isBest }: BlockProps) {
  const t = useStrings();
  const mainLabel = isDeposit ? t.calculator.interestEarned : t.calculator.monthlyPayment;
  const totalLabel = isDeposit ? t.calculator.totalAtEnd : t.calculator.totalPaid;
  const original = line.range === null ? line.original : null;
  const rangeNote = line.range === 'below' ? t.compare.belowMin : line.range === 'above' ? t.compare.aboveMax : null;

  return (
    <View style={[styles.block, isBest && styles.bestBlock]}>
      <View style={styles.bankRow}>
        <Text style={styles.bank} numberOfLines={1}>
          {line.bankName}
        </Text>
        {isBest ? <Ionicons name="ribbon-outline" size={BEST_ICON_SIZE} color={colors.accentDark} accessibilityLabel={t.compare.best} /> : null}
      </View>
      <Line
        label={mainLabel}
        value={formatMoney(line.main, line.currency)}
        sub={original ? t.compare.approx(formatMoney(original.main, original.currency)) : undefined}
        strong
        isBest={isBest}
      />
      <Line
        label={totalLabel}
        value={formatMoney(line.total, line.currency)}
        sub={original ? t.compare.approx(formatMoney(original.total, original.currency)) : undefined}
        isBest={false}
      />
      {rangeNote ? <Text style={styles.note}>{rangeNote}</Text> : null}
    </View>
  );
}

type LineProps = { label: string; value: string; sub?: string; strong?: boolean; isBest: boolean };

/** `sub` is the same value in the offer's own currency, small under the denar value. */
function Line({ label, value, sub, strong = false, isBest }: LineProps) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <View style={styles.values}>
        <Text style={[styles.lineValue, strong && styles.strong, isBest && styles.bestValue]}>{value}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { ...typography.subtitle, color: colors.text, flexShrink: 1 },
  // Results are separated by a line, not boxed: no card inside the card.
  block: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginHorizontal: -spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  bestBlock: { backgroundColor: colors.accentSoft, borderRadius: radius.md, borderTopColor: colors.accentSoft },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  bank: { ...typography.bodyStrong, color: colors.text, flexShrink: 1 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  lineLabel: { ...typography.body, color: colors.textMuted, flexShrink: 1 },
  lineValue: { ...typography.value, color: colors.text, textAlign: 'right' },
  values: { alignItems: 'flex-end' },
  sub: { ...typography.caption, color: colors.textMuted },
  strong: { ...typography.subtitle, fontVariant: ['tabular-nums'], color: colors.primary },
  bestValue: { color: colors.accentDark },
  chartTitle: { ...typography.subtitle, color: colors.text },
  note: { ...typography.caption, color: colors.textMuted },
});
