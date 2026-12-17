import type { Deposit, Loan } from '@/domain/types';
import { depositInterest, loanMonthlyPayment, loanTotalPaid } from '@/lib/calc';

import { bestIndexes } from './compareRows';

/** One bank's result in the shared calculator. `null` values are shown as "—". */
export type CalcLine = {
  id: string;
  bankName: string;
  currency: string;
  /** Deposit: interest earned. Loan: monthly payment. */
  main: number | null;
  /** Deposit: amount at the end. Loan: total paid. */
  total: number | null;
  /** The amount is outside what the bank accepts, so there is no result. */
  range: 'below' | 'above' | null;
};

/** Deposit estimate for the same amount and period at every bank. */
export function depositLines(deposits: readonly Deposit[], amount: number, months: number): CalcLine[] {
  return deposits.map((d) => {
    const below = d.minAmount !== null && d.minAmount > 0 && amount < d.minAmount;
    const interest = below ? null : depositInterest(amount, d.nominalRate, months);
    return {
      id: d.id,
      bankName: d.bankName,
      currency: d.currency,
      main: interest,
      total: interest === null ? null : amount + interest,
      range: below ? 'below' : null,
    };
  });
}

/** Loan estimate for the same amount and term at every bank. */
export function loanLines(loans: readonly Loan[], amount: number, months: number): CalcLine[] {
  return loans.map((l) => {
    const above = l.maxAmount !== null && l.maxAmount > 0 && amount > l.maxAmount;
    return {
      id: l.id,
      bankName: l.bankName,
      currency: l.currency,
      main: above ? null : loanMonthlyPayment(amount, l.nominalRate, months),
      total: above ? null : loanTotalPaid(amount, l.nominalRate, months),
      range: above ? 'above' : null,
    };
  });
}

/** Deposits: most interest wins. Loans: least paid in total wins. */
export function bestLines(kind: 'deposit' | 'loan', lines: readonly CalcLine[]): number[] {
  return kind === 'deposit'
    ? bestIndexes(lines.map((line) => line.main), 'max')
    : bestIndexes(lines.map((line) => line.total), 'min');
}
