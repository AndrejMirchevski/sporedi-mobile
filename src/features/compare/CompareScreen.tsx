import { StyleSheet, Text } from 'react-native';

import { useBankLogos, useExchangeRates } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { logoFor } from '@/lib/bankLogo';
import { canConvertAll } from '@/lib/currency';
import { useCompareSelection } from '@/store/compareSelection';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { CompareCalculator } from './components/CompareCalculator';
import { CompareExportButton } from './components/CompareExportButton';
import { CompareTable } from './components/CompareTable';
import { depositRows, isDeposit, isLoan, loanRows } from './components/compareRows';

/** Side-by-side table of the 1–3 offers picked in the lists, with one calculator for all of them. */
export function CompareScreen() {
  const t = useStrings();
  const compare = useCompareSelection();
  const logos = useBankLogos();
  const rates = useExchangeRates().data ?? null;

  if (compare.count === 0) {
    return (
      <Screen title={t.compare.title}>
        <EmptyState message={t.compare.emptyHint} />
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

  const columns = compare.items.map((item) => ({
    id: item.id,
    bankName: item.bankName,
    logoUri: logoFor(logos, item.bankId),
  }));

  return (
    <Screen title={t.compare.title} scroll>
      <CompareTable columns={columns} rows={rows} onRemove={compare.remove} />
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
      <Button label={t.compare.clearAll} variant="secondary" icon="trash-outline" onPress={compare.clear} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { ...typography.body, color: colors.textMuted, paddingHorizontal: spacing.xs },
});
