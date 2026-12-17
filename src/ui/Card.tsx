import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, gradients, motion, radius, shadows, spacing } from '@/theme';

import { linearGradient } from './gradient';
import { PressableScale } from './PressableScale';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Blue border, tint and check mark, e.g. an offer picked for comparison. */
  selected?: boolean;
  /** Read by screen readers when the card is tappable. */
  accessibilityLabel?: string;
  /**
   * Position in a list: the first few cards fade up one after another when they appear.
   * Leave out for cards that are not in a list.
   */
  enterIndex?: number;
};

/** Always reserved (transparent when not selected), so selecting never moves the content. */
const BORDER = 2;
const BADGE_SIZE = 28;
const CHECK_SIZE = 18;

/** Entrance for a card at `index` in a list; cards further down appear without animation. */
function entering(index: number | undefined) {
  if (index === undefined || index >= motion.maxStaggered) return undefined;
  return FadeInDown.duration(motion.enter).delay(index * motion.stagger);
}

/** White surface with soft navy shadow. Tappable (with press feedback) when `onPress` or `onLongPress` is given. */
export function Card({ children, onPress, onLongPress, selected = false, accessibilityLabel, enterIndex }: Props) {
  const t = useStrings();
  const style = [styles.card, selected && styles.selected];
  const content = (
    <>
      {children}
      {selected && (
        <View style={styles.badge} accessible accessibilityLabel={t.card.selected}>
          <Ionicons name="checkmark" size={CHECK_SIZE} color={colors.onPrimary} />
        </View>
      )}
    </>
  );

  return (
    <Animated.View entering={entering(enterIndex)}>
      {!onPress && !onLongPress ? (
        <View style={style}>{content}</View>
      ) : (
        <PressableScale
          onPress={onPress}
          onLongPress={onLongPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ selected }}
          style={style}
        >
          {content}
        </PressableScale>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: BORDER,
    borderColor: 'transparent',
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  selected: { borderColor: colors.primaryLight, backgroundColor: colors.selectedBg },
  badge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundImage: linearGradient(gradients.navy.slice(0, 2)),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
