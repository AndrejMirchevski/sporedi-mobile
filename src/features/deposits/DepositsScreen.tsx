import { mk } from '@/i18n/mk';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { DepositList } from './components/DepositList';
import { useDepositFilters } from './hooks/useDepositFilters';

/** Deposits tab: filterable, sortable list of deposit offers. */
export function DepositsScreen() {
  const state = useDepositFilters();

  return (
    <Screen title={mk.tabs.deposits}>
      {/* Wait for the default currency, so the first request already has its filter. */}
      {state.ready ? <DepositList state={state} /> : <Loading inset />}
    </Screen>
  );
}
