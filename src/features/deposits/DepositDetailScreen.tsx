import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { useDepositById } from '@/api/queries';
import { DepositCalculator } from '@/features/calculator/components/DepositCalculator';
import { mk } from '@/i18n/mk';
import { resolveBankLink } from '@/lib/bankLink';
import { formatDate, formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { colors, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { CollapsibleText } from '@/ui/CollapsibleText';
import { DetailRow } from '@/ui/DetailRow';
import { OfferHero } from '@/ui/OfferHero';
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
      <OfferHero
        bankName={deposit.bankName}
        rate={deposit.nominalRate}
        rateLabel={mk.detail.nominalRate}
        secondary={`${formatTerm(deposit.isSight ? null : deposit.termMonths)} · ${deposit.currency}`}
        bestLabel={best === '1' ? mk.detail.bestForFilters : undefined}
      />

      <Card>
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
  heading: { ...typography.subtitle, color: colors.text },
  note: { ...typography.body, color: colors.textMuted },
});
