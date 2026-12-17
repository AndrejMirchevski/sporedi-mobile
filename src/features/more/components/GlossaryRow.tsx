import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';

type Props = {
  term: string;
  text: string;
};

const CHEVRON_SIZE = 20;

/** A glossary entry: the term, and its explanation when opened. */
export function GlossaryRow({ term, text }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={term}
        style={styles.header}
      >
        <Text style={styles.term}>{term}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={CHEVRON_SIZE} color={colors.textMuted} />
      </Pressable>
      {open ? (
        <View style={styles.body}>
          <Text style={styles.text}>{text}</Text>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  term: { ...typography.subtitle, color: colors.text, flex: 1 },
  body: { paddingTop: spacing.sm },
  text: { ...typography.body, color: colors.text },
});
