import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCurrencies, useIncomeTypes, useLoanTerms, useLoanTypes, useRateTypes } from '@/api/queries';
import type { LoanFilters, LoanSort, LoanSortKey, SortOrder } from '@/domain/types';
import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { countAdvancedFilters, type LoanAdvancedFilters } from '@/lib/advancedFilters';
import { formatRateType, formatTerm } from '@/lib/format';
import { LOAN_SORT_ORDERS } from '@/lib/sort';
import { spacing } from '@/theme';
import { ClearFiltersButton } from '@/ui/ClearFiltersButton';
import { MoreFiltersButton } from '@/ui/MoreFiltersButton';
import { Select, type SelectOption } from '@/ui/Select';
import { SortBar, type SortOption } from '@/ui/SortBar';

type Props = {
  filters: LoanFilters;
  onFilterChange: <K extends keyof LoanFilters>(key: K, value: LoanFilters[K]) => void;
  secured: boolean | undefined;
  onSecuredChange: (value: boolean | undefined) => void;
  advanced: LoanAdvancedFilters;
  /** Shows the "reset filters" button. */
  isFiltered: boolean;
  onReset: () => void;
  sort: LoanSort;
  onSortChange: (key: LoanSortKey, order: SortOrder) => void;
};

const DEFAULT_CURRENCY_CODE = 'MKD';

function sortOptions(t: Strings): SortOption<LoanSortKey>[] {
  return [
    { key: 'nominalRate', label: t.sort.rate, defaultOrder: LOAN_SORT_ORDERS.nominalRate },
    { key: 'totalCostRate', label: t.sort.totalCost, defaultOrder: LOAN_SORT_ORDERS.totalCostRate },
    { key: 'maxAmount', label: t.sort.maxAmount, defaultOrder: LOAN_SORT_ORDERS.maxAmount },
    { key: 'termMonths', label: t.sort.term, defaultOrder: LOAN_SORT_ORDERS.termMonths },
  ];
}

const YES = 'yes';
const NO = 'no';

function securedOptions(t: Strings): SelectOption<string>[] {
  return [
    { id: YES, label: t.detail.yes },
    { id: NO, label: t.detail.no },
  ];
}

/**
 * Filter selects in a 2-column grid (loan type first: it decides most), the "Повеќе филтри" button,
 * then the sort chips.
 */
export function LoanFilterBar({
  filters,
  onFilterChange,
  secured,
  onSecuredChange,
  advanced,
  isFiltered,
  onReset,
  sort,
  onSortChange,
}: Props) {
  const t = useStrings();
  const currencies = useCurrencies().data ?? [];
  const terms = useLoanTerms().data ?? [];
  const rateTypes = useRateTypes().data ?? [];
  const loanTypes = useLoanTypes().data ?? [];
  const incomeTypes = useIncomeTypes().data ?? [];
  // The advanced filters page writes its amount in this currency (all currencies: denars).
  const currencyCode = currencies.find((c) => c.id === filters.currencyId)?.code ?? DEFAULT_CURRENCY_CODE;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Select
          label={t.filters.loanType}
          value={filters.loanTypeId ?? null}
          options={loanTypes.map((type) => ({ id: type.id, label: type.name }))}
          onChange={(value) => onFilterChange('loanTypeId', value ?? undefined)}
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
      <View style={styles.row}>
        <Select
          label={t.filters.rateType}
          value={filters.rateTypeId ?? null}
          options={rateTypes.map((type) => ({ id: type.id, label: formatRateType(type.name) }))}
          onChange={(value) => onFilterChange('rateTypeId', value ?? undefined)}
          allowAll
        />
        <Select
          label={t.filters.currency}
          value={filters.currencyId ?? null}
          options={currencies.map((c) => ({ id: c.id, label: c.code }))}
          onChange={(value) => onFilterChange('currencyId', value ?? undefined)}
          allowAll
        />
      </View>
      <View style={styles.row}>
        <Select
          label={t.filters.incomeType}
          value={filters.incomeTypeId ?? null}
          options={incomeTypes.map((type) => ({ id: type.id, label: type.name }))}
          onChange={(value) => onFilterChange('incomeTypeId', value ?? undefined)}
          allowAll
        />
        <Select
          label={t.filters.secured}
          value={secured === undefined ? null : secured ? YES : NO}
          options={securedOptions(t)}
          onChange={(value) => onSecuredChange(value === null ? undefined : value === YES)}
          allowAll
        />
      </View>
      <MoreFiltersButton
        count={countAdvancedFilters(advanced)}
        onPress={() => router.push({ pathname: '/filters/loans', params: { currency: currencyCode } })}
      />
      {isFiltered ? <ClearFiltersButton onPress={onReset} /> : null}
      <SortBar options={sortOptions(t)} value={sort.key} order={sort.order} onChange={onSortChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
});
