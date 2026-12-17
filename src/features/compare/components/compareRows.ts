import type { Deposit, ExchangeRates, Loan } from '@/domain/types';
import { getStrings } from '@/i18n';
import { toMkd } from '@/lib/currency';
import { formatDate, formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { reliableTotalCostRate } from '@/lib/loanCost';
import type { CompareItem } from '@/store/compareSelection';

/** `sub` is a small line under the text, e.g. the denar equivalent of a foreign amount. */
export type CompareCell = { text: string; best: boolean; sub?: string };
export type CompareRow = { label: string; cells: CompareCell[] };

const UNKNOWN = '—';

export function isDeposit(item: CompareItem): item is Deposit {
  return 'isSight' in item;
}

export function isLoan(item: CompareItem): item is Loan {
  return 'totalCostRate' in item;
}

/**
 * Positions of the best values. Zero and null mean "unknown" and never win.
 * Nothing is marked when fewer than two values are known, or when all known values are equal.
 */
export function bestIndexes(values: readonly (number | null)[], prefer: 'max' | 'min'): number[] {
  const known = values.flatMap((value, index) => (value !== null && value > 0 ? [{ value, index }] : []));
  if (known.length < 2) return [];
  const numbers = known.map((entry) => entry.value);
  const target = prefer === 'max' ? Math.max(...numbers) : Math.min(...numbers);
  if (known.every((entry) => entry.value === target)) return [];
  return known.filter((entry) => entry.value === target).map((entry) => entry.index);
}

function row(label: string, texts: string[], best: number[] = [], subs: (string | undefined)[] = []): CompareRow {
  return { label, cells: texts.map((text, index) => ({ text, best: best.includes(index), sub: subs[index] })) };
}

type Money = { amount: number | null; currency: string };

/**
 * An amount row: each amount in its own currency, with the denar equivalent underneath for foreign
 * ones, and the best marked on the denar values. Without rates, amounts in one currency are still
 * compared directly; amounts in different currencies are not marked.
 */
function amountRow(
  label: string,
  values: readonly Money[],
  prefer: 'max' | 'min' | null,
  rates: ExchangeRates | null,
): CompareRow {
  const sameCurrency = new Set(values.map((value) => value.currency)).size <= 1;
  const mkd = values.map(({ amount, currency }) => (amount === null ? null : toMkd(amount, currency, rates)));
  const comparable = values.map(({ amount }, index) => (sameCurrency ? amount : mkd[index]));
  const subs = values.map(({ currency }, index) =>
    currency === 'MKD' || mkd[index] === null ? undefined : getStrings().compare.approx(formatMoney(mkd[index], 'MKD', 0)),
  );
  const best = prefer === null ? [] : bestIndexes(comparable, prefer);
  return row(label, values.map(({ amount, currency }) => formatMoney(amount, currency)), best, subs);
}

function textOrDash(text: string): string {
  return text.trim() === '' ? UNKNOWN : text;
}

function yesNo(value: boolean): string {
  const t = getStrings().detail;
  return value ? t.yes : t.no;
}

/**
 * Table rows for deposits: only the highest rate is marked. Labels are in the current language.
 * With `rates`, foreign minimum amounts show their denar equivalent.
 */
export function depositRows(deposits: readonly Deposit[], rates: ExchangeRates | null = null): CompareRow[] {
  const labels = getStrings().compare.rows;
  return [
    row(
      labels.rate,
      deposits.map((d) => formatPercent(d.nominalRate)),
      bestIndexes(deposits.map((d) => d.nominalRate), 'max'),
    ),
    row(labels.term, deposits.map((d) => formatTerm(d.termMonths))),
    row(labels.currency, deposits.map((d) => d.currency)),
    amountRow(labels.minAmount, deposits.map((d) => ({ amount: d.minAmount, currency: d.currency })), null, rates),
    row(labels.rateType, deposits.map((d) => textOrDash(d.rateType))),
    row(labels.updated, deposits.map((d) => formatDate(d.updatedAt))),
  ];
}

/**
 * Table rows for loans: lowest rate, lowest СВТ and highest maximum amount are marked.
 * A СВТ lower than the nominal rate is a data error: it is shown but never marked (see `reliableTotalCostRate`).
 * With `rates`, foreign maximum amounts also show their denar equivalent and are ranked in denars.
 */
export function loanRows(loans: readonly Loan[], rates: ExchangeRates | null = null): CompareRow[] {
  const labels = getStrings().compare.rows;
  return [
    row(
      labels.rate,
      loans.map((l) => formatPercent(l.nominalRate)),
      bestIndexes(loans.map((l) => l.nominalRate), 'min'),
    ),
    row(
      labels.totalCost,
      loans.map((l) => (l.totalCostRate > 0 ? formatPercent(l.totalCostRate) : UNKNOWN)),
      bestIndexes(loans.map(reliableTotalCostRate), 'min'),
    ),
    amountRow(labels.maxAmount, loans.map((l) => ({ amount: l.maxAmount, currency: l.currency })), 'max', rates),
    row(labels.term, loans.map((l) => (l.termMonths ? formatTerm(l.termMonths) : UNKNOWN))),
    row(labels.currency, loans.map((l) => l.currency)),
    row(labels.rateType, loans.map((l) => textOrDash(l.rateType))),
    row(labels.fxClause, loans.map((l) => yesNo(l.fxClause))),
    row(labels.secured, loans.map((l) => yesNo(l.secured))),
  ];
}
