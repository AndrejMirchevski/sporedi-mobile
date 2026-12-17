import type { Loan } from '@/domain/types';

import { onePerBank } from './advisor';
import { loanPrincipalForPayment } from './calc';
import { reliableTotalCostRate } from './loanCost';

/**
 * "Колку можам да позајмам?": how much each bank could lend for a monthly payment.
 * Pure functions on domain types. Every result is an estimate from the nominal rate.
 */

/** The payment is asked in denars, so only denar loans are compared. */
export const BORROW_CURRENCY = 'MKD';

/** Loan type preselected on the screen, as the API spells it. */
export const DEFAULT_LOAN_TYPE = 'Потрошувачки-ненаменски';

/** Term preselected on the screen, while enough banks offer it. */
export const DEFAULT_TERM_MONTHS = 60;

/** With fewer banks than this the first screen looks empty, so another term is preselected. */
const MIN_PRESELECTED_BANKS = 3;

export type BorrowOffer = {
  loan: Loan;
  /** The most this offer could lend: what the payment can repay, up to the bank's maximum. */
  amount: number;
  /** True when the bank's maximum is lower than what the payment could repay. */
  capped: boolean;
};

function borrowable(loans: readonly Loan[]): Loan[] {
  return loans.filter((loan) => loan.currency === BORROW_CURRENCY && loan.termMonths !== null);
}

/** Loan types that have denar offers, A→Z. */
export function borrowTypes(loans: readonly Loan[]): string[] {
  const names = borrowable(loans).map((loan) => loan.loanType);
  return [...new Set(names)].filter((name) => name.trim() !== '').sort((a, b) => a.localeCompare(b, 'mk'));
}

/** Terms in months that have denar offers of this type, shortest first. */
export function borrowTerms(loans: readonly Loan[], loanType: string): number[] {
  const terms = borrowable(loans)
    .filter((loan) => loan.loanType === loanType)
    .flatMap((loan) => (loan.termMonths === null ? [] : [loan.termMonths]));
  return [...new Set(terms)].sort((a, b) => a - b);
}

/** The user's choice while it still exists, else the default type, else the first one. */
export function pickLoanType(types: readonly string[], chosen: string | undefined): string | undefined {
  return [chosen, DEFAULT_LOAN_TYPE].find((type) => type !== undefined && types.includes(type)) ?? types[0];
}

/** How many banks have a denar offer of this type and term: the number of cards the screen would show. */
function bankCount(loans: readonly Loan[], loanType: string, months: number): number {
  const matching = borrowable(loans).filter((loan) => loan.loanType === loanType && loan.termMonths === months);
  return onePerBank(matching).length;
}

/**
 * The user's choice while this type has it. Otherwise `DEFAULT_TERM_MONTHS` if enough banks offer it,
 * else the term with the most banks (on a tie, the one closest to the default).
 */
export function pickTerm(loans: readonly Loan[], loanType: string, chosen: number | undefined): number | undefined {
  const terms = borrowTerms(loans, loanType);
  if (chosen !== undefined && terms.includes(chosen)) return chosen;
  if (bankCount(loans, loanType, DEFAULT_TERM_MONTHS) >= MIN_PRESELECTED_BANKS) return DEFAULT_TERM_MONTHS;
  const distance = (months: number) => Math.abs(months - DEFAULT_TERM_MONTHS);
  return terms
    .map((months) => ({ months, banks: bankCount(loans, loanType, months) }))
    .sort((a, b) => b.banks - a.banks || distance(a.months) - distance(b.months))[0]?.months;
}

/** Highest amount first; equal amounts by a trustworthy СВТ (the rest last), nominal rate, bank name. */
function compareOffers(a: BorrowOffer, b: BorrowOffer): number {
  const costA = reliableTotalCostRate(a.loan) ?? Number.MAX_VALUE;
  const costB = reliableTotalCostRate(b.loan) ?? Number.MAX_VALUE;
  return (
    b.amount - a.amount ||
    costA - costB ||
    a.loan.nominalRate - b.loan.nominalRate ||
    a.loan.bankName.localeCompare(b.loan.bankName, 'mk')
  );
}

/** The best offer of each bank for this type and exact term, highest possible amount first. */
export function borrowOffers(
  loans: readonly Loan[],
  needs: { loanType: string; months: number; payment: number },
): BorrowOffer[] {
  const offers = borrowable(loans)
    .filter((loan) => loan.loanType === needs.loanType && loan.termMonths === needs.months)
    .flatMap((loan) => {
      const principal = loanPrincipalForPayment(needs.payment, loan.nominalRate, needs.months);
      if (principal === null) return [];
      const capped = loan.maxAmount !== null && loan.maxAmount < principal;
      const amount = loan.maxAmount === null ? principal : Math.min(principal, loan.maxAmount);
      return [{ loan, amount, capped, bankName: loan.bankName }];
    });

  return onePerBank(offers.sort(compareOffers)).map(({ loan, amount, capped }) => ({ loan, amount, capped }));
}

/**
 * The offers that get "Најдобра понуда", like the loans list: the lowest trustworthy СВТ, all of them
 * if tied. Empty when no СВТ can be trusted.
 */
export function bestBorrowOfferIds(offers: readonly BorrowOffer[]): ReadonlySet<string> {
  const costs = offers.map((offer) => reliableTotalCostRate(offer.loan));
  const lowest = Math.min(...costs.filter((cost): cost is number => cost !== null));
  return new Set(offers.filter((_, index) => costs[index] === lowest).map((offer) => offer.loan.id));
}
