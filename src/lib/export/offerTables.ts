import type { Deposit, ExchangeRates, Loan } from '@/domain/types';
import { getStrings } from '@/i18n';
import { toMkd } from '@/lib/currency';
import { formatMoney, formatPercent, formatTerm } from '@/lib/format';

import type { ExportCell, ExportColumn, ExportTable } from './types';

const UNKNOWN = '—';

function text(value: string): ExportCell {
  return { text: value.trim() === '' ? UNKNOWN : value };
}

/** Rates always have two decimals in the CSV: "3.10". */
function percent(value: number): ExportCell {
  return { text: formatPercent(value), number: value, decimals: 2 };
}

/** A percent that can be missing: 0 means "not given by the bank". */
function optionalPercent(value: number): ExportCell {
  return value > 0 ? percent(value) : { text: UNKNOWN, number: null };
}

function money(amount: number | null, currency: string): ExportCell {
  return { text: formatMoney(amount, currency), number: amount };
}

/** The term as the PDF writes it, and as a number of months for the CSV (empty when there is none). */
function term(months: number | null, emptyText: string): ExportCell {
  return { text: months ? formatTerm(months) : emptyText, number: months || null };
}

/** Whether the table gets the denar-equivalent column: only when rates are known and an offer is in a foreign currency. */
function withMkdColumn(offers: readonly { currency: string }[], rates: ExchangeRates | null): rates is ExchangeRates {
  return rates !== null && offers.some((offer) => offer.currency !== 'MKD');
}

/** An amount in denars at the NBRM rate; a dash when it is missing or the currency has no rate. */
function mkdMoney(amount: number | null, currency: string, rates: ExchangeRates): ExportCell {
  const value = amount === null ? null : toMkd(amount, currency, rates);
  return money(value, 'MKD');
}

function yesNo(value: boolean): ExportCell {
  const t = getStrings().detail;
  return text(value ? t.yes : t.no);
}

/**
 * The deposit columns of the offer card, one row per deposit. Headers are in the current language.
 * With `rates` and a foreign-currency deposit, the minimum amount also comes in denars.
 */
export function depositTable(deposits: readonly Deposit[], rates: ExchangeRates | null = null): ExportTable {
  const addMkd = withMkdColumn(deposits, rates);
  const c = getStrings().exportData.columns;
  // A sight deposit has no term: its CSV cell is empty and the "По видување" column says so.
  const columns: ExportColumn[] = [
    { header: c.bank },
    { header: c.rate },
    { header: c.term, csvHeader: c.termMonths },
    { header: getStrings().format.sight, csvOnly: true },
    { header: c.currency },
    { header: c.minAmount },
    ...(addMkd ? [{ header: c.amountMkd }] : []),
    { header: c.rateType },
  ];
  return {
    columns,
    rows: deposits.map((d) => [
      text(d.bankName),
      percent(d.nominalRate),
      term(d.termMonths, getStrings().format.sight),
      yesNo(d.isSight),
      text(d.currency),
      money(d.minAmount, d.currency),
      ...(addMkd ? [mkdMoney(d.minAmount, d.currency, rates)] : []),
      text(d.rateType),
    ]),
  };
}

/**
 * The loan columns of the offer card, one row per loan. Headers are in the current language.
 * With `rates` and a foreign-currency loan, the maximum amount also comes in denars.
 */
export function loanTable(loans: readonly Loan[], rates: ExchangeRates | null = null): ExportTable {
  const c = getStrings().exportData.columns;
  const addMkd = withMkdColumn(loans, rates);
  return {
    columns: [
      { header: c.bank },
      { header: c.loanType },
      { header: c.rate },
      { header: c.totalCost },
      { header: c.maxAmount },
      ...(addMkd ? [{ header: c.amountMkd }] : []),
      { header: c.term, csvHeader: c.termMonths },
      { header: c.currency },
      { header: c.rateType },
      { header: c.fxClause },
      { header: c.secured },
    ],
    rows: loans.map((l) => [
      text(l.bankName),
      text(l.loanType),
      percent(l.nominalRate),
      optionalPercent(l.totalCostRate),
      money(l.maxAmount, l.currency),
      ...(addMkd ? [mkdMoney(l.maxAmount, l.currency, rates)] : []),
      term(l.termMonths, UNKNOWN),
      text(l.currency),
      text(l.rateType),
      yesNo(l.fxClause),
      yesNo(l.secured),
    ]),
  };
}

/** The newest `updatedAt` of the offers (ISO strings sort as text); null for an empty list. */
export function latestUpdatedAt(offers: readonly { updatedAt: string }[]): string | null {
  return offers.reduce<string | null>((latest, o) => (latest === null || o.updatedAt > latest ? o.updatedAt : latest), null);
}
