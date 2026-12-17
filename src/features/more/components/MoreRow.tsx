import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/ui/Card';
import { useStrings } from '@/i18n/LanguageProvider';
import { colors, radius, spacing, typography } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon: IconName;
  title: string;
  /** Leave out for a row that is not available yet: it is dimmed and shows "Наскоро". */
  onPress?: () => void;
};

const ICON_SIZE = 22;
const ICON_BOX = 40;
const CHEVRON_SIZE = 20;
const DISABLED_OPACITY = 0.55;

/** One row of the More list: icon, title and a chevron. */
export function MoreRow({ icon, title, onPress }: Props) {
  const t = useStrings();
  const available = onPress !== undefined;
  return (
    <Card onPress={onPress} accessibilityLabel={available ? title : `${title}, ${t.more.placeholderSoon}`}>
      <View style={[styles.row, !available && styles.disabled]}>
        <View style={styles.iconBox}>
          <Ionicons name={icon} size={ICON_SIZE} color={colors.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {available ? (
          <Ionicons name="chevron-forward" size={CHEVRON_SIZE} color={colors.textMuted} />
        ) : (
          <Text style={styles.soon}>{t.more.placeholderSoon}</Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: ICON_BOX + spacing.sm },
  disabled: { opacity: DISABLED_OPACITY },
  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.subtitle, color: colors.text, flex: 1 },
  soon: { ...typography.caption, color: colors.textMuted },
});
