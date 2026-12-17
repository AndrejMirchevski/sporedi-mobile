import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useFirstLaunchTutorial } from '@/features/more/hooks/useFirstLaunchTutorial';
import { AdvancedFiltersProvider } from '@/store/advancedFilters';
import { CompareProvider } from '@/store/compareSelection';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

export default function RootLayout() {
  useFirstLaunchTutorial();

  return (
    <QueryClientProvider client={queryClient}>
      <CompareProvider>
        <AdvancedFiltersProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }} />
        </AdvancedFiltersProvider>
      </CompareProvider>
    </QueryClientProvider>
  );
}
