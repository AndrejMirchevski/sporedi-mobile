import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCurrencies, useDepositTerms, useRateTypes } from '@/api/queries';
import type { DepositFilters, DepositSort, DepositSortKey, SortOrder } from '@/domain/types';
import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { countAdvancedFilters, type DepositAdvancedFilters } from '@/lib/advancedFilters';
import { formatRateType, formatTerm } from '@/lib/format';
import { DEPOSIT_SORT_ORDERS } from '@/lib/sort';
import { spacing } from '@/theme';
import { ClearFiltersButton } from '@/ui/ClearFiltersButton';
import { MoreFiltersButton } from '@/ui/MoreFiltersButton';
import { Select } from '@/ui/Select';
import { SortBar, type SortOption } from '@/ui/SortBar';

type Props = {
  filters: DepositFilters;
  onFilterChange: <K extends keyof DepositFilters>(key: K, value: DepositFilters[K]) => void;
  advanced: DepositAdvancedFilters;
  /** Shows the "reset filters" button. */
  isFiltered: boolean;
  onReset: () => void;
  sort: DepositSort;
  onSortChange: (key: DepositSortKey, order: SortOrder) => void;
};

const DEFAULT_CURRENCY_CODE = 'MKD';

function sortOptions(t: Strings): SortOption<DepositSortKey>[] {
  return [
    { key: 'nominalRate', label: t.sort.rate, defaultOrder: DEPOSIT_SORT_ORDERS.nominalRate },
    { key: 'bankName', label: t.sort.bank, defaultOrder: DEPOSIT_SORT_ORDERS.bankName },
    { key: 'minAmount', label: t.sort.minAmount, defaultOrder: DEPOSIT_SORT_ORDERS.minAmount },
    { key: 'termMonths', label: t.sort.term, defaultOrder: DEPOSIT_SORT_ORDERS.termMonths },
  ];
}

/**
 * Currency and term side by side, rate type and the "Повеќе филтри" button under them, then the sort chips
 * (names as on sporedi.nbrm.mk).
 */
export function DepositFilterBar({ filters, onFilterChange, advanced, isFiltered, onReset, sort, onSortChange }: Props) {
  const t = useStrings();
  const currencies = useCurrencies().data ?? [];
  const terms = useDepositTerms().data ?? [];
  const rateTypes = useRateTypes().data ?? [];
  // The advanced filters page writes its amount in this currency (all currencies: denars).
  const currencyCode = currencies.find((c) => c.id === filters.currencyId)?.code ?? DEFAULT_CURRENCY_CODE;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Select
          label={t.filters.currency}
          value={filters.currencyId ?? null}
          options={currencies.map((c) => ({ id: c.id, label: c.code }))}
          onChange={(value) => onFilterChange('currencyId', value ?? undefined)}
          allowAll
        />
        <Select
          label={t.filters.term}
          value={filters.termMonths ?? null}
          options={terms.map((months) => ({ id: months, label: formatTerm(months) }))}
          onChange={(value) => onFilterChange('termMonths', value ?? undefined)}
          allowAll
        />
      </View>
      {/* Both fields wrap a long label onto a second line instead of cutting it off. */}
      <View style={styles.row}>
        <Select
          label={t.filters.rateType}
          value={filters.rateTypeId ?? null}
          options={rateTypes.map((type) => ({ id: type.id, label: formatRateType(type.name) }))}
          onChange={(value) => onFilterChange('rateTypeId', value ?? undefined)}
          allowAll
        />
        <MoreFiltersButton
          count={countAdvancedFilters(advanced)}
          onPress={() => router.push({ pathname: '/filters/deposits', params: { currency: currencyCode } })}
        />
      </View>
      {isFiltered ? <ClearFiltersButton onPress={onReset} /> : null}
      <SortBar options={sortOptions(t)} value={sort.key} order={sort.order} onChange={onSortChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
});
