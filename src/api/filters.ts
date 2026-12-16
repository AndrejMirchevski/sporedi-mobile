/**
 * Filtering offers on the phone, on domain types.
 * Used for several banks (the API accepts one bank id only) and, in mock mode, for every filter,
 * since the mock samples cannot be filtered by a server.
 */
import type {
  Currency,
  Deposit,
  DepositFilters,
  IncomeType,
  Loan,
  LoanFilters,
  LoanType,
  RateType,
} from '@/domain/types';

import { nameKey } from './mappers';

/** Keeps offers from the chosen banks. No ids or an empty list = all banks. */
export function filterByBanks<T extends { bankId: number | null }>(offers: T[], bankIds?: number[]): T[] {
  if (!bankIds || bankIds.length === 0) return offers;
  const wanted = new Set(bankIds);
  return offers.filter((offer) => offer.bankId !== null && wanted.has(offer.bankId));
}

/** Lookups for filtering mock data, which the server cannot filter. */
export type FilterLookups = {
  currencies: Currency[];
  rateTypes: RateType[];
  loanTypes: LoanType[];
  incomeTypes: IncomeType[];
};

/** True if no id is chosen, or the offer's value equals the chosen item's value. */
function matches<T extends { id: number }>(
  items: T[],
  id: number | undefined,
  value: string,
  pick: (item: T) => string,
): boolean {
  if (id === undefined) return true;
  const item = items.find((candidate) => candidate.id === id);
  return item !== undefined && nameKey(pick(item)) === nameKey(value);
}

const byName = (item: { name: string }) => item.name;
const byCode = (item: Currency) => item.code;

/** Applies every deposit filter on the phone (mock mode). */
export function filterDeposits(deposits: Deposit[], filters: DepositFilters, lookups: FilterLookups): Deposit[] {
  const { termMonths } = filters;
  const filtered = deposits.filter(
    (deposit) =>
      matches(lookups.currencies, filters.currencyId, deposit.currency, byCode) &&
      matches(lookups.rateTypes, filters.rateTypeId, deposit.rateType, byName) &&
      (termMonths === undefined || (termMonths === 0 ? deposit.isSight : deposit.termMonths === termMonths)),
  );
  return filterByBanks(filtered, filters.bankIds);
}

/** Applies every loan filter on the phone (mock mode). */
export function filterLoans(loans: Loan[], filters: LoanFilters, lookups: FilterLookups): Loan[] {
  const filtered = loans.filter(
    (loan) =>
      matches(lookups.currencies, filters.currencyId, loan.currency, byCode) &&
      matches(lookups.rateTypes, filters.rateTypeId, loan.rateType, byName) &&
      matches(lookups.loanTypes, filters.loanTypeId, loan.loanType, byName) &&
      matches(lookups.incomeTypes, filters.incomeTypeId, loan.incomeType, byName) &&
      (filters.termMonths === undefined || loan.termMonths === filters.termMonths),
  );
  return filterByBanks(filtered, filters.bankIds);
}
