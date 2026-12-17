import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useBankLogos } from '@/api/queries';
import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import type { DepositPick, LoanPick } from '@/lib/advisor';
import { formatMoney, formatPercent, formatTerm } from '@/lib/format';
import { logoFor } from '@/lib/bankLogo';
import { reliableTotalCostRate } from '@/lib/loanCost';
import { colors, radius, spacing, typography } from '@/theme';

import { loanTermLabel } from '../chips';
import type { AdvisorKind } from '../flowTypes';
import { Bubble } from './Bubble';
import { OfferResult, type ResultLine } from './OfferResult';

type Props = {
  kind: AdvisorKind;
  depositPicks: readonly DepositPick[];
  loanPicks: readonly LoanPick[];
};

function depositLines(t: Strings, { offer, earned, total }: DepositPick): ResultLine[] {
  return [
    { label: t.help.result.earned, value: formatMoney(earned, offer.currency) },
    { label: t.help.result.total, value: formatMoney(total, offer.currency) },
  ];
}

function loanLines(t: Strings, { offer, monthly, totalPaid }: LoanPick): ResultLine[] {
  const cost = reliableTotalCostRate(offer);
  return [
    { label: t.card.totalCost, value: cost === null ? t.format.empty : formatPercent(cost) },
    { label: t.help.result.monthly, value: formatMoney(monthly, offer.currency) },
    { label: t.help.result.totalPaid, value: formatMoney(totalPaid, offer.currency) },
  ];
}

/** The recommendation: a short intro, one card per offer, and the disclaimer. Or a message when nothing fits. */
export function ResultBlock({ kind, depositPicks, loanPicks }: Props) {
  const t = useStrings();
  const logos = useBankLogos();
  const count = kind === 'deposit' ? depositPicks.length : loanPicks.length;
  if (count === 0) return <Bubble from="bot" text={t.help.result.none} />;

  return (
    <View style={styles.wrap}>
      <Bubble
        from="bot"
        text={kind === 'deposit' ? t.help.result.bestDeposits : `${t.help.result.bestLoans}\n${t.help.result.loanWhy}`}
      />
      {kind === 'deposit'
        ? depositPicks.map((pick, index) => (
            <OfferResult
              key={pick.offer.id}
              bankName={pick.offer.bankName}
              logoUri={logoFor(logos, pick.offer.bankId)}
              rate={pick.offer.nominalRate}
              term={
                pick.offer.isSight
                  ? `${formatTerm(null)} · ${t.help.result.sightEstimate}`
                  : formatTerm(pick.offer.termMonths)
              }
              lines={depositLines(t, pick)}
              updatedAt={pick.offer.updatedAt}
              enterIndex={index}
              onOpen={() => router.push({ pathname: '/deposit/[id]', params: { id: pick.offer.id } })}
            />
          ))
        : loanPicks.map((pick, index) => (
            <OfferResult
              key={pick.offer.id}
              bankName={pick.offer.bankName}
              logoUri={logoFor(logos, pick.offer.bankId)}
              rate={pick.offer.nominalRate}
              term={pick.offer.termMonths === null ? formatTerm(null) : loanTermLabel(t, pick.offer.termMonths)}
              lines={loanLines(t, pick)}
              updatedAt={pick.offer.updatedAt}
              enterIndex={index}
              onOpen={() => router.push({ pathname: '/loan/[id]', params: { id: pick.offer.id } })}
            />
          ))}
      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerTitle}>{t.disclaimer.title}</Text>
        <Text style={styles.disclaimerText}>{t.disclaimer.text}</Text>
        <Text style={styles.disclaimerText}>{t.calculator.note}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  disclaimer: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  disclaimerTitle: { ...typography.caption, fontWeight: '700', color: colors.primaryDark },
  disclaimerText: { ...typography.caption, color: colors.text },
});
