/**
 * TanStack Query hooks: the only way screens get data.
 * Lookups (banks, currencies, types) change rarely and are cached for 24 hours.
 * Offers (deposits, loans) are cached for 10 minutes; pull-to-refresh calls `refetch()`.
 */
import { keepPreviousData, useQueries, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

import type { Bank, BankLogos, Deposit, DepositFilters, Loan, LoanFilters } from '@/domain/types';

import {
  getBank,
  getBanks,
  getCurrencies,
  getDeposits,
  getDepositTerms,
  getExchangeRates,
  getIncomeTypes,
  getLoans,
  getLoanTerms,
  getLoanTypes,
  getRateTypes,
} from './endpoints';

const HOUR_MS = 60 * 60 * 1000;
const LOOKUP_STALE_MS = 24 * HOUR_MS;
const OFFERS_STALE_MS = 10 * 60 * 1000;
const RATES_STALE_MS = HOUR_MS;

/** Query keys, exported so a screen can invalidate or prefetch without typing key strings. */
export const queryKeys = {
  banks: ['banks'],
  bank: (id: number) => ['bank', id],
  currencies: ['currencies'],
  rateTypes: ['rateTypes'],
  loanTypes: ['loanTypes'],
  incomeTypes: ['incomeTypes'],
  depositTerms: ['depositTerms'],
  loanTerms: ['loanTerms'],
  deposits: (filters: DepositFilters) => ['deposits', filters],
  loans: (filters: LoanFilters) => ['loans', filters],
  exchangeRates: ['exchangeRates'],
} as const;

// ---------- Lookups ----------

export const useBanks = () =>
  useQuery({ queryKey: queryKeys.banks, queryFn: getBanks, staleTime: LOOKUP_STALE_MS });

export const useCurrencies = () =>
  useQuery({ queryKey: queryKeys.currencies, queryFn: getCurrencies, staleTime: LOOKUP_STALE_MS });

export const useRateTypes = () =>
  useQuery({ queryKey: queryKeys.rateTypes, queryFn: getRateTypes, staleTime: LOOKUP_STALE_MS });

export const useLoanTypes = () =>
  useQuery({ queryKey: queryKeys.loanTypes, queryFn: getLoanTypes, staleTime: LOOKUP_STALE_MS });

export const useIncomeTypes = () =>
  useQuery({ queryKey: queryKeys.incomeTypes, queryFn: getIncomeTypes, staleTime: LOOKUP_STALE_MS });

/** Deposit term options in months; 0 = sight deposit. */
export const useDepositTerms = () =>
  useQuery({ queryKey: queryKeys.depositTerms, queryFn: getDepositTerms, staleTime: LOOKUP_STALE_MS });

export const useLoanTerms = () =>
  useQuery({ queryKey: queryKeys.loanTerms, queryFn: getLoanTerms, staleTime: LOOKUP_STALE_MS });

/** Module-level so TanStack can memoise it: the same results give the same map, and lists do not re-render. */
function collectLogos(results: UseQueryResult<Bank>[]): BankLogos {
  const logos = new Map<number, string>();
  for (const { data } of results) {
    if (data?.logoUri) logos.set(data.id, data.logoUri);
  }
  return logos;
}

/**
 * Logos of all active banks, fetched with one request per bank (the bank list has no logos).
 * Never fails: a bank whose request failed or has no logo is just missing from the map.
 */
export function useBankLogos(): BankLogos {
  const { data: banks } = useBanks();
  return useQueries({
    queries: (banks ?? []).map((bank) => ({
      queryKey: queryKeys.bank(bank.id),
      queryFn: () => getBank(bank.id),
      staleTime: LOOKUP_STALE_MS,
      retry: false,
    })),
    combine: collectLogos,
  });
}

// ---------- Offers ----------

/** Deposit offers for the filters. Keeps the previous list on screen while new filters load. */
export const useDeposits = (filters: DepositFilters = {}) =>
  useQuery({
    queryKey: queryKeys.deposits(filters),
    queryFn: () => getDeposits(filters),
    staleTime: OFFERS_STALE_MS,
    placeholderData: keepPreviousData,
  });

/** Loan offers for the filters. Keeps the previous list on screen while new filters load. */
export const useLoans = (filters: LoanFilters = {}) =>
  useQuery({
    queryKey: queryKeys.loans(filters),
    queryFn: () => getLoans(filters),
    staleTime: OFFERS_STALE_MS,
    placeholderData: keepPreviousData,
  });

// ---------- Detail ----------

/**
 * The API has no detail endpoint, so an offer is looked up in every cached list.
 * Returns `undefined` if it is in none (for example the app was reopened on a detail screen).
 */
function useCachedOffer<T extends { id: string }>(listKey: 'deposits' | 'loans', id: string): T | undefined {
  const queryClient = useQueryClient();
  for (const [, list] of queryClient.getQueriesData<T[]>({ queryKey: [listKey] })) {
    const found = list?.find((offer) => offer.id === id);
    if (found) return found;
  }
  return undefined;
}

/** One deposit from the cached lists, `undefined` if not found. */
export const useDepositById = (id: string): Deposit | undefined => useCachedOffer<Deposit>('deposits', id);

/** One loan from the cached lists, `undefined` if not found. */
export const useLoanById = (id: string): Loan | undefined => useCachedOffer<Loan>('loans', id);

// ---------- Exchange rates ----------

/** Latest exchange rates (`null` data = none published in the last days). Cached for one hour. */
export const useExchangeRates = () =>
  useQuery({ queryKey: queryKeys.exchangeRates, queryFn: getExchangeRates, staleTime: RATES_STALE_MS });
