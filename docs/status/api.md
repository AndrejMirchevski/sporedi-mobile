# Status: API

Written by the API agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- Next: T06 endpoints and mappers.

## Done
| Task | When | Notes |
|---|---|---|
| T05 API client and config | 2026-12-16 | `client.ts` + `config.ts`, `errors` strings added to `mk.ts` (Lead allowed it for this task). **Cloudflare test passed** on a real phone in Expo Go: live `POST currency` returned data. |
| T04 Mock data | 2026-12-16 | 10 samples copied to `src/api/mocks/`, typed exports, `tsc` and lint pass. |
| T03 Raw and domain types | 2026-12-16 | Merged in #4. |
| API samples | 2026-12-16 | All 10 endpoints saved in `docs/api-samples/`, findings in `NOTES.md`. Captured from a browser: scripts get Cloudflare 403. |

## Interfaces (what others can use from my area)
- `src/domain/types.ts`: `Bank, Currency, RateType, LoanType, IncomeType, Deposit, Loan, DepositFilters, LoanFilters, SortOrder, DepositSortKey, LoanSortKey, Sort<K>, DepositSort, LoanSort`. Import from `@/domain/types`.
- `src/api/raw-types.ts`: for `src/api/` only; nobody else imports it.
- `src/api/mocks/index.ts`: raw, typed mock responses (`mockDeposits`, `mockLoans`, `mockBanks`, …), for `src/api/` only. Screens will get mock data through the hooks in T07.
- `src/api/client.ts` (for `src/api/` and query error handling): `postJson<T>(path, body = {})`, `getJson<T>(path)` return the **raw** JSON, still wrapped in `{isSuccess, data}`; `ApiError(status, message)` (`status` 0 = `'network'` or `'timeout'`; HTTP errors carry the first 300 chars of the body); `userMessage(error): string` gives the Macedonian text for screens (from `mk.errors`).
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

## Notes for T06
- Every response is `{isSuccess, data}` (`RawResponse<T>` already models it in `raw-types.ts`, T03). The client does not unwrap it: T06 must unwrap `data` and treat `isSuccess === false` as an error. The two deadline-months GETs are double-wrapped (see `NOTES.md`).

## Breaking changes
<!-- Anything others must update because of my change -->
