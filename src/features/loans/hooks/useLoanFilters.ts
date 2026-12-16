import { useCallback, useMemo, useState } from 'react';

import { useCurrencies } from '@/api/queries';
import type { LoanFilters, LoanSort, LoanSortKey, SortOrder } from '@/domain/types';
import { DEFAULT_LOAN_SORT } from '@/lib/sort';

/** Like the NBRM website: MKD; every other filter starts as "Сите". */
const DEFAULT_CURRENCY_CODE = 'MKD';

export type LoanFilterState = {
  filters: LoanFilters;
  /** Changes one filter; `undefined` removes it ("Сите"). */
  setFilter: <K extends keyof LoanFilters>(key: K, value: LoanFilters[K]) => void;
  /**
   * "Обезбеден": `true` = only secured loans, `false` = only unsecured, `undefined` = all.
   * The API cannot filter on it, so `LoanList` applies it on the phone (and it stays out of `filters`,
   * so changing it does not trigger a new request).
   */
  secured: boolean | undefined;
  setSecured: (value: boolean | undefined) => void;
  sort: LoanSort;
  setSort: (key: LoanSortKey, order: SortOrder) => void;
  /** Back to the defaults (MKD, everything else "Сите", sorted by nominal rate low → high). */
  reset: () => void;
  /**
   * True once the default currency is applied (or the currency list failed, then there is no
   * currency filter). Call `useLoans` only when ready, so the list never flashes all currencies.
   */
  ready: boolean;
};

/** Holds the loan filters and sort chosen by the user. */
export function useLoanFilters(): LoanFilterState {
  const currencies = useCurrencies();
  // Only what the user changed; everything else comes from the defaults.
  const [overrides, setOverrides] = useState<LoanFilters>({});
  const [secured, setSecured] = useState<boolean | undefined>(undefined);
  const [sort, setSortState] = useState<LoanSort>(DEFAULT_LOAN_SORT);

  const defaultCurrencyId = currencies.data?.find((c) => c.code === DEFAULT_CURRENCY_CODE)?.id;

  const filters = useMemo<LoanFilters>(
    () => ({ currencyId: defaultCurrencyId, ...overrides }),
    [defaultCurrencyId, overrides],
  );

  const setFilter = useCallback<LoanFilterState['setFilter']>((key, value) => {
    setOverrides((current) => ({ ...current, [key]: value }));
  }, []);

  const setSort = useCallback((key: LoanSortKey, order: SortOrder) => setSortState({ key, order }), []);

  const reset = useCallback(() => {
    setOverrides({});
    setSecured(undefined);
    setSortState(DEFAULT_LOAN_SORT);
  }, []);

  return { filters, setFilter, secured, setSecured, sort, setSort, reset, ready: !currencies.isPending };
}
