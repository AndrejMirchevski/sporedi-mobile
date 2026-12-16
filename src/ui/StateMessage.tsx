import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

import { Button } from './Button';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon: IconName;
  message: string;
  action?: { label: string; onPress: () => void };
};

const ICON_SIZE = 48;

/** Shared layout of ErrorState and EmptyState: icon, message, optional button, centred. */
export function StateMessage({ icon, message, action }: Props) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={ICON_SIZE} color={colors.primaryLight} />
      <Text style={styles.message}>{message}</Text>
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl },
  message: { ...typography.body, color: colors.text, textAlign: 'center' },
});
