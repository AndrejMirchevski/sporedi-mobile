import { useCallback, useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

/** The scrolled part of the table counts as showing a column once this share of it is in view. */
const VISIBLE_SHARE = 0.9;

export type ColumnRange = { from: number; to: number; total: number };

type ScrollViewHandle = React.ComponentRef<typeof ScrollView>;

export type ColumnScroll = {
  /** Callback ref for the table's horizontal scroll view. */
  setScrollView: (view: ScrollViewHandle | null) => void;
  /** Horizontal offset of the bank columns, read by the scrollbar thumb on the UI thread. */
  scrollX: SharedValue<number>;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onLayout: (event: LayoutChangeEvent) => void;
  columnWidth: number;
  /** Width of the visible part of the bank columns; 0 until laid out. */
  viewport: number;
  /** Width of all the bank columns. */
  content: number;
  /** True when some bank columns are out of view, so the scrollbar is needed. */
  overflows: boolean;
  /** The banks in view, counted from 1: "Банки 1–2 од 5". */
  range: ColumnRange;
  /** Scrolls the bank columns to `x`, kept within the scrollable range. */
  scrollTo: (x: number) => void;
};

/**
 * Shared state between the compare table's sideways scroll view and the scrollbar pinned under the screen.
 * The offset lives in a shared value so the thumb follows without re-rendering the table; the
 * "1–2 of 5" range is React state that only changes when another column comes into view.
 */
export function useColumnScroll(count: number, columnWidth: number): ColumnScroll {
  const scrollRef = useRef<ScrollViewHandle | null>(null);
  const scrollX = useSharedValue(0);
  const [viewport, setViewport] = useState(0);
  const [first, setFirst] = useState(0);
  // A newly mounted table (e.g. after switching back from "По банки") starts at the left edge.
  const setScrollView = useCallback(
    (view: ScrollViewHandle | null) => {
      if (view && view !== scrollRef.current) {
        scrollX.set(0);
        setFirst(0);
      }
      scrollRef.current = view;
    },
    [scrollX],
  );

  const content = count * columnWidth;
  const maxScroll = Math.max(0, content - viewport);
  const inView = viewport > 0 ? Math.max(1, Math.floor(viewport / columnWidth + (1 - VISIBLE_SHARE))) : count;
  const from = Math.min(first, Math.max(0, count - inView)) + 1;
  const range = { from, to: Math.min(count, from + inView - 1), total: count };

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = event.nativeEvent.contentOffset.x;
      scrollX.set(x);
      setFirst(Math.round(x / columnWidth));
    },
    [scrollX, columnWidth],
  );

  const onLayout = useCallback((event: LayoutChangeEvent) => setViewport(event.nativeEvent.layout.width), []);

  const scrollTo = useCallback(
    (x: number) => scrollRef.current?.scrollTo({ x: Math.min(maxScroll, Math.max(0, x)), animated: false }),
    [maxScroll],
  );

  return {
    setScrollView,
    scrollX,
    onScroll,
    onLayout,
    columnWidth,
    viewport,
    content,
    overflows: viewport > 0 && maxScroll >= 1,
    range,
    scrollTo,
  };
}
