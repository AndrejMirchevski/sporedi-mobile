import { useState } from 'react';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { estimateLoan } from '@/lib/loanEstimate';
import { formatMoney, formatTerm } from '@/lib/format';
import { Button } from '@/ui/Button';
import { NumberField, parseDigits } from '@/ui/NumberField';

import { CalculatorShell } from './CalculatorShell';
import { LoanRealCost } from './LoanRealCost';
import { ResultRow } from './ResultRow';
import { VariableRateNotice } from './VariableRateNotice';
import { VariableRateSheet } from './VariableRateSheet';

const DEFAULT_AMOUNT_MKD = 300000;
/** Default for EUR, USD and every other currency. */
const DEFAULT_AMOUNT_FOREIGN = 5000;
const DEFAULT_MONTHS = 12;

/** Starting amount: a typical loan for the currency, never above the offer's maximum. */
function defaultAmount(loan: Loan): number {
  const typical = loan.currency === 'MKD' ? DEFAULT_AMOUNT_MKD : DEFAULT_AMOUNT_FOREIGN;
  return loan.maxAmount && loan.maxAmount > 0 ? Math.min(typical, Math.floor(loan.maxAmount)) : typical;
}

/** Fixed-rate loans cannot change, so only the others get the "if the rate changes" button. */
const canChange = (loan: Loan): boolean => !/^фикс/i.test(loan.rateType);

type Props = {
  loan: Loan;
  /** Opens the bank's page for the offer; the variable-rate notice offers it as the way to get exact terms. */
  onOpenBank?: () => void;
};

/** Estimate of the monthly payment, hidden cost and real total of a loan offer for an amount and term the user types. */
export function LoanCalculator({ loan, onOpenBank }: Props) {
  const t = useStrings();
  const [amountText, setAmountText] = useState(String(defaultAmount(loan)));
  const [termText, setTermText] = useState(String(loan.termMonths || DEFAULT_MONTHS));
  const [variableOpen, setVariableOpen] = useState(false);

  const amount = parseDigits(amountText);
  const months = parseDigits(termText);
  const estimate = estimateLoan(loan, amount, months);
  const money = (value: number | null) => formatMoney(value, loan.currency);

  return (
    <CalculatorShell title={t.compare.loanCalculatorTitle}>
      <NumberField onCard label={`${t.calculator.amount} (${loan.currency})`} value={amountText} onChange={setAmountText} />
      <NumberField onCard label={t.calculator.term} value={termText} onChange={setTermText} />
      {canChange(loan) ? <VariableRateNotice onOpenBank={onOpenBank} /> : null}
      <ResultRow label={t.calculator.monthlyPayment} value={money(estimate?.firstPayment ?? null)} strong />
      {estimate?.laterPayment != null ? (
        <ResultRow
          label={t.calculator.realCost.laterPayment(formatTerm(estimate.firstMonths))}
          value={money(estimate.laterPayment)}
        />
      ) : null}
      <ResultRow label={t.calculator.totalPaid} value={money(estimate?.totalNominal ?? null)} />
      <ResultRow label={t.calculator.totalInterest} value={money(estimate ? estimate.totalNominal - amount : null)} />
      <LoanRealCost estimate={estimate} currency={loan.currency} amount={amount} />
      {estimate && canChange(loan) ? (
        <>
          <Button variant="secondary" icon="trending-up-outline" label={t.calculator.variable.button} onPress={() => setVariableOpen(true)} />
          <VariableRateSheet
            loan={loan}
            amount={amount}
            months={months}
            estimate={estimate}
            visible={variableOpen}
            onClose={() => setVariableOpen(false)}
          />
        </>
      ) : null}
    </CalculatorShell>
  );
}
