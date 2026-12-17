import type { Deposit, Loan } from '@/domain/types';

/**
 * "Повеќе филтри": filters the API cannot do, applied on the phone to the list it returned
 * (after the normal filters, before sorting). An `undefined` field means "no filter".
 */

/** Deposit filters. */
export type DepositAdvancedFilters = {
  /** Shortest term, in months, inclusive. */
  termMin?: number;
  /** Longest term, in months, inclusive. */
  termMax?: number;
  /** The amount the user has: keeps deposits whose minimum amount is not above it (or unknown). */
  myAmount?: number;
  /** Lowest acceptable nominal rate, percent. */
  minRate?: number;
};

/** Loan filters. */
export type LoanAdvancedFilters = {
  termMin?: number;
  termMax?: number;
  /** The amount the user needs: keeps loans whose maximum amount is not below it (or unknown). */
  amountNeeded?: number;
  /** Highest acceptable СВТ (total cost rate), percent. */
  maxTotalCostRate?: number;
};

type TermRange = { termMin?: number; termMax?: number };

/** True if the offer's term is inside the range; an offer without a term (sight deposit) is never inside one. */
function inTermRange(termMonths: number | null, { termMin, termMax }: TermRange): boolean {
  if (termMin === undefined && termMax === undefined) return true;
  if (termMonths === null) return false;
  return (termMin === undefined || termMonths >= termMin) && (termMax === undefined || termMonths <= termMax);
}

/** Applies the advanced deposit filters; returns the same list when none is set. */
export function applyDepositAdvancedFilters(deposits: Deposit[], filters: DepositAdvancedFilters): Deposit[] {
  const { myAmount, minRate } = filters;
  return deposits.filter(
    (deposit) =>
      inTermRange(deposit.termMonths, filters) &&
      (myAmount === undefined || deposit.minAmount === null || deposit.minAmount <= myAmount) &&
      (minRate === undefined || deposit.nominalRate >= minRate),
  );
}

/**
 * Applies the advanced loan filters; returns the same list when none is set.
 * A СВТ of 0 means "not given by the bank", so such loans do not pass a СВТ limit.
 */
export function applyLoanAdvancedFilters(loans: Loan[], filters: LoanAdvancedFilters): Loan[] {
  const { amountNeeded, maxTotalCostRate } = filters;
  return loans.filter(
    (loan) =>
      inTermRange(loan.termMonths, filters) &&
      (amountNeeded === undefined || loan.maxAmount === null || loan.maxAmount >= amountNeeded) &&
      (maxTotalCostRate === undefined || (loan.totalCostRate > 0 && loan.totalCostRate <= maxTotalCostRate)),
  );
}

/**
 * How many advanced filters are active, for the badge on the "Повеќе филтри" button.
 * The term range counts once, even when both ends are set.
 */
export function countAdvancedFilters(filters: DepositAdvancedFilters | LoanAdvancedFilters): number {
  const { termMin, termMax, ...others } = filters;
  const termActive = termMin !== undefined || termMax !== undefined;
  return (termActive ? 1 : 0) + Object.values(others).filter((value) => value !== undefined).length;
}

/** Swaps the term ends if the user picked them the wrong way round (from 24 to 6 → from 6 to 24). */
export function orderTermRange<T extends TermRange>(filters: T): T {
  const { termMin, termMax } = filters;
  if (termMin === undefined || termMax === undefined || termMin <= termMax) return filters;
  return { ...filters, termMin: termMax, termMax: termMin };
}
