import { StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, typography } from '@/theme';

/** Placeholder screen, replaced by the real feature. */
export function DepositsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{mk.tabs.deposits}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  title: { ...typography.title, color: colors.primary },
});
