/**
 * Real-cost estimate of a loan offer: the monthly payment at the nominal rate, the hidden cost implied by
 * the bank's СВТ, and what a change of the interest rate does. Pure functions, no rounding.
 *
 * СВТ is the bank's all-in effective annual rate for ITS OWN example amount and term, and the API does not itemise
 * fees. So the hidden cost is an "upfront-equivalent fee": the share F of the loan that makes borrowing
 * (1 − F) and repaying the nominal payments cost exactly СВТ. It is an estimate, never an exact fee.
 */

import type { Loan } from '@/domain/types';

import { loanMonthlyPayment, loanTotalCostRepaid } from './calc';
import { reliableTotalCostRate } from './loanCost';
import { parseRateTerms } from './rateTerms';

/** A later change of the rate: from month `afterMonths` on, the loan costs `ratePercent`. 0 = from the first payment. */
export type RateChange = { afterMonths: number; ratePercent: number };

export type LoanSchedule = {
  /** The payment until the rate changes (or for the whole loan). */
  firstPayment: number;
  /** Months paid at `firstPayment`. */
  firstMonths: number;
  /** The payment after the rate change, `null` when the rate never changes. */
  laterPayment: number | null;
  totalPaid: number;
};

/** Present value of `payment` paid monthly for `months` at monthly rate `rate`. */
function annuityValue(payment: number, rate: number, months: number): number {
  return rate === 0 ? payment * months : (payment * (1 - Math.pow(1 + rate, -months))) / rate;
}

/** Payments of a loan whose rate may change once. After the change the balance is repaid over the months left. */
export function loanSchedule(principal: number, ratePercent: number, months: number, change?: RateChange): LoanSchedule | null {
  const payment = loanMonthlyPayment(principal, ratePercent, months);
  if (payment === null) return null;
  const plain: LoanSchedule = { firstPayment: payment, firstMonths: months, laterPayment: null, totalPaid: payment * months };
  if (!change || !Number.isFinite(change.ratePercent) || change.ratePercent < 0 || change.afterMonths >= months) return plain;

  const k = Math.max(0, Math.round(change.afterMonths));
  if (k === 0) {
    const later = loanMonthlyPayment(principal, change.ratePercent, months);
    return later === null ? null : { firstPayment: later, firstMonths: months, laterPayment: null, totalPaid: later * months };
  }
  const r = ratePercent / 100 / 12;
  const grown = Math.pow(1 + r, k);
  const balance = Math.max(0, r === 0 ? principal - payment * k : principal * grown - (payment * (grown - 1)) / r);
  const later = loanMonthlyPayment(balance, change.ratePercent, months - k);
  if (later === null) return plain;
  return { firstPayment: payment, firstMonths: k, laterPayment: later, totalPaid: payment * k + later * (months - k) };
}

/**
 * The hidden cost as a share of the loan (0.02 = 2%): the part of the principal the bank's СВТ implies is paid
 * on top of the interest. Calibrated at the term the СВТ was published for. `null` when it cannot be worked out.
 */
export function loanHiddenCostShare(nominalPercent: number, totalCostPercent: number, months: number, change?: RateChange): number | null {
  const schedule = loanSchedule(1, nominalPercent, months, change);
  if (schedule === null || !Number.isFinite(totalCostPercent) || totalCostPercent <= 0) return null;
  const rate = Math.pow(1 + totalCostPercent / 100, 1 / 12) - 1;
  const later = schedule.laterPayment === null ? 0 : annuityValue(schedule.laterPayment, rate, months - schedule.firstMonths);
  const value = annuityValue(schedule.firstPayment, rate, schedule.firstMonths) + later * Math.pow(1 + rate, -schedule.firstMonths);
  const share = 1 - value;
  return Number.isFinite(share) && share < 1 ? Math.max(0, share) : null;
}

/** How much of the total cost the estimate can explain. */
export type EstimateBasis =
  /** Fixed or single-rate loan: СВТ minus nominal, turned into an upfront-equivalent fee. */
  | 'fees'
  /** Combined loan whose fixed period or follow-up rate is not readable: СВТ mixes fees and the later rate. */
  | 'svt'
  /** No usable СВТ: only the nominal figures are known. */
  | 'nominal';

export type LoanEstimate = {
  basis: EstimateBasis;
  /** Payment at the start, and the one after the fixed period when the text gave it. */
  firstPayment: number;
  firstMonths: number;
  laterPayment: number | null;
  /** Everything repaid at the nominal rate. */
  totalNominal: number;
  /** Upfront-equivalent hidden cost and its share of the amount; `null` unless `basis` is `fees`. */
  hidden: number | null;
  hiddenShare: number | null;
  /** The best total-cost figure: nominal total plus hidden cost, or the СВТ total; `null` for `nominal`. */
  totalReal: number | null;
  /** The rate change read from the bank's text, when the loan is combined and the text names both parts. */
  plan: RateChange | null;
  /** The term the СВТ was calibrated at, and whether the user's term is far from it. */
  calibrationMonths: number;
  termDiffers: boolean;
};

/**
 * The hidden cost of an offer as a share of the loan (0.02 = 2%), at the offer's own term; `null` when the
 * estimate is not possible or the loan's СВТ mixes fees with a later rate (see `EstimateBasis`).
 */
export function offerHiddenShare(loan: Loan): number | null {
  return estimateLoan(loan, 1, loan.termMonths || 12)?.hiddenShare ?? null;
}

/** A term this much shorter or longer than the offer's own makes the СВТ-based estimate rougher. */
const TERM_TOLERANCE = 0.5;

const isCombined = (rateType: string): boolean => /комб/i.test(rateType);

/** The rate change a combined loan states in its text, `null` when the text is not clear enough. */
export function plannedRateChange(loan: Pick<Loan, 'rateType' | 'info'>): RateChange | null {
  if (!isCombined(loan.rateType)) return null;
  const terms = parseRateTerms(loan.info);
  if (!terms || terms.fixedMonths === null || terms.followUpRate === null) return null;
  return { afterMonths: terms.fixedMonths, ratePercent: terms.followUpRate };
}

/** Estimate for borrowing `amount` for `months` on `loan`. `null` for an invalid amount, term or rate. */
export function estimateLoan(loan: Loan, amount: number, months: number): LoanEstimate | null {
  const plan = plannedRateChange(loan);
  const schedule = loanSchedule(amount, loan.nominalRate, months, plan ?? undefined);
  if (schedule === null) return null;

  const calibrationMonths = loan.termMonths || months;
  const termDiffers = !!loan.termMonths && Math.abs(months - loan.termMonths) / loan.termMonths > TERM_TOLERANCE;
  const base = {
    firstPayment: schedule.firstPayment,
    firstMonths: schedule.firstMonths,
    laterPayment: schedule.laterPayment,
    totalNominal: schedule.totalPaid,
    plan,
    calibrationMonths,
    termDiffers,
  };

  const svt = reliableTotalCostRate(loan);
  if (svt === null) return { ...base, basis: 'nominal', hidden: null, hiddenShare: null, totalReal: null };

  if (isCombined(loan.rateType) && plan === null) {
    return { ...base, basis: 'svt', hidden: null, hiddenShare: null, totalReal: loanTotalCostRepaid(amount, svt, months) };
  }

  const share = loanHiddenCostShare(loan.nominalRate, svt, calibrationMonths, plan ?? undefined);
  if (share === null) return { ...base, basis: 'nominal', hidden: null, hiddenShare: null, totalReal: null };
  const hidden = share * amount;
  return { ...base, basis: 'fees', hidden, hiddenShare: share, totalReal: schedule.totalPaid + hidden };
}
