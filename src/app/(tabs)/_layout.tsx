import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { mk } from '@/i18n/mk';
import { colors, shadows } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** Filled icon for the open tab, outline for the others: the state reads at a glance, not only by colour. */
const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: mk.tabs.deposits, icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'loans', title: mk.tabs.loans, icon: 'cash-outline', iconActive: 'cash' },
  { name: 'compare', title: mk.tabs.compare, icon: 'git-compare-outline', iconActive: 'git-compare' },
  { name: 'more', title: mk.tabs.more, icon: 'ellipsis-horizontal-circle-outline', iconActive: 'ellipsis-horizontal-circle' },
];

export default function TabsLayout() {
  return (
    <Tabs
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
      {TABS.map(({ name, title, icon, iconActive }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={focused ? iconActive : icon} size={size} color={focused ? colors.primary : colors.textMuted} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
