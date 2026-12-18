import { StyleSheet, Text, View } from 'react-native';

import type { LoanEstimate } from '@/lib/loanEstimate';
import { useStrings } from '@/i18n/LanguageProvider';
import { repaymentMultiple } from '@/lib/calc';
import { formatMoney, formatMultiple, formatPercent, formatTerm } from '@/lib/format';
import { colors, radius, spacing, typography } from '@/theme';
import { Chip } from '@/ui/Chip';

import { ResultRow } from './ResultRow';

type Props = {
  estimate: LoanEstimate | null;
  currency: string;
  amount: number;
};

const BAR_HEIGHT = 12;
const SWATCH = 10;

/**
 * What the loan really costs for the typed amount and term: the hidden cost implied by СВТ, the real total,
 * and a bar of principal, interest and hidden cost. Every figure is an estimate and says so.
 */
export function LoanRealCost({ estimate, currency, amount }: Props) {
  const t = useStrings();
  const text = t.calculator.realCost;
  const money = (value: number | null) => formatMoney(value, currency, 0);

  if (estimate === null) {
    return (
      <View style={styles.wrap}>
        <Chip label={t.calculator.estimate} />
        <Text style={styles.summary}>{t.format.empty}</Text>
      </View>
    );
  }

  const total = estimate.totalReal ?? estimate.totalNominal;
  const interest = Math.max(estimate.totalNominal - amount, 0);
  const hidden = estimate.hidden !== null ? Math.max(estimate.hidden, 0) : 0;
  const summary = text.summary(money(amount), money(total), formatMultiple(repaymentMultiple(amount, total)));
  const note =
    estimate.basis === 'fees' ? text.noteFees : estimate.basis === 'svt' ? text.noteSvt : text.noteNominal;

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${t.calculator.estimate}: ${summary}. ${note}`}>
      <Chip label={t.calculator.estimate} />
      {estimate.hidden !== null && estimate.hiddenShare !== null ? (
        <View style={styles.hidden}>
          <ResultRow label={text.hiddenCost} value={text.approx(money(estimate.hidden))} />
          <Text style={styles.caption}>{text.hiddenShare(formatPercent(estimate.hiddenShare * 100))}</Text>
        </View>
      ) : null}
      {estimate.totalReal !== null ? (
        <View style={styles.hidden}>
          <ResultRow label={text.totalReal} value={text.approx(money(estimate.totalReal))} strong />
        </View>
      ) : null}
      <Text style={styles.summary}>{summary}</Text>
      <View style={styles.bar}>
        <View style={[styles.principal, { flex: amount }]} />
        <View style={[styles.interestFill, { flex: interest }]} />
        {hidden > 0 ? <View style={[styles.hiddenFill, { flex: hidden }]} /> : null}
      </View>
      <View style={styles.legend}>
        <LegendItem style={styles.principal} label={text.principal} />
        <LegendItem style={styles.interestFill} label={text.interestLabel} />
        {hidden > 0 ? <LegendItem style={styles.hiddenFill} label={text.hiddenCost} /> : null}
      </View>
      <Text style={styles.note}>{note}</Text>
      {estimate.termDiffers && estimate.basis !== 'nominal' ? (
        <Text style={styles.note}>{text.termDiffers(formatTerm(estimate.calibrationMonths))}</Text>
      ) : null}
    </View>
  );
}

function LegendItem({ style, label }: { style: object; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, style]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, alignItems: 'stretch' },
  hidden: { gap: spacing.xs },
  caption: { ...typography.caption, color: colors.textMuted },
  summary: { ...typography.subtitle, fontVariant: ['tabular-nums'], color: colors.primary },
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
  hiddenFill: { backgroundColor: colors.danger },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.sm / 2 },
  legendText: { ...typography.caption, color: colors.textMuted },
  note: { ...typography.caption, color: colors.textMuted },
});
