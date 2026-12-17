import type { RawExchangeRate } from './raw-types';
import { mapExchangeRates } from './mappers';
import mockRows from './mocks/exchange-rates.json';

function row(oznaka: string, datum: string, sreden: number, nomin = 1): RawExchangeRate {
  return {
    rBr: 1,
    datum,
    valuta: '000',
    oznaka,
    drzava: 'д',
    drzavaAng: 'c',
    drzavaAl: 'v',
    nomin,
    sreden,
    nazivMak: `${oznaka} мк`,
    nazivAng: `${oznaka} en`,
    nazivAl: `${oznaka} sq`,
    datum_f: datum,
  };
}

describe('mapExchangeRates', () => {
  it('returns null when there are no rows', () => {
    expect(mapExchangeRates([])).toBeNull();
  });

  it('uses the latest date, divides by nomin and compares with the previous date', () => {
    const result = mapExchangeRates([
      row('EUR', '2026-12-16T00:00:00', 61.5),
      row('EUR', '2026-12-17T00:00:00', 61.6),
      row('JPY', '2026-12-16T00:00:00', 36),
      row('JPY', '2026-12-17T00:00:00', 35, 100),
    ]);
    expect(result?.date).toBe('2026-12-17T00:00:00');
    const eur = result?.rates.find((rate) => rate.code === 'EUR');
    expect(eur?.rate).toBe(61.6);
    expect(eur?.change).toBe(0.1);
    expect(eur?.name).toEqual({ mk: 'EUR мк', en: 'EUR en', sq: 'EUR sq' });
    const jpy = result?.rates.find((rate) => rate.code === 'JPY');
    expect(jpy?.rate).toBeCloseTo(0.35, 10);
    expect(jpy?.change).toBeCloseTo(-35.65, 10);
  });

  it('has no change for a currency without an earlier date, and ignores one missing on the latest date', () => {
    const result = mapExchangeRates([
      row('USD', '2026-12-17T00:00:00', 57),
      row('RUB', '2026-12-16T00:00:00', 0.7),
    ]);
    expect(result?.rates.map((rate) => rate.code)).toEqual(['USD']);
    expect(result?.rates[0].change).toBeNull();
  });

  it('maps the real sample: 31 currencies, EUR USD CHF GBP first', () => {
    const result = mapExchangeRates(mockRows);
    expect(result?.date).toBe('2026-12-17T00:00:00');
    expect(result?.rates).toHaveLength(31);
    expect(result?.rates.slice(0, 4).map((rate) => rate.code)).toEqual(['EUR', 'USD', 'CHF', 'GBP']);
    expect(result?.rates[0].rate).toBe(61.5923);
    expect(result?.rates[0].change).toBe(-0.016);
    expect(result?.rates[4].code).toBe('AUD');
  });
});
