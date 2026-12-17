# Status: API

Written by the API agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T22 done on `feat/t22-calculator`, waiting for the phone check and PR merge; T20 still waits for the iPhone check; next: T32 `advancedFilters.ts`)

## Done
| Task | When | Notes |
|---|---|---|
| T22 Calculator cards | 2026-12-17 | `DepositCalculator({ deposit })` and `LoanCalculator({ loan })` in `src/features/calculator/components/` (+ small helpers `CalculatorShell`, `NumberField`, `ResultRow`). Digits-only inputs, results update as you type, empty/0 → `—`, "Проценка" chip + note on both. Deposit: default 100.000 (MKD) or 5.000 (other currencies), sight deposit estimated for 12 months (row "Период: за 12 месеци"). Loan: payment from the nominal rate; default amount 300.000 (MKD) or 5.000 (other currencies), never above `maxAmount`; default term = offer term or 12. **At Andrej's request I also added the one line to both detail screens** (`DepositDetailScreen`, `LoanDetailScreen`) and two strings `mk.calculator.period` / `forMonths(n)` in `mk.ts`. `tsc`, lint and 30 tests pass. Not yet checked on a phone. |
| T20 Real API | 2026-12-16 | `USE_MOCKS = false` in `config.ts`, no mapper or screen changes needed. **Android check passed** (Andrej): deposits and loans lists, filters, sorts, detail screens, error state. **iPhone check still open: teammate does it on 2026-12-17**; if it finds a mismatch, save the response to `docs/api-samples/` and fix only the mapper. `tsc`, lint and 24 tests pass. |
| T09 Sorting | 2026-12-16 | `src/lib/sort.ts` + test. 14 tests pass, `tsc` + lint pass. |
| T07 Query hooks | 2026-12-16 | `src/api/queries.ts`. `tsc` + lint pass. **Live check passed** on a real phone in Expo Go with `USE_MOCKS = false`: 198 MKD deposits, 165 loans, 14 banks, no error. Rates are percent (12-month MKD top 3: М Банка 3.1, Централна кооперативна 3, Универзална инвестициона 2.6, all Фиксна), so no conversion is needed. `USE_MOCKS` is back to `true`. |
| T06 Endpoints and mappers | 2026-12-16 | `endpoints.ts` + `mappers.ts` + `filters.ts` (phone-side filtering, split out to keep files short). No paging (whole list in one call), sight = `IsSightDeposit: true`, `bankIds` filtered on the phone; mocks filtered on the phone. Mock check: `getDeposits({ currencyId: 1 })` → 15 MKD deposits; all mock bank names matched. `tsc` + lint pass. |
| T05 API client and config | 2026-12-16 | `client.ts` + `config.ts`, `errors` strings added to `mk.ts` (Lead allowed it for this task). **Cloudflare test passed** on a real phone in Expo Go: live `POST currency` returned data. |
| T04 Mock data | 2026-12-16 | 10 samples copied to `src/api/mocks/`, typed exports, `tsc` and lint pass. |
| T03 Raw and domain types | 2026-12-16 | Merged in #4. |
| API samples | 2026-12-16 | All 10 endpoints saved in `docs/api-samples/`, findings in `NOTES.md`. Captured from a browser: scripts get Cloudflare 403. |

## Interfaces (what others can use from my area)
- `src/domain/types.ts`: `Bank, Currency, RateType, LoanType, IncomeType, Deposit, Loan, DepositFilters, LoanFilters, SortOrder, DepositSortKey, LoanSortKey, Sort<K>, DepositSort, LoanSort`. Import from `@/domain/types`.
- `src/api/raw-types.ts`: for `src/api/` only; nobody else imports it.
- `src/api/mocks/index.ts`: raw, typed mock responses (`mockDeposits`, `mockLoans`, `mockBanks`, …), for `src/api/` only. Screens will get mock data through the hooks in T07.
- `src/api/client.ts` (for `src/api/` and query error handling): `postJson<T>(path, body = {})`, `getJson<T>(path)` return the **raw** JSON, still wrapped in `{isSuccess, data}`; `ApiError(status, message)` (`status` 0 = `'network'` or `'timeout'`; HTTP errors carry the first 300 chars of the body); `userMessage(error): string` gives the Macedonian text for screens (from `mk.errors`).
- `src/api/endpoints.ts` (for `queries.ts` only; screens use the T07 hooks): `getBanks(): Promise<Bank[]>`, `getCurrencies(): Promise<Currency[]>`, `getRateTypes(): Promise<RateType[]>`, `getLoanTypes(): Promise<LoanType[]>`, `getIncomeTypes(): Promise<IncomeType[]>`, `getDepositTerms(): Promise<number[]>` (0 = sight), `getLoanTerms(): Promise<number[]>`, `getBank(id): Promise<Bank>`, `getDeposits(filters?: DepositFilters): Promise<Deposit[]>`, `getLoans(filters?: LoanFilters): Promise<Loan[]>`. Lists come back **unsorted** (sort with T09). Inactive lookup items are removed. Banks and currencies are kept in memory for offer calls; the `get*` lookup functions always load fresh.
- `src/api/filters.ts` (for `src/api/` only): filtering offers on the phone, on domain types. `filterByBanks<T extends { bankId: number | null }>(offers: T[], bankIds?: number[]): T[]` (empty/missing `bankIds` = all banks; offers with `bankId: null` are dropped when banks are chosen), `filterDeposits(deposits, filters, lookups: FilterLookups): Deposit[]`, `filterLoans(loans, filters, lookups: FilterLookups): Loan[]` (all filters, used in mock mode). `src/api/mappers.ts` exports the mappers, `toDepositRequest` / `toLoanRequest`, `unwrap` and `nameKey` (name comparison that ignores case and extra spaces).
- **Offers and banks:** offers are linked to banks by name. If a name doesn't match, `bankId` is `null` and `bankName` is the API's text. **Cards and detail screens must show `bankName` and never need `bankId`**; `bankId` is only for the bank filter and favourites. If the bank/currency lookup fails, offers still load (`bankId` null, `currency` = Cyrillic label like `МКД`).
- `src/api/queries.ts` (**screens use only these hooks**). Each returns a TanStack `useQuery` result (`data`, `isPending`, `isError`, `error`, `refetch`, `isRefetching`); show errors with `userMessage(error)` from `@/api/client`. Import from `@/api/queries`.
  - Lookups, cached 24 h: `useBanks(): Bank[]`, `useCurrencies(): Currency[]`, `useRateTypes(): RateType[]`, `useLoanTypes(): LoanType[]`, `useIncomeTypes(): IncomeType[]`, `useDepositTerms(): number[]` (0 = sight), `useLoanTerms(): number[]`.
  - Offers, cached 10 min: `useDeposits(filters: DepositFilters = {}): Deposit[]`, `useLoans(filters: LoanFilters = {}): Loan[]`. The key compares filters by value, so a new object each render is fine. While filters change, the previous list stays in `data` and `isPlaceholderData` is true. Lists are unsorted: sort on the phone with T09.
  - Detail: `useDepositById(id: string): Deposit | undefined`, `useLoanById(id: string): Loan | undefined`. They search the cached lists only. `undefined` means show "Понудата не е пронајдена" + a back button. Not reactive: they read the cache on every render.
  - `queryKeys`: key builders (`queryKeys.deposits(filters)`, `queryKeys.banks`, …) for invalidation.
- `src/lib/format.ts` (pure, import from `@/lib/format`): `formatMoney(amount: number | null, currency: string): string` (`60.000,00 ден.`, EUR `€`, other codes as given, null → `—`), `formatPercent(value: number): string` (`3,10%`), `formatTerm(months: number | null): string` (`12 месеци`, `1 месец`, null/0 → `По видување`), `formatDate(iso: string): string` (`16.12.2026`, bad input → `—`). Tests: `npm test`; put new tests next to the code as `*.test.ts`.
- `src/lib/sort.ts` (pure, import from `@/lib/sort`): `sortBy<T extends { bankName: string }>(list: readonly T[], key: keyof T, order: SortOrder): T[]` (new array; numbers numeric, text `localeCompare('mk')`, null/undefined always last, ties by `bankName` A→Ш). Defaults: `DEFAULT_DEPOSIT_SORT` (`nominalRate` desc), `DEFAULT_LOAN_SORT` (`nominalRate` asc). Natural order per key when the user picks a sort option: `DEPOSIT_SORT_ORDERS` (rate desc, bank asc, min amount asc, term asc), `LOAN_SORT_ORDERS` (rate asc, СВТ asc, max amount desc, term asc), e.g. `sortBy(list, key, DEPOSIT_SORT_ORDERS[key])`.
- `src/lib/calc.ts` (pure, import from `@/lib/calc`): all return `number | null` (null = invalid input, show `—`), unrounded: `depositInterest(amount, ratePercent, months)`, `loanMonthlyPayment(principal, ratePercent, months)`, `loanTotalPaid(principal, ratePercent, months)`, `loanTotalInterest(principal, ratePercent, months)`. A 0% rate is valid. Round only when formatting (`formatMoney`).
- `src/features/calculator/components/` (screens import from here): `DepositCalculator({ deposit: Deposit })`, `LoanCalculator({ loan: Loan })`. Each renders its own `Card`; already placed in both detail screens.
- `src/api/config.ts`: `BASE_URL`, `USE_MOCKS` (currently `true`), `REQUEST_TIMEOUT_MS` (15000).
- `docs/api-samples/*.json`: real API responses (deposit/loan are subsets). Read `docs/api-samples/NOTES.md` before using them: deposit `maxAmount` is the minimum amount, offers have no `bankId`, no field is ever null.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->
- [x] @Lead: (resolved 2026-12-16: live call from a real phone in Expo Go works, Cloudflare does not block the app) Cloudflare blocks non-browser clients (403 "Error 1010 browser_signature_banned"). The app's `fetch` may be blocked too. Please plan a live call from a phone right after T05 (or in the first APK, T31); if blocked, ask the organisers to allow-list the app. Blocks T20.
- [x] @Lead: please approve `src/domain/types.ts` (T03). Changes from CLAUDE.md §5:
  - `Bank`: `logoKey` removed (no source); added `shortName` and `website` (from `baseUrl`).
  - `Deposit.bankId` is `number | null`: offers have no bank id, so the mapper matches `bankDescription` to the bank list; null if no match.
  - `Loan`: added `bankId` (same rule; needed for the `bankIds` filter) and `info` (the bank's extra text, as on `Deposit`).
  - `Deposit.minAmount` comes from the API's `maxAmount`, which is really the minimum (0 → null).
  - Added `LoanType`, and `Sort<K>`, `DepositSort`, `LoanSort`. Sort keys are the domain field names, so `sortBy(list, key, order)` (T09) works directly.
  - Raw fields not mapped: bank `bic`, `depositUrl`, `loanUrl` (source files, not useful in the app); currency `num`; `bank/{id}` `logo`/`logoBase64` (a real 50×50 bank logo; T10 can use it instead of initials if you want: say so and I add `logo?: string` to `Bank`). `notifyOnEmails`/`notifyOnEmailList` (staff emails) are deliberately left out of the raw types.

## Ideas for polish (Lead decides on Thursday)
- **Bank logos:** `GET bank/{id}` returns a real 50×50 logo (base64 PNG). Add `logo?: string` to `Bank` and a `useBankLogo(id)` hook, so `BankAvatar` can show it instead of initials. Not part of T06.

## Breaking changes
<!-- Anything others must update because of my change -->
- Changed by the Lead at Andrej's request (T25), please review in the PR: `NumberField` and `parseDigits` moved from `src/features/calculator/components/` to `src/ui/NumberField.tsx`; `DepositCalculator` and `LoanCalculator` only changed their import. No props or behaviour changed.
