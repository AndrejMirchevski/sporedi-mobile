import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { formatPercent } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';
import { UpdatedAt } from '@/ui/UpdatedAt';

export type ResultLine = { label: string; value: string };

type Props = {
  bankName: string;
  /** The bank's logo, if loaded. */
  logoUri?: string;
  /** Nominal rate in percent. */
  rate: number;
  /** This offer's own term ("12 месеци", "5 години", "По видување · проценка за 12 месеци"). */
  term: string;
  /** Estimates and other key numbers, one per row. */
  lines: readonly ResultLine[];
  updatedAt: string;
  onOpen: () => void;
  enterIndex: number;
};

const AVATAR_SIZE = 40;

/** One recommended offer: bank, rate, its term, the estimate for the user's amount, and a button to open it. */
export function OfferResult({ bankName, logoUri, rate, term, lines, updatedAt, onOpen, enterIndex }: Props) {
  const t = useStrings();
  return (
    <Card enterIndex={enterIndex}>
      <View style={styles.header}>
        <BankAvatar name={bankName} size={AVATAR_SIZE} logoUri={logoUri} />
        <Text style={styles.bank}>{bankName}</Text>
        <View style={styles.rateBox}>
          <Text style={styles.rate}>{formatPercent(rate)}</Text>
          <Text style={styles.caption}>{t.help.result.nominal}</Text>
        </View>
      </View>
      <View style={styles.chips}>
        <Chip label={term} icon="time-outline" />
        <Chip label={t.calculator.estimate} tone="accent" />
      </View>
      <View style={styles.lines}>
        {lines.map((line) => (
          <View key={line.label} style={styles.line}>
            <Text style={styles.lineLabel}>{line.label}</Text>
            <Text style={styles.lineValue}>{line.value}</Text>
          </View>
        ))}
      </View>
      <UpdatedAt iso={updatedAt} />
      <Button label={t.help.result.open} onPress={onOpen} variant="secondary" icon="open-outline" />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bank: { ...typography.subtitle, color: colors.text, flex: 1 },
  rateBox: { alignItems: 'flex-end' },
  rate: { ...typography.rate, color: colors.primary },
  caption: { ...typography.caption, color: colors.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  lines: { gap: spacing.xs },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  lineLabel: { ...typography.body, color: colors.textMuted, flexShrink: 1 },
  lineValue: { ...typography.body, fontWeight: '700', color: colors.text },
});
