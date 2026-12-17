import { useMemo } from 'react';

import { userMessage } from '@/api/client';
import { useDeposits, useLoans } from '@/api/queries';
import { recommendDeposits, recommendLoans, type DepositPick, type LoanPick } from '@/lib/advisor';

import type { Answers, HelpData, HelpNode } from '../flowTypes';
import { depositNeedsOf, loanNeedsOf } from '../needs';

export type AdvisorResult = {
  /** `idle` = this step needs no offers; otherwise the state of the offers it needs. */
  status: 'idle' | 'loading' | 'error' | 'ready';
  /** Friendly message for the error bubble. */
  errorMessage: string;
  retry: () => void;
  /** All loaded offers, for building the chips. */
  data: HelpData;
  /** The recommendation on a result step; empty on other steps. */
  depositPicks: DepositPick[];
  loanPicks: LoanPick[];
};

/**
 * The offers a help step needs, and the recommendation on a result step.
 * Uses the unfiltered lists (the API returns every offer in one call), so it shares the cache with Home
 * and filters and ranks on the phone with `src/lib/advisor.ts`.
 */
export function useAdvisorResult(node: HelpNode, answers: Answers): AdvisorResult {
  const deposits = useDeposits();
  const loans = useLoans();

  const kind = node.needs ?? node.result;
  const query = kind === 'loan' ? loans : deposits;

  const data = useMemo<HelpData>(
    () => ({ deposits: deposits.data ?? [], loans: loans.data ?? [] }),
    [deposits.data, loans.data],
  );

  const depositPicks = useMemo(() => {
    const needs = node.result === 'deposit' ? depositNeedsOf(answers) : null;
    return needs ? recommendDeposits(data.deposits, needs) : [];
  }, [node.result, answers, data.deposits]);

  const loanPicks = useMemo(() => {
    const needs = node.result === 'loan' ? loanNeedsOf(answers) : null;
    return needs ? recommendLoans(data.loans, needs) : [];
  }, [node.result, answers, data.loans]);

  // Offers already loaded stay usable even if a refresh fails.
  const status = kind === undefined ? 'idle' : query.data ? 'ready' : query.isError ? 'error' : 'loading';

  return {
    status,
    errorMessage: query.isError ? userMessage(query.error) : '',
    retry: () => void query.refetch(),
    data,
    depositPicks,
    loanPicks,
  };
}
