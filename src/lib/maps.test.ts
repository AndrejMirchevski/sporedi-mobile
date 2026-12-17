import { mapsSearchUrl } from './maps';

const BASE = 'https://www.google.com/maps/search/?api=1&query=';

describe('mapsSearchUrl', () => {
  it('encodes Cyrillic names', () => {
    expect(mapsSearchUrl('банка')).toBe(`${BASE}%D0%B1%D0%B0%D0%BD%D0%BA%D0%B0`);
  });

  it('encodes spaces and characters that would break the query string', () => {
    expect(mapsSearchUrl('A&B #1')).toBe(`${BASE}A%26B%20%231`);
  });

  it('trims surrounding whitespace', () => {
    expect(mapsSearchUrl('  Komercijalna ')).toBe(`${BASE}Komercijalna`);
  });
});
