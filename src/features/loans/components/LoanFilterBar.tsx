import { StyleSheet, View } from 'react-native';

import { useCurrencies, useIncomeTypes, useLoanTerms, useLoanTypes, useRateTypes } from '@/api/queries';
import type { LoanFilters, LoanSort, LoanSortKey, SortOrder } from '@/domain/types';
import { mk } from '@/i18n/mk';
import { formatTerm } from '@/lib/format';
import { LOAN_SORT_ORDERS } from '@/lib/sort';
import { spacing } from '@/theme';
import { Select } from '@/ui/Select';
import { SortBar, type SortOption } from '@/ui/SortBar';

type Props = {
  filters: LoanFilters;
  onFilterChange: <K extends keyof LoanFilters>(key: K, value: LoanFilters[K]) => void;
  sort: LoanSort;
  onSortChange: (key: LoanSortKey, order: SortOrder) => void;
};

const SORT_OPTIONS: SortOption<LoanSortKey>[] = [
  { key: 'nominalRate', label: mk.sort.rate, defaultOrder: LOAN_SORT_ORDERS.nominalRate },
  { key: 'totalCostRate', label: mk.sort.totalCost, defaultOrder: LOAN_SORT_ORDERS.totalCostRate },
  { key: 'maxAmount', label: mk.sort.maxAmount, defaultOrder: LOAN_SORT_ORDERS.maxAmount },
  { key: 'termMonths', label: mk.sort.term, defaultOrder: LOAN_SORT_ORDERS.termMonths },
];

/** Currency, term and rate type selects, a second row with loan and income type, then the sort chips. */
export function LoanFilterBar({ filters, onFilterChange, sort, onSortChange }: Props) {
  const currencies = useCurrencies().data ?? [];
  const terms = useLoanTerms().data ?? [];
  const rateTypes = useRateTypes().data ?? [];
  const loanTypes = useLoanTypes().data ?? [];
  const incomeTypes = useIncomeTypes().data ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Select
          label={mk.filters.currency}
          value={filters.currencyId ?? null}
          options={currencies.map((c) => ({ id: c.id, label: c.code }))}
          onChange={(value) => onFilterChange('currencyId', value ?? undefined)}
          allowAll
        />
        <Select
          label={mk.filters.term}
          value={filters.termMonths ?? null}
          options={terms.map((months) => ({ id: months, label: formatTerm(months) }))}
          onChange={(value) => onFilterChange('termMonths', value ?? undefined)}
          allowAll
        />
        <Select
          label={mk.filters.rateType}
          value={filters.rateTypeId ?? null}
          options={rateTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('rateTypeId', value ?? undefined)}
          allowAll
        />
      </View>
      <View style={styles.row}>
        <Select
          label={mk.filters.loanType}
          value={filters.loanTypeId ?? null}
          options={loanTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('loanTypeId', value ?? undefined)}
          allowAll
        />
        <Select
          label={mk.filters.incomeType}
          value={filters.incomeTypeId ?? null}
          options={incomeTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('incomeTypeId', value ?? undefined)}
          allowAll
        />
      </View>
      <SortBar options={SORT_OPTIONS} value={sort.key} order={sort.order} onChange={onSortChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
});
