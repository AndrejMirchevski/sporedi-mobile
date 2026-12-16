import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mk } from '@/i18n/mk';
import { colors, spacing, typography } from '@/theme';

type Props = {
  /** Shown in the navy header bar. Without it, only a thin navy strip covers the status bar. */
  title?: string;
  /** Wrap the content in a ScrollView. Leave off for screens that render their own FlatList. */
  scroll?: boolean;
  /** Shows a ← button on the left of the header (detail screens): pass `router.back`. */
  onBack?: () => void;
  /** Fixed bar at the bottom, above the system navigation bar (e.g. the bank-page button on detail screens). Use with `scroll`. */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

const GOLD_LINE = 3;
const BACK_ICON_SIZE = 26;
const MIN_TOUCH = 44;

/**
 * Base layout for every screen: navy header (with the nbrm.mk gold line under it),
 * safe-area padding at the top and the pale app background.
 */
export function Screen({ title, scroll = false, onBack, footer, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={mk.states.back}
              hitSlop={spacing.sm}
              style={styles.back}
            >
              <Ionicons name="chevron-back" size={BACK_ICON_SIZE} color={colors.onPrimary} />
            </Pressable>
          ) : null}
          {title ? (
            <Text
              style={[styles.title, onBack ? styles.titleWithBack : null]}
              accessibilityRole="header"
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : null}
        </View>
      </View>
      {title ? <View style={styles.goldLine} /> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>{footer}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  back: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  title: {
    flex: 1,
    ...typography.title,
    color: colors.onPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  titleWithBack: { paddingLeft: 0 },
  goldLine: { height: GOLD_LINE, backgroundColor: colors.accent },
  content: { flex: 1 },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  scrollContent: { padding: spacing.lg, gap: spacing.md },
});
