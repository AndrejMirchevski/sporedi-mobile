import { useMemo } from 'react';
import { Alert, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import Animated, { Easing, LinearTransition } from 'react-native-reanimated';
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
import { colors, motion, spacing, typography } from '@/theme';
import { flourishes } from '@/theme/flourishes';
import { CoinRefreshIndicator, coinRefreshControl } from '@/ui/CoinRefresh';
import { CompareBar } from '@/ui/CompareBar';
import { useCompareFlight } from '@/ui/CompareFlight';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { ExportButton } from '@/ui/ExportButton';
import { addHaptic, tickHaptic } from '@/ui/haptics';
import { Loading } from '@/ui/Loading';
import { UpdatedAt } from '@/ui/UpdatedAt';

import type { DepositFilterState } from '../hooks/useDepositFilters';
import { DepositCard } from './DepositCard';
import { DepositFilterBar } from './DepositFilterBar';

/** Opacity of the old list while the list for new filters loads. */
const REFRESHING_OPACITY = 0.5;
/** FLOURISH(sortGlide): cards glide to their new places when the order changes (skipped with reduce motion). */
const GLIDE = flourishes.sortGlide
  ? LinearTransition.duration(motion.page).easing(Easing.inOut(Easing.cubic))
  : undefined;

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
  const { filters, setFilter, advanced, isFiltered, sort, setSort, reset } = state;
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

  const { ref: flightArea, capture, launch, layer: flights } = useCompareFlight(); // FLOURISH(compareFly)

  const toggleCompare = async (offer: Deposit, event?: GestureResponderEvent) => {
    const start = capture(event); // FLOURISH(compareFly): read the finger position before awaiting
    const result = await compare.toggle(offer, 'deposit');
    if (result === 'full') Alert.alert(t.compare.maxReached);
    if (result === 'added') {
      launch(start, offer.bankName, logoFor(logos, offer.bankId)); // FLOURISH(compareFly)
      addHaptic(); // FLOURISH(haptics)
    }
    if (result === 'removed') tickHaptic(); // FLOURISH(haptics)
  };

  const header = (
    <>
      <DepositFilterBar
        filters={filters}
        onFilterChange={setFilter}
        advanced={advanced}
        isFiltered={isFiltered}
        onReset={reset}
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
    <View style={styles.container} ref={flightArea}>
      <Animated.FlatList
        data={deposits}
        keyExtractor={(item) => item.id}
        extraData={rowsState}
        contentContainerStyle={styles.list}
        style={isPlaceholderData ? styles.refreshing : undefined}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        refreshControl={coinRefreshControl(isRefetching && !isPlaceholderData, () => void refetch())}
        itemLayoutAnimation={GLIDE}
        renderItem={({ item }) => {
          const isBest = bestRate > 0 && item.nominalRate === bestRate;
          return (
            <DepositCard
              deposit={item}
              logoUri={logoFor(logos, item.bankId)}
              isBest={isBest}
              selected={compare.isSelected(item.id)}
              onLongPress={(event) => toggleCompare(item, event)}
              onPress={(event) =>
                selecting
                  ? toggleCompare(item, event)
                  : router.push({ pathname: '/deposit/[id]', params: { id: item.id, best: isBest ? '1' : '0' } })
              }
            />
          );
        }}
      />
      <CompareBar count={compare.count} onPress={() => router.navigate('/compare')} onClear={compare.clear} />
      <CoinRefreshIndicator refreshing={isRefetching && !isPlaceholderData} />
      {flights}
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
