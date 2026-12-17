import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import { focusRing } from './PressableScale';
import { Sheet } from './Sheet';

export type SelectOption<T extends string | number> = { id: T; label: string };

type Props<T extends string | number> = {
  label: string;
  /** Selected option id; `null` = nothing chosen ("Сите" when `allowAll`). */
  value: T | null;
  options: SelectOption<T>[];
  onChange: (value: T | null) => void;
  /** Adds "Сите" as the first option, which sends `null`. */
  allowAll?: boolean;
};

const ICON_SIZE = 20;
const MIN_TOUCH = 44;
const OPTION_HEIGHT = 52;
/** Long names such as "Тип на каматна стапка" wrap instead of being cut off in a half-width field. */
const LABEL_LINES = 2;

/** A filter field: shows label + current value; tap opens a bottom sheet with the options. */
export function Select<T extends string | number>({ label, value, options, onChange, allowAll = false }: Props<T>) {
  const t = useStrings();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  const items: { id: T | null; label: string }[] = allowAll ? [{ id: null, label: t.ui.all }, ...options] : options;
  const current = items.find((item) => item.id === value)?.label ?? t.format.empty;

  const choose = (id: T | null) => {
    setOpen(false);
    if (id !== value) onChange(id);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        style={({ pressed }) => [styles.field, pressed && styles.pressed, focused && focusRing.ring]}
      >
        <View style={styles.fieldText}>
          <Text style={styles.label} numberOfLines={LABEL_LINES}>
            {label}
          </Text>
          <Text style={styles.value} numberOfLines={1}>
            {current}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={ICON_SIZE} color={colors.primary} />
      </Pressable>

      <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          extraData={t}
          ItemSeparatorComponent={Separator}
          renderItem={({ item }) => {
            const isCurrent = item.id === value;
            return (
              <Pressable
                onPress={() => choose(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isCurrent }}
                style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
              >
                <Text style={[styles.optionText, isCurrent && styles.optionTextCurrent]}>{item.label}</Text>
                {isCurrent ? <Ionicons name="checkmark" size={ICON_SIZE} color={colors.primary} /> : null}
              </Pressable>
            );
          }}
        />
      </Sheet>
    </>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth,
    borderColor: colors.borderStrong,
  },
  pressed: { backgroundColor: colors.primarySoft },
  fieldText: { flex: 1 },
  label: { ...typography.caption, color: colors.textMuted },
  value: { ...typography.bodyStrong, color: colors.text },
  option: {
    minHeight: OPTION_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  optionPressed: { backgroundColor: colors.primarySoft },
  // Same weight as the other options, so the text never moves when it becomes the current one.
  optionText: { ...typography.bodyStrong, color: colors.text, flexShrink: 1 },
  optionTextCurrent: { color: colors.primary },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg, backgroundColor: colors.border },
});
