import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion } from '@/theme';
import { flourishes } from '@/theme/flourishes';

import { GOLD_FILL, GOLD_LINE, HERO_LOGO_HEIGHT } from '../heroLogo';
import type { HeroTarget } from './HomeIntroContext';
import { IntroLogo } from './IntroLogo';

type Props = {
  /** The hero to land on; null until Home has laid it out. */
  target: HeroTarget | null;
  onDone: () => void;
};

const MOVE = { duration: motion.introMove, easing: Easing.inOut(Easing.cubic) };
const FADE = { duration: motion.slow, easing: Easing.out(Easing.cubic) };
/** If Home never reports its hero (the app opened on another screen), the curtain just fades after this long. */
const FALLBACK_MS = 2000;
const FLIP = { duration: motion.coinFlip, easing: Easing.inOut(Easing.cubic) };
/** How long the logo rests before moving. FLOURISH(coinFlip): long enough for the flip plus a beat. */
const HOLD = flourishes.coinFlip ? motion.coinFlip + motion.fast : motion.introHold;

/**
 * The launch intro. It starts as the splash screen ends: the logo in the middle of a full navy screen. Then the
 * navy panel slides up until its gold edge meets the hero's, while the logo moves and shrinks into its place.
 * Last, the curtain fades out over the real hero, which looks the same, revealing the tagline.
 */
export function IntroCurtain({ target, onDone }: Props) {
  const window = useWindowDimensions();
  const [height, setHeight] = useState(window.height);
  const progress = useSharedValue(0);
  const opacity = useSharedValue(1);
  const flip = useSharedValue(0);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    if (target) {
      if (flourishes.coinFlip) flip.value = withTiming(1, FLIP); // FLOURISH(coinFlip)
      progress.value = withDelay(HOLD, withTiming(1, MOVE));
      opacity.value = withDelay(HOLD + motion.introMove, withTiming(0, FADE));
      const timer = setTimeout(finish, HOLD + motion.introMove + FADE.duration);
      return () => clearTimeout(timer);
    }
    const fade = setTimeout(() => (opacity.value = withTiming(0, FADE)), FALLBACK_MS);
    const timer = setTimeout(finish, FALLBACK_MS + FADE.duration);
    return () => {
      clearTimeout(fade);
      clearTimeout(timer);
    };
  }, [target, progress, opacity, flip]);

  const rise = target ? height - target.bottom : 0;
  const logoFrom = height / 2 - HERO_LOGO_HEIGHT / 2;
  const logoTo = (target ? target.logoCenterY : height / 2) - HERO_LOGO_HEIGHT / 2;

  const curtainMotion = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const panelMotion = useAnimatedStyle(() => ({ transform: [{ translateY: -progress.value * rise }] }));
  const logoMotion = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [logoFrom, logoTo]) },
      { scale: interpolate(progress.value, [0, 1], [motion.introLogoScale, 1]) },
    ],
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, curtainMotion]}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.panel, { height }, panelMotion]}>
        {/* FLOURISH(goldLineDraw): the hero draws its own line after the intro, so the panel has none. */}
        {flourishes.goldLineDraw ? null : <View style={styles.goldLine} />}
      </Animated.View>
      <Animated.View style={[styles.logoRow, logoMotion]}>
        <IntroLogo flip={flip} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Solid navy, the same as the splash screen behind it, so the hand-off from splash to intro is seamless.
  panel: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    justifyContent: 'flex-end',
    backgroundColor: colors.primary,
  },
  goldLine: { height: GOLD_LINE, backgroundColor: colors.accent, backgroundImage: GOLD_FILL },
  logoRow: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
});
