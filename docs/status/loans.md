# Status: Loans

Written by the Loans agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T32 on `feat/t32-advanced-filters`, waiting for the phone check and PR merge; next: T26 preferences)

## Done
| Task | When | Notes |
|---|---|---|
| T32 "Повеќе филтри" (loans) | 2026-12-17 | Mirror of the deposits version, as its own page: route `src/app/filters/loans.tsx` → `LoanAdvancedScreen.tsx` (Рок од/до, "Износ што ми треба", "Максимална СВТ (%)"). Same shared store, same term rules; `useLoanFilters` returns `advanced` (no setter), `LoanFilterBar` has the button, `LoanList` applies `applyLoanAdvancedFilters` together with "Обезбеден", before sorting and the best badge. Loans with СВТ 0 are hidden when a СВТ limit is set (the hint says so). T26 should also save `advanced`. Not yet checked on a phone. |
| fix: selection mode (T24 follow-up) | 2026-12-17 | `LoanList` mirrors `DepositList`: `selecting = compare.kind === 'loan'` → tap toggles, ✕ on `CompareBar` clears, hint `mk.compare.selectionHint`. Details in `docs/status/deposits.md`. Not yet checked on a phone. |
| T24 Select offers to compare | 2026-12-17 | `LoanList` mirrors `DepositList`: long-press → `toggle(loan, 'loan')`, gold border, `CompareBar`, hint line. Steps in `docs/status/deposits.md`. Not yet checked on a phone. |
| T19 LoanDetailScreen | 2026-12-16 | `LoanDetailScreen.tsx` + thin route `src/app/loan/[id].tsx`. Header card (avatar, bank, big nominal rate, `СВТ x,xx%` under it), rows for every field (missing → `—`; СВТ 0 → `—`), СВТ hint always, девизна клаузула hint only when `fxClause`, full "Други информации", bank-page button via `resolveBankLink`, not-found state with "Назад". Uses the shared `DetailRow` from `src/ui` (moved there by Lead, with `hint`). No best-offer chip (T27). Calculator slot is a comment for T22. `tsc` + lint pass. Lead then changed both detail screens: bank-page button in a fixed `Screen footer`, `CollapsibleText` for "Други информации", wider `DetailRow` value column, one shared девизна клаузула wording in `mk.ts`. Not yet checked on a phone. |
| T18 LoansScreen | 2026-12-16 | `LoansScreen.tsx` + `components/LoanList.tsx` (mirrors `DepositList`: filter bar, count, sorted `FlatList`, loading/error/empty, pull-to-refresh, old list dimmed while new filters load). "Најдобра понуда" = lowest СВТ, all ties; СВТ 0 means unknown and never wins, so no badge if all are 0. Card tap → `/loan/[id]`, which is a **placeholder** (`src/app/loan/[id].tsx`) until T19. **Also in T18 (Andrej's request):** new filter "Обезбеден" (Сите / Да / Не) on `Loan.secured`, applied on the phone in `LoanList` (the API has no such filter; state `secured` / `setSecured` lives in `useLoanFilters` but outside `filters`, so no new request). Filter names as on sporedi.nbrm.mk (Валута, Рок, Тип на каматна стапка, Тип на кредит, Примања во, Обезбеден); filter bar is a 2-column grid in that order. Shared `mk.filters.*` keys for both tabs; `mk.detail.*` labels aligned (`rateType`, `loanType`, `incomeType`, `secured`, `minAmount` = "Минимален износ на депозит", as in NOTES.md). The site's own table column names could not be read (texts are not in its public JS), so card labels ("Минимум", "Најмногу", "СВТ") are unchanged: Design should compare them with the site. `tsc` + lint pass (typed routes needed the dev server started once). Not yet checked on a phone. |
| T17 Loan filters | 2026-12-16 | `hooks/useLoanFilters.ts` + `components/LoanFilterBar.tsx`. Default: MKD only, term and all other filters "Сите" (decided by Andrej), sort nominal rate low → high. Two rows of selects (currency, term, rate type / loan type, income type) + `SortBar`. `ready` mirrors Deposits. `tsc` + lint pass. Not mounted yet (T18), not checked on a phone. |
| T16 LoanCard | 2026-12-16 | `components/LoanCard.tsx`: bank, big nominal rate with `СВТ x,xx%` under it (`СВТ —` if СВТ is 0), chips (type, currency, rate type, девизна клаузула, обезбедување, best), footer = max amount, then `UpdatedAt` on its own line. `LoansScreen` temporarily shows 5 mock cards (T18 replaces it). `tsc` + lint pass. Not yet checked on a phone. |

## Interfaces (what others can use from my area)
- `LoanList({ state })` in `components/LoanList.tsx`: the whole list for a `useLoanFilters()` state that is `ready`. Applies `state.secured` itself.
- `LoanCard({ loan, isBest?, selected?, onPress, onLongPress? })` in `src/features/loans/components/LoanCard.tsx`. `isBest` = lowest СВТ (T18 decides).

- `useLoanFilters(): { filters, setFilter(key, value), secured, setSecured(value), advanced, sort, setSort(key, order), reset, ready }` in `src/features/loans/hooks/useLoanFilters.ts`. Call `useLoans(filters)` only when `ready`.
- `LoanFilterBar({ filters, onFilterChange, secured, onSecuredChange, advanced, sort, onSortChange })` in `src/features/loans/components/LoanFilterBar.tsx`.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
- Added by the API agent at Andrej's request (T22), please review in the PR: `LoanDetailScreen`: `<LoanCalculator loan={loan} />` now sits in the calculator slot (T22). No prop or hook changed.
- Done at Andrej's request during T18, in files I don't own: `src/i18n/mk.ts` (filter and detail label texts, new `filters.secured`), `src/ui/Select.tsx` (label may wrap to 2 lines, `LABEL_LINES = 2`), `src/features/deposits/components/DepositFilterBar.tsx` (see deposits.md). Lead/Design/Deposits: please review in the PR.
