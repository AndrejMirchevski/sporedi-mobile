import { StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/format';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import { BankAvatar } from './BankAvatar';
import { BestChip } from './BestChip';
import { CountUpText } from './CountUpText';

type Props = {
  bankName: string;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** The headline rate in percent, e.g. 3.1. */
  rate: number;
  /** Small label above the rate, e.g. "Номинална каматна стапка". */
  rateLabel: string;
  /** Second line under the rate, e.g. "СВТ 6,20%". */
  secondary?: string;
  /** Gold "Најдобра понуда за филтрите" mark when given. */
  bestLabel?: string;
};

const AVATAR_SIZE = 48;

/** Top of a detail screen: bank, the big rate (counting up to its value as the screen opens) and the best-offer mark. */
export function OfferHero({ bankName, logoUri, rate, rateLabel, secondary, bestLabel }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.bankRow}>
        <BankAvatar name={bankName} size={AVATAR_SIZE} logoUri={logoUri} />
        <Text style={styles.bank} numberOfLines={2}>
          {bankName}
        </Text>
      </View>

      <View style={styles.rateBlock}>
        <Text style={styles.rateLabel}>{rateLabel}</Text>
        <CountUpText value={rate} format={formatPercent} style={styles.rate} />
        {secondary ? <Text style={styles.secondary}>{secondary}</Text> : null}
      </View>

      {bestLabel ? <BestChip label={bestLabel} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, flex: 1, color: colors.text },
  rateBlock: { gap: spacing.xs },
  rateLabel: { ...typography.overline, color: colors.textMuted },
  rate: { ...typography.hero, color: colors.primary },
  secondary: { ...typography.bodyStrong, color: colors.text },
});
