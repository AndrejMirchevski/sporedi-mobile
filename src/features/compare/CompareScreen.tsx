import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useBankLogos, useExchangeRates } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { logoFor } from '@/lib/bankLogo';
import { canConvertAll } from '@/lib/currency';
import { useCompareSelection } from '@/store/compareSelection';
import { colors, motion, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { StateMessage } from '@/ui/StateMessage';

import { CompareByBank } from './components/CompareByBank';
import { CompareCalculator } from './components/CompareCalculator';
import { CompareExportButton } from './components/CompareExportButton';
import { CompareScrollbar } from './components/CompareScrollbar';
import { compareColumnWidth, CompareTable } from './components/CompareTable';
import { depositRows, isDeposit, isLoan, loanRows } from './components/compareRows';
import { ViewToggle, type CompareView } from './components/ViewToggle';
import { useColumnScroll } from './hooks/useColumnScroll';

/**
 * The offers picked in the lists (any number), with one calculator for all of them. Shown as one table with a
 * column per bank (default; a scrollbar pinned above the tab bar when the columns don't fit) or, from the switch
 * at the top, as tables with a row per bank.
 */
export function CompareScreen() {
  const t = useStrings();
  const compare = useCompareSelection();
  const logos = useBankLogos();
  const rates = useExchangeRates().data ?? null;
  const { width } = useWindowDimensions();
  const [view, setView] = useState<CompareView>('table');
  const scroll = useColumnScroll(compare.count, compareColumnWidth(width, compare.count));

  if (compare.count === 0) {
    return (
      <Screen title={t.compare.title}>
        <StateMessage icon="git-compare-outline" message={t.compare.emptyHint} />
        {/* Offers are picked in the lists, so the empty screen leads to both of them. */}
        <Animated.View entering={FadeIn.duration(motion.slow)} style={styles.emptyActions}>
          <Button
            label={t.help.howTo.openDeposits}
            variant="secondary"
            icon="wallet-outline"
            onPress={() => router.navigate('/deposits')}
          />
          <Button
            label={t.help.howTo.openLoans}
            variant="secondary"
            icon="cash-outline"
            onPress={() => router.navigate('/loans')}
          />
        </Animated.View>
      </Screen>
    );
  }

  const deposits = compare.items.filter(isDeposit);
  const loans = compare.items.filter(isLoan);
  const rows = compare.kind === 'loan' ? loanRows(loans, rates) : depositRows(deposits, rates);
  const currencies = new Set(compare.items.map((item) => item.currency));
  const sameCurrency = currencies.size === 1;
  // Offers in different currencies are compared in denars, if every currency has an NBRM rate.
  const convertWith = !sameCurrency && canConvertAll(currencies, rates) ? rates : null;
  const canCalculate = sameCurrency || convertWith !== null;
  // Starts afresh when the kind or currency changes, so the default amount fits.
  const calculatorKey = `${compare.kind}-${convertWith ? 'MKD' : compare.items[0].currency}`;

  // Clearing cannot be undone, so it asks first.
  const confirmClear = () =>
    Alert.alert(t.compare.clearTitle, t.compare.clearMessage, [
      { text: t.compare.cancel, style: 'cancel' },
      { text: t.compare.clearAll, style: 'destructive', onPress: compare.clear },
    ]);

  const columns = compare.items.map((item) => ({
    id: item.id,
    bankName: item.bankName,
    logoUri: logoFor(logos, item.bankId),
  }));

  const openOffer = (id: string) =>
    compare.kind === 'loan'
      ? router.push({ pathname: '/loan/[id]', params: { id } })
      : router.push({ pathname: '/deposit/[id]', params: { id } });

  // With one offer there is nothing to switch between.
  const byBank = view === 'byBank' && compare.count > 1;

  return (
    <Screen title={t.compare.title}>
      <ScrollView contentContainerStyle={styles.content}>
        {compare.count > 1 ? <ViewToggle value={view} onChange={setView} /> : null}
        {byBank ? (
          // Keyed by kind: deposits and loans start sorted by a different row.
          <CompareByBank key={compare.kind} columns={columns} rows={rows} onOpen={openOffer} />
        ) : (
          <CompareTable columns={columns} rows={rows} onRemove={compare.remove} scroll={scroll} />
        )}
        {compare.count > 1 ? (
          <CompareExportButton
            selection={compare.kind === 'loan' ? { kind: 'loan', offers: loans } : { kind: 'deposit', offers: deposits }}
          />
        ) : null}
        {compare.count === 1 ? <Text style={styles.hint}>{t.compare.addOne}</Text> : null}
        {compare.count > 1 && !canCalculate ? <Text style={styles.hint}>{t.compare.mixedCurrencies}</Text> : null}
        {compare.count > 1 && canCalculate && compare.kind === 'loan' ? (
          <CompareCalculator key={calculatorKey} kind="loan" offers={loans} rates={convertWith} />
        ) : null}
        {compare.count > 1 && canCalculate && compare.kind === 'deposit' ? (
          <CompareCalculator key={calculatorKey} kind="deposit" offers={deposits} rates={convertWith} />
        ) : null}
        {/* The list of this kind is in selection mode while offers are picked, so a tap there adds one. */}
        <Button
          label={t.compare.addMore}
          variant="secondary"
          icon="add-circle-outline"
          onPress={() => router.navigate(compare.kind === 'loan' ? '/loans' : '/deposits')}
        />
        <Button label={t.compare.clearAll} variant="secondary" icon="trash-outline" onPress={confirmClear} />
      </ScrollView>
      {/* Outside the vertical scroll, so it stays just above the tab bar. */}
      {!byBank && scroll.overflows ? (
        <CompareScrollbar scroll={scroll} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Same as `Screen scroll`, which this screen can't use because the scrollbar sits under the scroll view.
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  hint: { ...typography.body, color: colors.textMuted, paddingHorizontal: spacing.xs },
  emptyActions: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
});
