import { useStrings } from '@/i18n/LanguageProvider';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';

import { LoanList } from './components/LoanList';
import { useLoanFilters } from './hooks/useLoanFilters';

/** Loans tab: filterable, sortable list of loan offers. */
export function LoansScreen() {
  const t = useStrings();
  const state = useLoanFilters();

  return (
    <Screen title={t.tabs.loans}>
      {/* Wait for the default currency, so the first request already has its filter. */}
      {state.ready ? <LoanList state={state} /> : <Loading inset />}
    </Screen>
  );
}
