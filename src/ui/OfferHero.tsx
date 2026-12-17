import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { formatPercent } from '@/lib/format';
import { colors, gradients, motion, radius, shadows, spacing, typography } from '@/theme';

import { BankAvatar } from './BankAvatar';
import { CountUp } from './CountUp';
import { GradientFill } from './GradientFill';
import { linearGradient } from './gradient';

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
  /** Gold "Најдобра понуда за филтрите" ribbon when given. */
  bestLabel?: string;
};

const AVATAR_SIZE = 48;
const AVATAR_RING = 2;
const RIBBON_ICON = 14;
const GOLD_FILL = linearGradient(gradients.gold);

/** Top of a detail screen: bank, the big rate counting up on a drifting navy gradient, and the best-offer ribbon. */
export function OfferHero({ bankName, logoUri, rate, rateLabel, secondary, bestLabel }: Props) {
  return (
    <Animated.View entering={FadeInDown.duration(motion.enter)} style={styles.shadow}>
      <GradientFill stops={gradients.hero} sheen style={styles.card}>
        <View style={styles.bankRow}>
          <View style={styles.ring}>
            <BankAvatar name={bankName} size={AVATAR_SIZE} logoUri={logoUri} />
          </View>
          <Text style={styles.bank} numberOfLines={2}>
            {bankName}
          </Text>
        </View>

        <View style={styles.rateBlock}>
          <Text style={styles.rateLabel}>{rateLabel}</Text>
          <CountUp value={rate} format={formatPercent} style={styles.rate} />
          {secondary ? <Text style={styles.secondary}>{secondary}</Text> : null}
        </View>

        {bestLabel ? (
          <View style={styles.ribbon}>
            <Ionicons name="ribbon" size={RIBBON_ICON} color={colors.primaryDark} />
            <Text style={styles.ribbonText}>{bestLabel}</Text>
          </View>
        ) : null}
      </GradientFill>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // The background lets Android draw the elevation; the gradient child covers it.
  shadow: { ...shadows.raised, borderRadius: radius.xl, backgroundColor: colors.primaryDark },
  card: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  ring: { borderRadius: (AVATAR_SIZE + AVATAR_RING * 2) / 2, borderWidth: AVATAR_RING, borderColor: colors.accent },
  bank: { ...typography.subtitle, flex: 1, color: colors.onPrimary },
  rateBlock: { gap: spacing.xs },
  rateLabel: { ...typography.overline, color: colors.accentLight },
  rate: { ...typography.hero, color: colors.onPrimary },
  secondary: { ...typography.body, fontWeight: '600', color: colors.onPrimaryMuted },
  ribbon: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundImage: GOLD_FILL,
  },
  ribbonText: { ...typography.caption, fontWeight: '700', color: colors.primaryDark },
});
