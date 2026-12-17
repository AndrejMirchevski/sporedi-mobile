import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CompareProvider } from '@/store/compareSelection';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <CompareProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </CompareProvider>
    </QueryClientProvider>
  );
}
