import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, motion, spacing, typography } from '@/theme';

import { Button } from './Button';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon: IconName;
  message: string;
  action?: { label: string; onPress: () => void };
};

const ICON_SIZE = 40;
const ICON_CIRCLE = 88;
/** Keeps the message to a comfortable line length on wide screens. */
const MESSAGE_MAX_WIDTH = 300;

/** Shared layout of ErrorState and EmptyState: icon in a soft circle, message, optional button, centred. */
export function StateMessage({ icon, message, action }: Props) {
  return (
    <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.center}>
      <View style={styles.circle}>
        <Ionicons name={icon} size={ICON_SIZE} color={colors.primaryLight} />
      </View>
      <Text style={styles.message}>{message}</Text>
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl },
  circle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: ICON_CIRCLE / 2,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { ...typography.body, color: colors.text, textAlign: 'center', maxWidth: MESSAGE_MAX_WIDTH },
});
