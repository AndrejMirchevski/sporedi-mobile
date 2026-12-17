import { gradients } from '@/theme';
import { linearGradient } from '@/ui/gradient';

/** Official nbrm.mk logo: gold coin and white wordmark, for dark backgrounds. */
export const HERO_LOGO = require('../../../assets/images/nbrm-logo.png');
export const HERO_LOGO_HEIGHT = 56;
/** Width over height of the logo file (662 x 140). */
export const HERO_LOGO_RATIO = 662 / 140;
/** The gold line under the hero, like the one under every other screen's header. */
export const GOLD_LINE = 3;
export const GOLD_FILL = linearGradient(gradients.gold, 90);
