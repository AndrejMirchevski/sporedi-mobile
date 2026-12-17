import type { Deposit, Loan } from '@/domain/types';
import { getStrings } from '@/i18n';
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
  const t = getStrings().detail;
  return value ? t.yes : t.no;
}

/** Table rows for deposits: only the highest rate is marked. Labels are in the current language. */
export function depositRows(deposits: readonly Deposit[]): CompareRow[] {
  const labels = getStrings().compare.rows;
  return [
    row(
      labels.rate,
      deposits.map((d) => formatPercent(d.nominalRate)),
      bestIndexes(deposits.map((d) => d.nominalRate), 'max'),
    ),
    row(labels.term, deposits.map((d) => formatTerm(d.termMonths))),
    row(labels.currency, deposits.map((d) => d.currency)),
    row(labels.minAmount, deposits.map((d) => formatMoney(d.minAmount, d.currency))),
    row(labels.rateType, deposits.map((d) => textOrDash(d.rateType))),
    row(labels.updated, deposits.map((d) => formatDate(d.updatedAt))),
  ];
}

/**
 * Table rows for loans: lowest rate, lowest СВТ and highest maximum amount are marked.
 * A СВТ lower than the nominal rate is a data error: it is shown but never marked (see `reliableTotalCostRate`).
 */
export function loanRows(loans: readonly Loan[]): CompareRow[] {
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
    row(
      labels.maxAmount,
      loans.map((l) => formatMoney(l.maxAmount, l.currency)),
      bestIndexes(loans.map((l) => l.maxAmount), 'max'),
    ),
    row(labels.term, loans.map((l) => (l.termMonths ? formatTerm(l.termMonths) : UNKNOWN))),
    row(labels.currency, loans.map((l) => l.currency)),
    row(labels.rateType, loans.map((l) => textOrDash(l.rateType))),
    row(labels.fxClause, loans.map((l) => yesNo(l.fxClause))),
    row(labels.secured, loans.map((l) => yesNo(l.secured))),
  ];
}
