import { useLocalSearchParams } from 'expo-router';

import { Screen } from '@/ui/Screen';

/** Temporary placeholder: T15 replaces it with DepositDetailScreen. */
export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Screen title={id}>{null}</Screen>;
}
