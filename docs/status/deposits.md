# Status: Deposits

Written by the Deposits agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T14 done, waiting for PR merge, next: T15 DepositDetailScreen)

## Done
| Task | When | Notes |
|---|---|---|
| T14 DepositsScreen | 2026-12-16 | `DepositsScreen.tsx` + `components/DepositList.tsx` (filter bar, count, sorted `FlatList`, loading/error/empty, pull-to-refresh, old list dimmed while new filters load). "Најдобра понуда" on all top-rate offers, never when the top rate is 0. Card tap → `/deposit/[id]`; `src/app/deposit/[id].tsx` is a **placeholder** until T15. `tsc` + lint pass (typed routes need the dev server started once). Not yet checked on a phone. |
| T13 Deposit filters | 2026-12-16 | `hooks/useDepositFilters.ts` + `components/DepositFilterBar.tsx`. `tsc` + lint pass. Not yet run on a phone (the "log filters once" check is left for T14, where the bar is mounted). |
| T12 DepositCard | 2026-12-16 | `components/DepositCard.tsx`. `tsc` + lint pass. `DepositsScreen` temporarily shows 5 mock cards (T14 replaces it); card tap does nothing until T15 adds the route. Not yet checked on a phone. |

## Interfaces (what others can use from my area)
- `DepositList({ state })` in `components/DepositList.tsx`: the whole list for a `useDepositFilters()` state that is `ready`. Loans can mirror it for `LoanList` (a component, because `useDeposits` can't be called before `ready`).
- `useDepositFilters(): { filters, setFilter(key, value), sort, setSort(key, order), reset, ready }` in `src/features/deposits/hooks/useDepositFilters.ts`. Defaults: MKD, 12 months, all rate types, sort rate high → low. `setFilter(key, undefined)` removes a filter. **`ready`** is true once the MKD default is applied (or at once if the currency list fails, then no currency filter): call `useDeposits(filters)` only when `ready`, so the list never flashes all currencies. Loans can mirror it.
- `DepositFilterBar({ filters, onFilterChange, sort, onSortChange })` in `src/features/deposits/components/DepositFilterBar.tsx`: three `Select`s (currency, term incl. "По видување", rate type, all with "Сите") + `SortBar`.
- `DepositCard({ deposit, isBest?, selected?, onPress, onLongPress? })` in `src/features/deposits/components/DepositCard.tsx`. Loans can mirror its layout for `LoanCard`.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
<!-- Anything others must update because of my change -->
