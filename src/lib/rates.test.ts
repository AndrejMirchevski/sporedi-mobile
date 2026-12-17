import { sortRates } from './rates';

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
