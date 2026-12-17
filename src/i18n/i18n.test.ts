import { formatMoney, formatTerm } from '@/lib/format';

import { DEFAULT_LANGUAGE, getStrings, isLanguage, LANGUAGES, setCurrentLanguage, stringsFor } from './index';

/** Every text value in a strings object, with its path, so empty translations are easy to spot. */
function texts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => texts(child, `${path}.${key}`));
  }
  return [];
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

  it('recognises only the three languages', () => {
    expect(LANGUAGES.map((l) => l.id).every(isLanguage)).toBe(true);
    expect(isLanguage('de')).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });
});
