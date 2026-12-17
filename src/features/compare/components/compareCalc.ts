import type { Deposit, ExchangeRates, Loan } from '@/domain/types';
import { depositInterest, loanMonthlyPayment, loanTotalPaid } from '@/lib/calc';
import { fromMkd, toMkd } from '@/lib/currency';

import { bestIndexes } from './compareRows';

/** The result in the offer's own currency, kept when the line is shown in denars. */
export type OriginalAmounts = { currency: string; main: number | null; total: number | null };

/** One bank's result in the shared calculator. `null` values are shown as "—". */
export type CalcLine = {
  id: string;
  bankName: string;
  /** Currency of `main` and `total`: the offer's own, or MKD when the line was converted. */
  currency: string;
  /** Deposit: interest earned. Loan: monthly payment. */
  main: number | null;
  /** Deposit: amount at the end. Loan: total paid. */
  total: number | null;
  /** The amount is outside what the bank accepts, so there is no result. */
  range: 'below' | 'above' | null;
  /** Set for a foreign-currency offer calculated through denars. */
  original: OriginalAmounts | null;
};

type Estimate = { main: number | null; total: number | null; range: CalcLine['range'] };

/**
 * Builds a line. Without `rates` the amount is in the offer's currency. With `rates` it is in denars:
 * a foreign offer is calculated in its own currency and the results are converted back, so the
 * lines of different currencies can be compared. `calculate` gets the amount in the offer's currency.
 */
function toLine(
  offer: { id: string; bankName: string; currency: string },
  amount: number,
  rates: ExchangeRates | null,
  calculate: (amountInOfferCurrency: number) => Estimate,
): CalcLine {
  const base = { id: offer.id, bankName: offer.bankName };
  if (rates === null || offer.currency === 'MKD') {
    return { ...base, currency: offer.currency, ...calculate(amount), original: null };
  }
  const local = fromMkd(amount, offer.currency, rates);
  const own = local === null ? { main: null, total: null, range: null } : calculate(local);
  const toDenars = (value: number | null) => (value === null ? null : toMkd(value, offer.currency, rates));
  return {
    ...base,
    currency: 'MKD',
    main: toDenars(own.main),
    total: toDenars(own.total),
    range: own.range,
    original: { currency: offer.currency, main: own.main, total: own.total },
  };
}

/** Deposit estimate for the same amount and period at every bank (`amount` in denars when `rates` is given). */
export function depositLines(
  deposits: readonly Deposit[],
  amount: number,
  months: number,
  rates: ExchangeRates | null = null,
): CalcLine[] {
  return deposits.map((d) =>
    toLine(d, amount, rates, (value) => {
      const below = d.minAmount !== null && d.minAmount > 0 && value < d.minAmount;
      const interest = below ? null : depositInterest(value, d.nominalRate, months);
      return { main: interest, total: interest === null ? null : value + interest, range: below ? 'below' : null };
    }),
  );
}

/** Loan estimate for the same amount and term at every bank (`amount` in denars when `rates` is given). */
export function loanLines(
  loans: readonly Loan[],
  amount: number,
  months: number,
  rates: ExchangeRates | null = null,
): CalcLine[] {
  return loans.map((l) =>
    toLine(l, amount, rates, (value) => {
      const above = l.maxAmount !== null && l.maxAmount > 0 && value > l.maxAmount;
      return {
        main: above ? null : loanMonthlyPayment(value, l.nominalRate, months),
        total: above ? null : loanTotalPaid(value, l.nominalRate, months),
        range: above ? 'above' : null,
      };
    }),
  );
}

/** Deposits: most interest wins. Loans: least paid in total wins. */
export function bestLines(kind: 'deposit' | 'loan', lines: readonly CalcLine[]): number[] {
  return kind === 'deposit'
    ? bestIndexes(lines.map((line) => line.main), 'max')
    : bestIndexes(lines.map((line) => line.total), 'min');
}
