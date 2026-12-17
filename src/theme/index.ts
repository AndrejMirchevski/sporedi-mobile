import { colors, gradients } from './colors';
import { motion } from './motion';
import { shadows } from './shadows';
import { borderWidth, radius, spacing } from './spacing';
import { typography } from './typography';

export { borderWidth, colors, gradients, motion, radius, shadows, spacing, typography };

export const theme = { borderWidth, colors, gradients, motion, shadows, spacing, radius, typography } as const;
