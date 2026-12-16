import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  onPress: () => void;
  /** `primary` = navy fill (main action), `secondary` = navy outline. */
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  /** Shows a spinner instead of the icon and ignores taps. */
  loading?: boolean;
};

const ICON_SIZE = 18;
const MIN_TOUCH = 44;

/** Full-width-friendly button in the NBRM navy style. */
export function Button({ label, onPress, variant = 'primary', icon, loading = false }: Props) {
  const isPrimary = variant === 'primary';
  const contentColor = isPrimary ? colors.onPrimary : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ busy: loading }}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={contentColor} /> : null}
      {icon && !loading ? <Ionicons name={icon} size={ICON_SIZE} color={contentColor} /> : null}
      <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderColor: colors.primary },
  pressed: { opacity: 0.8 },
  label: { ...typography.body, fontWeight: '600' },
});
