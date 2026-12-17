# Status: Deposits

Written by the Deposits agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; selection mode on `fix/selection-mode`, waiting for phone check and PR merge; next: T25 CompareScreen)

## Done
| Task | When | Notes |
|---|---|---|
| fix: selection mode (T24 follow-up) | 2026-12-17 | While `compare.kind === 'deposit'` (at least 1 deposit selected), a tap toggles selection instead of opening the detail; long-press still selects and starts the mode; it ends when the last offer is deselected. `CompareBar` got `onClear` (✕ button, label `mk.compare.cancelSelection` "Откажи избор") wired to `compare.clear`. Hint line switches to `mk.compare.selectionHint` while selecting. On the Loans tab with a deposit selected, taps work normally. `tsc` + lint pass. Not yet checked on a phone. |
| T24 Select offers to compare | 2026-12-17 | Done together with the Loans side (Andrej holds both roles). Steps, same in `DepositList` and `LoanList`: (1) `const compare = useCompareSelection()`; (2) `toggleCompare(offer)` = `await compare.toggle(offer, kind)`, `Alert.alert(mk.compare.maxReached)` when the result is `'full'`; (3) card gets `selected={compare.isSelected(item.id)}` and `onLongPress`; (4) wrap the `FlatList` in `<View style={{flex:1}}>` and put `<CompareBar count={compare.count} onPress={() => router.navigate('/compare')} />` under it; (5) grey hint `mk.compare.listHint` under the offers count. Cross-tab: a deposit selected, then long-press a loan → T23 "Започни нова споредба?" alert. New: `src/ui/CompareBar.tsx` (Lead file, added at Andrej's request), `mk.compare.listHint`. `tsc`, lint, 36 tests pass. Not yet checked on a phone. |
| T23 Compare selection store | 2026-12-17 | `src/store/compareSelection.tsx` + `compareSelection.test.ts` (6 tests). Pure rules in `applyToggle(selection, item, kind)`; `CompareProvider` is now in `src/app/_layout.tsx` (done with the Lead hat, see lead.md). `tsc`, lint and tests pass. Not yet exercised on a phone (T24 adds the first UI). |
| T15 DepositDetailScreen | 2026-12-16 | `DepositDetailScreen.tsx` + `components/DetailRow.tsx`; button "Повеќе за услугата" first checks the page with `resolveBankLink` (`src/lib/bankLink.ts`: 404/410 → bank home page + note), inline note if `openURL` throws; URLs are percent-encoded in `optionalUrl` (mappers.ts, edited by Lead); `src/app/deposit/[id].tsx` is now a thin route. Header card (avatar, bank, big rate), all fields (missing → `—`), full "Други информации", bank-page button (only if `url`, via `Linking.openURL`), not-found state with "Назад". Back arrow comes from Lead's new `Screen onBack`. **No best-offer chip here: T27 will pass `isBest` from the list.** Calculator slot is a comment for T22. `tsc` + lint pass. Not yet checked on a phone. |
| T14 DepositsScreen | 2026-12-16 | `DepositsScreen.tsx` + `components/DepositList.tsx` (filter bar, count, sorted `FlatList`, loading/error/empty, pull-to-refresh, old list dimmed while new filters load). "Најдобра понуда" on all top-rate offers, never when the top rate is 0. Card tap → `/deposit/[id]`; `src/app/deposit/[id].tsx` is a **placeholder** until T15. `tsc` + lint pass (typed routes need the dev server started once). Not yet checked on a phone. |
| T13 Deposit filters | 2026-12-16 | `hooks/useDepositFilters.ts` + `components/DepositFilterBar.tsx`. `tsc` + lint pass. Not yet run on a phone (the "log filters once" check is left for T14, where the bar is mounted). |
| T12 DepositCard | 2026-12-16 | `components/DepositCard.tsx`. `tsc` + lint pass. `DepositsScreen` temporarily shows 5 mock cards (T14 replaces it); card tap does nothing until T15 adds the route. Not yet checked on a phone. |

## Interfaces (what others can use from my area)
- `src/store/compareSelection.tsx` (T23): `useCompareSelection()` returns `{ kind: 'deposit' | 'loan' | null, items: (Deposit | Loan)[], count, isFull, toggle(item, kind): Promise<'added' | 'removed' | 'full' | 'cancelled'>, isSelected(id), remove(id), clear() }`. Max 3 (`MAX_COMPARE_ITEMS`). `toggle` shows the "Започни нова споредба?" Alert itself when the kind differs (`'cancelled'` if declined). On `'full'` the caller shows `mk.compare.maxReached`. Use `isSelected(item.id)` for `Card selected` and `mk.compare.selectedBar(count)` for the bar.
- `DepositList({ state })` in `components/DepositList.tsx`: the whole list for a `useDepositFilters()` state that is `ready`. Loans can mirror it for `LoanList` (a component, because `useDeposits` can't be called before `ready`).
- `useDepositFilters(): { filters, setFilter(key, value), sort, setSort(key, order), reset, ready }` in `src/features/deposits/hooks/useDepositFilters.ts`. Defaults: MKD, 12 months, all rate types, sort rate high → low. `setFilter(key, undefined)` removes a filter. **`ready`** is true once the MKD default is applied (or at once if the currency list fails, then no currency filter): call `useDeposits(filters)` only when `ready`, so the list never flashes all currencies. Loans can mirror it.
- `DepositFilterBar({ filters, onFilterChange, sort, onSortChange })` in `src/features/deposits/components/DepositFilterBar.tsx`: three `Select`s (currency, term incl. "По видување", rate type, all with "Сите") + `SortBar`.
- `DepositCard({ deposit, isBest?, selected?, onPress, onLongPress? })` in `src/features/deposits/components/DepositCard.tsx`. Loans can mirror its layout for `LoanCard`.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
- Added by the API agent at Andrej's request (T22), please review in the PR: `DepositDetailScreen`: `<DepositCalculator deposit={deposit} />` now sits in the calculator slot (T22). No prop or hook changed.
- Changed by the Loans agent at Andrej's request (T18), so please review in the PR: `DepositFilterBar` layout is now Валута | Рок in one row and "Тип на каматна стапка" alone on a full-width row (it was cut off in a third of the width). Filter and detail label texts follow sporedi.nbrm.mk (`mk.filters.rateType` = "Тип на каматна стапка", `mk.detail.rateType` the same, `mk.detail.minAmount` = "Минимален износ на депозит"). `Select` labels can wrap to 2 lines. No prop or hook changed.
