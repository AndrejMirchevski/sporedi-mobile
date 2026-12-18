import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney, formatPercent } from '@/lib/format';
import { loanSchedule, type LoanEstimate } from '@/lib/loanEstimate';
import { parseRateTerms } from '@/lib/rateTerms';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';
import { Chip } from '@/ui/Chip';
import { NumberField, parseDecimal, parseDigits } from '@/ui/NumberField';
import { PressableScale } from '@/ui/PressableScale';
import { Sheet } from '@/ui/Sheet';

import { ResultRow } from './ResultRow';

type Props = {
  loan: Loan;
  amount: number;
  months: number;
  estimate: LoanEstimate;
  visible: boolean;
  onClose: () => void;
};

/** The "what if" steps over the rate the loan has after any fixed period, in percentage points. */
const STEPS = [1, 2, 3];
const MIN_TOUCH = 44;

const asText = (rate: number): string => String(Math.round(rate * 100) / 100).replace('.', ',');
const signed = (value: number, text: string): string => (value > 0 ? `+${text}` : text);

/**
 * Scenario for a loan whose rate can change: the user picks a new rate (and when it starts) and sees the
 * new payment and total next to the current ones. The reference rate (НРКС, ЕУРИБОР) is not in the API,
 * so this is a "what if", not a forecast.
 */
export function VariableRateSheet({ loan, amount, months, estimate, visible, onClose }: Props) {
  const t = useStrings();
  const text = t.calculator.variable;
  const terms = parseRateTerms(loan.info);

  const baseRate = estimate.plan?.ratePercent ?? loan.nominalRate;
  const baseAfter = estimate.plan?.afterMonths ?? terms?.fixedMonths ?? 0;
  const [rateText, setRateText] = useState(asText(baseRate + STEPS[1]));
  const [afterText, setAfterText] = useState(String(Math.min(baseAfter, Math.max(months - 1, 0))));

  const scenario = loanSchedule(amount, loan.nominalRate, months, {
    afterMonths: parseDigits(afterText),
    ratePercent: parseDecimal(rateText),
  });
  const currentPayment = estimate.laterPayment ?? estimate.firstPayment;
  const newPayment = scenario ? (scenario.laterPayment ?? scenario.firstPayment) : null;
  const money = (value: number | null) => formatMoney(value, loan.currency);
  const diff = (value: number | null, base: number) =>
    value === null ? t.format.empty : signed(value - base, money(value - base));

  const presets = [
    ...STEPS.map((step) => ({ label: text.plusPoints(step), rate: asText(baseRate + step), after: null })),
    ...(terms?.followUpRate != null
      ? [{ label: text.bankRate(formatPercent(terms.followUpRate)), rate: asText(terms.followUpRate), after: terms.fixedMonths }]
      : []),
  ];

  return (
    <Sheet visible={visible} onClose={onClose} title={text.title}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Chip label={t.calculator.estimate} />
        <View style={styles.presets}>
          {presets.map((preset) => (
            <PressableScale
              key={preset.label}
              onPress={() => {
                setRateText(preset.rate);
                if (preset.after !== null) setAfterText(String(preset.after));
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: rateText === preset.rate }}
              style={[styles.preset, rateText === preset.rate && styles.presetActive]}
            >
              <Text style={[styles.presetText, rateText === preset.rate && styles.presetTextActive]}>{preset.label}</Text>
            </PressableScale>
          ))}
        </View>
        {terms?.marginPoints != null && terms.reference ? (
          <Text style={styles.hint}>{text.bankMargin(terms.reference, asText(terms.marginPoints))}</Text>
        ) : null}
        <NumberField onCard decimal suffix="%" label={text.rate} value={rateText} onChange={setRateText} />
        <NumberField onCard label={text.after} value={afterText} onChange={setAfterText} />
        <ResultRow label={text.newPayment} value={money(newPayment)} strong />
        <ResultRow label={text.paymentDiff} value={diff(newPayment, currentPayment)} />
        <ResultRow label={text.newTotal} value={money(scenario?.totalPaid ?? null)} />
        <ResultRow label={text.totalDiff} value={diff(scenario?.totalPaid ?? null, estimate.totalNominal)} />
        <Text style={styles.hint}>{text.note}</Text>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  preset: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  presetActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  presetText: { ...typography.bodyStrong, color: colors.primary },
  presetTextActive: { color: colors.onPrimary },
  hint: { ...typography.caption, color: colors.textMuted },
});
