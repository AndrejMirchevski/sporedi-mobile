import { StyleSheet, Text, View } from 'react-native';

import type { ExchangeRate } from '@/domain/types';
import { useLanguage, useStrings } from '@/i18n/LanguageProvider';
import { formatRate } from '@/lib/format';
import { colors, radius, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';

import { describeChange, RateChange } from './RateChange';

type Props = {
  rate: ExchangeRate;
  index: number;
};

const CODE_BOX_WIDTH = 56;
const CODE_BOX_HEIGHT = 40;

/** One currency: ISO code, its name in the current language, the middle rate and the change. */
export function RateRow({ rate, index }: Props) {
  const t = useStrings();
  const { language } = useLanguage();
  const name = rate.name[language];
  const label = [`${name}, ${rate.code}, ${formatRate(rate.rate)} ${t.format.denar}`, describeChange(rate.change, t)];
  return (
    <Card enterIndex={index}>
      <View style={styles.row} accessible accessibilityLabel={label.filter(Boolean).join(', ')}>
        <View style={styles.codeBox}>
          <Text style={styles.code}>{rate.code}</Text>
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>
        <View style={styles.values}>
          <Text style={styles.rate}>{formatRate(rate.rate)}</Text>
          <RateChange change={rate.change} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  codeBox: {
    width: CODE_BOX_WIDTH,
    height: CODE_BOX_HEIGHT,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: { ...typography.subtitle, color: colors.primary },
  name: { ...typography.body, color: colors.text, flex: 1 },
  values: { alignItems: 'flex-end', flexShrink: 0 },
  rate: { ...typography.subtitle, color: colors.primaryDark, fontVariant: ['tabular-nums'] },
});
