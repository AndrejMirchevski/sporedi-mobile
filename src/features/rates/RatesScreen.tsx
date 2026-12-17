import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { errorKind, userMessage } from '@/api/client';
import { useExchangeRates } from '@/api/queries';
import { useLanguage, useStrings } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { filterRates } from '@/lib/rates';
import { colors, spacing, typography } from '@/theme';
import { ErrorState } from '@/ui/ErrorState';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';
import { SearchField } from '@/ui/SearchField';
import { StateMessage } from '@/ui/StateMessage';

import { RateRow } from './components/RateRow';

/** Exchange-rate list: the National Bank's latest middle rates, with loading, error and empty states. */
export function RatesScreen() {
  const t = useStrings();
  const { language } = useLanguage();
  const { data, isPending, error, refetch, isRefetching } = useExchangeRates();
  const [query, setQuery] = useState('');
  // The list keeps its order (EUR, USD, CHF, GBP first); filtering only removes rows.
  const shown = useMemo(() => filterRates(data?.rates ?? [], query, language), [data, query, language]);

  let body;
  if (isPending) {
    body = <Loading inset />;
  } else if (data === undefined) {
    // No data and not pending: the request failed. After a failed refresh the last rates stay on screen.
    body = <ErrorState message={userMessage(error)} kind={errorKind(error)} onRetry={refetch} />;
  } else if (data === null) {
    body = <StateMessage icon="cash-outline" message={t.rates.empty} />;
  } else {
    body = (
      <FlatList
        data={shown}
        keyExtractor={(item) => item.code}
        // Re-render the rows when the language changes (the strings object is new for each language).
        extraData={t}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.date}>
              {t.rates.dateLabel} {formatDate(data.date)}
            </Text>
            <Text style={styles.source}>{t.rates.source}</Text>
            <Text style={styles.hint}>{t.rates.hint}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.noMatch}>{t.rates.noMatch(query.trim())}</Text>}
        renderItem={({ item }) => <RateRow rate={item} />}
      />
    );
  }

  return (
    <Screen title={t.rates.title} onBack={router.back}>
      {data ? (
        <View style={styles.search}>
          <SearchField value={query} onChange={setQuery} placeholder={t.rates.searchPlaceholder} />
        </View>
      ) : null}
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  search: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  header: { gap: spacing.xs, marginBottom: spacing.xs },
  date: { ...typography.subtitle, color: colors.primaryDark },
  source: { ...typography.caption, color: colors.textMuted },
  noMatch: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  hint: { ...typography.caption, color: colors.textMuted },
});
