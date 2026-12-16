# Status: Loans

Written by the Loans agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T17 done, waiting for PR merge, next: T18 LoansScreen)

## Done
| Task | When | Notes |
|---|---|---|
| T17 Loan filters | 2026-12-16 | `hooks/useLoanFilters.ts` + `components/LoanFilterBar.tsx`. Default: MKD only, term and all other filters "Сите" (decided by Andrej), sort nominal rate low → high. Two rows of selects (currency, term, rate type / loan type, income type) + `SortBar`. `ready` mirrors Deposits. `tsc` + lint pass. Not mounted yet (T18), not checked on a phone. |
| T16 LoanCard | 2026-12-16 | `components/LoanCard.tsx`: bank, big nominal rate with `СВТ x,xx%` under it (`СВТ —` if СВТ is 0), chips (type, currency, rate type, девизна клаузула, обезбедување, best), footer = max amount, then `UpdatedAt` on its own line. `LoansScreen` temporarily shows 5 mock cards (T18 replaces it). `tsc` + lint pass. Not yet checked on a phone. |

## Interfaces (what others can use from my area)
- `LoanCard({ loan, isBest?, selected?, onPress, onLongPress? })` in `src/features/loans/components/LoanCard.tsx`. `isBest` = lowest СВТ (T18 decides).

- `useLoanFilters(): { filters, setFilter(key, value), sort, setSort(key, order), reset, ready }` in `src/features/loans/hooks/useLoanFilters.ts`. Call `useLoans(filters)` only when `ready`.
- `LoanFilterBar({ filters, onFilterChange, sort, onSortChange })` in `src/features/loans/components/LoanFilterBar.tsx`.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
<!-- Anything others must update because of my change -->
