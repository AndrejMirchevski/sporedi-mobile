import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { currencyLabel, formatMoney } from '@/lib/format';
import { spacing } from '@/theme';
import { Button } from '@/ui/Button';
import { NumberField, parseDigits } from '@/ui/NumberField';

import { ChipRow } from './ChipRow';

type Props = {
  currency: string;
  /** Amounts offered as one-tap chips. */
  quick: readonly number[];
  onSubmit: (amount: number) => void;
};

/** The amount question: quick-amount chips, or type any amount and confirm. */
export function AmountInput({ currency, quick, onSubmit }: Props) {
  const t = useStrings();
  const [digits, setDigits] = useState('');
  const typed = parseDigits(digits);

  const chips = quick.map((amount) => ({ label: formatMoney(amount, currency), amount }));

  return (
    <View style={styles.wrap}>
      <ChipRow chips={chips} onPress={(chip) => onSubmit(chip.amount)} />
      <NumberField
        label={t.filters.amount}
        value={digits}
        onChange={setDigits}
        placeholder={t.help.amountPlaceholder}
        suffix={currencyLabel(currency)}
      />
      {typed > 0 ? <Button label={t.help.continue} onPress={() => onSubmit(typed)} icon="arrow-forward" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
});
