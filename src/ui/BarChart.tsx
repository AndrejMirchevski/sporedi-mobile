import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

import { useTimedValue } from './useTimedValue';

/** One coloured part of a bar. Segments stack from the bottom up, in the given order. */
export type BarSegment = { value: number; color: string };

export type ChartBar = {
  /** Text under the bar. Only a few bars show it (see `labelIndexes`), so they never overlap. */
  label: string;
  segments: BarSegment[];
};

type Props = {
  bars: ChartBar[];
  /** What the colours mean, shown under the chart. */
  legend: { label: string; color: string }[];
  /** Text above the last bar, e.g. the final total. It grows to the left, so it always fits. */
  totalLabel: string;
  /** What a screen reader says instead of the bars, with the numbers. */
  accessibilityLabel: string;
};

const CHART_HEIGHT = 150;
const BAR_GAP = 3;
/** Wider than a bar, so "12 м." is not cut off; the label is centred under its bar. */
const LABEL_WIDTH = 56;
const LEGEND_DOT = 10;

/** The bars that get a label under them: first, middle and last. */
function labelIndexes(count: number): number[] {
  return [...new Set([0, Math.floor((count - 1) / 2), count - 1])];
}

function total(bar: ChartBar): number {
  return bar.segments.reduce((sum, segment) => sum + segment.value, 0);
}

type BarProps = { bar: ChartBar; height: number; label: string | null };

function Bar({ bar, height, label }: BarProps) {
  const animatedHeight = useTimedValue(height);
  const style = useAnimatedStyle(() => ({ height: animatedHeight.value }));
  const sum = total(bar);

  return (
    <View style={styles.slot}>
      <View style={styles.plot}>
        <Animated.View style={[styles.bar, style]}>
          {/* The first segment is the bottom one, so the column is laid out in reverse. */}
          {bar.segments.map((segment, index) => (
            <View key={index} style={{ flexGrow: sum > 0 ? segment.value : 0, backgroundColor: segment.color }} />
          ))}
        </Animated.View>
      </View>
      <View style={styles.labelBox}>
        {label ? (
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Vertical stacked bars made of plain Views (no chart library). The tallest bar fills the height;
 * the bars grow in when they appear and glide when the values change.
 */
export function BarChart({ bars, legend, totalLabel, accessibilityLabel }: Props) {
  const max = Math.max(0, ...bars.map(total));
  const labelled = labelIndexes(bars.length);

  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Text style={styles.total}>{totalLabel}</Text>
      <View style={styles.bars}>
        {bars.map((bar, index) => (
          <Bar
            key={index}
            bar={bar}
            height={max > 0 ? (total(bar) / max) * CHART_HEIGHT : 0}
            label={labelled.includes(index) ? bar.label : null}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {legend.map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  total: { ...typography.subtitle, color: colors.primary, textAlign: 'right' },
  bars: { flexDirection: 'row', gap: BAR_GAP },
  slot: { flex: 1, alignItems: 'center' },
  plot: { height: CHART_HEIGHT, alignSelf: 'stretch', justifyContent: 'flex-end' },
  bar: { flexDirection: 'column-reverse', overflow: 'hidden', borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
  labelBox: { height: typography.caption.lineHeight, marginTop: spacing.xs, alignItems: 'center' },
  label: { ...typography.caption, width: LABEL_WIDTH, textAlign: 'center', color: colors.textMuted },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: LEGEND_DOT, height: LEGEND_DOT, borderRadius: radius.pill },
  legendText: { ...typography.caption, color: colors.textMuted },
});
