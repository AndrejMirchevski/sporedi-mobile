import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { borderWidth, colors, motion, radius, spacing, typography } from '@/theme';
import { flourishes } from '@/theme/flourishes';

import { tickHaptic } from './haptics';
import { PressableScale } from './PressableScale';

const ICON_SIZE = 24;
/** The same timing as the page slide in the tabs layout. */
const SLIDE = { duration: motion.page, easing: Easing.inOut(Easing.cubic) };

/**
 * The bottom tab bar. A pale navy box sits behind the open tab and slides to the next one when the tab changes,
 * in the same direction the page moves. Icons and titles come from each screen's `tabBarIcon` and `title`.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const reduceMotion = useReducedMotion();
  const [rowWidth, setRowWidth] = useState(0);
  const slotWidth = rowWidth / state.routes.length;
  const offset = useSharedValue(0);
  // The first placement jumps; only later tab changes slide.
  const placed = useRef(false);

  useEffect(() => {
    if (!slotWidth) return;
    const target = state.index * slotWidth;
    offset.value = placed.current && !reduceMotion ? withTiming(target, SLIDE) : target;
    placed.current = true;
  }, [state.index, slotWidth, reduceMotion, offset]);

  const indicatorMotion = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + spacing.xs }]}>
      <View style={styles.row} role="tablist" onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}>
        {slotWidth > 0 ? (
          <Animated.View style={[styles.indicatorSlot, { width: slotWidth }, indicatorMotion]} pointerEvents="none">
            <View style={styles.indicator} />
          </Animated.View>
        ) : null}
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = index === state.index;
          const color = focused ? colors.primary : colors.textMuted;
          const label = options.title ?? route.name;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              tickHaptic(); // FLOURISH(haptics)
              navigateToTab(route.key);
            }
          };
          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={styles.item}
            >
              <TabIcon focused={focused}>{options.tabBarIcon?.({ focused, color, size: ICON_SIZE })}</TabIcon>
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

/** When the bounce starts: as the sliding box is settling onto the tab. */
const BOUNCE_DELAY = motion.page * 0.6;
const BOUNCE_UP = { duration: motion.fast, easing: Easing.out(Easing.cubic) };
const BOUNCE_DOWN = { duration: motion.base, easing: Easing.inOut(Easing.cubic) };

/** FLOURISH(tabBounce): the icon pops once when its tab becomes the open one (not on launch). */
function TabIcon({ focused, children }: { focused: boolean; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const wasFocused = useRef(focused);

  useEffect(() => {
    if (focused && !wasFocused.current && flourishes.tabBounce && !reduceMotion) {
      scale.value = withDelay(
        BOUNCE_DELAY,
        withSequence(withTiming(motion.popScale, BOUNCE_UP), withTiming(1, BOUNCE_DOWN)),
      );
    }
    wasFocused.current = focused;
  }, [focused, reduceMotion, scale]);

  const bounce = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={bounce}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth,
    borderTopColor: colors.border,
  },
  row: { flexDirection: 'row' },
  indicatorSlot: { position: 'absolute', top: 0, bottom: 0, left: 0, paddingHorizontal: spacing.xs },
  indicator: { flex: 1, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  // 4 + 24 icon + 16 label + 4 = 48px tall, above the 44px touch target.
  item: { flex: 1, alignItems: 'center', paddingVertical: spacing.xs },
  label: typography.tabLabel,
});
