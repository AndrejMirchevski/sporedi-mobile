/**
 * Exact request and response shapes of the NBRM API (https://sporedi.nbrm.mk/to/api/public/).
 *
 * Field names are copied from the real responses in docs/api-samples/, typos included
 * (`interesetRate…`, `depozitId`). Do not "fix" them: the API only understands these names.
 * Only code inside src/api/ may import this file; the rest of the app uses src/domain/types.ts.
 * Facts about the values (units, special cases) are in docs/api-samples/NOTES.md.
 */

/** Every response is wrapped in this envelope. */
export type RawResponse<T> = {
  isSuccess: boolean;
  data: T;
};

/** Body of an HTTP 400 from the API, e.g. for an unknown or inactive id. */
export type RawErrorResponse = {
  isSuccess: false;
  /** Macedonian text, sometimes missing. */
  message?: string;
};

/** Body of every lookup POST (`currency`, `bank`, `interestRateType`, `loanType`): no filters. */
export type RawEmptyRequest = Record<string, never>;

// ---------- Lookups ----------

/** POST currency */
export type RawCurrency = {
  currencyId: number;
  /** Cyrillic label used in offers, e.g. "МКД". */
  description: string;
  /** ISO code, e.g. "MKD". */
  iso: string;
  /** ISO numeric code as text, e.g. "807". */
  num: string;
  isActive: boolean;
};
export type RawCurrencyResponse = RawResponse<RawCurrency[]>;

/**
 * POST bank. The API also sends `notifyOnEmails` and `notifyOnEmailList` (staff email addresses).
 * They are left out on purpose: the app must never read, show or store them.
 */
export type RawBank = {
  bankId: number;
  /** Full name, the same text as `bankDescription` in offers. */
  description: string;
  shortName: string;
  /** "НЕМА BIC" for savings houses. */
  bic: string;
  baseUrl: string;
  /** Link to the bank's source file or page for deposits (often an .xlsx). */
  depositUrl: string;
  /** Link to the bank's source file or page for loans (often an .xlsx). */
  loanUrl: string;
  isActive: boolean;
};
export type RawBankResponse = RawResponse<RawBank[]>;

/** GET bank/{bankId}: one bank plus its logo. */
export type RawBankDetail = RawBank & {
  /** 50×50 PNG as base64, without a `data:` prefix. */
  logo: string;
  /** Same image as `logo`. */
  logoBase64: string;
};
export type RawBankDetailResponse = RawResponse<RawBankDetail>;

/** POST interestRateType */
export type RawInterestRateType = {
  interesetRateTypeId: number;
  description: string;
  isActive: boolean;
};
export type RawInterestRateTypeResponse = RawResponse<RawInterestRateType[]>;

/** POST loanType */
export type RawLoanType = {
  loanTypeId: number;
  description: string;
  isActive: boolean;
};
export type RawLoanTypeResponse = RawResponse<RawLoanType[]>;

/** GET incomeType */
export type RawIncomeType = {
  incomeTypeId: number;
  description: string;
  isActive: boolean;
};
export type RawIncomeTypeResponse = RawResponse<RawIncomeType[]>;

/** One item of GET depositDeadlineMonths / loanDeadlineMonths. 0 = sight deposit. */
export type RawDeadlineMonths = {
  deadlineMonths: number;
};
/** Both deadline endpoints wrap the list twice: `data.data`. */
export type RawDeadlineMonthsResponse = RawResponse<RawResponse<RawDeadlineMonths[]>>;

// ---------- Offers ----------

/** One item of POST deposit. No field is ever null. */
export type RawDeposit = {
  depozitId: number;
  /** Full bank name; offers carry no bankId. */
  bankDescription: string;
  interesetRateTypeDescription: string;
  /** Cyrillic currency label, e.g. "МКД" (see RawCurrency.description). */
  currencyDescription: string;
  /** Despite the name, this is the MINIMUM deposit amount (the website's "Минимален износ"). */
  maxAmount: number;
  /** 0 for sight deposits. */
  deadlineMonths: number;
  isSightDeposit: boolean;
  /** Percent, e.g. 3.1 = 3,10%. */
  nominalInterestRate: number;
  /** Free text from the bank ("Додатни информации"), can be long. */
  additionalData: string;
  urlDeposit: string;
  /** ISO date-time without time zone (Skopje local time), e.g. "2026-12-16T10:00:25.27". */
  timestamp: string;
};
export type RawDepositResponse = RawResponse<RawDeposit[]>;

/** One item of POST loan. No field is ever null. */
export type RawLoan = {
  loanId: number;
  /** Full bank name; offers carry no bankId. */
  bankDescription: string;
  incomeTypeDescription: string;
  interesetRateTypeDescription: string;
  /** Девизна клаузула. */
  foreignExchangeClause: boolean;
  loanTypeDescription: string;
  isLoanSecured: boolean;
  /** Cyrillic currency label, e.g. "ЕУР". */
  currencyDescription: string;
  /** Maximum loan amount. */
  maxAmount: number;
  deadlineMonths: number;
  /** Percent. */
  nominalInterestRate: number;
  /** СВТ, percent. */
  totalCostRate: number;
  /** Free text from the bank, can be long. */
  additionalData: string;
  urlLoan: string;
  /** ISO date-time without time zone (Skopje local time). */
  timestamp: string;
};
export type RawLoanResponse = RawResponse<RawLoan[]>;

// ---------- Offer requests ----------

/** Paging works on both offer endpoints. Page is 1-based. */
type RawPaging = {
  Page?: number;
  PageSize?: number;
};

/**
 * Body of POST deposit. Only filters that were tested on the live API are listed.
 * BankId takes a single id (an array is rejected with HTTP 400).
 * SortBy/SortOrder also work, but the app sorts on the phone, so they are not sent.
 */
export type RawDepositRequest = RawPaging & {
  BankId?: number;
  CurrencyId?: number;
  InteresetRateTypeId?: number;
  DeadlineMonths?: number;
  IsSightDeposit?: boolean;
};

/** Body of POST loan. Same rules as RawDepositRequest. */
export type RawLoanRequest = RawPaging & {
  BankId?: number;
  CurrencyId?: number;
  InteresetRateTypeId?: number;
  DeadlineMonths?: number;
  LoanTypeId?: number;
  IncomeTypeId?: number;
};

// ---------- Exchange rates (NBRM's own service, not the sporedi API) ----------

/**
 * One row of the exchange-rate list: one currency on one day (docs/api-samples/exchange-rates.json).
 * The response is a plain array of these, with no `{ isSuccess, data }` envelope.
 * One unit of `oznaka` costs `sreden / nomin` denars.
 */
export type RawExchangeRate = {
  rBr: number;
  /** The day the rate is valid for: ISO without time zone, e.g. "2026-12-10T00:00:00". */
  datum: string;
  /** Numeric ISO 4217 code, e.g. "978". */
  valuta: string;
  /** ISO 4217 letter code, e.g. "EUR". */
  oznaka: string;
  /** Country, in Macedonian / English / Albanian. */
  drzava: string;
  drzavaAng: string;
  drzavaAl: string;
  /** Number of foreign units the middle rate is quoted for (1, or 100 for some currencies). */
  nomin: number;
  /** Middle rate (среден курс) in denars for `nomin` units. */
  sreden: number;
  /** Currency name in Macedonian / English / Albanian. */
  nazivMak: string;
  nazivAng: string;
  nazivAl: string;
  /** The previous published day. Not used by the app. */
  datum_f: string;
};

export type RawExchangeRateResponse = RawExchangeRate[];
