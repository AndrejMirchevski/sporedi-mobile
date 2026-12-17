import type { Deposit, Loan } from '@/domain/types';
import { reliableTotalCostRate } from '@/lib/loanCost';

/** The deposit currency Home highlights: denar deposits, the ones most people use. */
const HIGHLIGHT_CURRENCY = 'MKD';

/**
 * The denar deposit with the highest nominal rate. A rate of 0 means "not given" and never wins.
 * On a tie the first one in the list wins.
 */
export function bestDeposit(deposits: readonly Deposit[]): Deposit | undefined {
  let best: Deposit | undefined;
  for (const deposit of deposits) {
    if (deposit.currency !== HIGHLIGHT_CURRENCY || deposit.nominalRate <= 0) continue;
    if (best === undefined || deposit.nominalRate > best.nominalRate) best = deposit;
  }
  return best;
}

/**
 * The loan with the lowest total cost rate (СВТ). A СВТ that is 0 or lower than the nominal rate
 * is not trusted (see `reliableTotalCostRate`) and never wins. On a tie the first one in the list wins.
 */
export function cheapestLoan(loans: readonly Loan[]): Loan | undefined {
  let best: Loan | undefined;
  let bestCost = Infinity;
  for (const loan of loans) {
    const cost = reliableTotalCostRate(loan);
    if (cost !== null && cost < bestCost) {
      best = loan;
      bestCost = cost;
    }
  }
  return best;
}

/** The newest `updatedAt` of the offers (ISO strings compare correctly as text); undefined for no offers. */
export function latestUpdate(offers: readonly { updatedAt: string }[]): string | undefined {
  let latest: string | undefined;
  for (const { updatedAt } of offers) {
    if (updatedAt && (latest === undefined || updatedAt > latest)) latest = updatedAt;
  }
  return latest;
}
