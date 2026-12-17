import { useMemo } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { errorKind, userMessage } from '@/api/client';
import { useBankLogos, useDeposits } from '@/api/queries';
import type { Deposit } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import { applyDepositAdvancedFilters } from '@/lib/advancedFilters';
import { logoFor } from '@/lib/bankLogo';
import { sortBy } from '@/lib/sort';
import { useDepositExport } from '@/features/export/useDepositExport';
import { useCompareSelection } from '@/store/compareSelection';
import { colors, spacing, typography } from '@/theme';
import { CompareBar } from '@/ui/CompareBar';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { ExportButton } from '@/ui/ExportButton';
import { Loading } from '@/ui/Loading';
import { UpdatedAt } from '@/ui/UpdatedAt';

import type { DepositFilterState } from '../hooks/useDepositFilters';
import { DepositCard } from './DepositCard';
import { DepositFilterBar } from './DepositFilterBar';

/** Opacity of the old list while the list for new filters loads. */
const REFRESHING_OPACITY = 0.5;

type Props = {
  /** Filters and sort from `useDepositFilters`, which must be `ready`. */
  state: DepositFilterState;
};

/** Filter bar plus the sorted deposit offers, with loading, error and empty states. */
export function DepositList({ state }: Props) {
  const t = useStrings();
  const logos = useBankLogos();
  // Re-render the rows when the language changes or a logo arrives.
  const rowsState = useMemo(() => ({ t, logos }), [t, logos]);
  const { filters, setFilter, advanced, sort, setSort, reset } = state;
  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = useDeposits(filters);
  const compare = useCompareSelection();

  // "Повеќе филтри" are applied here, after the API result and before sorting and picking the best offer.
  const deposits = useMemo(
    () => sortBy(applyDepositAdvancedFilters(data ?? [], advanced), sort.key, sort.order),
    [data, advanced, sort],
  );

  const exporter = useDepositExport(deposits, filters, advanced);

  // The highest rate gets the badge (all of them if tied); a rate of 0 is not "best".
  const bestRate = useMemo(() => Math.max(0, ...deposits.map((d) => d.nominalRate)), [deposits]);

  // The data date is shown once above the list (the newest one; each offer's own date is on its detail screen).
  const updatedAt = useMemo(() => deposits.reduce((latest, offer) => (offer.updatedAt > latest ? offer.updatedAt : latest), ''), [deposits]);

  // Selection mode: this tab's kind is being compared, so a tap picks offers instead of opening them.
  const selecting = compare.kind === 'deposit';

  const toggleCompare = async (offer: Deposit) => {
    if ((await compare.toggle(offer, 'deposit')) === 'full') Alert.alert(t.compare.maxReached);
  };

  const header = (
    <>
      <DepositFilterBar
        filters={filters}
        onFilterChange={setFilter}
        advanced={advanced}
        sort={sort}
        onSortChange={setSort}
      />
      {deposits.length > 0 && (
        <View style={styles.countRow}>
          <View>
            <Text style={styles.count}>{t.card.offersCount(deposits.length)}</Text>
            {updatedAt ? <UpdatedAt iso={updatedAt} /> : null}
          </View>
          <ExportButton loading={exporter.exporting} onExport={exporter.run} />
        </View>
      )}
      {deposits.length > 0 && <Text style={styles.hint}>{selecting ? t.compare.selectionHint : t.compare.listHint}</Text>}
    </>
  );

  let empty = null;
  if (isPending) {
    empty = <Loading />;
  } else if (isError) {
    empty = <ErrorState message={userMessage(error)} kind={errorKind(error)} onRetry={refetch} />;
  } else {
    empty = <EmptyState message={t.states.emptyDeposits} onReset={reset} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={deposits}
        keyExtractor={(item) => item.id}
        extraData={rowsState}
        contentContainerStyle={styles.list}
        style={isPlaceholderData ? styles.refreshing : undefined}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        refreshing={isRefetching && !isPlaceholderData}
        onRefresh={refetch}
        renderItem={({ item }) => {
          const isBest = bestRate > 0 && item.nominalRate === bestRate;
          return (
            <DepositCard
              deposit={item}
              logoUri={logoFor(logos, item.bankId)}
              isBest={isBest}
              selected={compare.isSelected(item.id)}
              onLongPress={() => toggleCompare(item)}
              onPress={() =>
                selecting
                  ? toggleCompare(item)
                  : router.push({ pathname: '/deposit/[id]', params: { id: item.id, best: isBest ? '1' : '0' } })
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
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  count: { ...typography.overline, color: colors.primary },
  hint: { ...typography.caption, color: colors.textMuted },
});
