import type { DepositNeeds, LoanNeeds } from '@/lib/advisor';

import type { Answers } from './flowTypes';

/**
 * Turns the chat answers into the advisor's needs. Returns null until every required answer is given.
 * Names (loan type, rate type) are passed as the API spells them, the currency as its ISO code.
 */
export function depositNeedsOf(answers: Answers): DepositNeeds | null {
  const { currency, amount, months, maxMonths, rateType } = answers;
  if (currency === undefined || amount === undefined || months === undefined) return null;
  return { currency, amount, months, maxMonths: months === null ? maxMonths : undefined, rateType };
}

export function loanNeedsOf(answers: Answers): LoanNeeds | null {
  const { loanType, currency, amount, months, rateType } = answers;
  if (loanType === undefined || currency === undefined || amount === undefined) return null;
  if (months === undefined || months === null) return null;
  return { loanType, currency, amount, months, rateType };
}
