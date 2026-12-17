import { mk } from '@/i18n/mk';

/** Inserts "." between groups of three digits: "60000" → "60.000". */
function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Formats a number with a decimal comma and a fixed number of decimals: 3.1 → "3,10". */
function formatNumber(value: number, decimals: number): string {
  const [whole, fraction] = Math.abs(value).toFixed(decimals).split('.');
  const sign = value < 0 && Number(`${whole}.${fraction ?? 0}`) !== 0 ? '-' : '';
  return `${sign}${groupThousands(whole)}${fraction ? `,${fraction}` : ''}`;
}

/**
 * Money with the currency written after the amount.
 * `formatMoney(60000, 'MKD')` → "60.000,00 ден.", EUR → "60.000,00 €", any other code is printed as given.
 * `null` gives "—".
 */
export function formatMoney(amount: number | null, currency: string): string {
  if (amount === null || !Number.isFinite(amount)) return mk.format.empty;
  return `${formatNumber(amount, 2)} ${currencyLabel(currency)}`;
}

/** The currency as written after an amount: "ден." for MKD, "€" for EUR, any other code as given. */
export function currencyLabel(currency: string): string {
  return currency === 'MKD' ? mk.format.denar : currency === 'EUR' ? '€' : currency;
}

/** `formatPercent(3.1)` → "3,10%". */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return mk.format.empty;
  return `${formatNumber(value, 2)}%`;
}

/** `formatTerm(12)` → "12 месеци", `1` → "1 месец", `null` or `0` → "По видување". */
export function formatTerm(months: number | null): string {
  if (!months) return mk.format.sight;
  return `${months} ${months === 1 ? mk.format.month : mk.format.months}`;
}

/**
 * ISO date → "dd.mm.yyyy". Reads the text directly instead of using `Date`,
 * so the result never depends on the phone's time zone.
 */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : mk.format.empty;
}
