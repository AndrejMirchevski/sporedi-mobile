import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

import { useTimedValue } from './useTimedValue';

export type ChartBar = {
  /** Text under the bar. Only a few bars show it (see `labelIndexes`), so they never overlap. */
  label: string;
  value: number;
  color: string;
};

type Props = {
  bars: ChartBar[];
  /** Text above the last bar, e.g. the final value. It grows to the left, so it always fits. */
  endLabel: string;
  /** What a screen reader says instead of the bars, with the numbers. */
  accessibilityLabel: string;
};

const CHART_HEIGHT = 88;
/** Room above the tallest bar for the end label. */
const END_LABEL_HEIGHT = typography.caption.lineHeight;
/** Height of the tallest bar. */
const BAR_MAX = CHART_HEIGHT - END_LABEL_HEIGHT;
const BAR_GAP = 3;
/** Wider than a bar, so "12 м." is not cut off; the label is centred under its bar. */
const LABEL_WIDTH = 56;
const END_LABEL_WIDTH = 120;

/** The bars that get a label under them: first, middle and last. */
function labelIndexes(count: number): number[] {
  return [...new Set([0, Math.floor((count - 1) / 2), count - 1])];
}

type BarProps = { bar: ChartBar; fraction: number; label: string | null; endLabel: string | null };

function Bar({ bar, fraction, label, endLabel }: BarProps) {
  const grown = useTimedValue(fraction);
  // Every bar is full height and slides up out of the plot's bottom edge: moving is cheaper than resizing.
  const barStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - grown.value) * BAR_MAX }] }));
  const endStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -grown.value * BAR_MAX }] }));

  return (
    <View style={styles.slot}>
      <View style={styles.plot}>
        {endLabel ? (
          <Animated.Text style={[styles.endLabel, endStyle]} numberOfLines={1}>
            {endLabel}
          </Animated.Text>
        ) : null}
        <View style={styles.clip}>
          <Animated.View style={[styles.bar, { backgroundColor: bar.color }, barStyle]} />
        </View>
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
 * Vertical bars made of plain Views (no chart library), starting at zero. The tallest bar fills the height;
 * the bars grow in when they appear and glide when the values change.
 */
export function BarChart({ bars, endLabel, accessibilityLabel }: Props) {
  const max = Math.max(0, ...bars.map((bar) => bar.value));
  const labelled = labelIndexes(bars.length);
  const last = bars.length - 1;

  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.bars}>
        {bars.map((bar, index) => (
          <Bar
            key={index}
            bar={bar}
            fraction={max > 0 ? bar.value / max : 0}
            label={labelled.includes(index) ? bar.label : null}
            endLabel={index === last ? endLabel : null}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  bars: { flexDirection: 'row', gap: BAR_GAP },
  slot: { flex: 1, alignItems: 'center' },
  plot: { height: CHART_HEIGHT, alignSelf: 'stretch', justifyContent: 'flex-end', overflow: 'visible' },
  clip: { height: BAR_MAX, overflow: 'hidden' },
  bar: { height: BAR_MAX, borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
  endLabel: { ...typography.captionStrong, position: 'absolute', bottom: 0, right: 0, width: END_LABEL_WIDTH, textAlign: 'right', color: colors.primary },
  labelBox: { height: typography.caption.lineHeight, marginTop: spacing.xs, alignItems: 'center' },
  label: { ...typography.caption, width: LABEL_WIDTH, textAlign: 'center', color: colors.textMuted },
});
