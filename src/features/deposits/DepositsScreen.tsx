import { FlatList, StyleSheet } from 'react-native';

import { useDeposits } from '@/api/queries';
import { mk } from '@/i18n/mk';
import { spacing } from '@/theme';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { DepositCard } from './components/DepositCard';

const PREVIEW_COUNT = 5;

/** Temporary preview of DepositCard on mock data. T14 replaces it with the real screen. */
export function DepositsScreen() {
  const { data, isPending } = useDeposits();
  const deposits = (data ?? []).slice(0, PREVIEW_COUNT);

  return (
    <Screen title={mk.tabs.deposits}>
      {isPending ? (
        <Loading />
      ) : (
        <FlatList
          data={deposits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => (
            <DepositCard
              deposit={item}
              isBest={index === 0}
              selected={index === 1}
              onPress={() => undefined}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
});
