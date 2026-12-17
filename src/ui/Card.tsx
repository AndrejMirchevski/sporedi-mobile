import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, radius, spacing } from '@/theme';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Blue border, tint and check mark, e.g. an offer picked for comparison. */
  selected?: boolean;
  /** Read by screen readers when the card is tappable. */
  accessibilityLabel?: string;
};

/** Always reserved (transparent when not selected), so selecting never moves the content. */
const BORDER = 3;
const BADGE_SIZE = 28;
const CHECK_SIZE = 20;

/** White surface with soft navy shadow. Tappable when `onPress` or `onLongPress` is given. */
export function Card({ children, onPress, onLongPress, selected = false, accessibilityLabel }: Props) {
  const style = [styles.card, selected && styles.selected];
  const content = (
    <>
      {children}
      {selected && (
        <View style={styles.badge} accessible accessibilityLabel={mk.card.selected}>
          <Ionicons name="checkmark" size={CHECK_SIZE} color={colors.onPrimary} />
        </View>
      )}
    </>
  );

  if (!onPress && !onLongPress) {
    return <View style={style}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      style={({ pressed }) => [...style, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: BORDER,
    borderColor: 'transparent',
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  selected: { borderColor: colors.primaryLight, backgroundColor: colors.selectedBg },
  badge: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
});
