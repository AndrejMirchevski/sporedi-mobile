import { colors, gradients } from './colors';
import { motion } from './motion';
import { shadows } from './shadows';
import { radius, spacing } from './spacing';
import { typography } from './typography';

export { colors, gradients, motion, radius, shadows, spacing, typography };

export const theme = { colors, gradients, motion, shadows, spacing, radius, typography } as const;
