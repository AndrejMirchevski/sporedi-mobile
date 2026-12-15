import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { mk } from '@/i18n/mk';
import { colors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: mk.tabs.deposits, icon: 'wallet' },
  { name: 'loans', title: mk.tabs.loans, icon: 'cash' },
  { name: 'compare', title: mk.tabs.compare, icon: 'git-compare' },
  { name: 'more', title: mk.tabs.more, icon: 'ellipsis-horizontal' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={icon} size={size} color={focused ? colors.primary : colors.textMuted} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
