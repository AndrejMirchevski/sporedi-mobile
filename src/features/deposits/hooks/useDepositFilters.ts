import { useCallback, useEffect, useMemo, useState } from 'react';

import { useCurrencies } from '@/api/queries';
import type { DepositFilters, DepositSort, DepositSortKey, SortOrder } from '@/domain/types';
import { countAdvancedFilters, type DepositAdvancedFilters } from '@/lib/advancedFilters';
import { DEFAULT_DEPOSIT_SORT } from '@/lib/sort';
import { useAdvancedFilters } from '@/store/advancedFilters';
import { loadPrefs, savePrefs } from '@/store/preferences';

/** Like the NBRM website: MKD, 12 months, all rate types. */
const DEFAULT_CURRENCY_CODE = 'MKD';
const DEFAULT_TERM_MONTHS = 12;

export type DepositFilterState = {
  filters: DepositFilters;
  /** Changes one filter; `undefined` removes it ("Сите"). Choosing an exact term clears the term range. */
  setFilter: <K extends keyof DepositFilters>(key: K, value: DepositFilters[K]) => void;
  /**
   * "Повеќе филтри", set on their own page (kept in `AdvancedFiltersProvider`). `DepositList` applies them on
   * the phone, so they stay out of `filters` and changing them sends no new request.
   * While a term range is set, `filters.termMonths` is empty ("Сите").
   */
  advanced: DepositAdvancedFilters;
  /** True while any filter (including "Повеќе филтри") differs from the defaults; the "reset" button shows then. */
  isFiltered: boolean;
  sort: DepositSort;
  setSort: (key: DepositSortKey, order: SortOrder) => void;
  /** Back to the defaults (MKD, 12 months, no advanced filters, sorted by rate high → low). */
  reset: () => void;
  /**
   * True once the default currency is applied (or the currency list failed, then there is no
   * currency filter). Call `useDeposits` only when ready, so the list never flashes all currencies.
   */
  ready: boolean;
};

/** Holds the deposit filters and sort chosen by the user. */
export function useDepositFilters(): DepositFilterState {
  const currencies = useCurrencies();
  // Only what the user changed; everything else comes from the defaults.
  const [overrides, setOverrides] = useState<DepositFilters>({});
  const { deposit: advanced, setDeposit: setAdvanced } = useAdvancedFilters();
  const [sort, setSortState] = useState<DepositSort>(DEFAULT_DEPOSIT_SORT);

  const [loaded, setLoaded] = useState(false);

  // The last choices are loaded once; until then the list is not shown, so the defaults never flash.
  useEffect(() => {
    let cancelled = false;
    void loadPrefs().then(({ lastDepositFilters: saved }) => {
      if (cancelled) return;
      if (saved) {
        setOverrides(saved.filters);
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
    void savePrefs({ lastDepositFilters: { filters: overrides, sort, advanced } });
  }, [loaded, overrides, sort, advanced]);

  const defaultCurrencyId = currencies.data?.find((c) => c.code === DEFAULT_CURRENCY_CODE)?.id;

  const termRangeActive = advanced.termMin !== undefined || advanced.termMax !== undefined;

  const defaults = useMemo<DepositFilters>(
    () => ({ currencyId: defaultCurrencyId, termMonths: DEFAULT_TERM_MONTHS }),
    [defaultCurrencyId],
  );

  const filters = useMemo<DepositFilters>(
    () => ({
      ...defaults,
      ...overrides,
      // A term range replaces the exact term.
      ...(termRangeActive ? { termMonths: undefined } : {}),
    }),
    [defaults, overrides, termRangeActive],
  );

  const isFiltered =
    countAdvancedFilters(advanced) > 0 ||
    (Object.keys(overrides) as (keyof DepositFilters)[]).some((key) => overrides[key] !== defaults[key]);

  const setFilter = useCallback<DepositFilterState['setFilter']>(
    (key, value) => {
      setOverrides((current) => ({ ...current, [key]: value }));
      // An exact term and a term range exclude each other.
      if (key === 'termMonths' && value !== undefined) {
        setAdvanced((current) => ({ ...current, termMin: undefined, termMax: undefined }));
      }
    },
    [setAdvanced],
  );

  const setSort = useCallback((key: DepositSortKey, order: SortOrder) => setSortState({ key, order }), []);

  const reset = useCallback(() => {
    setOverrides({});
    setAdvanced({});
    setSortState(DEFAULT_DEPOSIT_SORT);
  }, [setAdvanced]);

  return { filters, setFilter, advanced, isFiltered, sort, setSort, reset, ready: loaded && !currencies.isPending };
}
