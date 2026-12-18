import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';

import type { ColumnScroll } from '../hooks/useColumnScroll';
import type { CompareRow } from './compareRows';

export type CompareColumn = { id: string; bankName: string; logoUri?: string };

type Props = {
  columns: CompareColumn[];
  rows: CompareRow[];
  onRemove: (id: string) => void;
  /** Width of each bank column, from `compareColumnWidth`, and the scroll state shared with `CompareScrollbar`. */
  scroll: ColumnScroll;
};

/** Width of the fixed label column; the pinned scrollbar starts after it, under the bank columns. */
export const LABEL_WIDTH = 96;
const MIN_COLUMN_WIDTH = 112;
/** Screen padding on each side (the Screen's scroll content). */
const SCREEN_PADDING = spacing.lg;
/** Fixed heights keep the label column and the offer columns lined up. */
const ROW_HEIGHT = 64;
const HEADER_HEIGHT = 100;
const AVATAR_SIZE = 36;
/** The denar equivalent shrinks up to this much before it is cut off. */
const SUB_MIN_SCALE = 0.75;
const CLOSE_SIZE = 44;
const BEST_ICON_SIZE = 16;
const CLOSE_ICON_SIZE = 20;
/** One scroll event per frame keeps the pinned scrollbar in step with the table. */
const SCROLL_THROTTLE = 16;

/** Bank columns share the free width of the screen, but never get narrower than `MIN_COLUMN_WIDTH`. */
export function compareColumnWidth(windowWidth: number, count: number): number {
  const free = windowWidth - 2 * SCREEN_PADDING - 2 * borderWidth - LABEL_WIDTH;
  return Math.max(MIN_COLUMN_WIDTH, Math.floor(free / Math.max(1, count)));
}

/**
 * Side-by-side table: a fixed label column and one column per offer, for any number of offers.
 * When the columns don't fit they scroll sideways, snapping to whole columns; `CompareScrollbar` shows where you are.
 */
export function CompareTable({ columns, rows, onRemove, scroll }: Props) {
  const t = useStrings();
  const { columnWidth, setScrollView, onScroll, onLayout } = scroll;

  return (
    <View style={styles.table}>
      <View style={styles.labels}>
        <View style={styles.headerCell} />
        {rows.map((row) => (
          <View key={row.label} style={styles.labelCell}>
            <Text style={styles.label} numberOfLines={2}>
              {row.label}
            </Text>
          </View>
        ))}
      </View>
      <ScrollView
        ref={setScrollView}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={SCROLL_THROTTLE}
        onLayout={onLayout}
        snapToInterval={columnWidth}
        decelerationRate="fast"
        style={styles.scroll}
      >
        {columns.map((column, c) => (
          <View key={column.id} style={{ width: columnWidth }}>
            <View style={styles.headerCell}>
              <View style={styles.headerTop}>
                <BankAvatar name={column.bankName} size={AVATAR_SIZE} logoUri={column.logoUri} />
                <Pressable
                  onPress={() => onRemove(column.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.compare.remove}: ${column.bankName}`}
                  style={styles.close}
                >
                  <Ionicons name="close" size={CLOSE_ICON_SIZE} color={colors.textMuted} />
                </Pressable>
              </View>
              <Text style={styles.bankName} numberOfLines={2}>
                {column.bankName}
              </Text>
            </View>
            {rows.map((row) => {
              const cell = row.cells[c];
              return (
                <View
                  key={row.label}
                  style={[styles.cell, cell.best && styles.bestCell]}
                  accessible
                  accessibilityLabel={`${row.label}: ${cell.text}${cell.sub ? `, ${cell.sub}` : ''}${cell.best ? `, ${t.compare.best}` : ''}`}
                >
                  {cell.best ? <Ionicons name="ribbon-outline" size={BEST_ICON_SIZE} color={colors.accentDark} /> : null}
                  <View style={styles.valueBox}>
                    <Text style={[styles.value, cell.best && styles.bestValue]} numberOfLines={2}>
                      {cell.text}
                    </Text>
                    {cell.sub ? (
                      <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={SUB_MIN_SCALE}>
                        {cell.sub}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  labels: { width: LABEL_WIDTH, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.border },
  scroll: { flex: 1 },
  headerCell: {
    height: HEADER_HEIGHT,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: CLOSE_SIZE, height: CLOSE_SIZE, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.sm },
  bankName: { ...typography.captionStrong, color: colors.text },
  labelCell: {
    height: ROW_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: { ...typography.caption, color: colors.textMuted },
  cell: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bestCell: { backgroundColor: colors.accentSoft },
  valueBox: { flexShrink: 1 },
  value: { ...typography.value, color: colors.text },
  sub: { ...typography.caption, color: colors.textMuted },
  bestValue: { color: colors.accentDark },
});
