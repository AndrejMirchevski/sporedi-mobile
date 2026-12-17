/**
 * Mock API responses, used by endpoints.ts when USE_MOCKS is true.
 *
 * The JSON files are unchanged copies of the real responses in docs/api-samples/
 * (deposit and loan are subsets, see docs/api-samples/NOTES.md). Each export is typed
 * with its raw response type, so `tsc` fails if a mock stops matching the API shape.
 */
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
} from '../raw-types';

import bankDetail from './bank-1.json';
import banks from './bank.json';
import currencies from './currency.json';
import depositTerms from './depositDeadlineMonths.json';
import deposits from './deposit.json';
import exchangeRates from './exchange-rates.json';
import incomeTypes from './incomeType.json';
import rateTypes from './interestRateType.json';
import loanTerms from './loanDeadlineMonths.json';
import loans from './loan.json';
import loanTypes from './loanType.json';

export const mockBanks: RawBankResponse = banks;
/** The only bank detail (with logo) that was captured: bankId 1. */
export const mockBankDetail: RawBankDetailResponse = bankDetail;
export const mockCurrencies: RawCurrencyResponse = currencies;
export const mockRateTypes: RawInterestRateTypeResponse = rateTypes;
export const mockLoanTypes: RawLoanTypeResponse = loanTypes;
export const mockIncomeTypes: RawIncomeTypeResponse = incomeTypes;
export const mockDepositTerms: RawDeadlineMonthsResponse = depositTerms;
export const mockLoanTerms: RawDeadlineMonthsResponse = loanTerms;
export const mockDeposits: RawDepositResponse = deposits;
export const mockLoans: RawLoanResponse = loans;
/** Eight days of rates (2026-12-10 to 2026-12-17) from NBRM's exchange-rate service. */
export const mockExchangeRates: RawExchangeRateResponse = exchangeRates;
