/**
 * Raw API shapes → domain types, and domain filters → raw request bodies.
 * This is the only place where raw API field names are read or written.
 * Filtering on the phone (mock mode, several banks) is in filters.ts.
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
import { sortRates } from '@/lib/rates';

import { ApiError } from './client';
import type {
  RawBank,
  RawBankDetail,
  RawCurrency,
  RawDeadlineMonths,
  RawDeposit,
  RawDepositRequest,
  RawExchangeRate,
  RawIncomeType,
  RawInterestRateType,
  RawLoan,
  RawLoanRequest,
  RawLoanType,
  RawResponse,
} from './raw-types';

// ---------- Envelope ----------

/** Returns `data` from a `{ isSuccess, data }` response; `isSuccess: false` becomes an ApiError. */
export function unwrap<T>(response: RawResponse<T>): T {
  if (!response.isSuccess) throw new ApiError(200, 'isSuccess: false');
  return response.data;
}

// ---------- Lookups ----------

/** Drops items the API marks as inactive. */
export function activeOnly<T extends { isActive: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.isActive);
}

export function mapBank(raw: RawBank | RawBankDetail): Bank {
  const bank: Bank = { id: raw.bankId, name: raw.description, shortName: raw.shortName, website: raw.baseUrl };
  const logo = 'logo' in raw ? raw.logo || raw.logoBase64 : '';
  return logo ? { ...bank, logoUri: `data:image/png;base64,${logo}` } : bank;
}

export function mapCurrency(raw: RawCurrency): Currency {
  return { id: raw.currencyId, code: raw.iso, name: raw.description };
}

export function mapRateType(raw: RawInterestRateType): RateType {
  return { id: raw.interesetRateTypeId, name: raw.description };
}

export function mapLoanType(raw: RawLoanType): LoanType {
  return { id: raw.loanTypeId, name: raw.description };
}

export function mapIncomeType(raw: RawIncomeType): IncomeType {
  return { id: raw.incomeTypeId, name: raw.description };
}

/** Term options in months, without duplicates, shortest first. 0 = sight deposit. */
export function mapTerms(raw: RawDeadlineMonths[]): number[] {
  return [...new Set(raw.map((item) => item.deadlineMonths))].sort((a, b) => a - b);
}

// ---------- Offers ----------

/** Offers carry only names, so they are linked to banks and currencies by name. */
export type OfferLookups = {
  bankIdByName: Map<string, number>;
  /** Cyrillic currency label ("МКД") → ISO code ("MKD"). */
  isoByLabel: Map<string, string>;
};

/** Compares names the way a person would: ignores case and extra spaces. Also used by filters.ts. */
export function nameKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function toOfferLookups(banks: Bank[], currencies: Currency[]): OfferLookups {
  return {
    bankIdByName: new Map(banks.map((bank) => [nameKey(bank.name), bank.id])),
    isoByLabel: new Map(currencies.map((currency) => [nameKey(currency.name), currency.code])),
  };
}

/** The API sends 0 for "no value". */
function positiveOrNull(value: number): number | null {
  return value > 0 ? value : null;
}

/**
 * Empty → undefined. Otherwise percent-encodes raw Cyrillic or spaces so iOS can open the link;
 * decoding first keeps already-encoded URLs from being encoded twice.
 */
function optionalUrl(url: string): string | undefined {
  const trimmed = url.trim();
  if (trimmed === '') return undefined;
  try {
    return encodeURI(decodeURI(trimmed));
  } catch {
    return encodeURI(trimmed);
  }
}

/** Unknown bank names keep the API's text and get `bankId: null`; cards only need `bankName`. */
function bankIdOf(bankName: string, lookups: OfferLookups): number | null {
  return lookups.bankIdByName.get(nameKey(bankName)) ?? null;
}

/** Unknown currency labels are kept as the API sends them. */
function currencyCodeOf(label: string, lookups: OfferLookups): string {
  return lookups.isoByLabel.get(nameKey(label)) ?? label;
}

export function mapDeposit(raw: RawDeposit, lookups: OfferLookups): Deposit {
  const isSight = raw.isSightDeposit;
  return {
    id: String(raw.depozitId),
    bankId: bankIdOf(raw.bankDescription, lookups),
    bankName: raw.bankDescription,
    currency: currencyCodeOf(raw.currencyDescription, lookups),
    termMonths: isSight ? null : positiveOrNull(raw.deadlineMonths),
    isSight,
    // The API calls it maxAmount, but for deposits it is the minimum amount (docs/api-samples/NOTES.md).
    minAmount: positiveOrNull(raw.maxAmount),
    rateType: raw.interesetRateTypeDescription,
    nominalRate: raw.nominalInterestRate,
    info: raw.additionalData,
    updatedAt: raw.timestamp,
    url: optionalUrl(raw.urlDeposit),
  };
}

export function mapLoan(raw: RawLoan, lookups: OfferLookups): Loan {
  return {
    id: String(raw.loanId),
    bankId: bankIdOf(raw.bankDescription, lookups),
    bankName: raw.bankDescription,
    loanType: raw.loanTypeDescription,
    incomeType: raw.incomeTypeDescription,
    rateType: raw.interesetRateTypeDescription,
    currency: currencyCodeOf(raw.currencyDescription, lookups),
    fxClause: raw.foreignExchangeClause,
    secured: raw.isLoanSecured,
    maxAmount: positiveOrNull(raw.maxAmount),
    termMonths: positiveOrNull(raw.deadlineMonths),
    nominalRate: raw.nominalInterestRate,
    totalCostRate: raw.totalCostRate,
    info: raw.additionalData,
    updatedAt: raw.timestamp,
    url: optionalUrl(raw.urlLoan),
  };
}

// ---------- Requests ----------
// No paging (the API returns the whole list without it) and no sorting (the app sorts on the phone).
// `bankIds` is never sent: the API accepts one bank only, so it is applied with filterByBanks.

export function toDepositRequest(filters: DepositFilters): RawDepositRequest {
  return {
    CurrencyId: filters.currencyId,
    InteresetRateTypeId: filters.rateTypeId,
    DeadlineMonths: filters.termMonths === 0 ? undefined : filters.termMonths,
    IsSightDeposit: filters.termMonths === 0 ? true : undefined,
  };
}

export function toLoanRequest(filters: LoanFilters): RawLoanRequest {
  return {
    LoanTypeId: filters.loanTypeId,
    IncomeTypeId: filters.incomeTypeId,
    CurrencyId: filters.currencyId,
    InteresetRateTypeId: filters.rateTypeId,
    DeadlineMonths: filters.termMonths,
  };
}

// ---------- Exchange rates ----------

/** Middle rate in denars for one unit; `nomin` is the number of units the API quotes it for. */
const unitRate = (row: RawExchangeRate): number => row.sreden / row.nomin;

/** Removes floating-point noise from a difference of two rates (the API gives four decimals). */
const roundChange = (value: number): number => Math.round(value * 1e6) / 1e6;

/**
 * Latest day in the rows, with each currency's rate on that day and its change against the day before
 * (the previous date in the data where the currency has a row). `null` when there are no rows.
 */
export function mapExchangeRates(rows: readonly RawExchangeRate[]): ExchangeRates | null {
  if (rows.length === 0) return null;
  // ISO dates sort as text.
  const latest = rows.reduce((max, row) => (row.datum > max ? row.datum : max), rows[0].datum);
  const rates = rows
    .filter((row) => row.datum === latest)
    .map((row) => {
      const earlier = rows
        .filter((other) => other.oznaka === row.oznaka && other.datum < latest)
        .reduce<RawExchangeRate | null>((best, other) => (best === null || other.datum > best.datum ? other : best), null);
      return {
        code: row.oznaka,
        name: { mk: row.nazivMak, en: row.nazivAng, sq: row.nazivAl },
        rate: unitRate(row),
        change: earlier === null ? null : roundChange(unitRate(row) - unitRate(earlier)),
      };
    });
  return { date: latest, rates: sortRates(rates) };
}
