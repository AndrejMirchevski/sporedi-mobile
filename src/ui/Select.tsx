import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mk } from '@/i18n/mk';
import { colors, radius, spacing, typography } from '@/theme';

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
/** Long names such as "Тип на каматна стапка" wrap instead of being cut off in a half-width field. */
const LABEL_LINES = 2;
/** The sheet never covers the whole screen, so the user sees it is a pop-up. */
const SHEET_MAX_HEIGHT = '70%';

/** A filter field: shows label + current value; tap opens a bottom sheet with the options. */
export function Select<T extends string | number>({ label, value, options, onChange, allowAll = false }: Props<T>) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  const items: { id: T | null; label: string }[] = allowAll ? [{ id: null, label: mk.ui.all }, ...options] : options;
  const current = items.find((item) => item.id === value)?.label ?? mk.format.empty;

  const choose = (id: T | null) => {
    setOpen(false);
    if (id !== value) onChange(id);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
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

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setOpen(false)}
          accessibilityRole="button"
          accessibilityLabel={mk.ui.close}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <Pressable
              onPress={() => setOpen(false)}
              hitSlop={spacing.md}
              accessibilityRole="button"
              accessibilityLabel={mk.ui.close}
            >
              <Ionicons name="close" size={ICON_SIZE} color={colors.primary} />
            </Pressable>
          </View>
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.id)}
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
        </View>
      </Modal>
    </>
  );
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
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { backgroundColor: colors.background },
  fieldText: { flex: 1 },
  label: { ...typography.caption, color: colors.textMuted },
  value: { ...typography.body, fontWeight: '600', color: colors.text },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    maxHeight: SHEET_MAX_HEIGHT,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: { ...typography.subtitle, color: colors.primaryDark },
  option: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionPressed: { backgroundColor: colors.background },
  optionText: { ...typography.body, color: colors.text },
  optionTextCurrent: { fontWeight: '600', color: colors.primary },
});
