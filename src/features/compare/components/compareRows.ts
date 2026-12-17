import type { Deposit, Loan } from '@/domain/types';
import { mk } from '@/i18n/mk';
import { formatDate, formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { reliableTotalCostRate } from '@/lib/loanCost';
import type { CompareItem } from '@/store/compareSelection';

export type CompareCell = { text: string; best: boolean };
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

function row(label: string, texts: string[], best: number[] = []): CompareRow {
  return { label, cells: texts.map((text, index) => ({ text, best: best.includes(index) })) };
}

function textOrDash(text: string): string {
  return text.trim() === '' ? UNKNOWN : text;
}

function yesNo(value: boolean): string {
  return value ? mk.detail.yes : mk.detail.no;
}

/** Table rows for deposits: only the highest rate is marked. */
export function depositRows(deposits: readonly Deposit[]): CompareRow[] {
  return [
    row(
      mk.compare.rows.rate,
      deposits.map((d) => formatPercent(d.nominalRate)),
      bestIndexes(deposits.map((d) => d.nominalRate), 'max'),
    ),
    row(mk.compare.rows.term, deposits.map((d) => formatTerm(d.termMonths))),
    row(mk.compare.rows.currency, deposits.map((d) => d.currency)),
    row(mk.compare.rows.minAmount, deposits.map((d) => formatMoney(d.minAmount, d.currency))),
    row(mk.compare.rows.rateType, deposits.map((d) => textOrDash(d.rateType))),
    row(mk.compare.rows.updated, deposits.map((d) => formatDate(d.updatedAt))),
  ];
}

/**
 * Table rows for loans: lowest rate, lowest СВТ and highest maximum amount are marked.
 * A СВТ lower than the nominal rate is a data error: it is shown but never marked (see `reliableTotalCostRate`).
 */
export function loanRows(loans: readonly Loan[]): CompareRow[] {
  return [
    row(
      mk.compare.rows.rate,
      loans.map((l) => formatPercent(l.nominalRate)),
      bestIndexes(loans.map((l) => l.nominalRate), 'min'),
    ),
    row(
      mk.compare.rows.totalCost,
      loans.map((l) => (l.totalCostRate > 0 ? formatPercent(l.totalCostRate) : UNKNOWN)),
      bestIndexes(loans.map(reliableTotalCostRate), 'min'),
    ),
    row(
      mk.compare.rows.maxAmount,
      loans.map((l) => formatMoney(l.maxAmount, l.currency)),
      bestIndexes(loans.map((l) => l.maxAmount), 'max'),
    ),
    row(mk.compare.rows.term, loans.map((l) => (l.termMonths ? formatTerm(l.termMonths) : UNKNOWN))),
    row(mk.compare.rows.currency, loans.map((l) => l.currency)),
    row(mk.compare.rows.rateType, loans.map((l) => textOrDash(l.rateType))),
    row(mk.compare.rows.fxClause, loans.map((l) => yesNo(l.fxClause))),
    row(mk.compare.rows.secured, loans.map((l) => yesNo(l.secured))),
  ];
}
