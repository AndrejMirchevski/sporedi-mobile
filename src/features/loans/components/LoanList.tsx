import { useMemo } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { errorKind, userMessage } from '@/api/client';
import { useBankLogos, useLoans } from '@/api/queries';
import type { Loan } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { applyLoanAdvancedFilters } from '@/lib/advancedFilters';
import { reliableTotalCostRate } from '@/lib/loanCost';
import { logoFor } from '@/lib/bankLogo';
import { sortBy } from '@/lib/sort';
import { useLoanExport } from '@/features/export/useLoanExport';
import { useCompareSelection } from '@/store/compareSelection';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { CompareBar } from '@/ui/CompareBar';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { ExportButton } from '@/ui/ExportButton';
import { Loading } from '@/ui/Loading';
import { UpdatedAt } from '@/ui/UpdatedAt';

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
  const t = useStrings();
  const logos = useBankLogos();
  // Re-render the rows when the language changes or a logo arrives.
  const rowsState = useMemo(() => ({ t, logos }), [t, logos]);
  const { filters, setFilter, secured, setSecured, advanced, sort, setSort, reset } = state;
  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = useLoans(filters);
  const compare = useCompareSelection();

  // "Обезбеден" and "Повеќе филтри" are not API filters, so they are applied here, before sorting
  // and picking the best offer.
  const loans = useMemo(() => {
    const matching = secured === undefined ? (data ?? []) : (data ?? []).filter((loan) => loan.secured === secured);
    return sortBy(applyLoanAdvancedFilters(matching, advanced), sort.key, sort.order);
  }, [data, secured, advanced, sort]);

  const exporter = useLoanExport(loans, filters, secured, advanced);

  // The lowest СВТ gets the badge (all of them if tied). A СВТ that is 0 or lower than the nominal rate
  // cannot be trusted, so that loan stays in the list but never wins.
  const bestCost = useMemo(() => {
    const known = loans.map(reliableTotalCostRate).filter((rate): rate is number => rate !== null);
    return known.length > 0 ? Math.min(...known) : null;
  }, [loans]);

  // The data date is shown once above the list (the newest one; each offer's own date is on its detail screen).
  const updatedAt = useMemo(() => loans.reduce((latest, offer) => (offer.updatedAt > latest ? offer.updatedAt : latest), ''), [loans]);

  // Selection mode: this tab's kind is being compared, so a tap picks offers instead of opening them.
  const selecting = compare.kind === 'loan';

  const toggleCompare = async (offer: Loan) => {
    if ((await compare.toggle(offer, 'loan')) === 'full') Alert.alert(t.compare.maxReached);
  };

  const header = (
    <>
      <View style={styles.borrow}>
        <Button
          label={t.borrow.title}
          icon="calculator-outline"
          variant="secondary"
          onPress={() => router.push('/borrow')}
        />
      </View>
      <LoanFilterBar
        filters={filters}
        onFilterChange={setFilter}
        secured={secured}
        onSecuredChange={setSecured}
        advanced={advanced}
        sort={sort}
        onSortChange={setSort}
      />
      {loans.length > 0 && (
        <View style={styles.countRow}>
          <View>
            <Text style={styles.count}>{t.card.offersCount(loans.length)}</Text>
            {updatedAt ? <UpdatedAt iso={updatedAt} /> : null}
          </View>
          <ExportButton loading={exporter.exporting} onExport={exporter.run} />
        </View>
      )}
      {loans.length > 0 && <Text style={styles.hint}>{selecting ? t.compare.selectionHint : t.compare.listHint}</Text>}
    </>
  );

  let empty = null;
  if (isPending) {
    empty = <Loading />;
  } else if (isError) {
    empty = <ErrorState message={userMessage(error)} kind={errorKind(error)} onRetry={refetch} />;
  } else {
    empty = <EmptyState message={t.states.emptyLoans} onReset={reset} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={loans}
        keyExtractor={(item) => item.id}
        extraData={rowsState}
        contentContainerStyle={styles.list}
        style={isPlaceholderData ? styles.refreshing : undefined}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        refreshing={isRefetching && !isPlaceholderData}
        onRefresh={refetch}
        renderItem={({ item }) => {
          const isBest = bestCost !== null && reliableTotalCostRate(item) === bestCost;
          return (
            <LoanCard
              loan={item}
              logoUri={logoFor(logos, item.bankId)}
              isBest={isBest}
              selected={compare.isSelected(item.id)}
              onLongPress={() => toggleCompare(item)}
              onPress={() =>
                selecting
                  ? toggleCompare(item)
                  : router.push({ pathname: '/loan/[id]', params: { id: item.id, best: isBest ? '1' : '0' } })
              }
            />
          );
        }}
      />
      <CompareBar count={compare.count} onPress={() => router.navigate('/compare')} onClear={compare.clear} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  refreshing: { opacity: REFRESHING_OPACITY },
  borrow: { marginBottom: spacing.md },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  count: { ...typography.overline, color: colors.primary },
  hint: { ...typography.caption, color: colors.textMuted },
});
