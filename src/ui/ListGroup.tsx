import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { borderWidth, colors, radius, spacing, typography } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type ListItem = {
  /** Outline icon in front of the label. */
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Shown for a row that leaves the app (e.g. opens Maps) instead of the chevron. */
  external?: boolean;
};

type Props = {
  items: readonly ListItem[];
};

const ICON_SIZE = 22;
const CHEVRON_SIZE = 20;
const ROW_HEIGHT = 52;

/**
 * A group of navigation rows on one white surface, separated by hairlines (like iOS and Android settings),
 * instead of a stack of separate cards.
 */
export function ListGroup({ items }: Props) {
  return (
    <View style={styles.group}>
      {items.map((item, index) => (
        <Pressable
          key={item.label}
          onPress={item.onPress}
          accessibilityRole={item.external ? 'link' : 'button'}
          accessibilityLabel={item.label}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Ionicons name={item.icon} size={ICON_SIZE} color={colors.primary} />
          <View style={[styles.body, index > 0 && styles.divider]}>
            <Text style={styles.label}>{item.label}</Text>
            <Ionicons
              name={item.external ? 'open-outline' : 'chevron-forward'}
              size={CHEVRON_SIZE}
              color={colors.textMuted}
            />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: spacing.lg },
  pressed: { backgroundColor: colors.primarySoft },
  // The separator starts after the icon, so the icons read as one column.
  body: {
    flex: 1,
    minHeight: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingRight: spacing.lg,
    paddingVertical: spacing.sm,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  label: { ...typography.bodyStrong, flex: 1, color: colors.text },
});
