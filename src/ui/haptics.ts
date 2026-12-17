import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { flourishes } from '@/theme/flourishes';

/**
 * FLOURISH(haptics): light vibration ticks. Every call is a no-op when the switch is off or on the web, and a
 * failure (a phone without a vibration motor) is ignored.
 */
const enabled = () => flourishes.haptics && Platform.OS !== 'web';

/** A selection changed: tab, sort order, an offer taken out of the comparison. */
export function tickHaptic() {
  if (enabled()) Haptics.selectionAsync().catch(() => {});
}

/** Something was added: an offer put into the comparison. */
export function addHaptic() {
  if (enabled()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
