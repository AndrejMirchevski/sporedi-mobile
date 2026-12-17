import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

import { useTimedValue } from './useTimedValue';

export type HorizontalBarItem = {
  id: string;
  label: string;
  /** The length of the bar. `null` (no result) draws an empty bar. */
  value: number | null;
  /** The value as text, e.g. "3.100,00 ден.". */
  valueText: string;
  /** The best one is drawn in the "best offer" colour. */
  best: boolean;
};

type Props = {
  items: HorizontalBarItem[];
  /** What a screen reader says instead of the bars, with the numbers. */
  accessibilityLabel: string;
};

const BAR_HEIGHT = 12;

type RowProps = { item: HorizontalBarItem; max: number };

function Row({ item, max }: RowProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const target = item.value !== null && max > 0 ? (item.value / max) * trackWidth : 0;
  const width = useTimedValue(target);
  const style = useAnimatedStyle(() => ({ width: width.value }));

  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text style={[styles.label, item.best && styles.bestText]} numberOfLines={1}>
          {item.label}
        </Text>
        <Text style={[styles.value, item.best && styles.bestText]}>{item.valueText}</Text>
      </View>
      <View style={styles.track} onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}>
        <Animated.View style={[styles.bar, item.best && styles.bestBar, style]} />
      </View>
    </View>
  );
}

/** One horizontal bar per item, all drawn on the same scale (the largest value fills the track). */
export function HorizontalBars({ items, accessibilityLabel }: Props) {
  const max = Math.max(0, ...items.map((item) => item.value ?? 0));

  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {items.map((item) => (
        <Row key={item.id} item={item} max={max} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  row: { gap: spacing.xs },
  texts: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.md },
  label: { ...typography.body, color: colors.text, flexShrink: 1 },
  value: { ...typography.body, fontWeight: '600', color: colors.text, textAlign: 'right' },
  bestText: { color: colors.success, fontWeight: '700' },
  track: { height: BAR_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  bar: { height: BAR_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primary },
  bestBar: { backgroundColor: colors.success },
});
