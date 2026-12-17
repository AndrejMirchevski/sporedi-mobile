import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCurrencies, useIncomeTypes, useLoanTerms, useLoanTypes, useRateTypes } from '@/api/queries';
import type { LoanFilters, LoanSort, LoanSortKey, SortOrder } from '@/domain/types';
import { mk } from '@/i18n/mk';
import { countAdvancedFilters, type LoanAdvancedFilters } from '@/lib/advancedFilters';
import { formatTerm } from '@/lib/format';
import { LOAN_SORT_ORDERS } from '@/lib/sort';
import { spacing } from '@/theme';
import { MoreFiltersButton } from '@/ui/MoreFiltersButton';
import { Select, type SelectOption } from '@/ui/Select';
import { SortBar, type SortOption } from '@/ui/SortBar';


type Props = {
  filters: LoanFilters;
  onFilterChange: <K extends keyof LoanFilters>(key: K, value: LoanFilters[K]) => void;
  secured: boolean | undefined;
  onSecuredChange: (value: boolean | undefined) => void;
  advanced: LoanAdvancedFilters;
  sort: LoanSort;
  onSortChange: (key: LoanSortKey, order: SortOrder) => void;
};

const DEFAULT_CURRENCY_CODE = 'MKD';

const SORT_OPTIONS: SortOption<LoanSortKey>[] = [
  { key: 'nominalRate', label: mk.sort.rate, defaultOrder: LOAN_SORT_ORDERS.nominalRate },
  { key: 'totalCostRate', label: mk.sort.totalCost, defaultOrder: LOAN_SORT_ORDERS.totalCostRate },
  { key: 'maxAmount', label: mk.sort.maxAmount, defaultOrder: LOAN_SORT_ORDERS.maxAmount },
  { key: 'termMonths', label: mk.sort.term, defaultOrder: LOAN_SORT_ORDERS.termMonths },
];

const YES = 'yes';
const NO = 'no';
const SECURED_OPTIONS: SelectOption<string>[] = [
  { id: YES, label: mk.detail.yes },
  { id: NO, label: mk.detail.no },
];

/**
 * Filter selects in a 2-column grid (same names and order as sporedi.nbrm.mk), the "Повеќе филтри" button,
 * then the sort chips.
 */
export function LoanFilterBar({
  filters,
  onFilterChange,
  secured,
  onSecuredChange,
  advanced,
  sort,
  onSortChange,
}: Props) {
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
      <View style={styles.row}>
        <Select
          label={mk.filters.rateType}
          value={filters.rateTypeId ?? null}
          options={rateTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('rateTypeId', value ?? undefined)}
          allowAll
        />
        <Select
          label={mk.filters.loanType}
          value={filters.loanTypeId ?? null}
          options={loanTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('loanTypeId', value ?? undefined)}
          allowAll
        />
      </View>
      <View style={styles.row}>
        <Select
          label={mk.filters.incomeType}
          value={filters.incomeTypeId ?? null}
          options={incomeTypes.map((t) => ({ id: t.id, label: t.name }))}
          onChange={(value) => onFilterChange('incomeTypeId', value ?? undefined)}
          allowAll
        />
        <Select
          label={mk.filters.secured}
          value={secured === undefined ? null : secured ? YES : NO}
          options={SECURED_OPTIONS}
          onChange={(value) => onSecuredChange(value === null ? undefined : value === YES)}
          allowAll
        />
      </View>
      <MoreFiltersButton count={countAdvancedFilters(advanced)} onPress={() => router.push({ pathname: '/filters/loans', params: { currency: currencyCode } })} />
      <SortBar options={SORT_OPTIONS} value={sort.key} order={sort.order} onChange={onSortChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
});
