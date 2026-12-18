import { getStrings } from '@/i18n';

/*
 * Words ("ден.", "месеци", "По видување", "—") come from the current UI language (`getStrings()`), read on
 * every call, so text formatted during a render follows a language switch. Number format stays the same.
 */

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
 * `null` gives "—". Pass `decimals = 0` for whole amounts in a sentence: "300.000 ден.".
 */
export function formatMoney(amount: number | null, currency: string, decimals = 2): string {
  if (amount === null || !Number.isFinite(amount)) return getStrings().format.empty;
  return `${formatNumber(amount, decimals)} ${currencyLabel(currency)}`;
}

/** `formatMultiple(1.3733)` → "1,37×". `null` gives "—". */
export function formatMultiple(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return getStrings().format.empty;
  return `${formatNumber(value, 2)}×`;
}

/** The currency as written after an amount: "ден." for MKD ("MKD" in EN/SQ), "€" for EUR, any other code as given. */
export function currencyLabel(currency: string): string {
  return currency === 'MKD' ? getStrings().format.denar : currency === 'EUR' ? '€' : currency;
}

/** `formatPercent(3.1)` → "3,10%". */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return getStrings().format.empty;
  return `${formatNumber(value, 2)}%`;
}

/** Exchange rate with four decimals, like the National Bank publishes it: `formatRate(61.6366)` → "61,6366". */
export function formatRate(value: number): string {
  if (!Number.isFinite(value)) return getStrings().format.empty;
  return formatNumber(value, 4);
}

/** `formatTerm(12)` → "12 месеци", `1` → "1 месец", `null` or `0` → "По видување". */
export function formatTerm(months: number | null): string {
  const words = getStrings().format;
  if (!months) return words.sight;
  return `${months} ${months === 1 ? words.month : words.months}`;
}

/** A rate type the API names in Macedonian ("Фиксна") in the current language; unknown names are shown as given. */
export function formatRateType(name: string): string {
  return getStrings().format.rateTypes[name.trim().toLowerCase()] ?? name;
}

/**
 * ISO date → "dd.mm.yyyy". Reads the text directly instead of using `Date`,
 * so the result never depends on the phone's time zone.
 */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : getStrings().format.empty;
}
