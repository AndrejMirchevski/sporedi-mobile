import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type Props = {
  label: string;
  value: string;
  /** Larger, navy value for the main result. */
  strong?: boolean;
};

/** One "label … value" line of a calculator result. */
export function ResultRow({ label, value, strong = false }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  label: { ...typography.body, color: colors.textMuted, flexShrink: 1 },
  value: { ...typography.value, color: colors.text, textAlign: 'right' },
  strong: { ...typography.subtitle, fontVariant: ['tabular-nums'], color: colors.primary },
});
