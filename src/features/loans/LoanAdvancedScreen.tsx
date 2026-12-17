import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useLoanTerms } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { orderTermRange, type LoanAdvancedFilters } from '@/lib/advancedFilters';
import { currencyLabel, formatTerm } from '@/lib/format';
import { useAdvancedFilters } from '@/store/advancedFilters';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { FormScreen } from '@/ui/FormScreen';
import { NumberField, parseDecimal, parseDigits } from '@/ui/NumberField';
import { Select } from '@/ui/Select';

/** What the user has typed so far: numbers stay text until "Примени". */
type Draft = { termMin: number | null; termMax: number | null; amount: string; totalCost: string };

function toDraft(advanced: LoanAdvancedFilters): Draft {
  return {
    termMin: advanced.termMin ?? null,
    termMax: advanced.termMax ?? null,
    amount: advanced.amountNeeded === undefined ? '' : String(advanced.amountNeeded),
    totalCost: advanced.maxTotalCostRate === undefined ? '' : String(advanced.maxTotalCostRate).replace('.', ','),
  };
}

/** Empty or 0 means "no filter". */
function toFilters(draft: Draft): LoanAdvancedFilters {
  const amount = parseDigits(draft.amount);
  const totalCost = parseDecimal(draft.totalCost);
  return orderTermRange({
    termMin: draft.termMin ?? undefined,
    termMax: draft.termMax ?? undefined,
    amountNeeded: amount > 0 ? amount : undefined,
    maxTotalCostRate: totalCost > 0 ? totalCost : undefined,
  });
}

/** "Повеќе филтри" page for loans: term range, the amount the user needs and a ceiling for the СВТ. */
export function LoanAdvancedScreen() {
  const t = useStrings();
  const { loan: advanced, setLoan } = useAdvancedFilters();
  const { currency = 'MKD' } = useLocalSearchParams<{ currency?: string }>();
  const termOptions = (useLoanTerms().data ?? []).map((months) => ({ id: months, label: formatTerm(months) }));
  const [draft, setDraft] = useState<Draft>(() => toDraft(advanced));

  const change = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const finish = (next: LoanAdvancedFilters) => {
    setLoan(next);
    router.back();
  };

  return (
    <FormScreen
      title={t.filters.moreFilters}
      onBack={router.back}
      footer={
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button label={t.filters.advanced.reset} variant="secondary" onPress={() => finish({})} />
          </View>
          <View style={styles.action}>
            <Button label={t.filters.advanced.apply} onPress={() => finish(toFilters(draft))} />
          </View>
        </View>
      }
    >
      <View style={styles.group}>
        <View style={styles.row}>
          <Select
            label={t.filters.advanced.termFrom}
            value={draft.termMin}
            options={termOptions}
            onChange={(value) => change('termMin', value)}
            allowAll
          />
          <Select
            label={t.filters.advanced.termTo}
            value={draft.termMax}
            options={termOptions}
            onChange={(value) => change('termMax', value)}
            allowAll
          />
        </View>
        <Text style={styles.hint}>{t.filters.advanced.termHint}</Text>
      </View>
      <View style={styles.group}>
        <NumberField
          label={t.filters.advanced.amountNeeded}
          value={draft.amount}
          onChange={(text) => change('amount', text)}
          placeholder={t.filters.advanced.amountPlaceholder}
          suffix={currencyLabel(currency)}
        />
        <Text style={styles.hint}>{t.filters.advanced.amountNeededHint}</Text>
      </View>
      <View style={styles.group}>
        <NumberField
          label={t.filters.advanced.maxTotalCost}
          value={draft.totalCost}
          onChange={(text) => change('totalCost', text)}
          placeholder={t.filters.advanced.ratePlaceholder}
          suffix="%"
          decimal
        />
        <Text style={styles.hint}>{t.filters.advanced.maxTotalCostHint}</Text>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm },
  hint: { ...typography.caption, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
