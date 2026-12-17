import { useState } from 'react';

import { mk } from '@/i18n/mk';
import { depositInterest } from '@/lib/calc';
import { formatMoney } from '@/lib/format';
import type { Deposit } from '@/domain/types';

import { CalculatorShell } from './CalculatorShell';
import { GrowthChart } from './GrowthChart';
import { NumberField, parseDigits } from '@/ui/NumberField';
import { ResultRow } from './ResultRow';

const DEFAULT_AMOUNT_MKD = 100000;
/** Default for EUR, USD and every other currency. */
const DEFAULT_AMOUNT_FOREIGN = 5000;
/** Sight deposits have no term, so the estimate is for one year. */
const SIGHT_MONTHS = 12;

type Props = { deposit: Deposit };

/** Estimate of the interest earned on a deposit offer for an amount the user types. */
export function DepositCalculator({ deposit }: Props) {
  const [amountText, setAmountText] = useState(String(deposit.currency === 'MKD' ? DEFAULT_AMOUNT_MKD : DEFAULT_AMOUNT_FOREIGN));
  const months = deposit.isSight || !deposit.termMonths ? SIGHT_MONTHS : deposit.termMonths;

  const amount = parseDigits(amountText);
  const interest = depositInterest(amount, deposit.nominalRate, months);
  const total = interest === null ? null : amount + interest;

  return (
    <CalculatorShell title={mk.compare.calculatorTitle}>
      <NumberField onCard label={`${mk.calculator.amount} (${deposit.currency})`} value={amountText} onChange={setAmountText} />
      <ResultRow label={mk.calculator.interestEarned} value={formatMoney(interest, deposit.currency)} strong />
      <ResultRow label={mk.calculator.totalAtEnd} value={formatMoney(total, deposit.currency)} />
      <ResultRow label={mk.calculator.period} value={mk.calculator.forMonths(months)} />
      <GrowthChart amount={amount} ratePercent={deposit.nominalRate} months={months} currency={deposit.currency} />
    </CalculatorShell>
  );
}
