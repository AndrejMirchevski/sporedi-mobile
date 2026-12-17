import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, gradients, motion, spacing, typography } from '@/theme';
import { flourishes } from '@/theme/flourishes';
import { linearGradient } from '@/ui/gradient';

import { GOLD_FILL, GOLD_LINE, HERO_LOGO, HERO_LOGO_HEIGHT, HERO_LOGO_RATIO } from '../heroLogo';
import type { HeroTarget } from '../intro/HomeIntroContext';

type Props = {
  /** Called after layout with where the hero and its logo sit, for the launch intro to land on. */
  onMeasure?: (target: HeroTarget) => void;
  /** FLOURISH(goldLineDraw): when this turns true, the gold line draws itself outward from the centre. */
  drawLine?: boolean;
};

const DRAW = { duration: motion.lineDraw, easing: Easing.out(Easing.cubic) };

const TAGLINE_MAX_WIDTH = 300;
/** Top to bottom, so the block ends on its lighter navy right above the gold line. */
const HERO_FILL = linearGradient(gradients.navy, 180);

/**
 * The top of Home: the bank logo and name with the app's one-line promise on a navy block that ends in
 * the same gold line as the other screens' headers, so it reads as separate from the buttons below.
 */
export function HomeHero({ onMeasure, drawLine = true }: Props) {
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + spacing.xxl;
  const reduceMotion = useReducedMotion();
  // FLOURISH(goldLineDraw): the line starts with no width and grows from the centre once the intro is over.
  const drawing = flourishes.goldLineDraw && !reduceMotion;
  const line = useSharedValue(drawing ? 0 : 1);

  useEffect(() => {
    if (drawing && drawLine) line.value = withTiming(1, DRAW);
  }, [drawing, drawLine, line]);

  const lineMotion = useAnimatedStyle(() => ({ transform: [{ scaleX: line.value }] }));
  return (
    <View
      onLayout={(event) =>
        onMeasure?.({ bottom: event.nativeEvent.layout.height, logoCenterY: paddingTop + HERO_LOGO_HEIGHT / 2 })
      }
    >
      <View style={[styles.hero, { paddingTop }]}>
        <Image source={HERO_LOGO} style={styles.logo} contentFit="contain" accessible accessibilityLabel={t.ui.logo} />
        <Text style={styles.tagline}>{t.home.tagline}</Text>
      </View>
      <Animated.View style={[styles.goldLine, lineMotion]} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.primary,
    backgroundImage: HERO_FILL,
  },
  logo: { height: HERO_LOGO_HEIGHT, width: HERO_LOGO_HEIGHT * HERO_LOGO_RATIO },
  tagline: {
    ...typography.subtitle,
    maxWidth: TAGLINE_MAX_WIDTH,
    textAlign: 'center',
    color: colors.onPrimaryMuted,
  },
  goldLine: { height: GOLD_LINE, backgroundColor: colors.accent, backgroundImage: GOLD_FILL },
});
