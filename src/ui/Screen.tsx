import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, gradients, shadows, spacing, typography } from '@/theme';

import { GradientFill } from './GradientFill';
import { PressableScale } from './PressableScale';

type Props = {
  /** Shown in the navy header bar. Without it, only the logo (or back button) shows. */
  title?: string;
  /** Wrap the content in a ScrollView. Leave off for screens that render their own FlatList. */
  scroll?: boolean;
  /** Shows a ← button on the left of the header (detail screens): pass `router.back`. */
  onBack?: () => void;
  /** Fixed bar at the bottom, above the system navigation bar (e.g. the bank-page button on detail screens). Use with `scroll`. */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** Official nbrm.mk header logo: gold coin and white wordmark, for dark backgrounds. */
const LOGO = require('../../assets/images/nbrm-logo.png');
/** The coin alone (nbrm.mk's compact header logo), for headers that also hold a back button and title. */
const COIN = require('../../assets/images/nbrm-coin.png');
const LOGO_HEIGHT = 34;
const LOGO_RATIO = 662 / 140;
const COIN_HEIGHT = 30;
const COIN_RATIO = 108 / 120;
const GOLD_LINE = 3;
const BACK_ICON_SIZE = 24;
const MIN_TOUCH = 44;
/** A long title wraps to this many lines instead of being cut off with "…". */
const TITLE_LINES = 2;

/**
 * Base layout for every screen: a slowly drifting navy gradient header with the NBRM logo and the
 * nbrm.mk gold line under it, safe-area padding at the top and the pale app background.
 * Tab screens show the full logo with a large title; detail screens show back button, coin and title.
 */
export function Screen({ title, scroll = false, onBack, footer, children }: Props) {
  const t = useStrings();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <GradientFill stops={gradients.navy} sheen style={{ paddingTop: insets.top }}>
        {onBack ? (
          <View style={styles.compactRow}>
            <PressableScale
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={t.states.back}
              hitSlop={spacing.xs}
              style={styles.back}
            >
              <Ionicons name="chevron-back" size={BACK_ICON_SIZE} color={colors.onPrimary} />
            </PressableScale>
            <Image
              source={COIN}
              style={styles.coin}
              contentFit="contain"
              accessible
              accessibilityLabel={t.ui.logo}
            />
            {title ? (
              <Text style={styles.compactTitle} accessibilityRole="header" numberOfLines={TITLE_LINES}>
                {title}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.large}>
            <Image source={LOGO} style={styles.logo} contentFit="contain" accessible accessibilityLabel={t.ui.logo} />
            {title ? (
              <Text style={styles.largeTitle} accessibilityRole="header" numberOfLines={TITLE_LINES}>
                {title}
              </Text>
            ) : null}
          </View>
        )}
      </GradientFill>
      <GradientFill stops={gradients.gold} animated={false} style={styles.goldLine} />
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>{footer}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  large: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.md },
  logo: { height: LOGO_HEIGHT, width: LOGO_HEIGHT * LOGO_RATIO },
  largeTitle: { ...typography.display, color: colors.onPrimary },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  back: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    backgroundColor: colors.onPrimarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coin: { height: COIN_HEIGHT, width: COIN_HEIGHT * COIN_RATIO },
  compactTitle: { ...typography.subtitle, flex: 1, color: colors.onPrimary, paddingRight: spacing.sm },
  goldLine: { height: GOLD_LINE },
  content: { flex: 1 },
  footer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
    ...shadows.bottomBar,
  },
  scrollContent: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
});
