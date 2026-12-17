import type { Deposit, Loan } from '@/domain/types';

/**
 * The choices the assistant offers, read from the loaded offers, so every chip leads to at least one offer.
 * Pure functions.
 */

/** Currencies people pick most, shown first in this order. */
const CURRENCY_ORDER = ['MKD', 'EUR', 'USD'];

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function currencyRank(code: string): number {
  const index = CURRENCY_ORDER.indexOf(code);
  return index === -1 ? CURRENCY_ORDER.length : index;
}

/** Currencies that have offers: MKD, EUR, USD first, then the rest A→Z. */
export function currenciesOf(offers: readonly { currency: string }[]): string[] {
  return unique(offers.map((offer) => offer.currency)).sort(
    (a, b) => currencyRank(a) - currencyRank(b) || a.localeCompare(b),
  );
}

/** Rate type names, A→Z. */
export function rateTypesOf(offers: readonly { rateType: string }[]): string[] {
  return unique(offers.map((offer) => offer.rateType).filter((name) => name.trim() !== '')).sort((a, b) =>
    a.localeCompare(b, 'mk'),
  );
}

/** Fixed deposit terms (no sight deposits) among these deposits, shortest first. */
export function depositTermsOf(deposits: readonly Deposit[]): number[] {
  const terms = deposits
    .filter((deposit) => !deposit.isSight)
    .flatMap((deposit) => (deposit.termMonths === null ? [] : [deposit.termMonths]));
  return unique(terms).sort((a, b) => a - b);
}

/** Deposits in one currency that can be opened with this amount (no minimum, or a minimum ≤ amount). */
export function depositsFor(deposits: readonly Deposit[], currency: string | undefined, amount?: number): Deposit[] {
  return deposits.filter(
    (deposit) =>
      deposit.currency === currency &&
      (amount === undefined || deposit.minAmount === null || deposit.minAmount <= amount),
  );
}

/** Loan type names, A→Z. */
export function loanTypesOf(loans: readonly Loan[]): string[] {
  return unique(loans.map((loan) => loan.loanType).filter((name) => name.trim() !== '')).sort((a, b) =>
    a.localeCompare(b, 'mk'),
  );
}

/** Loans of one type, optionally in one currency and lending at least `amount` (no maximum, or a maximum ≥ amount). */
export function loansFor(loans: readonly Loan[], loanType: string | undefined, currency?: string, amount?: number): Loan[] {
  return loans.filter(
    (loan) =>
      loan.loanType === loanType &&
      (currency === undefined || loan.currency === currency) &&
      (amount === undefined || loan.maxAmount === null || loan.maxAmount >= amount),
  );
}

/** Loan terms that exist for these loans, shortest first. */
export function loanTermsOf(loans: readonly Loan[]): number[] {
  const terms = loans.flatMap((loan) => (loan.termMonths === null ? [] : [loan.termMonths]));
  return unique(terms).sort((a, b) => a - b);
}

/** Quick amounts for the amount question. */
export function quickAmounts(kind: 'deposit' | 'loan', currency: string): number[] {
  if (currency === 'MKD') {
    return kind === 'deposit' ? [50000, 100000, 300000, 1000000] : [100000, 300000, 600000, 1200000];
  }
  return kind === 'deposit' ? [1000, 5000, 10000, 50000] : [5000, 10000, 30000, 50000];
}
