import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { errorKind, userMessage } from '@/api/client';
import { useLoans } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { BORROW_CURRENCY } from '@/lib/borrow';
import { spacing } from '@/theme';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { BorrowPlanner } from './components/BorrowPlanner';

/** "Колку можам да позајмам?": from a monthly payment to what each bank could lend. */
export function BorrowScreen() {
  const t = useStrings();
  // Unfiltered, so the offers are shared with Home and Help, and the loan detail screen finds them.
  const { data, isPending, isError, error, refetch, isRefetching } = useLoans();

  let content;
  if (isPending) {
    content = <Loading />;
  } else if (isError && !data) {
    content = <ErrorState message={userMessage(error)} kind={errorKind(error)} onRetry={refetch} />;
  } else if (!data?.some((loan) => loan.currency === BORROW_CURRENCY)) {
    content = <EmptyState message={t.states.emptyLoans} />;
  } else {
    content = <BorrowPlanner loans={data} />;
  }

  return (
    // Android resizes the window for the keyboard itself; iOS needs the padding.
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t.borrow.title} onBack={router.back}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
        >
          {content}
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.lg, paddingBottom: spacing.xxl },
});
