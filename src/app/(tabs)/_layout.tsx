import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { colors, shadows } from '@/theme';
import { HomeTabIcon } from '@/ui/HomeTabIcon';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** The app opens on Почетна although it is the middle tab, not the first one. */
export const unstable_settings = { anchor: 'index' };

/** Filled icon for the open tab, outline for the others: the state reads at a glance, not only by colour. */
const TABS: { name: string; titleKey: keyof Strings['tabs']; icon: IconName; iconActive: IconName }[] = [
  { name: 'deposits', titleKey: 'deposits', icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'loans', titleKey: 'loans', icon: 'cash-outline', iconActive: 'cash' },
  { name: 'index', titleKey: 'home', icon: 'home-outline', iconActive: 'home' },
  { name: 'compare', titleKey: 'compare', icon: 'git-compare-outline', iconActive: 'git-compare' },
  { name: 'more', titleKey: 'more', icon: 'ellipsis-horizontal-circle-outline', iconActive: 'ellipsis-horizontal-circle' },
];

export default function TabsLayout() {
  const t = useStrings();
  return (
    <Tabs
      // Android back from any tab goes to the anchor, Почетна (the default would go to the first tab).
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          ...shadows.bottomBar,
        },
        tabBarLabelStyle: { fontWeight: '700' },
      }}
    >
      {TABS.map(({ name, titleKey, icon, iconActive }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t.tabs[titleKey],
            tabBarIcon: ({ focused, size }) =>
              name === 'index' ? (
                <HomeTabIcon size={size} focused={focused} />
              ) : (
                <Ionicons name={focused ? iconActive : icon} size={size} color={focused ? colors.primary : colors.textMuted} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}
