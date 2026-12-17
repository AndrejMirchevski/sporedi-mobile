import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

type Props = {
  value: string;
  onChange: (text: string) => void;
  /** Grey hint while the field is empty; also its accessibility label. */
  placeholder: string;
};

const ICON_SIZE = 20;
const MIN_TOUCH = 44;

/** A one-line text search: magnifier, the typed text and a clear button. Same look as `Select` and `NumberField`. */
export function SearchField({ value, onChange, placeholder }: Props) {
  const t = useStrings();
  return (
    <View style={styles.field}>
      <Ionicons name="search" size={ICON_SIZE} color={colors.textMuted} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
      />
      {value !== '' ? (
        <Pressable
          onPress={() => onChange('')}
          hitSlop={spacing.sm}
          accessibilityRole="button"
          accessibilityLabel={t.ui.clearSearch}
          style={styles.clear}
        >
          <Ionicons name="close-circle" size={ICON_SIZE} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
  input: { ...typography.body, flex: 1, minHeight: MIN_TOUCH, color: colors.text },
  clear: { minWidth: MIN_TOUCH / 2, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
