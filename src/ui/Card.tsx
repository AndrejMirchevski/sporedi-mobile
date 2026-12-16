import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Gold border, e.g. an offer picked for comparison. */
  selected?: boolean;
  /** Read by screen readers when the card is tappable. */
  accessibilityLabel?: string;
};

const BORDER = 2;

/** White surface with soft navy shadow. Tappable when `onPress` or `onLongPress` is given. */
export function Card({ children, onPress, onLongPress, selected = false, accessibilityLabel }: Props) {
  const style = [styles.card, selected && styles.selected];

  if (!onPress && !onLongPress) {
    return <View style={style}>{children}</View>;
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
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: BORDER,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  selected: { borderColor: colors.accent },
  pressed: { opacity: 0.85 },
});
