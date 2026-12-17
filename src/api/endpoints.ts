/**
 * One function per API endpoint. Each returns domain types (src/domain/types.ts).
 * With USE_MOCKS the data comes from src/api/mocks/ and filters are applied on the phone.
 * Screens never call these directly: they use the hooks in queries.ts.
 */
import type {
  Bank,
  Currency,
  Deposit,
  DepositFilters,
  ExchangeRates,
  IncomeType,
  Loan,
  LoanFilters,
  LoanType,
  RateType,
} from '@/domain/types';

import { ApiError, getJson, postJson } from './client';
import { EXCHANGE_RATES_URL, USE_MOCKS } from './config';
import { filterByBanks, filterDeposits, filterLoans, type FilterLookups } from './filters';
import {
  activeOnly,
  mapBank,
  mapCurrency,
  mapDeposit,
  mapExchangeRates,
  mapIncomeType,
  mapLoan,
  mapLoanType,
  mapRateType,
  mapTerms,
  toDepositRequest,
  toLoanRequest,
  toOfferLookups,
  unwrap,
  type OfferLookups,
} from './mappers';
import * as mocks from './mocks';
import type {
  RawBankDetailResponse,
  RawBankResponse,
  RawCurrencyResponse,
  RawDeadlineMonthsResponse,
  RawDepositResponse,
  RawExchangeRateResponse,
  RawIncomeTypeResponse,
  RawInterestRateTypeResponse,
  RawLoanResponse,
  RawLoanTypeResponse,
} from './raw-types';

/**
 * Keeps the last loaded value of a lookup, so offer calls can reuse it.
 * `fresh()` always loads (the lookup hooks use it); `cached()` loads only the first time.
 * A failed load is forgotten, so the next call tries again.
 */
function memoised<T>(load: () => Promise<T>) {
  let last: Promise<T> | null = null;
  const fresh = (): Promise<T> => {
    const pending = load();
    last = pending;
    pending.catch(() => {
      if (last === pending) last = null;
    });
    return pending;
  };
  return { fresh, cached: (): Promise<T> => last ?? fresh() };
}

/** Mock data, or a POST with an empty body. */
function lookup<T>(mock: T, path: string): Promise<T> {
  return USE_MOCKS ? Promise.resolve(mock) : postJson<T>(path);
}

const banks = memoised(async () =>
  activeOnly(unwrap(await lookup<RawBankResponse>(mocks.mockBanks, 'bank'))).map(mapBank),
);
const currencies = memoised(async () =>
  activeOnly(unwrap(await lookup<RawCurrencyResponse>(mocks.mockCurrencies, 'currency'))).map(mapCurrency),
);
const rateTypes = memoised(async () =>
  activeOnly(
    unwrap(await lookup<RawInterestRateTypeResponse>(mocks.mockRateTypes, 'interestRateType')),
  ).map(mapRateType),
);
const loanTypes = memoised(async () =>
  activeOnly(unwrap(await lookup<RawLoanTypeResponse>(mocks.mockLoanTypes, 'loanType'))).map(mapLoanType),
);

// ---------- Lookups ----------

export const getBanks = (): Promise<Bank[]> => banks.fresh();
export const getCurrencies = (): Promise<Currency[]> => currencies.fresh();
export const getRateTypes = (): Promise<RateType[]> => rateTypes.fresh();
export const getLoanTypes = (): Promise<LoanType[]> => loanTypes.fresh();

export async function getIncomeTypes(): Promise<IncomeType[]> {
  const raw = USE_MOCKS ? mocks.mockIncomeTypes : await getJson<RawIncomeTypeResponse>('incomeType');
  return activeOnly(unwrap(raw)).map(mapIncomeType);
}

/** Deposit term options in months; 0 = sight deposit. */
export async function getDepositTerms(): Promise<number[]> {
  const raw = USE_MOCKS ? mocks.mockDepositTerms : await getJson<RawDeadlineMonthsResponse>('depositDeadlineMonths');
  return mapTerms(unwrap(unwrap(raw)));
}

/** Loan term options in months. */
export async function getLoanTerms(): Promise<number[]> {
  const raw = USE_MOCKS ? mocks.mockLoanTerms : await getJson<RawDeadlineMonthsResponse>('loanDeadlineMonths');
  return mapTerms(unwrap(unwrap(raw)));
}

/** One bank. Throws ApiError(400) for an unknown id, like the API. */
export async function getBank(id: number): Promise<Bank> {
  if (USE_MOCKS) {
    // Only bank 1 has a captured detail (with logo); the others fall back to the list entry without one.
    const detail = mocks.mockBankDetail.data;
    const raw = detail.bankId === id ? detail : mocks.mockBanks.data.find((bank) => bank.bankId === id);
    if (!raw) throw new ApiError(400, `unknown bank ${id}`);
    return mapBank(raw);
  }
  return mapBank(unwrap(await getJson<RawBankDetailResponse>(`bank/${id}`)));
}

// ---------- Offers ----------

/**
 * Banks and currencies for linking offers by name. If a lookup fails, offers still load:
 * bankId stays null and the currency keeps the API's Cyrillic label.
 */
async function offerLookups(): Promise<OfferLookups> {
  const [bankList, currencyList] = await Promise.all([
    banks.cached().catch((): Bank[] => []),
    currencies.cached().catch((): Currency[] => []),
  ]);
  return toOfferLookups(bankList, currencyList);
}

/** Only used in mock mode, where every filter is applied on the phone. */
async function mockFilterLookups(): Promise<FilterLookups> {
  const [currencyList, rateTypeList, loanTypeList, incomeTypeList] = await Promise.all([
    currencies.cached(),
    rateTypes.cached(),
    loanTypes.cached(),
    getIncomeTypes(),
  ]);
  return { currencies: currencyList, rateTypes: rateTypeList, loanTypes: loanTypeList, incomeTypes: incomeTypeList };
}

export async function getDeposits(filters: DepositFilters = {}): Promise<Deposit[]> {
  if (USE_MOCKS) {
    const [lookups, filterLookups] = await Promise.all([offerLookups(), mockFilterLookups()]);
    const all = unwrap(mocks.mockDeposits).map((raw) => mapDeposit(raw, lookups));
    return filterDeposits(all, filters, filterLookups);
  }
  const [response, lookups] = await Promise.all([
    postJson<RawDepositResponse>('deposit', toDepositRequest(filters)),
    offerLookups(),
  ]);
  return filterByBanks(
    unwrap(response).map((raw) => mapDeposit(raw, lookups)),
    filters.bankIds,
  );
}

export async function getLoans(filters: LoanFilters = {}): Promise<Loan[]> {
  if (USE_MOCKS) {
    const [lookups, filterLookups] = await Promise.all([offerLookups(), mockFilterLookups()]);
    const all = unwrap(mocks.mockLoans).map((raw) => mapLoan(raw, lookups));
    return filterLoans(all, filters, filterLookups);
  }
  const [response, lookups] = await Promise.all([
    postJson<RawLoanResponse>('loan', toLoanRequest(filters)),
    offerLookups(),
  ]);
  return filterByBanks(
    unwrap(response).map((raw) => mapLoan(raw, lookups)),
    filters.bankIds,
  );
}

// ---------- Exchange rates ----------

/** How many days back the rate list is asked for. No rates are published on some days, so the latest one is shown. */
const RATES_DAYS_BACK = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The date as the rate service expects it: dd.MM.yyyy. */
function rateServiceDate(date: Date): string {
  const part = (value: number) => String(value).padStart(2, '0');
  return `${part(date.getDate())}.${part(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** The latest published middle rates with the change against the day before; `null` if none were published. */
export async function getExchangeRates(): Promise<ExchangeRates | null> {
  if (USE_MOCKS) return mapExchangeRates(mocks.mockExchangeRates);
  const today = new Date();
  const start = new Date(today.getTime() - RATES_DAYS_BACK * DAY_MS);
  const query = `StartDate=${rateServiceDate(start)}&EndDate=${rateServiceDate(today)}&format=json`;
  return mapExchangeRates(await getJson<RawExchangeRateResponse>(`${EXCHANGE_RATES_URL}?${query}`));
}
