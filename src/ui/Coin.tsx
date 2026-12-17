import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

/** The gold NBRM coin from the logo, alone (108 x 120). */
const COIN = require('../../assets/images/nbrm-coin.png');
const COIN_RATIO = 108 / 120;

type Props = {
  /** Height in px; the width follows the image. */
  size: number;
};

/** The gold NBRM coin. Decorative: hidden from screen readers. */
export function Coin({ size }: Props) {
  return (
    <Image
      source={COIN}
      style={[styles.coin, { height: size, width: size * COIN_RATIO }]}
      contentFit="contain"
      accessible={false}
    />
  );
}

const styles = StyleSheet.create({
  coin: { flexShrink: 0 },
});
