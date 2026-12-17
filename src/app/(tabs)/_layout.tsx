import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { Easing, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { HomeIntroLayer } from '@/features/home/intro/HomeIntroLayer';
import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { colors, motion } from '@/theme';
import { TabBar } from '@/ui/TabBar';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type SceneStyleInterpolator = NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']>;

/** The app opens on Почетна although it is the middle tab, not the first one. */
export const unstable_settings = { anchor: 'index' };

/** Filled icon for the open tab, outline for the others: the state reads at a glance, not only by colour. */
const TABS: { name: string; titleKey: keyof Strings['tabs']; icon: IconName; iconActive: IconName }[] = [
  { name: 'deposits', titleKey: 'deposits', icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'loans', titleKey: 'loans', icon: 'cash-outline', iconActive: 'cash' },
  { name: 'index', titleKey: 'home', icon: 'home-outline', iconActive: 'home' },
  { name: 'compare', titleKey: 'compare', icon: 'git-compare-outline', iconActive: 'git-compare' },
  {
    name: 'more',
    titleKey: 'more',
    icon: 'ellipsis-horizontal-circle-outline',
    iconActive: 'ellipsis-horizontal-circle',
  },
];

/** Same timing as the tab bar's box, so the page and the box move as one. */
const PAGE_SLIDE = {
  animation: 'timing',
  config: { duration: motion.page, easing: Easing.inOut(Easing.cubic) },
} as const;

/**
 * Pages sit side by side like a strip: the open page slides fully out while the next one slides fully in from
 * the side of its tab. No fade, so two pages are never seen on top of each other. Tabs the change skips over
 * stay off screen.
 */
function pageStrip(width: number): SceneStyleInterpolator {
  return ({ current }) => ({
    sceneStyle: {
      transform: [
        { translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-width, 0, width] }) },
      ],
    },
  });
}

export default function TabsLayout() {
  const t = useStrings();
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  return (
    <HomeIntroLayer>
      <Tabs
        // Android back from any tab goes to the anchor, Почетна (the default would go to the first tab).
        backBehavior="initialRoute"
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: reduceMotion ? 'none' : 'shift',
          sceneStyleInterpolator: pageStrip(width),
          transitionSpec: PAGE_SLIDE,
          // Every tab is built at launch (behind the intro), not the first time it slides in: building a list
          // mid-slide is what makes a slide stutter.
          lazy: false,
        }}
      >
        {TABS.map(({ name, titleKey, icon, iconActive }) => (
          <Tabs.Screen
            key={name}
            name={name}
            options={{
              title: t.tabs[titleKey],
              tabBarIcon: ({ focused, size }) => (
                <Ionicons
                  name={focused ? iconActive : icon}
                  size={size}
                  color={focused ? colors.primary : colors.textMuted}
                />
              ),
            }}
          />
        ))}
      </Tabs>
    </HomeIntroLayer>
  );
}
