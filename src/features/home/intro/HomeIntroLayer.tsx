import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { HomeIntroContext, type HeroTarget } from './HomeIntroContext';
import { IntroCurtain } from './IntroCurtain';

/**
 * Wraps the tabs so the launch intro can cover the whole screen, tab bar included. The intro plays once per
 * app launch: the logo on full navy, which then slides up into the Home hero. Skipped with "reduce motion".
 */
export function HomeIntroLayer({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [target, setTarget] = useState<HeroTarget | null>(null);
  const [done, setDone] = useState(reduceMotion);

  const intro = { done, reportHero: (next: HeroTarget) => setTarget((current) => current ?? next) };

  return (
    <HomeIntroContext value={intro}>
      <View style={styles.root}>
        {children}
        {done ? null : <IntroCurtain target={target} onDone={() => setDone(true)} />}
      </View>
    </HomeIntroContext>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
