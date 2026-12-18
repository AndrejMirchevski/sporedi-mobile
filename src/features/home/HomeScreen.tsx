import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBanks, useDeposits, useLoans } from '@/api/queries';
import type { Strings } from '@/i18n';
import { LanguageDropdown } from '@/ui/LanguageDropdown';
import { useStrings } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { mapsSearchUrl } from '@/lib/maps';
import { colors, spacing, typography } from '@/theme';
import { CoinRefreshIndicator, coinRefreshControl } from '@/ui/CoinRefresh';
import { ListGroup, type ListItem } from '@/ui/ListGroup';

import { HomeHero } from './components/HomeHero';
import { HomeLink } from './components/HomeLink';
import { latestUpdate } from './highlights';
import { useHomeIntro, type HeroTarget } from './intro/HomeIntroContext';

/** The Maps search word for "bank"; it is always Macedonian, like the bank names in the data. */
const NEARBY_BANKS_QUERY = 'банка';

function openNearbyBanks(t: Strings) {
  Linking.openURL(mapsSearchUrl(NEARBY_BANKS_QUERY)).catch(() => Alert.alert(t.detail.mapFailed));
}

/** Shortcuts that are not already in the tab bar. */
function shortcuts(t: Strings): ListItem[] {
  return [
    {
      icon: 'chatbubbles-outline',
      label: t.more.helpRow,
      onPress: () => router.push('/help'),
    },
    {
      icon: 'swap-horizontal-outline',
      label: t.more.exchangeRow,
      onPress: () => router.push('/more/rates'),
    },
    {
      icon: 'location-outline',
      label: t.home.nearbyBanks,
      onPress: () => openNearbyBanks(t),
      external: true,
    },
  ];
}

/**
 * Home tab: no header bar. The NBRM logo sits on a navy block with a gold edge, under it two big buttons to
 * Депозити and Кредити, and the other shortcuts pushed to the bottom. Offers are loaded here only to warm the
 * cache for the lists and to show where the data comes from.
 */
export function HomeScreen() {
  const t = useStrings();
  const deposits = useDeposits();
  const loans = useLoans();
  const banks = useBanks();
  const intro = useHomeIntro();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const [hero, setHero] = useState<HeroTarget | null>(null);

  // The launch intro starts once the hero is laid out and Home is really on screen (not under the tutorial).
  useEffect(() => {
    if (focused && hero) intro.reportHero(hero);
  }, [focused, hero, intro]);

  const refetchAll = () => Promise.all([deposits.refetch(), loans.refetch(), banks.refetch()]);
  const refreshing = deposits.isRefetching || loans.isRefetching || banks.isRefetching;

  const updated = latestUpdate([...(deposits.data ?? []), ...(loans.data ?? [])]);
  const bankCount = banks.data?.length;
  const source = [
    bankCount ? t.home.dataFromBanks(bankCount) : undefined,
    updated ? `${t.ui.updatedAt} ${formatDate(updated)}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={coinRefreshControl(refreshing, () => void refetchAll(), colors.primary)}
      >
        <HomeHero onMeasure={setHero} drawLine={intro.done} />

        <View style={styles.body}>
          <View style={styles.spacer} />
          <View style={styles.links}>
            <HomeLink
              icon="wallet-outline"
              title={t.tabs.deposits}
              hint={t.home.depositsHint}
              onPress={() => router.navigate('/deposits')}
              celebrate={intro.done}
            />
            <HomeLink
              icon="cash-outline"
              title={t.tabs.loans}
              hint={t.home.loansHint}
              onPress={() => router.navigate('/loans')}
              celebrate={intro.done}
            />
          </View>
          <View style={styles.spacer} />
          <View style={styles.bottom}>
            <ListGroup items={shortcuts(t)} />
            {source ? <Text style={styles.source}>{source}</Text> : null}
          </View>
        </View>
      </ScrollView>
      {/* FLOURISH(coinRefresh) */}
      <CoinRefreshIndicator refreshing={refreshing} top={insets.top + spacing.sm} />
      <LanguageDropdown />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  body: { flexGrow: 1, gap: spacing.md, padding: spacing.lg },
  // On a tall phone the spare height is split above and below the big buttons, so they sit in the middle
  // of the light area and the shortcuts stay at the bottom; a short phone scrolls instead of squashing.
  spacer: { flexGrow: 1 },
  links: { gap: spacing.md },
  bottom: { gap: spacing.md },
  source: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
