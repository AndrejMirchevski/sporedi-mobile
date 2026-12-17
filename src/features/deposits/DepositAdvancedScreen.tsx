import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useDepositTerms } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { orderTermRange, type DepositAdvancedFilters } from '@/lib/advancedFilters';
import { currencyLabel, formatTerm } from '@/lib/format';
import { useAdvancedFilters } from '@/store/advancedFilters';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { FormScreen } from '@/ui/FormScreen';
import { NumberField, parseDecimal, parseDigits } from '@/ui/NumberField';
import { Select } from '@/ui/Select';

/** What the user has typed so far: numbers stay text until "Примени". */
type Draft = { termMin: number | null; termMax: number | null; amount: string; rate: string };

function toDraft(advanced: DepositAdvancedFilters): Draft {
  return {
    termMin: advanced.termMin ?? null,
    termMax: advanced.termMax ?? null,
    amount: advanced.myAmount === undefined ? '' : String(advanced.myAmount),
    rate: advanced.minRate === undefined ? '' : String(advanced.minRate).replace('.', ','),
  };
}

/** Empty or 0 means "no filter". */
function toFilters(draft: Draft): DepositAdvancedFilters {
  const amount = parseDigits(draft.amount);
  const rate = parseDecimal(draft.rate);
  return orderTermRange({
    termMin: draft.termMin ?? undefined,
    termMax: draft.termMax ?? undefined,
    myAmount: amount > 0 ? amount : undefined,
    minRate: rate > 0 ? rate : undefined,
  });
}

/** "Повеќе филтри" page for deposits: term range, the amount the user has and a minimum rate. */
export function DepositAdvancedScreen() {
  const t = useStrings();
  const { deposit: advanced, setDeposit } = useAdvancedFilters();
  const { currency = 'MKD' } = useLocalSearchParams<{ currency?: string }>();
  // Sight deposits (0) have no term, so a range cannot include them.
  const termOptions = (useDepositTerms().data ?? [])
    .filter((months) => months > 0)
    .map((months) => ({ id: months, label: formatTerm(months) }));
  const [draft, setDraft] = useState<Draft>(() => toDraft(advanced));

  const change = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const finish = (next: DepositAdvancedFilters) => {
    setDeposit(next);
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
          label={t.filters.advanced.myAmount}
          value={draft.amount}
          onChange={(text) => change('amount', text)}
          placeholder={t.filters.advanced.amountPlaceholder}
          suffix={currencyLabel(currency)}
        />
        <Text style={styles.hint}>{t.filters.advanced.myAmountHint}</Text>
      </View>
      <NumberField
        label={t.filters.advanced.minRate}
        value={draft.rate}
        onChange={(text) => change('rate', text)}
        placeholder={t.filters.advanced.ratePlaceholder}
        suffix="%"
        decimal
      />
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
