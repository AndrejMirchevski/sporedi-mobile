import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing } from '@/theme';

import { PressableScale } from './PressableScale';

type Props = {
  children: React.ReactNode;
  /** Gets the press event, e.g. for where the finger was. */
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  /** Navy edge, pale blue fill and a check mark, e.g. an offer picked for comparison. */
  selected?: boolean;
  /** Read by screen readers when the card is tappable. */
  accessibilityLabel?: string;
};

const BADGE_SIZE = 24;
const CHECK_SIZE = 16;

/** White surface with a 1px edge. Tappable (with press feedback) when `onPress` or `onLongPress` is given. */
export function Card({ children, onPress, onLongPress, selected = false, accessibilityLabel }: Props) {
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

  if (!onPress && !onLongPress) return <View style={style}>{content}</View>;

  return (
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
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.selectedBg },
  badge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
