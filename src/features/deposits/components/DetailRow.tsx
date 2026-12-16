import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type Props = {
  label: string;
  value: string;
};

/** One "label … value" line of the detail screen. */
export function DetailRow({ label, value }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.lg },
  label: { ...typography.body, color: colors.textMuted, flex: 1 },
  value: { ...typography.body, color: colors.text, fontWeight: '600', flex: 1, textAlign: 'right' },
});
