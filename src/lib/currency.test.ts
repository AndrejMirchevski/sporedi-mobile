import type { ExchangeRates } from '@/domain/types';

import { canConvertAll, fromMkd, toMkd } from './currency';

const name = { mk: '', en: '', sq: '' };
const rates: ExchangeRates = {
  date: '2026-12-17',
  rates: [
    { code: 'EUR', name, rate: 61.5, change: null },
    { code: 'USD', name, rate: 52.25, change: 0.1 },
  ],
};

describe('toMkd', () => {
  it('multiplies by the MKD price of one unit', () => {
    expect(toMkd(100, 'EUR', rates)).toBeCloseTo(6150, 6);
    expect(toMkd(2, 'USD', rates)).toBeCloseTo(104.5, 6);
  });

  it('returns denars unchanged, even without rates', () => {
    expect(toMkd(1234.5, 'MKD', rates)).toBe(1234.5);
    expect(toMkd(1234.5, 'MKD', null)).toBe(1234.5);
  });

  it('returns null for an unknown currency or missing rates', () => {
    expect(toMkd(100, 'CHF', rates)).toBeNull();
    expect(toMkd(100, 'EUR', null)).toBeNull();
  });
});

describe('fromMkd', () => {
  it('divides by the MKD price of one unit', () => {
    expect(fromMkd(6150, 'EUR', rates)).toBeCloseTo(100, 6);
  });

  it('is the inverse of toMkd', () => {
    const mkd = toMkd(37.5, 'USD', rates);
    expect(fromMkd(mkd ?? 0, 'USD', rates)).toBeCloseTo(37.5, 6);
  });

  it('returns denars unchanged and null for an unknown currency', () => {
    expect(fromMkd(500, 'MKD', rates)).toBe(500);
    expect(fromMkd(500, 'CHF', rates)).toBeNull();
  });
});

describe('canConvertAll', () => {
  it('needs a rate for every foreign currency', () => {
    expect(canConvertAll(['MKD', 'EUR'], rates)).toBe(true);
    expect(canConvertAll(['MKD', 'CHF'], rates)).toBe(false);
    expect(canConvertAll(['MKD', 'EUR'], null)).toBe(false);
    expect(canConvertAll(['MKD'], null)).toBe(true);
  });
});
