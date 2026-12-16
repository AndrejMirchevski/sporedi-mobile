import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, spacing, typography } from '@/theme';

/** Centred spinner for a screen whose data is loading. */
export function Loading() {
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={mk.ui.loading}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>{mk.ui.loading}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  text: { ...typography.body, color: colors.textMuted },
});
