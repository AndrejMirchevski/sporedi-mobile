import { useState } from 'react';

import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { loanMonthlyPayment, loanTotalInterest, loanTotalPaid } from '@/lib/calc';
import { formatMoney } from '@/lib/format';

import { CalculatorShell } from './CalculatorShell';
import { NumberField, parseDigits } from '@/ui/NumberField';
import { LoanRealCost } from './LoanRealCost';
import { ResultRow } from './ResultRow';

const DEFAULT_AMOUNT_MKD = 300000;
/** Default for EUR, USD and every other currency. */
const DEFAULT_AMOUNT_FOREIGN = 5000;
const DEFAULT_MONTHS = 12;

/** Starting amount: a typical loan for the currency, never above the offer's maximum. */
function defaultAmount(loan: Loan): number {
  const typical = loan.currency === 'MKD' ? DEFAULT_AMOUNT_MKD : DEFAULT_AMOUNT_FOREIGN;
  return loan.maxAmount && loan.maxAmount > 0 ? Math.min(typical, Math.floor(loan.maxAmount)) : typical;
}

type Props = { loan: Loan };

/** Estimate of the monthly payment and total cost of a loan offer for an amount and term the user types. */
export function LoanCalculator({ loan }: Props) {
  const t = useStrings();
  const [amountText, setAmountText] = useState(String(defaultAmount(loan)));
  const [termText, setTermText] = useState(String(loan.termMonths || DEFAULT_MONTHS));

  const amount = parseDigits(amountText);
  const months = parseDigits(termText);
  const monthly = loanMonthlyPayment(amount, loan.nominalRate, months);
  const totalPaid = loanTotalPaid(amount, loan.nominalRate, months);
  const totalInterest = loanTotalInterest(amount, loan.nominalRate, months);

  return (
    <CalculatorShell title={t.compare.loanCalculatorTitle}>
      <NumberField onCard label={`${t.calculator.amount} (${loan.currency})`} value={amountText} onChange={setAmountText} />
      <NumberField onCard label={t.calculator.term} value={termText} onChange={setTermText} />
      <ResultRow label={t.calculator.monthlyPayment} value={formatMoney(monthly, loan.currency)} strong />
      <ResultRow label={t.calculator.totalPaid} value={formatMoney(totalPaid, loan.currency)} />
      <ResultRow label={t.calculator.totalInterest} value={formatMoney(totalInterest, loan.currency)} />
      <LoanRealCost loan={loan} amount={amount} months={months} />
    </CalculatorShell>
  );
}
