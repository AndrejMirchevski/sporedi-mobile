import { StyleSheet, Text, TextInput, View } from 'react-native';

import { borderWidth, colors, radius, spacing, typography } from '@/theme';

type Props = {
  label: string;
  /** Digits only (plus one `,` or `.` when `decimal`), as typed. */
  value: string;
  onChange: (digits: string) => void;
  /** Also accepts one decimal separator, for rates such as 3,5. */
  decimal?: boolean;
  /** Grey hint shown while the field is empty, e.g. "на пр. 50.000". */
  placeholder?: string;
  /** Unit shown inside the field, after the number: "ден.", "%". */
  suffix?: string;
  /** Use on a white card: grey fill, so the field stands out. Without it the field is white (like `Select`) for the grey page. */
  onCard?: boolean;
};

/** Parses the digits typed in a `NumberField`; empty text gives 0. */
export function parseDigits(text: string): number {
  return text === '' ? 0 : Number(text);
}

/** Parses the text typed in a decimal `NumberField` (`3,5` or `3.5`); anything unreadable gives 0. */
export function parseDecimal(text: string): number {
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) ? number : 0;
}

/** Keeps digits and only the first `,` or `.`. */
function keepDecimal(text: string): string {
  const cleaned = text.replace(/[^\d.,]/g, '');
  const separator = cleaned.search(/[.,]/);
  if (separator === -1) return cleaned;
  return cleaned.slice(0, separator + 1) + cleaned.slice(separator + 1).replace(/[.,]/g, '');
}

/** A labelled input with a numeric keyboard that keeps only digits (and one separator if `decimal`). */
export function NumberField({ label, value, onChange, decimal = false, placeholder, suffix, onCard = false }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, onCard && styles.fieldOnCard]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) => onChange((decimal ? keepDecimal(text) : text.replace(/\D/g, '')).slice(0, MAX_DIGITS))}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          inputMode={decimal ? 'decimal' : 'numeric'}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          selectTextOnFocus
          accessibilityLabel={label}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const MAX_DIGITS = 10;
const MIN_TOUCH = 44;

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.textMuted },
  // Same look as `Select`: white, strong outline, same radius and height.
  field: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth,
    borderColor: colors.borderStrong,
  },
  fieldOnCard: { backgroundColor: colors.background },
  input: { ...typography.subtitle, fontVariant: ['tabular-nums'], flex: 1, minHeight: MIN_TOUCH, color: colors.text },
  suffix: { ...typography.bodyStrong, color: colors.textMuted },
});
