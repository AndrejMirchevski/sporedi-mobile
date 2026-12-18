import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { useBankLogos, useDepositById } from '@/api/queries';
import { DepositCalculator } from '@/features/calculator/components/DepositCalculator';
import { useStrings } from '@/i18n/LanguageProvider';
import { logoFor } from '@/lib/bankLogo';
import { resolveBankLink } from '@/lib/bankLink';
import { mapsSearchUrl } from '@/lib/maps';
import { formatDate, formatMoney, formatRateType, formatTerm } from '@/lib/format';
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
  const t = useStrings();
  // `best` is '1' when the list marked this offer "Најдобра понуда" for its filters.
  const { id, best } = useLocalSearchParams<{ id: string; best?: string }>();
  const deposit = useDepositById(id);
  const logos = useBankLogos();
  const [opening, setOpening] = useState(false);
  // Which note to show under the button; the text is looked up at render time, so it follows a language switch.
  const [linkNote, setLinkNote] = useState<'bankPageGone' | 'openBankPageFailed' | 'mapFailed' | null>(null);

  /** Opens the offer's page; if the bank removed it, opens the bank's home page and says so. */
  const openBankPage = async (url: string) => {
    setOpening(true);
    setLinkNote(null);
    const target = await resolveBankLink(url);
    try {
      await Linking.openURL(target.url);
      setLinkNote(target.isHomePage ? 'bankPageGone' : null);
    } catch {
      setLinkNote('openBankPageFailed');
    } finally {
      setOpening(false);
    }
  };

  /** Opens a Maps search for the bank, so the user can find a branch near them. */
  const findBranch = async (bankName: string) => {
    setLinkNote(null);
    try {
      await Linking.openURL(mapsSearchUrl(bankName));
    } catch {
      setLinkNote('mapFailed');
    }
  };

  if (!deposit) {
    return (
      <Screen onBack={router.back}>
        <StateMessage
          icon="search-outline"
          message={t.states.notFound}
          action={{ label: t.states.back, onPress: router.back }}
        />
      </Screen>
    );
  }

  const { url } = deposit;

  const footer = (
    <>
      {linkNote ? <Text style={styles.note}>{t.detail[linkNote]}</Text> : null}
      {url ? (
        <Button label={t.detail.openBankPage} icon="open-outline" loading={opening} onPress={() => openBankPage(url)} />
      ) : null}
      <Button
        label={t.detail.findBranch}
        icon="location-outline"
        variant="secondary"
        onPress={() => findBranch(deposit.bankName)}
      />
    </>
  );

  return (
    // The bank's name is in the hero right under the header, so the header names the kind of offer.
    <Screen title={t.more.depositTitle} onBack={router.back} scroll footer={footer}>
      <OfferHero
        bankName={deposit.bankName}
        logoUri={logoFor(logos, deposit.bankId)}
        rate={deposit.nominalRate}
        rateLabel={t.detail.nominalRate}
        secondary={`${formatTerm(deposit.isSight ? null : deposit.termMonths)} · ${deposit.currency}`}
        bestLabel={best === '1' ? t.detail.bestForFilters : undefined}
      />

      <Card>
        <DetailRow label={t.detail.currency} value={deposit.currency || NO_VALUE} />
        <DetailRow label={t.detail.term} value={formatTerm(deposit.isSight ? null : deposit.termMonths)} />
        <DetailRow label={t.detail.minAmount} value={formatMoney(deposit.minAmount, deposit.currency)} />
        <DetailRow label={t.detail.rateType} value={deposit.rateType ? formatRateType(deposit.rateType) : NO_VALUE} />
        <DetailRow label={t.detail.sightDeposit} value={deposit.isSight ? t.detail.yes : t.detail.no} />
        <DetailRow label={t.detail.updated} value={formatDate(deposit.updatedAt)} />
      </Card>

      <Card>
        <Text style={styles.heading}>{t.detail.info}</Text>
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
