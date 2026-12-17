import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import { PressableScale } from './PressableScale';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  onPress: () => void;
  /** `primary` = navy fill (the one main action on a screen), `secondary` = navy outline. */
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  /** Shows a spinner instead of the icon and ignores taps. */
  loading?: boolean;
};

const ICON_SIZE = 20;
/** Taller than the 44px minimum: the main action on a screen should be easy to hit with a thumb. */
const HEIGHT = 48;

/** Full-width-friendly button in the NBRM navy style. */
export function Button({ label, onPress, variant = 'primary', icon, loading = false }: Props) {
  const isPrimary = variant === 'primary';
  const contentColor = isPrimary ? colors.onPrimary : colors.primary;

  return (
    <PressableScale
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ busy: loading }}
      style={[styles.button, isPrimary ? styles.primary : styles.secondary]}
    >
      {loading ? <ActivityIndicator size="small" color={contentColor} /> : null}
      {icon && !loading ? <Ionicons name={icon} size={ICON_SIZE} color={contentColor} /> : null}
      <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderWidth, borderColor: colors.primary },
  label: { ...typography.bodyStrong, textAlign: 'center' },
});
