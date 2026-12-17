import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { colors, shadows } from '@/theme';

type Props = {
  /** Size of an ordinary tab icon; the label of this tab stays level with the others. */
  size: number;
  focused: boolean;
};

/** Diameter of the navy circle (≥ 44 so it is a comfortable touch target). */
const CIRCLE = 52;
/** How far the circle sticks up above the other icons. */
const RAISE = 12;
const RING = 3;
const HOME_ICON = 26;

/**
 * Icon of the Почетна tab: a navy circle with a gold ring and a white home icon, raised above the bar.
 * It is drawn around the normal icon slot, so the tab label keeps its place beside the other labels.
 */
export function HomeTabIcon({ size, focused }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.circle, { top: (size - CIRCLE) / 2 - RAISE }, focused && styles.circleFocused]}>
        <Ionicons name={focused ? 'home' : 'home-outline'} size={HOME_ICON} color={colors.onPrimary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
    alignSelf: 'center',
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: colors.primary,
    borderWidth: RING,
    borderColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.raised,
  },
  circleFocused: { borderColor: colors.accent },
});
