import { useMemo, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type AccessibilityActionEvent, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import type { ColumnScroll } from '../hooks/useColumnScroll';
import { LABEL_WIDTH } from './CompareTable';

type Props = { scroll: ColumnScroll };

/** The visible track; the touch area around it is `MIN_TOUCH` tall. */
const TRACK_HEIGHT = spacing.xs;
const THUMB_HEIGHT = 6;
const MIN_THUMB = 32;
const MIN_TOUCH = 44;
/** The "Банки 1–2 од 5" label shrinks this much before it is cut, so it stays in the label column. */
const LABEL_MIN_SCALE = 0.85;

/**
 * Thin scrollbar pinned at the bottom of the compare screen, just above the tab bar, so it stays in view however
 * far the page is scrolled. It sits under the bank columns, its thumb shows how many of them are in view, and
 * dragging or tapping the track scrolls the table. Screen readers get it as an adjustable "Банки 1–2 од 5".
 */
export function CompareScrollbar({ scroll }: Props) {
  const t = useStrings();
  const [track, setTrack] = useState(0);
  const { scrollX, viewport, content, columnWidth, range } = scroll;

  const thumb = content > 0 ? Math.max(MIN_THUMB, Math.round((track * viewport) / content)) : track;
  const thumbTravel = Math.max(0, track - thumb);
  const scrollable = Math.max(0, content - viewport);
  const maxScroll = Math.max(1, scrollable);
  // Pixels of table scroll per pixel of thumb movement.
  const ratio = thumbTravel > 0 ? maxScroll / thumbTravel : 0;

  const thumbMotion = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.min(thumbTravel, Math.max(0, (scrollX.get() / maxScroll) * thumbTravel)) }],
  }));

  // Where the drag started, in table scroll pixels.
  const start = useSharedValue(0);
  const { scrollTo } = scroll;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        // A drag on the thumb moves it from where it is; a tap elsewhere on the track centres the thumb there.
        onPanResponderGrant: (event) => {
          const thumbStart = ratio > 0 ? scrollX.get() / ratio : 0;
          const touch = event.nativeEvent.locationX;
          const onThumb = touch >= thumbStart && touch <= thumbStart + thumb;
          const from = onThumb ? scrollX.get() : (touch - thumb / 2) * ratio;
          // Kept in range, so a drag that starts past either end responds at once.
          start.set(Math.min(scrollable, Math.max(0, from)));
          if (!onThumb) scrollTo(start.get());
        },
        onPanResponderMove: (_event, gesture) => scrollTo(start.get() + gesture.dx * ratio),
        // Settle on whole columns, as a swipe on the table does.
        onPanResponderRelease: () => scrollTo(Math.round(scrollX.get() / columnWidth) * columnWidth),
        onPanResponderTerminate: () => scrollTo(Math.round(scrollX.get() / columnWidth) * columnWidth),
      }),
    [ratio, thumb, scrollable, columnWidth, scrollTo, scrollX, start],
  );

  const label = t.compare.scrollRange(range.from, range.to, range.total);
  const step = (event: AccessibilityActionEvent) => {
    const direction = event.nativeEvent.actionName === 'increment' ? 1 : -1;
    scroll.scrollTo((range.from - 1 + direction) * columnWidth);
  };

  return (
    <View style={styles.bar}>
      <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={LABEL_MIN_SCALE}>
        {label}
      </Text>
      <View
        style={styles.touch}
        onLayout={(event: LayoutChangeEvent) => setTrack(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: label }}
        accessibilityHint={t.compare.scrollHint}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={step}
        {...pan.panHandlers}
      >
        {/* Touches land on the touch area itself, so `locationX` is always measured from the track's start. */}
        <View style={styles.track} pointerEvents="none">
          <Animated.View style={[styles.thumb, { width: thumb }, thumbMotion]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg + borderWidth,
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth,
    borderTopColor: colors.border,
  },
  label: { ...typography.captionStrong, width: LABEL_WIDTH, paddingRight: spacing.sm, color: colors.textMuted },
  touch: { flex: 1, height: MIN_TOUCH, justifyContent: 'center' },
  track: { height: TRACK_HEIGHT, borderRadius: radius.sm, backgroundColor: colors.border, justifyContent: 'center' },
  thumb: { height: THUMB_HEIGHT, borderRadius: radius.sm, backgroundColor: colors.primary },
});
