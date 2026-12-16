import { useCallback, useMemo, useState } from 'react';

import { useCurrencies } from '@/api/queries';
import type { DepositFilters, DepositSort, DepositSortKey, SortOrder } from '@/domain/types';
import { DEFAULT_DEPOSIT_SORT } from '@/lib/sort';

/** Like the NBRM website: MKD, 12 months, all rate types. */
const DEFAULT_CURRENCY_CODE = 'MKD';
const DEFAULT_TERM_MONTHS = 12;

export type DepositFilterState = {
  filters: DepositFilters;
  /** Changes one filter; `undefined` removes it ("Сите"). */
  setFilter: <K extends keyof DepositFilters>(key: K, value: DepositFilters[K]) => void;
  sort: DepositSort;
  setSort: (key: DepositSortKey, order: SortOrder) => void;
  /** Back to the defaults (MKD, 12 months, sorted by rate high → low). */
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
  const [sort, setSortState] = useState<DepositSort>(DEFAULT_DEPOSIT_SORT);

  const defaultCurrencyId = currencies.data?.find((c) => c.code === DEFAULT_CURRENCY_CODE)?.id;

  const filters = useMemo<DepositFilters>(
    () => ({ currencyId: defaultCurrencyId, termMonths: DEFAULT_TERM_MONTHS, ...overrides }),
    [defaultCurrencyId, overrides],
  );

  const setFilter = useCallback<DepositFilterState['setFilter']>((key, value) => {
    setOverrides((current) => ({ ...current, [key]: value }));
  }, []);

  const setSort = useCallback((key: DepositSortKey, order: SortOrder) => setSortState({ key, order }), []);

  const reset = useCallback(() => {
    setOverrides({});
    setSortState(DEFAULT_DEPOSIT_SORT);
  }, []);

  return { filters, setFilter, sort, setSort, reset, ready: !currencies.isPending };
}
