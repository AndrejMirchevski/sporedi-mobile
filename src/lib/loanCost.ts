import type { Loan } from '@/domain/types';

/**
 * The loan's СВТ for choosing the "best" offer, or `null` when it cannot be trusted.
 * СВТ (total cost rate) includes the interest, so it can never be lower than the nominal rate;
 * a СВТ of 0 means "not given". Such a loan stays in every list, it just never wins a "best" pick.
 */
export function reliableTotalCostRate(loan: Pick<Loan, 'nominalRate' | 'totalCostRate'>): number | null {
  return loan.totalCostRate > 0 && loan.totalCostRate >= loan.nominalRate ? loan.totalCostRate : null;
}
