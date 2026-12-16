import { useMemo } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { userMessage } from '@/api/client';
import { useLoans } from '@/api/queries';
import { mk } from '@/i18n/mk';
import { sortBy } from '@/lib/sort';
import { colors, spacing, typography } from '@/theme';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Loading } from '@/ui/Loading';

import type { LoanFilterState } from '../hooks/useLoanFilters';
import { LoanCard } from './LoanCard';
import { LoanFilterBar } from './LoanFilterBar';

/** Opacity of the old list while the list for new filters loads. */
const REFRESHING_OPACITY = 0.5;

type Props = {
  /** Filters and sort from `useLoanFilters`, which must be `ready`. */
  state: LoanFilterState;
};

/** Filter bar plus the sorted loan offers, with loading, error and empty states. */
export function LoanList({ state }: Props) {
  const { filters, setFilter, secured, setSecured, sort, setSort, reset } = state;
  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = useLoans(filters);

  // "Обезбеден" is not an API filter, so it is applied here, before sorting and picking the best offer.
  const loans = useMemo(() => {
    const matching = secured === undefined ? (data ?? []) : (data ?? []).filter((loan) => loan.secured === secured);
    return sortBy(matching, sort.key, sort.order);
  }, [data, secured, sort]);

  // The lowest СВТ gets the badge (all of them if tied). A СВТ of 0 means "unknown", so it never wins.
  const bestCost = useMemo(() => {
    const known = loans.map((loan) => loan.totalCostRate).filter((rate) => rate > 0);
    return known.length > 0 ? Math.min(...known) : null;
  }, [loans]);

  const header = (
    <>
      <LoanFilterBar
        filters={filters}
        onFilterChange={setFilter}
        secured={secured}
        onSecuredChange={setSecured}
        sort={sort}
        onSortChange={setSort}
      />
      {loans.length > 0 && <Text style={styles.count}>{mk.card.offersCount(loans.length)}</Text>}
    </>
  );

  let empty = null;
  if (isPending) {
    empty = <Loading />;
  } else if (isError) {
    empty = <ErrorState message={userMessage(error)} onRetry={refetch} />;
  } else {
    empty = <EmptyState message={mk.states.emptyLoans} onReset={reset} />;
  }

  return (
    <FlatList
      data={loans}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      style={isPlaceholderData ? styles.refreshing : undefined}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshing={isRefetching && !isPlaceholderData}
      onRefresh={refetch}
      renderItem={({ item }) => (
        <LoanCard
          loan={item}
          isBest={bestCost !== null && item.totalCostRate === bestCost}
          onPress={() => router.push({ pathname: '/loan/[id]', params: { id: item.id } })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  refreshing: { opacity: REFRESHING_OPACITY },
  count: { ...typography.caption, color: colors.textMuted },
});
