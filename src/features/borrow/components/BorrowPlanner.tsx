import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { BORROW_CURRENCY, borrowOffers, borrowTerms, borrowTypes, pickLoanType, pickTerm } from '@/lib/borrow';
import { currencyLabel, formatTerm } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { EmptyState } from '@/ui/EmptyState';
import { NumberField, parseDigits } from '@/ui/NumberField';

import { BorrowResults } from './BorrowResults';
import { ChoiceChips } from './ChoiceChips';

type Props = {
  /** All loan offers, with at least one in denars. */
  loans: readonly Loan[];
};

/** The three questions (payment, term, loan type) and, once a payment is typed, the estimate. */
export function BorrowPlanner({ loans }: Props) {
  const t = useStrings();
  const [paymentText, setPaymentText] = useState('');
  const [chosenType, setChosenType] = useState<string>();
  const [chosenTerm, setChosenTerm] = useState<number>();

  const types = borrowTypes(loans);
  const loanType = pickLoanType(types, chosenType);
  const terms = loanType === undefined ? [] : borrowTerms(loans, loanType);
  const months = loanType === undefined ? undefined : pickTerm(loans, loanType, chosenTerm);
  const payment = parseDigits(paymentText);
  const offers =
    loanType === undefined || months === undefined ? [] : borrowOffers(loans, { loanType, months, payment });

  const reset = () => {
    setPaymentText('');
    setChosenType(undefined);
    setChosenTerm(undefined);
  };

  /** Whole years read better ("5 години"), other terms stay in months. */
  const termLabel = (value: number) => (value % 12 === 0 ? t.help.years(value / 12) : formatTerm(value));

  let results;
  if (payment <= 0) {
    results = <Text style={styles.hint}>{t.borrow.enterPayment}</Text>;
  } else if (offers.length === 0) {
    results = <EmptyState message={t.states.emptyLoans} onReset={reset} />;
  } else {
    results = <BorrowResults offers={offers} />;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <NumberField
          label={t.borrow.payment}
          value={paymentText}
          onChange={setPaymentText}
          placeholder={t.borrow.paymentPlaceholder}
          suffix={currencyLabel(BORROW_CURRENCY)}
        />
        <Text style={styles.hint}>{t.borrow.denarsOnly}</Text>
      </View>
      {/* A new row per loan type, so the term preselected for it is scrolled into view. */}
      <ChoiceChips
        key={loanType}
        label={t.filters.term}
        choices={terms.map((value) => ({ value, label: termLabel(value) }))}
        value={months}
        onChange={setChosenTerm}
      />
      <ChoiceChips
        label={t.filters.loanType}
        choices={types.map((value) => ({ value, label: value }))}
        value={loanType}
        onChange={setChosenType}
      />
      {results}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  group: { gap: spacing.xs },
  hint: { ...typography.caption, color: colors.textMuted },
});
