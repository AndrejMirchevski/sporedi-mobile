import { formatMoney, formatRateType, formatTerm } from '@/lib/format';

import { DEFAULT_LANGUAGE, getStrings, isLanguage, LANGUAGES, setCurrentLanguage, stringsFor } from './index';

/** Every text value in a strings object, with its path, so empty translations are easy to spot. */
function texts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => texts(child, `${path}.${key}`));
  }
  return [];
}

/** Every path in a strings object with its kind: text, or a function and how many arguments it takes. */
function shape(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return [`${path}:text`];
  if (typeof value === 'function') return [`${path}:fn(${value.length})`];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => shape(child, `${path}.${key}`));
  }
  return [`${path}:other`];
}

afterEach(() => setCurrentLanguage(DEFAULT_LANGUAGE));

describe('languages', () => {
  it('starts in Macedonian', () => {
    expect(getStrings()).toBe(stringsFor('mk'));
    expect(formatTerm(12)).toBe('12 месеци');
  });

  it('switches the text of pure functions with the current language', () => {
    setCurrentLanguage('en');
    expect(formatTerm(1)).toBe('1 month');
    expect(formatTerm(null)).toBe('On demand');
    expect(formatMoney(60000, 'MKD')).toBe('60.000,00 MKD');
    setCurrentLanguage('sq');
    expect(formatTerm(6)).toBe('6 muaj');
  });

  it('has no empty text in any language', () => {
    for (const { id } of LANGUAGES) {
      const empty = texts(stringsFor(id)).filter(([, text]) => text.trim() === '');
      expect(empty).toEqual([]);
    }
  });

  it('has the same keys, and functions with the same arguments, in every language', () => {
    const reference = shape(stringsFor(DEFAULT_LANGUAGE)).sort();
    for (const { id } of LANGUAGES) {
      expect(shape(stringsFor(id)).sort()).toEqual(reference);
    }
  });

  it('names the rate types the API writes in Macedonian in the current language', () => {
    expect(formatRateType('Фиксна')).toBe('Фиксна');
    setCurrentLanguage('en');
    expect(formatRateType('Комбинирана')).toBe('Combined');
    expect(formatRateType(' Варијабилна ')).toBe('Variable');
    expect(formatRateType('Нешто ново')).toBe('Нешто ново');
    setCurrentLanguage('sq');
    expect(formatRateType('Фиксна')).toBe('Fikse');
  });

  it('recognises only the three languages', () => {
    expect(LANGUAGES.map((l) => l.id).every(isLanguage)).toBe(true);
    expect(isLanguage('de')).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });
});
