import { mk } from '@/i18n/mk';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { LoanList } from './components/LoanList';
import { useLoanFilters } from './hooks/useLoanFilters';

/** Loans tab: filterable, sortable list of loan offers. */
export function LoansScreen() {
  const state = useLoanFilters();

  return (
    <Screen title={mk.tabs.loans}>
      {/* Wait for the default currency, so the first request already has its filter. */}
      {state.ready ? <LoanList state={state} /> : <Loading inset />}
    </Screen>
  );
}
