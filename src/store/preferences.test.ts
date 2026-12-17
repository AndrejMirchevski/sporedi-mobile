import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadPrefs, parsePrefs, savePrefs, serializePrefs, type DepositListPrefs, type LoanListPrefs } from './preferences';

jest.mock('@react-native-async-storage/async-storage', () => {
  const data = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => data.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        data.set(key, value);
      }),
    },
  };
});

const deposits: DepositListPrefs = {
  // "Сите" for the term: the key must exist with `undefined`, otherwise the default (12 months) returns.
  filters: { currencyId: 1, termMonths: undefined, rateTypeId: 2 },
  sort: { key: 'termMonths', order: 'asc' },
  advanced: { termMin: 6, minRate: 2.5 },
};

const loans: LoanListPrefs = {
  filters: { loanTypeId: 3 },
  sort: { key: 'totalCostRate', order: 'asc' },
  advanced: { maxTotalCostRate: 9 },
  secured: false,
};

describe('parsePrefs', () => {
  it('gives the defaults for nothing, bad JSON or the wrong shape', () => {
    for (const json of [null, 'not json', '[]', '5']) {
      expect(parsePrefs(json)).toEqual({
        favouriteBankIds: [],
        lastDepositFilters: undefined,
        lastLoanFilters: undefined,
        tutorialSeen: false,
        language: 'mk',
      });
    }
  });

  it('keeps "Сите" as an explicit undefined after a round trip', () => {
    const parsed = parsePrefs(
      serializePrefs({ favouriteBankIds: [4], lastDepositFilters: deposits, lastLoanFilters: loans, tutorialSeen: true, language: 'sq' }),
    );
    expect(parsed.lastDepositFilters?.filters).toHaveProperty('termMonths', undefined);
    expect(parsed.lastDepositFilters).toEqual(deposits);
    expect(parsed.lastLoanFilters).toEqual(loans);
    expect(parsed.favouriteBankIds).toEqual([4]);
    expect(parsed.tutorialSeen).toBe(true);
    expect(parsed.language).toBe('sq');
  });

  it('treats a missing or non-boolean tutorial flag as not seen', () => {
    expect(parsePrefs(JSON.stringify({ tutorialSeen: 'yes' })).tutorialSeen).toBe(false);
  });

  it('falls back to Macedonian for a missing or unknown language', () => {
    expect(parsePrefs(JSON.stringify({})).language).toBe('mk');
    expect(parsePrefs(JSON.stringify({ language: 'de' })).language).toBe('mk');
  });

  it('ignores invalid values and falls back to the default sort', () => {
    const parsed = parsePrefs(
      JSON.stringify({
        lastDepositFilters: { filters: { currencyId: 'x', termMonths: 6 }, sort: { key: 'bogus', order: 'up' }, advanced: { minRate: null } },
      }),
    );
    expect(parsed.lastDepositFilters).toEqual({
      filters: { termMonths: 6 },
      sort: { key: 'nominalRate', order: 'desc' },
      advanced: { minRate: undefined },
    });
  });
});

describe('savePrefs / loadPrefs', () => {
  it('saves one part without losing the other', async () => {
    await savePrefs({ lastDepositFilters: deposits });
    await savePrefs({ lastLoanFilters: loans });
    const loaded = await loadPrefs();
    expect(loaded.lastDepositFilters).toEqual(deposits);
    expect(loaded.lastLoanFilters).toEqual(loans);
  });

  it('remembers that the tutorial was seen without touching the filters', async () => {
    await savePrefs({ tutorialSeen: true });
    const loaded = await loadPrefs();
    expect(loaded.tutorialSeen).toBe(true);
    expect(loaded.lastDepositFilters).toEqual(deposits);
  });

  it('remembers the language without touching the filters', async () => {
    await savePrefs({ language: 'en' });
    const loaded = await loadPrefs();
    expect(loaded.language).toBe('en');
    expect(loaded.lastLoanFilters).toEqual(loans);
  });

  it('falls back to the defaults when storage fails', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('disk'));
    expect((await loadPrefs()).lastDepositFilters).toBeUndefined();
  });
});
