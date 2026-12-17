import { StyleSheet, Text } from 'react-native';

import type { Strings } from '@/i18n';
import { formatRate } from '@/lib/format';
import { colors, typography } from '@/theme';

type Props = {
  /** Change against the previous date; `null` when there is no earlier date. */
  change: number | null;
};

/** The change in words for a screen reader, e.g. "rose by 0,0443"; `null` when there is no earlier date. */
export function describeChange(change: number | null, t: Strings): string | null {
  if (change === null) return null;
  if (change === 0) return t.rates.changeNone;
  const amount = formatRate(Math.abs(change));
  return change > 0 ? t.rates.changeUp(amount) : t.rates.changeDown(amount);
}

/** Small ▲ / ▼ with the size of the change, green for up and red for down; nothing for no earlier date or no change. */
export function RateChange({ change }: Props) {
  if (change === null || change === 0) return null;
  const up = change > 0;
  return (
    <Text style={[styles.text, { color: up ? colors.success : colors.danger }]}>
      {up ? '▲' : '▼'} {formatRate(Math.abs(change))}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { ...typography.caption, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
