import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { flourishes } from '@/theme/flourishes';

import { HERO_LOGO, HERO_LOGO_HEIGHT, HERO_LOGO_RATIO } from '../heroLogo';

type Props = {
  /** FLOURISH(coinFlip): 0 to 1 = one full flip of the coin. */
  flip: SharedValue<number>;
};

const WIDTH = HERO_LOGO_HEIGHT * HERO_LOGO_RATIO;
/** FLOURISH(coinFlip): the coin fills the first 132 of the logo's 662 px (measured from the file). */
const COIN_SHARE = 132 / 662;
const COIN_WIDTH = WIDTH * COIN_SHARE;
/** FLOURISH(coinFlip): depth of the 3D flip; smaller is more dramatic. */
const PERSPECTIVE = 600;

/**
 * The logo in the intro. With the coin flip on, it is drawn as two clipped halves of the same image, the coin and
 * the wordmark, which look exactly like the whole logo; only the coin half turns.
 */
export function IntroLogo({ flip }: Props) {
  const coinMotion = useAnimatedStyle(() => ({
    transform: [{ perspective: PERSPECTIVE }, { rotateY: `${flip.value * 360}deg` }],
  }));

  if (!flourishes.coinFlip) {
    return <Image source={HERO_LOGO} style={styles.whole} contentFit="contain" />;
  }

  // FLOURISH(coinFlip)
  return (
    <View style={styles.row}>
      <Animated.View style={[styles.coinHalf, coinMotion]}>
        <Image source={HERO_LOGO} style={styles.whole} contentFit="contain" />
      </Animated.View>
      <View style={styles.wordHalf}>
        <Image source={HERO_LOGO} style={[styles.whole, styles.shifted]} contentFit="contain" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  whole: { height: HERO_LOGO_HEIGHT, width: WIDTH },
  row: { flexDirection: 'row', height: HERO_LOGO_HEIGHT, width: WIDTH },
  coinHalf: { width: COIN_WIDTH, height: HERO_LOGO_HEIGHT, overflow: 'hidden' },
  wordHalf: { width: WIDTH - COIN_WIDTH, height: HERO_LOGO_HEIGHT, overflow: 'hidden' },
  shifted: { marginLeft: -COIN_WIDTH },
});
