import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  DepositFilters,
  DepositSort,
  DepositSortKey,
  LoanFilters,
  LoanSort,
  LoanSortKey,
  Sort,
  SortOrder,
} from '@/domain/types';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '@/i18n';
import type { DepositAdvancedFilters, LoanAdvancedFilters } from '@/lib/advancedFilters';

/**
 * Preferences kept on the phone (AsyncStorage): the last filters of both lists, the favourite banks,
 * whether the tutorial was seen, and the UI language.
 * Reading and writing never throw: on any error the app simply starts with the defaults.
 */

const STORAGE_KEY = 'sporedi.prefs.v1';

/** What the user chose on one list. A filter the user set to "Сите" is a key with the value `undefined`. */
export type ListPrefs<F, S, A> = { filters: F; sort: S; advanced: A };

export type DepositListPrefs = ListPrefs<DepositFilters, DepositSort, DepositAdvancedFilters>;
/** `secured` is the "Обезбеден" filter, which only exists on the loans list. */
export type LoanListPrefs = ListPrefs<LoanFilters, LoanSort, LoanAdvancedFilters> & {
  secured: boolean | undefined;
};

export type Prefs = {
  favouriteBankIds: number[];
  /** `undefined` = nothing saved yet, use the defaults. */
  lastDepositFilters: DepositListPrefs | undefined;
  lastLoanFilters: LoanListPrefs | undefined;
  /** The "how to use the app" tutorial has been shown (or skipped), so it does not open again. */
  tutorialSeen: boolean;
  /** UI language from the language screen (T35). */
  language: Language;
};

const DEFAULT_PREFS: Prefs = {
  favouriteBankIds: [],
  lastDepositFilters: undefined,
  lastLoanFilters: undefined,
  tutorialSeen: false,
  language: DEFAULT_LANGUAGE,
};

const DEPOSIT_FILTER_KEYS = ['currencyId', 'termMonths', 'rateTypeId'] as const;
const LOAN_FILTER_KEYS = ['loanTypeId', 'incomeTypeId', 'currencyId', 'rateTypeId', 'termMonths'] as const;
const DEPOSIT_ADVANCED_KEYS = ['termMin', 'termMax', 'myAmount', 'minRate'] as const;
const LOAN_ADVANCED_KEYS = ['termMin', 'termMax', 'amountNeeded', 'maxTotalCostRate'] as const;
const DEPOSIT_SORT_KEYS: readonly DepositSortKey[] = ['nominalRate', 'bankName', 'minAmount', 'termMonths'];
const LOAN_SORT_KEYS: readonly LoanSortKey[] = ['nominalRate', 'totalCostRate', 'maxAmount', 'termMonths'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNumberList(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number' && Number.isFinite(item));
}

/**
 * Reads the listed numeric fields. A stored `null` becomes an explicit `undefined` ("Сите"), which differs
 * from a missing key (= use the default); anything that is not a finite number is ignored.
 */
function pickNumbers<K extends string>(raw: unknown, keys: readonly K[]): Partial<Record<K, number | undefined>> {
  const result: Partial<Record<K, number | undefined>> = {};
  if (!isRecord(raw)) return result;
  for (const key of keys) {
    const value = raw[key];
    if (value === null) result[key] = undefined;
    else if (typeof value === 'number' && Number.isFinite(value)) result[key] = value;
  }
  return result;
}

function parseSort<K extends string>(raw: unknown, keys: readonly K[], fallback: Sort<K>): Sort<K> {
  if (!isRecord(raw)) return fallback;
  const { key, order } = raw;
  const validKey = keys.find((candidate) => candidate === key);
  if (validKey === undefined || (order !== 'asc' && order !== 'desc')) return fallback;
  return { key: validKey, order: order === 'asc' ? 'asc' : 'desc' } satisfies { key: K; order: SortOrder };
}

function parseBankIds(raw: unknown): { bankIds?: number[] } {
  return isRecord(raw) && isNumberList(raw.bankIds) ? { bankIds: raw.bankIds } : {};
}

function parseDepositPrefs(raw: unknown): DepositListPrefs | undefined {
  if (!isRecord(raw)) return undefined;
  return {
    filters: { ...pickNumbers(raw.filters, DEPOSIT_FILTER_KEYS), ...parseBankIds(raw.filters) },
    sort: parseSort(raw.sort, DEPOSIT_SORT_KEYS, { key: 'nominalRate', order: 'desc' }),
    advanced: pickNumbers(raw.advanced, DEPOSIT_ADVANCED_KEYS),
  };
}

function parseLoanPrefs(raw: unknown): LoanListPrefs | undefined {
  if (!isRecord(raw)) return undefined;
  return {
    filters: { ...pickNumbers(raw.filters, LOAN_FILTER_KEYS), ...parseBankIds(raw.filters) },
    sort: parseSort(raw.sort, LOAN_SORT_KEYS, { key: 'nominalRate', order: 'asc' }),
    advanced: pickNumbers(raw.advanced, LOAN_ADVANCED_KEYS),
    secured: typeof raw.secured === 'boolean' ? raw.secured : undefined,
  };
}

/** Turns stored JSON (possibly old, edited or corrupt) into valid preferences. */
export function parsePrefs(json: string | null): Prefs {
  if (json === null) return DEFAULT_PREFS;
  try {
    const raw: unknown = JSON.parse(json);
    if (!isRecord(raw)) return DEFAULT_PREFS;
    return {
      favouriteBankIds: isNumberList(raw.favouriteBankIds) ? raw.favouriteBankIds : [],
      lastDepositFilters: parseDepositPrefs(raw.lastDepositFilters),
      lastLoanFilters: parseLoanPrefs(raw.lastLoanFilters),
      tutorialSeen: raw.tutorialSeen === true,
      language: isLanguage(raw.language) ? raw.language : DEFAULT_LANGUAGE,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** `undefined` is stored as `null`, so "Сите" survives (JSON would drop the key and the default would return). */
export function serializePrefs(prefs: Prefs): string {
  return JSON.stringify(prefs, (_key, value: unknown) => (value === undefined ? null : value));
}

/** Loads the saved preferences; the defaults when there are none or reading fails. */
export async function loadPrefs(): Promise<Prefs> {
  try {
    return parsePrefs(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_PREFS;
  }
}

// Writes run one after another, so the deposit and loan lists cannot overwrite each other's part.
let writeQueue: Promise<void> = Promise.resolve();

/** Saves the given parts and keeps the rest as it was. A failed write is ignored: preferences are optional. */
export function savePrefs(changes: Partial<Prefs>): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    try {
      const current = await loadPrefs();
      await AsyncStorage.setItem(STORAGE_KEY, serializePrefs({ ...current, ...changes }));
    } catch {
      // Nothing to do: the app works without saved preferences.
    }
  });
  return writeQueue;
}
