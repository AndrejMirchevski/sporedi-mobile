import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';

type Props = {
  label: string;
  message: string;
  /** Shows a retry button, for a card whose data failed to load. */
  onRetry?: () => void;
};

/** Stands in for a highlight card that has nothing to show: a failed request or no usable offer. */
export function HighlightMessage({ label, message, onRetry }: Props) {
  const t = useStrings();
  return (
    <Card>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.message}>{message}</Text>
        {onRetry ? <Button label={t.ui.retry} onPress={onRetry} variant="secondary" /> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  label: { ...typography.overline, color: colors.textMuted },
  message: { ...typography.body, color: colors.text },
});
