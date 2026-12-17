import { router } from 'expo-router';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { errorKind, userMessage } from '@/api/client';
import { useBankLogos, useBanks, useDeposits, useLoans } from '@/api/queries';
import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatDate, formatTerm } from '@/lib/format';
import { logoFor } from '@/lib/bankLogo';
import { mapsSearchUrl } from '@/lib/maps';
import { colors, spacing, typography } from '@/theme';
import { ErrorState } from '@/ui/ErrorState';
import { ListGroup, type ListItem } from '@/ui/ListGroup';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { HighlightCard } from './components/HighlightCard';
import { HighlightMessage } from './components/HighlightMessage';
import { bestDeposit, cheapestLoan, latestUpdate } from './highlights';

/** The Maps search word for "bank"; it is always Macedonian, like the bank names in the data. */
const NEARBY_BANKS_QUERY = 'банка';

function openNearbyBanks(t: Strings) {
  Linking.openURL(mapsSearchUrl(NEARBY_BANKS_QUERY)).catch(() => Alert.alert(t.detail.mapFailed));
}

/** Shortcuts that are not already in the tab bar. */
function shortcuts(t: Strings): ListItem[] {
  return [
    { icon: 'chatbubbles-outline', label: t.more.helpRow, onPress: () => router.push('/help') },
    { icon: 'swap-horizontal-outline', label: t.more.exchangeRow, onPress: () => router.push('/more/rates') },
    { icon: 'location-outline', label: t.home.nearbyBanks, onPress: () => openNearbyBanks(t), external: true },
  ];
}

/** Home tab: the best deposit and the cheapest loan right now, shortcuts, and where the data comes from. */
export function HomeScreen() {
  const t = useStrings();
  const deposits = useDeposits();
  const loans = useLoans();
  const banks = useBanks();
  const logos = useBankLogos();

  const refetchAll = () => Promise.all([deposits.refetch(), loans.refetch(), banks.refetch()]);
  const refreshing = deposits.isRefetching || loans.isRefetching || banks.isRefetching;

  if (deposits.isPending && loans.isPending) {
    return (
      <Screen>
        <Loading inset />
      </Screen>
    );
  }
  if (deposits.isError && loans.isError) {
    return (
      <Screen>
        <ErrorState message={userMessage(deposits.error)} kind={errorKind(deposits.error)} onRetry={() => void refetchAll()} />
      </Screen>
    );
  }

  const deposit = bestDeposit(deposits.data ?? []);
  const loan = cheapestLoan(loans.data ?? []);
  const updated = latestUpdate([...(deposits.data ?? []), ...(loans.data ?? [])]);
  const bankCount = banks.data?.length;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refetchAll()} colors={[colors.primary]} />}
      >
        <Text style={styles.tagline}>{t.home.tagline}</Text>

        {deposit ? (
          <HighlightCard
            label={t.home.bestDeposit}
            rate={deposit.nominalRate}
            bankName={deposit.bankName}
            logoUri={logoFor(logos, deposit.bankId)}
            context={[formatTerm(deposit.termMonths), t.home.denarDeposit]}
            onPress={() => router.push({ pathname: '/deposit/[id]', params: { id: deposit.id } })}
          />
        ) : (
          <HighlightMessage
            label={t.home.bestDeposit}
            message={deposits.isError ? userMessage(deposits.error) : t.home.noOffer}
            onRetry={deposits.isError ? () => void deposits.refetch() : undefined}
          />
        )}

        {loan ? (
          <HighlightCard
            label={t.home.cheapestLoan}
            rate={loan.totalCostRate}
            bankName={loan.bankName}
            logoUri={logoFor(logos, loan.bankId)}
            context={[loan.loanType, formatTerm(loan.termMonths)]}
            onPress={() => router.push({ pathname: '/loan/[id]', params: { id: loan.id } })}
          />
        ) : (
          <HighlightMessage
            label={t.home.cheapestLoan}
            message={loans.isError ? userMessage(loans.error) : t.home.noOffer}
            onRetry={loans.isError ? () => void loans.refetch() : undefined}
          />
        )}

        <ListGroup items={shortcuts(t)} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {[
              bankCount ? t.home.dataFromBanks(bankCount) : undefined,
              updated ? `${t.ui.updatedAt} ${formatDate(updated)}` : undefined,
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  tagline: { ...typography.title, color: colors.primaryDark },
  footer: { alignItems: 'center' },
  footerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
