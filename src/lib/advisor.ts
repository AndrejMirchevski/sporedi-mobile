import type { Deposit, Loan } from '@/domain/types';

import { depositInterest, loanMonthlyPayment, loanTotalInterest, loanTotalPaid } from './calc';
import { reliableTotalCostRate } from './loanCost';
import { sortBy } from './sort';

/**
 * The brain of the help assistant: picks the best offers for what the user told it.
 * Pure functions on domain types. The caller passes the offers it already loaded
 * (same cache as the lists) and shows the estimates as "Проценка".
 */

/** The most offers a recommendation shows by default. */
export const DEFAULT_PICK_LIMIT = 3;

/** Months used to estimate a sight deposit, which has no term of its own. */
export const SIGHT_ESTIMATE_MONTHS = 12;

/** Comparable form of a name: lower case, single spaces. */
function nameKey(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isValidAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount > 0;
}

/** Keeps the first (best) offer of each bank, so the user sees different banks. */
export function onePerBank<T extends { bankName: string }>(sorted: readonly T[]): T[] {
  const seen = new Set<string>();
  return sorted.filter((offer) => {
    const key = nameKey(offer.bankName);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ---------- Deposits ----------

export type DepositNeeds = {
  /** ISO code, e.g. "MKD". */
  currency: string;
  /** The amount to deposit, in that currency. */
  amount: number;
  /**
   * Wanted term in months. 0 = needs the money at any time (sight deposits only).
   * null = "не знам": any fixed term up to `maxMonths` (sight deposits excluded).
   */
  months: number | null;
  /** Longest acceptable term when `months` is null; no limit when missing. */
  maxMonths?: number;
  /** Rate type name, e.g. "Фиксна"; missing = any. */
  rateType?: string;
};

export type DepositPick = {
  offer: Deposit;
  /** Estimated interest over the offer's term (12 months for a sight deposit). */
  earned: number | null;
  /** Amount plus `earned`. */
  total: number | null;
};

function fitsDepositTerm(deposit: Deposit, { months, maxMonths }: DepositNeeds): boolean {
  if (months === 0) return deposit.isSight;
  if (deposit.isSight || deposit.termMonths === null) return false;
  if (months === null) return maxMonths === undefined || deposit.termMonths <= maxMonths;
  return deposit.termMonths === months;
}

/** The best deposits for the needs: highest nominal rate first, one per bank, at most `limit`. */
export function recommendDeposits(
  all: readonly Deposit[],
  needs: DepositNeeds,
  limit: number = DEFAULT_PICK_LIMIT,
): DepositPick[] {
  if (!isValidAmount(needs.amount)) return [];
  const rateType = needs.rateType === undefined ? null : nameKey(needs.rateType);

  const matching = all.filter(
    (deposit) =>
      deposit.currency === needs.currency &&
      (deposit.minAmount === null || deposit.minAmount <= needs.amount) &&
      fitsDepositTerm(deposit, needs) &&
      (rateType === null || nameKey(deposit.rateType) === rateType),
  );

  return onePerBank(sortBy(matching, 'nominalRate', 'desc'))
    .slice(0, Math.max(0, limit))
    .map((offer) => {
      const earned = depositInterest(needs.amount, offer.nominalRate, offer.termMonths ?? SIGHT_ESTIMATE_MONTHS);
      return { offer, earned, total: earned === null ? null : needs.amount + earned };
    });
}

// ---------- Loans ----------

export type LoanNeeds = {
  /** Loan type name, e.g. "Станбени". */
  loanType: string;
  /** ISO code, e.g. "MKD". */
  currency: string;
  /** The amount needed, in that currency. */
  amount: number;
  /** Wanted term in months; loans must have exactly this term, like the loans list. */
  months: number;
  /** Rate type name, e.g. "Фиксна"; missing = any. */
  rateType?: string;
};

export type LoanPick = {
  offer: Loan;
  /** Estimates from the nominal rate, the amount and the term the user asked for. */
  monthly: number | null;
  totalPaid: number | null;
  totalInterest: number | null;
};

/** Cheapest first by a trustworthy СВТ (the rest last), then by nominal rate, then bank name. */
function sortLoansByCost(loans: readonly Loan[]): Loan[] {
  return [...loans].sort((a, b) => {
    const costA = reliableTotalCostRate(a);
    const costB = reliableTotalCostRate(b);
    if (costA !== costB) {
      if (costA === null) return 1;
      if (costB === null) return -1;
      return costA - costB;
    }
    return a.nominalRate - b.nominalRate || a.bankName.localeCompare(b.bankName, 'mk');
  });
}

/** The best loans for the needs: lowest СВТ first, one per bank, at most `limit`. */
export function recommendLoans(
  all: readonly Loan[],
  needs: LoanNeeds,
  limit: number = DEFAULT_PICK_LIMIT,
): LoanPick[] {
  if (!isValidAmount(needs.amount)) return [];
  const rateType = needs.rateType === undefined ? null : nameKey(needs.rateType);
  const loanType = nameKey(needs.loanType);

  const matching = all.filter(
    (loan) =>
      loan.currency === needs.currency &&
      nameKey(loan.loanType) === loanType &&
      (loan.maxAmount === null || loan.maxAmount >= needs.amount) &&
      loan.termMonths === needs.months &&
      (rateType === null || nameKey(loan.rateType) === rateType),
  );

  return onePerBank(sortLoansByCost(matching))
    .slice(0, Math.max(0, limit))
    .map((offer) => ({
      offer,
      monthly: loanMonthlyPayment(needs.amount, offer.nominalRate, needs.months),
      totalPaid: loanTotalPaid(needs.amount, offer.nominalRate, needs.months),
      totalInterest: loanTotalInterest(needs.amount, offer.nominalRate, needs.months),
    }));
}
