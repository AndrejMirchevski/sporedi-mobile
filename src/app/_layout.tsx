import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useFirstLaunchTutorial } from '@/features/more/hooks/useFirstLaunchTutorial';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { AdvancedFiltersProvider } from '@/store/advancedFilters';
import { CompareProvider } from '@/store/compareSelection';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

export default function RootLayout() {
  useFirstLaunchTutorial();

  // LanguageProvider renders the app only once the saved language is read, so no screen starts in the wrong one.
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <CompareProvider>
          <AdvancedFiltersProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }} />
          </AdvancedFiltersProvider>
        </CompareProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
