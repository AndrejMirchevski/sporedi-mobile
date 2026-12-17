import { createContext, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';

import type { DepositAdvancedFilters, LoanAdvancedFilters } from '@/lib/advancedFilters';

type AdvancedFiltersValue = {
  deposit: DepositAdvancedFilters;
  setDeposit: Dispatch<SetStateAction<DepositAdvancedFilters>>;
  loan: LoanAdvancedFilters;
  setLoan: Dispatch<SetStateAction<LoanAdvancedFilters>>;
};

const AdvancedFiltersContext = createContext<AdvancedFiltersValue | null>(null);

/**
 * Holds the "Повеќе филтри" values of both lists. The lists live in the tabs and the filter pages are
 * separate screens on top of them, so the values live above both (like the compare selection).
 */
export function AdvancedFiltersProvider({ children }: { children: ReactNode }) {
  const [deposit, setDeposit] = useState<DepositAdvancedFilters>({});
  const [loan, setLoan] = useState<LoanAdvancedFilters>({});
  const value = useMemo(() => ({ deposit, setDeposit, loan, setLoan }), [deposit, loan]);

  return <AdvancedFiltersContext.Provider value={value}>{children}</AdvancedFiltersContext.Provider>;
}

/** The advanced filters of the deposit and loan lists, and their setters. */
export function useAdvancedFilters(): AdvancedFiltersValue {
  const value = useContext(AdvancedFiltersContext);
  if (value === null) throw new Error('useAdvancedFilters must be used inside AdvancedFiltersProvider');
  return value;
}
