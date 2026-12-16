import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '@/theme';

type Props = {
  /** Shown in the navy header bar. Without it, only a thin navy strip covers the status bar. */
  title?: string;
  /** Wrap the content in a ScrollView. Leave off for screens that render their own FlatList. */
  scroll?: boolean;
  children: React.ReactNode;
};

const GOLD_LINE = 3;

/**
 * Base layout for every screen: navy header (with the nbrm.mk gold line under it),
 * safe-area padding at the top and the pale app background.
 */
export function Screen({ title, scroll = false, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        {title ? (
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
        ) : null}
      </View>
      {title ? <View style={styles.goldLine} /> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary },
  title: {
    ...typography.title,
    color: colors.onPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  goldLine: { height: GOLD_LINE, backgroundColor: colors.accent },
  content: { flex: 1 },
  scrollContent: { padding: spacing.lg, gap: spacing.md },
});
