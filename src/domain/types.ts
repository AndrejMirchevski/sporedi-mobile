/**
 * Clean app types. Screens, components, src/lib and src/store use only these.
 * The API's own field names live in src/api/raw-types.ts and are converted in src/api/mappers.ts.
 * Owned by the Lead: changing a type here affects every feature.
 */

// ---------- Lookups ----------

export type Bank = {
  id: number;
  /** Full name, e.g. "Стопанска Банка АД Скопје". */
  name: string;
  /** e.g. "СТБСК". */
  shortName: string;
  /** Bank's home page. */
  website: string;
  /** Logo as a `data:image/png;base64,...` URI. Only the single-bank endpoint has it, so it is missing in the bank list. */
  logoUri?: string;
};

/** Logo URIs by bank id. A bank whose logo could not be loaded is simply missing. */
export type BankLogos = ReadonlyMap<number, string>;

export type Currency = {
  id: number;
  /** ISO code, e.g. "MKD", "EUR". */
  code: string;
  /** Cyrillic label, e.g. "МКД". */
  name: string;
};

/** Фиксна, Варијабилна, Комбинирана. */
export type RateType = { id: number; name: string };

/** Станбени, Потрошувачки-наменски … */
export type LoanType = { id: number; name: string };

/** Where the borrower's income is paid: "Банката" (this bank) or "Друга банка". */
export type IncomeType = { id: number; name: string };

// ---------- Offers ----------

export type Deposit = {
  id: string;
  /** null if the bank name could not be matched to the bank list. */
  bankId: number | null;
  bankName: string;
  /** ISO code, e.g. "MKD". */
  currency: string;
  /** null = sight deposit (по видување). */
  termMonths: number | null;
  isSight: boolean;
  /** Smallest amount the bank accepts; null when the bank gives none. */
  minAmount: number | null;
  rateType: string;
  /** Percent, e.g. 3.1 = 3,10%. */
  nominalRate: number;
  /** "Други информации" from the bank. */
  info: string;
  /** ISO date-time, Skopje local time. */
  updatedAt: string;
  /** Bank's page for this product. */
  url?: string;
};

export type Loan = {
  id: string;
  /** null if the bank name could not be matched to the bank list. */
  bankId: number | null;
  bankName: string;
  /** Станбени, Потрошувачки-ненаменски … */
  loanType: string;
  incomeType: string;
  rateType: string;
  /** ISO code, e.g. "EUR". */
  currency: string;
  /** Девизна клаузула. */
  fxClause: boolean;
  secured: boolean;
  maxAmount: number | null;
  termMonths: number | null;
  /** Номинална каматна стапка, percent. */
  nominalRate: number;
  /** СВТ – стапка на вкупни трошоци, percent. */
  totalCostRate: number;
  /** "Други информации" from the bank. */
  info: string;
  /** ISO date-time, Skopje local time. */
  updatedAt: string;
  /** Bank's page for this product. */
  url?: string;
};

// ---------- Filters ----------

// Term options (months) are a plain `number[]`. In the deposit list, 0 means sight deposit.

export type DepositFilters = {
  currencyId?: number;
  /** 0 = sight deposits only. */
  termMonths?: number;
  rateTypeId?: number;
  /** Several banks; applied on the phone because the API accepts only one bank id. */
  bankIds?: number[];
};

export type LoanFilters = {
  loanTypeId?: number;
  incomeTypeId?: number;
  currencyId?: number;
  rateTypeId?: number;
  termMonths?: number;
  /** Several banks; applied on the phone because the API accepts only one bank id. */
  bankIds?: number[];
};

// ---------- Sorting ----------

export type SortOrder = 'asc' | 'desc';

export type DepositSortKey = 'nominalRate' | 'bankName' | 'minAmount' | 'termMonths';
export type LoanSortKey = 'nominalRate' | 'totalCostRate' | 'maxAmount' | 'termMonths';

export type Sort<K extends string> = { key: K; order: SortOrder };
export type DepositSort = Sort<DepositSortKey>;
export type LoanSort = Sort<LoanSortKey>;

// ---------- Exchange rates ----------

/** A currency name in each UI language. */
export type LocalizedName = { mk: string; en: string; sq: string };

export type ExchangeRate = {
  /** ISO letter code, e.g. "EUR". */
  code: string;
  name: LocalizedName;
  /** Middle rate: denars for one unit of the currency. */
  rate: number;
  /** Rate minus the rate on the previous date in the data; `null` if the currency has no earlier date. */
  change: number | null;
};

/** The latest published rates, in display order (EUR, USD, CHF, GBP first, then by code). */
export type ExchangeRates = {
  /** ISO date the rates are valid for. */
  date: string;
  rates: ExchangeRate[];
};
