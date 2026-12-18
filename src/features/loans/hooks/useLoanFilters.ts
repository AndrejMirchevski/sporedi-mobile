import { useCallback, useEffect, useMemo, useState } from 'react';

import type { LoanFilters, LoanSort, LoanSortKey, SortOrder } from '@/domain/types';
import { countAdvancedFilters, type LoanAdvancedFilters } from '@/lib/advancedFilters';
import { DEFAULT_LOAN_SORT } from '@/lib/sort';
import { useAdvancedFilters } from '@/store/advancedFilters';
import { loadPrefs, savePrefs } from '@/store/preferences';

/** Every filter starts as "Сите" (all values); the user narrows the list down. */
const DEFAULTS: LoanFilters = {};

export type LoanFilterState = {
  filters: LoanFilters;
  /** Changes one filter; `undefined` removes it ("Сите"). Choosing an exact term clears the term range. */
  setFilter: <K extends keyof LoanFilters>(key: K, value: LoanFilters[K]) => void;
  /**
   * "Обезбеден": `true` = only secured loans, `false` = only unsecured, `undefined` = all.
   * The API cannot filter on it, so `LoanList` applies it on the phone (and it stays out of `filters`,
   * so changing it does not trigger a new request).
   */
  secured: boolean | undefined;
  setSecured: (value: boolean | undefined) => void;
  /**
   * "Повеќе филтри", set on their own page (kept in `AdvancedFiltersProvider`). `LoanList` applies them on
   * the phone, so they stay out of `filters` and changing them sends no new request.
   * While a term range is set, `filters.termMonths` is empty ("Сите").
   */
  advanced: LoanAdvancedFilters;
  /** True while any filter (including "Обезбеден" and "Повеќе филтри") differs from the defaults; the "reset" button shows then. */
  isFiltered: boolean;
  sort: LoanSort;
  setSort: (key: LoanSortKey, order: SortOrder) => void;
  /** Back to the defaults (all values, no advanced filters, sorted by nominal rate low → high). */
  reset: () => void;
  /** True once the last choices are loaded. Call `useLoans` only when ready, so the defaults never flash. */
  ready: boolean;
};

/** Holds the loan filters and sort chosen by the user. */
export function useLoanFilters(): LoanFilterState {
  // Only what the user changed; everything else comes from the defaults.
  const [overrides, setOverrides] = useState<LoanFilters>({});
  const [secured, setSecured] = useState<boolean | undefined>(undefined);
  const { loan: advanced, setLoan: setAdvanced } = useAdvancedFilters();
  const [sort, setSortState] = useState<LoanSort>(DEFAULT_LOAN_SORT);

  const [loaded, setLoaded] = useState(false);

  // The last choices are loaded once; until then the list is not shown, so the defaults never flash.
  useEffect(() => {
    let cancelled = false;
    void loadPrefs().then(({ lastLoanFilters: saved }) => {
      if (cancelled) return;
      if (saved) {
        setOverrides(saved.filters);
        setSecured(saved.secured);
        setSortState(saved.sort);
        setAdvanced(saved.advanced);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [setAdvanced]);

  // Every change is saved (only after the load, so the defaults do not overwrite what was saved).
  useEffect(() => {
    if (!loaded) return;
    void savePrefs({ lastLoanFilters: { filters: overrides, secured, sort, advanced } });
  }, [loaded, overrides, secured, sort, advanced]);

  const termRangeActive = advanced.termMin !== undefined || advanced.termMax !== undefined;

  const filters = useMemo<LoanFilters>(
    () => ({
      ...DEFAULTS,
      ...overrides,
      // A term range replaces the exact term.
      ...(termRangeActive ? { termMonths: undefined } : {}),
    }),
    [overrides, termRangeActive],
  );

  const isFiltered =
    secured !== undefined ||
    countAdvancedFilters(advanced) > 0 ||
    (Object.keys(overrides) as (keyof LoanFilters)[]).some((key) => overrides[key] !== DEFAULTS[key]);

  const setFilter = useCallback<LoanFilterState['setFilter']>(
    (key, value) => {
      setOverrides((current) => ({ ...current, [key]: value }));
      // An exact term and a term range exclude each other.
      if (key === 'termMonths' && value !== undefined) {
        setAdvanced((current) => ({ ...current, termMin: undefined, termMax: undefined }));
      }
    },
    [setAdvanced],
  );

  const setSort = useCallback((key: LoanSortKey, order: SortOrder) => setSortState({ key, order }), []);

  const reset = useCallback(() => {
    setOverrides({});
    setSecured(undefined);
    setAdvanced({});
    setSortState(DEFAULT_LOAN_SORT);
  }, [setAdvanced]);

  return {
    filters,
    setFilter,
    secured,
    setSecured,
    advanced,
    isFiltered,
    sort,
    setSort,
    reset,
    ready: loaded,
  };
}
