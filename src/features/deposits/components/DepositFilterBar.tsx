import { StyleSheet, View } from 'react-native';

import { useCurrencies, useDepositTerms, useRateTypes } from '@/api/queries';
import type { DepositFilters, DepositSort, DepositSortKey, SortOrder } from '@/domain/types';
import { mk } from '@/i18n/mk';
import { formatTerm } from '@/lib/format';
import { DEPOSIT_SORT_ORDERS } from '@/lib/sort';
import { spacing } from '@/theme';
import { Select } from '@/ui/Select';
import { SortBar, type SortOption } from '@/ui/SortBar';

type Props = {
  filters: DepositFilters;
  onFilterChange: <K extends keyof DepositFilters>(key: K, value: DepositFilters[K]) => void;
  sort: DepositSort;
  onSortChange: (key: DepositSortKey, order: SortOrder) => void;
};

const SORT_OPTIONS: SortOption<DepositSortKey>[] = [
  { key: 'nominalRate', label: mk.sort.rate, defaultOrder: DEPOSIT_SORT_ORDERS.nominalRate },
  { key: 'bankName', label: mk.sort.bank, defaultOrder: DEPOSIT_SORT_ORDERS.bankName },
  { key: 'minAmount', label: mk.sort.minAmount, defaultOrder: DEPOSIT_SORT_ORDERS.minAmount },
  { key: 'termMonths', label: mk.sort.term, defaultOrder: DEPOSIT_SORT_ORDERS.termMonths },
];

/** Currency and term side by side, rate type under them, then the sort chips (names as on sporedi.nbrm.mk). */
export function DepositFilterBar({ filters, onFilterChange, sort, onSortChange }: Props) {
  const currencies = useCurrencies().data ?? [];
  const terms = useDepositTerms().data ?? [];
  const rateTypes = useRateTypes().data ?? [];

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
      </View>
      {/* Alone in its row, so "Тип на каматна стапка" has the full width and is not cut off. */}
      <View style={styles.row}>
        <Select
          label={mk.filters.rateType}
          value={filters.rateTypeId ?? null}
          options={rateTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('rateTypeId', value ?? undefined)}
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
