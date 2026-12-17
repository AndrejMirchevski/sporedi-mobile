import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type QuickAction = { icon: IconName; label: string; onPress: () => void };

type Props = {
  actions: readonly QuickAction[];
};

const ICON_SIZE = 26;
const ICON_BOX = 48;
/** Every label gets room for two lines, so a long one ("Како се користи") does not make its tile taller. */
const LABEL_LINES = 2;
const LABEL_LINE_HEIGHT = 22;

/** A two-column grid of big shortcut buttons. */
export function QuickActions({ actions }: Props) {
  return (
    <View style={styles.grid}>
      {actions.map((action) => (
        <View key={action.label} style={styles.cell}>
          <Card onPress={action.onPress} accessibilityLabel={action.label}>
            <View style={styles.content}>
              <View style={styles.iconBox}>
                <Ionicons name={action.icon} size={ICON_SIZE} color={colors.primary} />
              </View>
              <Text style={styles.label} numberOfLines={LABEL_LINES}>
                {action.label}
              </Text>
            </View>
          </Card>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  // Two per row: half the width minus half the gap.
  cell: { flexBasis: '47%', flexGrow: 1 },
  content: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.subtitle,
    lineHeight: LABEL_LINE_HEIGHT,
    minHeight: LABEL_LINES * LABEL_LINE_HEIGHT,
    color: colors.text,
    textAlign: 'center',
  },
});
