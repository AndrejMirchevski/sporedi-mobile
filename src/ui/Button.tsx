import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, gradients, radius, shadows, spacing, typography } from '@/theme';

import { GradientFill } from './GradientFill';
import { PressableScale } from './PressableScale';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  label: string;
  onPress: () => void;
  /** `primary` = drifting navy gradient (main action), `secondary` = navy outline. */
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  /** Shows a spinner instead of the icon and ignores taps. */
  loading?: boolean;
};

const ICON_SIZE = 18;
/** Taller than the 44px minimum: the main action on a screen should be easy to hit with a thumb. */
const HEIGHT = 50;
const OUTLINE = 1.5;

/** Full-width-friendly button in the NBRM navy style. */
export function Button({ label, onPress, variant = 'primary', icon, loading = false }: Props) {
  const isPrimary = variant === 'primary';
  const contentColor = isPrimary ? colors.onPrimary : colors.primary;

  const content = (
    <>
      {loading ? <ActivityIndicator size="small" color={contentColor} /> : null}
      {icon && !loading ? <Ionicons name={icon} size={ICON_SIZE} color={contentColor} /> : null}
      <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
    </>
  );

  return (
    <PressableScale
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ busy: loading }}
      style={isPrimary ? styles.shadow : null}
    >
      {isPrimary ? (
        <GradientFill stops={gradients.navy} sheen style={styles.inner}>
          {content}
        </GradientFill>
      ) : (
        <View style={[styles.inner, styles.secondary]}>{content}</View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  // The background lets Android draw the elevation; the gradient child covers it.
  shadow: { ...shadows.raised, borderRadius: radius.md, backgroundColor: colors.primaryDark },
  inner: {
    minHeight: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
  },
  secondary: { backgroundColor: colors.surface, borderWidth: OUTLINE, borderColor: colors.primary },
  label: { ...typography.body, fontWeight: '700' },
});
