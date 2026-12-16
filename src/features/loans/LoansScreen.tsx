import { ScrollView, StyleSheet } from 'react-native';

import { useLoans } from '@/api/queries';
import { LoanCard } from '@/features/loans/components/LoanCard';
import { mk } from '@/i18n/mk';
import { colors, spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

const PREVIEW_COUNT = 5;

/** Temporary: shows a few cards so LoanCard can be checked on a phone. T18 replaces it with the real screen. */
export function LoansScreen() {
  const { data = [] } = useLoans();

  return (
    <Screen title={mk.tabs.loans}>
      <ScrollView contentContainerStyle={styles.content}>
        {data.slice(0, PREVIEW_COUNT).map((loan, index) => (
          <LoanCard key={loan.id} loan={loan} isBest={index === 0} onPress={() => undefined} />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
});
