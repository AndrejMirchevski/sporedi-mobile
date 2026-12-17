import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { depositGrowth } from '@/lib/calc';
import { formatMoney } from '@/lib/format';
import { colors, spacing, typography } from '@/theme';
import { BarChart } from '@/ui/BarChart';

type Props = {
  amount: number;
  ratePercent: number;
  months: number;
  currency: string;
};

/** The interest earned so far, month by month (navy bars from zero), with the final interest on the last bar. */
export function GrowthChart({ amount, ratePercent, months, currency }: Props) {
  const t = useStrings();
  const points = depositGrowth(amount, ratePercent, months);
  if (!points) return null;

  const last = points[points.length - 1];
  const finalInterest = formatMoney(last.interest, currency);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{t.calculator.growthTitle}</Text>
      <BarChart
        bars={points.map((point) => ({
          label: t.calculator.monthShort(point.month),
          value: point.interest,
          color: colors.primary,
        }))}
        endLabel={finalInterest}
        accessibilityLabel={t.calculator.growthSummary(finalInterest, months)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  title: { ...typography.caption, color: colors.textMuted },
});
