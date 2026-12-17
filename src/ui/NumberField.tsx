import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type Props = {
  label: string;
  /** Digits only, as typed. */
  value: string;
  onChange: (digits: string) => void;
};

/** Parses the digits typed in a `NumberField`; empty text gives 0. */
export function parseDigits(text: string): number {
  return text === '' ? 0 : Number(text);
}

/** A labelled input with a numeric keyboard that keeps only digits. */
export function NumberField({ label, value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, MAX_DIGITS))}
        keyboardType="number-pad"
        inputMode="numeric"
        selectTextOnFocus
        accessibilityLabel={label}
      />
    </View>
  );
}

const MAX_DIGITS = 10;

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.textMuted },
  input: {
    ...typography.subtitle,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
});
