import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';

type Props = {
  title: string;
  children: React.ReactNode;
};

/** Card frame shared by both calculators: title, "Проценка" label, content, and the disclaimer line. */
export function CalculatorShell({ title, children }: Props) {
  const t = useStrings();
  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Chip label={t.calculator.estimate} tone="accent" />
      </View>
      {children}
      <Text style={styles.note}>{t.calculator.note}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { ...typography.subtitle, color: colors.text, flexShrink: 1 },
  note: { ...typography.caption, color: colors.textMuted },
});
