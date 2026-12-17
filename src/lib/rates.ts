/** Currencies shown first on the exchange-rate list, in this order. */
const PRIORITY_CODES: readonly string[] = ['EUR', 'USD', 'CHF', 'GBP'];

/** Position of a code among the priority currencies; every other code comes after them. */
function priority(code: string): number {
  const index = PRIORITY_CODES.indexOf(code);
  return index === -1 ? PRIORITY_CODES.length : index;
}

/** EUR, USD, CHF, GBP first, then the rest alphabetically by code. Returns a new array. */
export function sortRates<T extends { code: string }>(rates: readonly T[]): T[] {
  return [...rates].sort((a, b) => priority(a.code) - priority(b.code) || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
}
