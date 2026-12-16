# Status: Deposits

Written by the Deposits agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T12 done, next: T13 deposit filters)

## Done
| Task | When | Notes |
|---|---|---|
| T12 DepositCard | 2026-12-16 | `components/DepositCard.tsx`. `tsc` + lint pass. `DepositsScreen` temporarily shows 5 mock cards (T14 replaces it); card tap does nothing until T15 adds the route. Not yet checked on a phone. |

## Interfaces (what others can use from my area)
- `DepositCard({ deposit, isBest?, selected?, onPress, onLongPress? })` in `src/features/deposits/components/DepositCard.tsx`. Loans can mirror its layout for `LoanCard`.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
<!-- Anything others must update because of my change -->
