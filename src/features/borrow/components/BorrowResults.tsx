import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useBankLogos } from '@/api/queries';
import { useStrings } from '@/i18n/LanguageProvider';
import { logoFor } from '@/lib/bankLogo';
import { bestBorrowOfferIds, type BorrowOffer } from '@/lib/borrow';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';

import { BorrowCard } from './BorrowCard';

/** Offers shown before "Прикажи ги сите". */
const TOP_OFFERS = 5;

type Props = {
  /** In `borrowOffers` order, not empty. */
  offers: readonly BorrowOffer[];
};

/** The estimate: its disclaimer, the top offers and a button for the rest. A tap opens the loan. */
export function BorrowResults({ offers }: Props) {
  const t = useStrings();
  const logos = useBankLogos();
  const [showAll, setShowAll] = useState(false);
  const bestIds = bestBorrowOfferIds(offers);
  const shown = showAll ? offers : offers.slice(0, TOP_OFFERS);

  return (
    <View style={styles.list}>
      <View style={styles.heading}>
        <Text style={styles.estimate} accessibilityRole="header">
          {t.calculator.estimate}
        </Text>
        <Text style={styles.disclaimer}>{t.borrow.disclaimer}</Text>
      </View>
      {shown.map((offer, index) => (
        <BorrowCard
          key={offer.loan.id}
          index={index}
          offer={offer}
          logoUri={logoFor(logos, offer.loan.bankId)}
          isBest={bestIds.has(offer.loan.id)}
          onPress={() =>
            router.push({
              pathname: '/loan/[id]',
              params: { id: offer.loan.id, best: bestIds.has(offer.loan.id) ? '1' : '0' },
            })
          }
        />
      ))}
      {shown.length < offers.length ? (
        <Button label={t.borrow.showAll} variant="secondary" onPress={() => setShowAll(true)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  heading: { gap: spacing.xs },
  estimate: { ...typography.overline, color: colors.primary },
  disclaimer: { ...typography.caption, color: colors.textMuted },
});
