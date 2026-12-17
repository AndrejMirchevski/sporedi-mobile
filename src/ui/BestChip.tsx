import { useIsFocused } from 'expo-router';

import { motion } from '@/theme';

import { Chip } from './Chip';

type Props = {
  /** "Најдобра понуда" on deposits, "Најниска СВТ" on loans. */
  label: string;
};

/**
 * The gold best-offer mark. A light-gold glint crosses it each time its page comes into view, after the page
 * has slid in, so the best offer catches the eye without anything looping. Only rendered on the best offer,
 * so the focus check never runs for the other cards.
 */
export function BestChip({ label }: Props) {
  const focused = useIsFocused();
  return <Chip label={label} tone="best" icon="ribbon-outline" shimmer={focused} shimmerDelay={motion.page} />;
}
