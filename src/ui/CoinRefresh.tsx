import { useEffect } from 'react';
import { RefreshControl, StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, spacing } from '@/theme';
import { flourishes } from '@/theme/flourishes';

import { Coin } from './Coin';

const COIN_SIZE = 32;
const TURN = { duration: motion.coinTurn, easing: Easing.linear };
/** FLOURISH(coinRefresh): Android draws its spinner this far above the list, out of sight. */
const HIDDEN_SPINNER_OFFSET = -1000;
const PERSPECTIVE = 400;

/**
 * The pull-to-refresh control for a list or scroll view. With the coin refresh on, the stock spinner is kept
 * (it handles the pull) but made invisible, and `CoinRefreshIndicator` shows the gold coin instead.
 */
export function coinRefreshControl(refreshing: boolean, onRefresh: () => void, spinnerColor?: string) {
  if (!flourishes.coinRefresh) {
    return (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={spinnerColor ? [spinnerColor] : undefined}
      />
    );
  }
  // FLOURISH(coinRefresh)
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={colors.invisible}
      colors={[colors.invisible]}
      progressBackgroundColor={colors.invisible}
      progressViewOffset={HIDDEN_SPINNER_OFFSET}
    />
  );
}

type Props = {
  refreshing: boolean;
  /** Distance from the top of the parent, e.g. below the status bar. */
  top?: number;
};

/**
 * FLOURISH(coinRefresh): the gold NBRM coin turning at the top of the parent while a refresh runs. Like the
 * skeleton pulse it loops only while loading. Put it last inside a parent that fills the screen area.
 */
export function CoinRefreshIndicator({ refreshing, top = spacing.md }: Props) {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(0);

  useEffect(() => {
    if (refreshing && !reduceMotion) {
      turn.value = 0;
      turn.value = withRepeat(withTiming(1, TURN), -1, false);
    } else {
      cancelAnimation(turn);
    }
  }, [refreshing, reduceMotion, turn]);

  const turnMotion = useAnimatedStyle(() => ({
    transform: [{ perspective: PERSPECTIVE }, { rotateY: `${turn.value * 360}deg` }],
  }));

  if (!flourishes.coinRefresh || !refreshing) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(motion.fast)}
      exiting={FadeOut.duration(motion.fast)}
      style={[styles.wrap, { top }]}
      pointerEvents="none"
    >
      <Animated.View style={turnMotion}>
        <Coin size={COIN_SIZE} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
