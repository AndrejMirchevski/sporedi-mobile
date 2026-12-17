import { useStrings } from '@/i18n/LanguageProvider';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { DepositList } from './components/DepositList';
import { useDepositFilters } from './hooks/useDepositFilters';

/** Deposits tab: filterable, sortable list of deposit offers. */
export function DepositsScreen() {
  const t = useStrings();
  const state = useDepositFilters();

  return (
    <Screen title={t.tabs.deposits}>
      {/* Wait for the default currency, so the first request already has its filter. */}
      {state.ready ? <DepositList state={state} /> : <Loading inset />}
    </Screen>
  );
}
