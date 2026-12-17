import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { colors, gradients, radius, spacing, typography } from '@/theme';
import { linearGradient } from '@/ui/gradient';
import { PressableScale } from '@/ui/PressableScale';

export type Choice<T> = { value: T; label: string };

type Props<T> = {
  label: string;
  choices: readonly Choice<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
};

const MIN_TOUCH = 44;
const ACTIVE_FILL = linearGradient(gradients.navy.slice(0, 2));

/**
 * A labelled row of chips where exactly one is picked. One scrolling row, so the results under the
 * form stay on a small screen; the preselected chip is scrolled into view.
 */
export function ChoiceChips<T extends string | number>({ label, choices, value, onChange }: Props<T>) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  // Scroll only when the row appears: moving it after a tap would pull the chips from under the finger.
  const revealed = useRef(false);

  const reveal = (x: number) => {
    if (revealed.current) return;
    revealed.current = true;
    scrollRef.current?.scrollTo({ x: Math.max(0, x - spacing.xxl), animated: false });
  };

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.row}
      >
        {choices.map((choice) => {
          const active = choice.value === value;
          return (
            <View key={choice.value} onLayout={active ? (e) => reveal(e.nativeEvent.layout.x) : undefined}>
              <PressableScale
                onPress={() => onChange(choice.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${label}: ${choice.label}`}
                style={[styles.chip, active && styles.active]}
              >
                <Text style={[styles.text, active && styles.textActive]}>{choice.label}</Text>
              </PressableScale>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.textMuted },
  row: { gap: spacing.sm },
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: { backgroundImage: ACTIVE_FILL, borderColor: colors.primary },
  text: { ...typography.body, fontWeight: '600', color: colors.primary },
  textActive: { color: colors.onPrimary },
});
