import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type Props = {
  label: string;
  value: string;
  /** Short explanation shown under the row (e.g. what СВТ means). */
  hint?: string;
};

/** One "label … value" line of a detail screen, with an optional explanation under it. */
export function DetailRow({ label, value, hint }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label} android_hyphenationFrequency="none">{label}</Text>
        <Text style={styles.value} android_hyphenationFrequency="none">{value}</Text>
      </View>
      {hint ? <Text style={styles.hint} android_hyphenationFrequency="none">{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.lg },
  label: { ...typography.body, color: colors.textMuted, flex: 1 },
  value: { ...typography.body, color: colors.text, fontWeight: '600', flex: 1.6, textAlign: 'right' },
  hint: { ...typography.caption, color: colors.textMuted },
});
