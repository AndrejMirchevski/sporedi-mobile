import type { ExchangeRates } from '@/domain/types';

const MKD = 'MKD';

/** Denars for one unit of the currency (NBRM middle rate), or `null` if there is no rate for it. */
function rateOf(currency: string, rates: ExchangeRates | null): number | null {
  if (currency === MKD) return 1;
  const found = rates?.rates.find((rate) => rate.code === currency);
  return found && Number.isFinite(found.rate) && found.rate > 0 ? found.rate : null;
}

/** An amount in `currency` as denars. Denars stay as they are; `null` for a currency without a rate. */
export function toMkd(amount: number, currency: string, rates: ExchangeRates | null): number | null {
  const rate = rateOf(currency, rates);
  return rate === null ? null : amount * rate;
}

/** Denars as an amount in `currency`: the inverse of `toMkd`. */
export function fromMkd(amountMkd: number, currency: string, rates: ExchangeRates | null): number | null {
  const rate = rateOf(currency, rates);
  return rate === null ? null : amountMkd / rate;
}

/** True when every currency is denars or has a rate, so offers in them can be compared in denars. */
export function canConvertAll(currencies: Iterable<string>, rates: ExchangeRates | null): boolean {
  return [...currencies].every((currency) => rateOf(currency, rates) !== null);
}
