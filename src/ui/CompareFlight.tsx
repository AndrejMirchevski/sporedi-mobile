import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion, spacing } from '@/theme';
import { flourishes } from '@/theme/flourishes';

import { BankAvatar } from './BankAvatar';

/**
 * FLOURISH(compareFly): when an offer is added to the comparison, its bank logo arcs from the finger into the
 * compare bar at the bottom of the list. Use `useCompareFlight` in the list, put `ref` on the list's outer
 * View and render `layer` last inside it.
 */

const AVATAR = 32;
/** Where the logo lands: the compare bar's icon (bar padding + inner padding + half the 20px icon). */
const LAND_X = spacing.lg + spacing.lg + 10;
/** Distance of the bar's middle from the bottom of the list (8px padding + half of the 48px bar). */
const LAND_FROM_BOTTOM = spacing.sm + 24;

/** A finger position, read when the press happens (before any await). */
export type FlightStart = { pageX: number; pageY: number };

type Flight = { id: number; fromX: number; fromY: number; toY: number; name: string; logoUri?: string };

export function useCompareFlight() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);

  /** Reads where the finger was. Call it inside the press handler. */
  const capture = (event?: GestureResponderEvent): FlightStart | null =>
    event ? { pageX: event.nativeEvent.pageX, pageY: event.nativeEvent.pageY } : null;

  /** Sends a bank logo from `start` into the compare bar. */
  const launch = (start: FlightStart | null, name: string, logoUri?: string) => {
    if (!flourishes.compareFly || reduceMotion || !start || !ref.current) return;
    ref.current.measureInWindow((x, y, _width, height) => {
      nextId.current += 1;
      const flight = {
        id: nextId.current,
        fromX: start.pageX - x,
        fromY: start.pageY - y,
        toY: height - LAND_FROM_BOTTOM,
        name,
        logoUri,
      };
      setFlights((current) => [...current, flight]);
    });
  };

  const layer = flights.map((flight) => (
    <FlyingAvatar
      key={flight.id}
      flight={flight}
      onLanded={() => setFlights((current) => current.filter((other) => other.id !== flight.id))}
    />
  ));

  return { ref, capture, launch, layer };
}

function FlyingAvatar({ flight, onLanded }: { flight: Flight; onLanded: () => void }) {
  const x = useSharedValue(flight.fromX - AVATAR / 2);
  const y = useSharedValue(flight.fromY - AVATAR / 2);
  const progress = useSharedValue(0);

  useEffect(() => {
    // Sideways eases out and downwards eases in, so the path curves like a thrown coin.
    x.value = withTiming(LAND_X - AVATAR / 2, { duration: motion.fly, easing: Easing.out(Easing.quad) });
    y.value = withTiming(flight.toY - AVATAR / 2, { duration: motion.fly, easing: Easing.in(Easing.quad) });
    progress.value = withTiming(1, { duration: motion.fly });
    const timer = setTimeout(onLanded, motion.fly);
    return () => clearTimeout(timer);
    // Runs once per flight; onLanded only removes this flight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flyMotion = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.85, 1], [1, 1, 0]),
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: interpolate(progress.value, [0, 1], [1, 0.6]) },
    ],
  }));

  return (
    <Animated.View style={[styles.avatar, flyMotion]} pointerEvents="none">
      <BankAvatar name={flight.name} size={AVATAR} logoUri={flight.logoUri} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  avatar: { position: 'absolute', top: 0, left: 0 },
});
