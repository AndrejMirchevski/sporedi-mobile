import { mk } from '@/i18n/mk';
import { formatMoney } from '@/lib/format';
import { HorizontalBars } from '@/ui/HorizontalBars';

import type { CalcLine } from './compareCalc';

type Props = {
  kind: 'deposit' | 'loan';
  lines: CalcLine[];
  /** Indexes of the best lines, from `bestLines`. */
  best: number[];
};

/** One bar per bank: interest earned (deposits) or total paid (loans), on one shared scale. */
export function CompareChart({ kind, lines, best }: Props) {
  const title = kind === 'deposit' ? mk.compare.depositChartTitle : mk.compare.loanChartTitle;
  const items = lines.map((line, index) => ({
    id: line.id,
    label: line.bankName,
    value: kind === 'deposit' ? line.main : line.total,
    valueText: formatMoney(kind === 'deposit' ? line.main : line.total, line.currency),
    best: best.includes(index),
  }));
  const entries = items.map((item) => `${item.label} ${item.valueText}${item.best ? ` (${mk.compare.bestMarker})` : ''}`);

  return <HorizontalBars items={items} accessibilityLabel={mk.compare.chartSummary(title, entries)} />;
}
