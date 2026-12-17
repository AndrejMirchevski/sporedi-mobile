import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { useLoanById } from '@/api/queries';
import { LoanCalculator } from '@/features/calculator/components/LoanCalculator';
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

/** All fields of one loan offer, with a link to the bank's page. */
export function LoanDetailScreen() {
  // `best` is '1' when the list marked this offer "Најдобра понуда" for its filters.
  const { id, best } = useLocalSearchParams<{ id: string; best?: string }>();
  const loan = useLoanById(id);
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

  if (!loan) {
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

  const { url } = loan;
  // A zero СВТ means the bank did not publish it: never show "0,00%".
  const totalCost = loan.totalCostRate > 0 ? formatPercent(loan.totalCostRate) : NO_VALUE;

  const footer = url ? (
    <>
      {linkNote ? <Text style={styles.note}>{linkNote}</Text> : null}
      <Button label={mk.detail.openBankPage} icon="open-outline" loading={opening} onPress={() => openBankPage(url)} />
    </>
  ) : undefined;

  return (
    <Screen title={loan.bankName} onBack={router.back} scroll footer={footer}>
      <OfferHero
        bankName={loan.bankName}
        rate={loan.nominalRate}
        rateLabel={mk.detail.nominalRate}
        secondary={`${mk.card.totalCost} ${totalCost}`}
        bestLabel={best === '1' ? mk.detail.bestForFilters : undefined}
      />

      <Card>
        <DetailRow label={mk.detail.nominalRate} value={formatPercent(loan.nominalRate)} />
        <DetailRow label={mk.detail.totalCost} value={totalCost} hint={mk.detail.totalCostHint} />
        <DetailRow label={mk.detail.loanType} value={loan.loanType || NO_VALUE} />
        <DetailRow label={mk.detail.incomeType} value={loan.incomeType || NO_VALUE} />
        <DetailRow label={mk.detail.rateType} value={loan.rateType || NO_VALUE} />
        <DetailRow label={mk.detail.currency} value={loan.currency || NO_VALUE} />
        <DetailRow label={mk.detail.term} value={formatTerm(loan.termMonths)} />
        <DetailRow label={mk.detail.maxAmount} value={formatMoney(loan.maxAmount, loan.currency)} />
        <DetailRow label={mk.detail.secured} value={loan.secured ? mk.detail.yes : mk.detail.no} />
        <DetailRow
          label={mk.detail.fxClause}
          value={loan.fxClause ? mk.detail.yes : mk.detail.no}
          hint={loan.fxClause ? mk.detail.fxClauseHint : undefined}
        />
        <DetailRow label={mk.detail.updated} value={formatDate(loan.updatedAt)} />
      </Card>

      <Card>
        <Text style={styles.heading}>{mk.detail.info}</Text>
        <CollapsibleText text={loan.info.trim() || NO_VALUE} />
      </Card>

      <LoanCalculator loan={loan} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.subtitle, color: colors.text },
  note: { ...typography.body, color: colors.textMuted },
});
