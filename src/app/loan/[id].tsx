import { router } from 'expo-router';

import { mk } from '@/i18n/mk';
import { Screen } from '@/ui/Screen';

/** Placeholder until T19 adds the real loan detail screen. */
export default function Route() {
  return (
    <Screen title={mk.tabs.loans} onBack={router.back}>
      {null}
    </Screen>
  );
}
