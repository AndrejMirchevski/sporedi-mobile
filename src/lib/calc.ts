/**
 * Deposit and loan estimates. Pure functions, no rounding: round only when displaying.
 * Invalid input (non-finite, negative amount or rate, term not above 0) returns `null`,
 * which the calculator cards show as "—".
 */

function isValid(amount: number, ratePercent: number, months: number): boolean {
  return (
    Number.isFinite(amount) &&
    Number.isFinite(ratePercent) &&
    Number.isFinite(months) &&
    amount > 0 &&
    ratePercent >= 0 &&
    months > 0
  );
}

/** Simple interest earned on a deposit, before tax. */
export function depositInterest(amount: number, ratePercent: number, months: number): number | null {
  if (!isValid(amount, ratePercent, months)) return null;
  return ((amount * ratePercent) / 100) * (months / 12);
}

/** The most points a growth chart shows, so the bars fit on a small phone. */
export const MAX_GROWTH_POINTS = 12;

/** One bar of the growth chart: the money you put in and the interest earned by `month`. */
export type GrowthPoint = { month: number; principal: number; interest: number };

/**
 * How a deposit grows: one point per month up to 12 months, then 12 evenly spaced points.
 * The last point is always the final month. Invalid input returns `null`.
 */
export function depositGrowth(amount: number, ratePercent: number, months: number): GrowthPoint[] | null {
  if (!isValid(amount, ratePercent, months)) return null;
  const count = Math.min(MAX_GROWTH_POINTS, Math.ceil(months));
  return Array.from({ length: count }, (_, index) => {
    const month = index === count - 1 ? months : Math.round(((index + 1) * months) / count);
    return { month, principal: amount, interest: ((amount * ratePercent) / 100) * (month / 12) };
  });
}

/** Monthly annuity payment of a loan. */
export function loanMonthlyPayment(principal: number, ratePercent: number, months: number): number | null {
  if (!isValid(principal, ratePercent, months)) return null;
  const r = ratePercent / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** The largest loan a monthly payment can repay: the exact inverse of `loanMonthlyPayment`. */
export function loanPrincipalForPayment(payment: number, ratePercent: number, months: number): number | null {
  if (!isValid(payment, ratePercent, months)) return null;
  const r = ratePercent / 100 / 12;
  if (r === 0) return payment * months;
  return (payment * (1 - Math.pow(1 + r, -months))) / r;
}

/** Everything the borrower pays back: monthly payment × months. */
export function loanTotalPaid(principal: number, ratePercent: number, months: number): number | null {
  const monthly = loanMonthlyPayment(principal, ratePercent, months);
  return monthly === null ? null : monthly * months;
}

/**
 * Everything the borrower pays back when the loan costs its СВТ (total cost rate), so fees are included.
 * СВТ is an effective annual rate: the monthly rate is (1 + СВТ)^(1/12) − 1, repaid as an annuity.
 */
export function loanTotalCostRepaid(principal: number, totalCostRatePercent: number, months: number): number | null {
  if (!isValid(principal, totalCostRatePercent, months)) return null;
  const r = Math.pow(1 + totalCostRatePercent / 100, 1 / 12) - 1;
  if (r === 0) return principal;
  return ((principal * r) / (1 - Math.pow(1 + r, -months))) * months;
}

/** How many times the borrowed amount is paid back: 412.000 for 300.000 → 1.37. */
export function repaymentMultiple(principal: number, repaid: number | null): number | null {
  if (repaid === null || !Number.isFinite(principal) || principal <= 0) return null;
  return repaid / principal;
}

/** Interest part of the total paid: total − principal. */
export function loanTotalInterest(principal: number, ratePercent: number, months: number): number | null {
  const total = loanTotalPaid(principal, ratePercent, months);
  return total === null ? null : total - principal;
}
