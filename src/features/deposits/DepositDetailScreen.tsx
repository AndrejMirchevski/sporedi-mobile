import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { useDepositById } from '@/api/queries';
import { DepositCalculator } from '@/features/calculator/components/DepositCalculator';
import { mk } from '@/i18n/mk';
import { resolveBankLink } from '@/lib/bankLink';
import { formatDate, formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';
import { CollapsibleText } from '@/ui/CollapsibleText';
import { DetailRow } from '@/ui/DetailRow';
import { Screen } from '@/ui/Screen';
import { StateMessage } from '@/ui/StateMessage';

const NO_VALUE = '—';

/** All fields of one deposit offer, with a link to the bank's page. */
export function DepositDetailScreen() {
  // `best` is '1' when the list marked this offer "Најдобра понуда" for its filters.
  const { id, best } = useLocalSearchParams<{ id: string; best?: string }>();
  const deposit = useDepositById(id);
  const [opening, setOpening] = useState(false);
  const [linkNote, setLinkNote] = useState<string | null>(null);

  /** Opens the offer's page; if the bank removed it, opens the bank's home page and says so. */
  const openBankPage = async (url: string) => {
    setOpening(true);
    setLinkNote(null);
    const target = await resolveBankLink(url);
    try {
      await Linking.openURL(target.url);
      setLinkNote(target.isHomePage ? mk.detail.bankPageGone : null);
    } catch {
      setLinkNote(mk.detail.openBankPageFailed);
    } finally {
      setOpening(false);
    }
  };

  if (!deposit) {
    return (
      <Screen onBack={router.back}>
        <StateMessage
          icon="search"
          message={mk.states.notFound}
          action={{ label: mk.states.back, onPress: router.back }}
        />
      </Screen>
    );
  }

  const { url } = deposit;

  const footer = url ? (
    <>
      {linkNote ? <Text style={styles.note}>{linkNote}</Text> : null}
      <Button label={mk.detail.openBankPage} icon="open-outline" loading={opening} onPress={() => openBankPage(url)} />
    </>
  ) : undefined;

  return (
    <Screen title={deposit.bankName} onBack={router.back} scroll footer={footer}>
      <Card>
        <View style={styles.top}>
          <BankAvatar name={deposit.bankName} />
          <Text style={styles.bank}>{deposit.bankName}</Text>
          <Text style={styles.rate}>{formatPercent(deposit.nominalRate)}</Text>
        </View>
        {best === '1' && (
          <View style={styles.best}>
            <Chip label={mk.detail.bestForFilters} tone="success" />
          </View>
        )}
        <DetailRow label={mk.detail.nominalRate} value={formatPercent(deposit.nominalRate)} />
        <DetailRow label={mk.detail.currency} value={deposit.currency || NO_VALUE} />
        <DetailRow label={mk.detail.term} value={formatTerm(deposit.isSight ? null : deposit.termMonths)} />
        <DetailRow label={mk.detail.minAmount} value={formatMoney(deposit.minAmount, deposit.currency)} />
        <DetailRow label={mk.detail.rateType} value={deposit.rateType || NO_VALUE} />
        <DetailRow label={mk.detail.sightDeposit} value={deposit.isSight ? mk.detail.yes : mk.detail.no} />
        <DetailRow label={mk.detail.updated} value={formatDate(deposit.updatedAt)} />
      </Card>

      <Card>
        <Text style={styles.heading}>{mk.detail.info}</Text>
        <CollapsibleText text={deposit.info.trim() || NO_VALUE} />
      </Card>

      <DepositCalculator deposit={deposit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  best: { flexDirection: 'row', marginVertical: spacing.sm },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  rate: { ...typography.rate, color: colors.primary, flexShrink: 0, textAlign: 'right' },
  heading: { ...typography.subtitle, color: colors.text },
  note: { ...typography.body, color: colors.textMuted },
});
