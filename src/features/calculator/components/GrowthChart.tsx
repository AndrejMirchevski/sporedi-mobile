import { useStrings } from '@/i18n/LanguageProvider';
import { depositGrowth } from '@/lib/calc';
import { formatMoney } from '@/lib/format';
import { colors } from '@/theme';
import { BarChart } from '@/ui/BarChart';

type Props = {
  amount: number;
  ratePercent: number;
  months: number;
  currency: string;
};

/** How the deposit grows month by month: the amount put in (navy) and the interest on top (gold). */
export function GrowthChart({ amount, ratePercent, months, currency }: Props) {
  const t = useStrings();
  const points = depositGrowth(amount, ratePercent, months);
  if (!points) return null;

  const last = points[points.length - 1];
  const total = formatMoney(last.principal + last.interest, currency);
  const summary = t.calculator.growthSummary(
    formatMoney(last.principal, currency),
    formatMoney(last.interest, currency),
    total,
    months,
  );

  return (
    <BarChart
      bars={points.map((point) => ({
        label: t.calculator.monthShort(point.month),
        segments: [
          { value: point.principal, color: colors.primary },
          { value: point.interest, color: colors.accent },
        ],
      }))}
      legend={[
        { label: t.calculator.principal, color: colors.primary },
        { label: t.calculator.interest, color: colors.accent },
      ]}
      totalLabel={total}
      accessibilityLabel={summary}
    />
  );
}
