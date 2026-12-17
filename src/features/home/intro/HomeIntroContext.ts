import { createContext, use } from 'react';

/** Where the Home hero ends up on screen, so the intro can land exactly on it. */
export type HeroTarget = {
  /** Bottom edge of the hero, gold line included, from the top of the screen. */
  bottom: number;
  /** Vertical centre of the logo in the hero, from the top of the screen. */
  logoCenterY: number;
};

type HomeIntro = {
  /** True once the intro has finished (or was skipped because "reduce motion" is on). */
  done: boolean;
  /** Home calls this once its hero is laid out and on screen; the intro starts then. */
  reportHero: (target: HeroTarget) => void;
};

export const HomeIntroContext = createContext<HomeIntro>({ done: true, reportHero: () => {} });

export function useHomeIntro(): HomeIntro {
  return use(HomeIntroContext);
}
