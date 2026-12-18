import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, radius, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';

type Props = {
  /** Opens the bank's page for this offer (the detail screen's "more about this offer" action); left out when there is none. */
  onOpenBank?: () => void;
};

const ICON_SIZE = 20;

/**
 * Shown on loans whose rate can change: says the figures use today's rate, not the variable one,
 * and sends the user to the bank for the exact terms. Meaning is in the words and the icon, not the colour.
 */
export function VariableRateNotice({ onOpenBank }: Props) {
  const t = useStrings();
  const text = t.calculator.variableNotice;

  return (
    <View style={styles.box} accessible accessibilityRole="alert" accessibilityLabel={`${text.title}. ${text.body}`}>
      <View style={styles.header}>
        <Ionicons name="alert-circle-outline" size={ICON_SIZE} color={colors.accentDark} />
        <Text style={styles.title}>{text.title}</Text>
      </View>
      <Text style={styles.body}>{text.body}</Text>
      {onOpenBank ? (
        <>
          <Text style={styles.body}>{text.nudge(t.detail.openBankPage)}</Text>
          <Button variant="secondary" icon="open-outline" label={t.detail.openBankPage} onPress={onOpenBank} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.accentSoft },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.bodyStrong, color: colors.text, flexShrink: 1 },
  body: { ...typography.body, color: colors.text },
});
