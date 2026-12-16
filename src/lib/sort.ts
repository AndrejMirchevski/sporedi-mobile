import type {
  DepositSort,
  DepositSortKey,
  LoanSort,
  LoanSortKey,
  SortOrder,
} from '@/domain/types';

/** Deposits: highest rate first. */
export const DEFAULT_DEPOSIT_SORT: DepositSort = { key: 'nominalRate', order: 'desc' };

/** Loans: lowest rate first. */
export const DEFAULT_LOAN_SORT: LoanSort = { key: 'nominalRate', order: 'asc' };

/** The natural order for each deposit sort option, used when the user picks a key. */
export const DEPOSIT_SORT_ORDERS: Record<DepositSortKey, SortOrder> = {
  nominalRate: 'desc',
  bankName: 'asc',
  minAmount: 'asc',
  termMonths: 'asc',
};

/** The natural order for each loan sort option, used when the user picks a key. */
export const LOAN_SORT_ORDERS: Record<LoanSortKey, SortOrder> = {
  nominalRate: 'asc',
  totalCostRate: 'asc',
  maxAmount: 'desc',
  termMonths: 'asc',
};

function isMissing(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), 'mk');
}

/**
 * Returns a new sorted array; the input is not changed.
 * Numbers compare numerically, text with the Macedonian collation.
 * Missing values (null/undefined) always come last, whatever the order.
 * Ties are broken by bank name (A→Ш) so the result is stable.
 */
export function sortBy<T extends { bankName: string }>(
  list: readonly T[],
  key: keyof T,
  order: SortOrder,
): T[] {
  const direction = order === 'asc' ? 1 : -1;

  return [...list].sort((x, y) => {
    const a = x[key];
    const b = y[key];

    if (isMissing(a) || isMissing(b)) {
      if (isMissing(a) && isMissing(b)) return x.bankName.localeCompare(y.bankName, 'mk');
      return isMissing(a) ? 1 : -1;
    }

    return compareValues(a, b) * direction || x.bankName.localeCompare(y.bankName, 'mk');
  });
}
