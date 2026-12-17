import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { borderWidth, colors, motion, radius, spacing, typography } from '@/theme';

type Props = {
  from: 'bot' | 'user';
  text: string;
  /** Shows a spinner before the text ("Ги барам понудите…"). */
  loading?: boolean;
};

const MAX_WIDTH = '86%';

/** One chat message: the assistant's on the left in white, the user's on the right in navy. */
export function Bubble({ from, text, loading = false }: Props) {
  const isBot = from === 'bot';
  return (
    <Animated.View
      entering={FadeIn.duration(motion.base)}
      style={[styles.row, isBot ? styles.rowBot : styles.rowUser]}
    >
      <View style={[styles.bubble, isBot ? styles.bot : styles.user]}>
        {loading ? <ActivityIndicator size="small" color={colors.primary} /> : null}
        <Text style={[styles.text, isBot ? styles.botText : styles.userText]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  rowBot: { justifyContent: 'flex-start' },
  rowUser: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: MAX_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
  bot: { backgroundColor: colors.surface, borderBottomLeftRadius: radius.sm, borderWidth, borderColor: colors.border },
  user: { backgroundColor: colors.primary, borderBottomRightRadius: radius.sm },
  text: { ...typography.body, flexShrink: 1 },
  botText: { color: colors.text },
  userText: { color: colors.onPrimary },
});
