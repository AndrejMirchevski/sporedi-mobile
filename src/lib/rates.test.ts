import { filterRates, sortRates } from './rates';

const codes = (list: { code: string }[]) => list.map((rate) => rate.code);

describe('sortRates', () => {
  it('puts EUR, USD, CHF, GBP first and the rest alphabetically', () => {
    const input = ['SEK', 'GBP', 'AUD', 'CHF', 'JPY', 'USD', 'EUR', 'CAD'].map((code) => ({ code }));
    expect(codes(sortRates(input))).toEqual(['EUR', 'USD', 'CHF', 'GBP', 'AUD', 'CAD', 'JPY', 'SEK']);
  });

  it('keeps working when a priority currency is missing and does not change the input', () => {
    const input = [{ code: 'NOK' }, { code: 'USD' }, { code: 'DKK' }];
    expect(codes(sortRates(input))).toEqual(['USD', 'DKK', 'NOK']);
    expect(codes(input)).toEqual(['NOK', 'USD', 'DKK']);
  });
});

describe('filterRates', () => {
  const rate = (code: string, mk: string, en: string, sq: string) => ({ code, name: { mk, en, sq } });
  const rates = [
    rate('EUR', 'Евро', 'Euro', 'Euro'),
    rate('USD', 'Американски долар', 'US dollar', 'Dollar amerikan'),
    rate('CHF', 'Швајцарски франк', 'Swiss franc', 'Franga zvicerane'),
  ];

  it('keeps everything for blank text', () => {
    expect(codes(filterRates(rates, '', 'mk'))).toEqual(['EUR', 'USD', 'CHF']);
    expect(codes(filterRates(rates, '   ', 'mk'))).toEqual(['EUR', 'USD', 'CHF']);
  });

  it('matches the code, ignoring case', () => {
    expect(codes(filterRates(rates, 'eur', 'en'))).toEqual(['EUR']);
  });

  it('matches the name in the current language only', () => {
    expect(codes(filterRates(rates, 'евро', 'mk'))).toEqual(['EUR']);
    expect(codes(filterRates(rates, 'dollar', 'en'))).toEqual(['USD']);
    expect(codes(filterRates(rates, 'dollar', 'mk'))).toEqual([]);
    expect(codes(filterRates(rates, 'franga', 'sq'))).toEqual(['CHF']);
  });

  it('finds a Cyrillic name typed in Latin letters', () => {
    expect(codes(filterRates(rates, 'evro', 'mk'))).toEqual(['EUR']);
    expect(codes(filterRates(rates, 'frank', 'mk'))).toEqual(['CHF']);
  });

  it('keeps the order and returns nothing when nothing matches', () => {
    expect(codes(filterRates(rates, 'a', 'en'))).toEqual(['USD', 'CHF']);
    expect(filterRates(rates, 'xyz', 'en')).toEqual([]);
  });
});
