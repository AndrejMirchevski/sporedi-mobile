import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { useBankLogos, useLoanById } from '@/api/queries';
import { LoanCalculator } from '@/features/calculator/components/LoanCalculator';
import { useStrings } from '@/i18n/LanguageProvider';
import { logoFor } from '@/lib/bankLogo';
import { resolveBankLink } from '@/lib/bankLink';
import { mapsSearchUrl } from '@/lib/maps';
import { formatDate, formatMoney, formatPercent, formatRateType, formatTerm } from '@/lib/format';
import { colors, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { CollapsibleText } from '@/ui/CollapsibleText';
import { DetailRow } from '@/ui/DetailRow';
import { OfferHero } from '@/ui/OfferHero';
import { Screen } from '@/ui/Screen';
import { StateMessage } from '@/ui/StateMessage';

const NO_VALUE = '—';

/** All fields of one loan offer, with a link to the bank's page. */
export function LoanDetailScreen() {
  const t = useStrings();
  // `best` is '1' when the list marked this offer "Најдобра понуда" for its filters.
  const { id, best } = useLocalSearchParams<{ id: string; best?: string }>();
  const loan = useLoanById(id);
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

  if (!loan) {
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

  const { url } = loan;
  // A zero СВТ means the bank did not publish it: never show "0,00%".
  const totalCost = loan.totalCostRate > 0 ? formatPercent(loan.totalCostRate) : NO_VALUE;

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
        onPress={() => findBranch(loan.bankName)}
      />
    </>
  );

  return (
    // The bank's name is in the hero right under the header, so the header names the kind of offer.
    <Screen title={t.more.loanTitle} onBack={router.back} scroll footer={footer}>
      <OfferHero
        bankName={loan.bankName}
        logoUri={logoFor(logos, loan.bankId)}
        rate={loan.nominalRate}
        rateLabel={t.detail.nominalRate}
        secondary={`${t.card.totalCost} ${totalCost}`}
        // Loans are ranked by СВТ, so the mark says what made this one the best.
        bestLabel={best === '1' ? t.card.lowestTotalCost : undefined}
      />

      <Card>
        <DetailRow label={t.detail.totalCost} value={totalCost} hint={t.detail.totalCostHint} />
        <DetailRow label={t.detail.loanType} value={loan.loanType || NO_VALUE} />
        <DetailRow label={t.detail.incomeType} value={loan.incomeType || NO_VALUE} />
        <DetailRow label={t.detail.rateType} value={loan.rateType ? formatRateType(loan.rateType) : NO_VALUE} />
        <DetailRow label={t.detail.currency} value={loan.currency || NO_VALUE} />
        <DetailRow label={t.detail.term} value={formatTerm(loan.termMonths)} />
        <DetailRow label={t.detail.maxAmount} value={formatMoney(loan.maxAmount, loan.currency)} />
        <DetailRow label={t.detail.secured} value={loan.secured ? t.detail.yes : t.detail.no} />
        <DetailRow
          label={t.detail.fxClause}
          value={loan.fxClause ? t.detail.yes : t.detail.no}
          hint={loan.fxClause ? t.detail.fxClauseHint : undefined}
        />
        <DetailRow label={t.detail.updated} value={formatDate(loan.updatedAt)} />
      </Card>

      <Card>
        <Text style={styles.heading}>{t.detail.info}</Text>
        <CollapsibleText text={loan.info.trim() || NO_VALUE} />
      </Card>

      <LoanCalculator loan={loan} onOpenBank={url ? () => openBankPage(url) : undefined} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.subtitle, color: colors.text },
  note: { ...typography.body, color: colors.textMuted },
});
