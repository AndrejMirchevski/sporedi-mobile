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

const ICON_SIZE = 32;
/** Keeps the message to a comfortable line length on wide screens. */
const MESSAGE_MAX_WIDTH = 320;

/** Shared layout of ErrorState and EmptyState: a plain icon, the message and an optional button. */
export function StateMessage({ icon, message, action }: Props) {
  return (
    <Animated.View entering={FadeIn.duration(motion.slow)} style={styles.wrap}>
      <View style={styles.body}>
        <Ionicons name={icon} size={ICON_SIZE} color={colors.textMuted} />
        <Text style={styles.message}>{message}</Text>
      </View>
      {action ? <Button label={action.label} onPress={action.onPress} variant="secondary" /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: spacing.xl, paddingHorizontal: spacing.xl, paddingVertical: spacing.xxxl },
  body: { alignItems: 'center', gap: spacing.md },
  message: { ...typography.body, color: colors.text, textAlign: 'center', maxWidth: MESSAGE_MAX_WIDTH },
});
