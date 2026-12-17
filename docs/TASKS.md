# TASKS.md — the build, task by task

Every piece of the app is specified here **before** the hackathon, so on the day nobody has to design anything.
To build a task, prompt:

```
Do task T14 from docs/TASKS.md. Follow CLAUDE.md. Show me a short plan first, then build it.
```

Each task says who owns it, what it waits on, which files it may touch, **how the code should work**, and when it's done.
Tasks inside a phase can run in parallel. Bringing a pre-built app is allowed, so aim to finish phases 0–3
(the MVP + a working APK) **before Thursday**, use the event for phase 4, and Friday morning for phase 5.

```
Phase 0  T01 scaffold ─┬─ T02 theme ──────────────┐
                       ├─ T03 types ── T04 mocks ─┤
Phase 1                ├─ T05 client ── T06 endpoints ── T07 query hooks
                       ├─ T08 format   T09 sort   T10 ui kit   T11 strings
Phase 2  (on mocks)    ├─ T12–T15 deposits         T16–T19 loans
Phase 3                └─ T20 switch to real API + fixes ── T31 installable APK
Phase 4  T21 calc → T22 calculator   T23 compare store → T24 select UI → T25 compare screen
         T26 prefs    T27 best-offer badge    T28 More screen
Phase 5  T29 review sweep    T30 README + demo
```

Owners: **L** lead · **A** API & data · **D** deposits · **N** loans · **X** design/QA (no Claude).
Each role's queue and files are in `docs/roles/<role>.md`; progress is in `docs/status/<role>.md`.
Phase 4 goes to whoever is free once their phase 1–3 work is done: A takes the calculator, D the compare flow, N preferences and the More screen.
See docs/PLAN.md for who is who.

---

## Phase 0 — foundation (everyone else waits on this, so do it first and fast)

### T01 · Scaffold · L

- **Files:** whole project skeleton, `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, placeholder screens.
- **How it works:**
  - Expo (latest SDK) + TypeScript strict + Expo Router. Install only the libraries in CLAUDE.md §2.
  - `src/app/_layout.tsx`: wraps the app in `QueryClientProvider` (one `QueryClient`, `retry: 1`) and the `CompareProvider` placeholder (empty for now, filled in T23). Stack navigator, header hidden for tabs.
  - `src/app/(tabs)/_layout.tsx`: 4 tabs, Ionicons: Депозити (`wallet`), Кредити (`cash`), Спореди (`git-compare`), Повеќе (`ellipsis-horizontal`). Tab bar colours from `src/theme` (use temporary values if T02 isn't in yet).
  - Each tab file only renders `<XScreen />` from `src/features/<x>/`. Placeholder screens show their name.
  - The Expo template puts routes in `src/app/` (keep that). Delete the template's example code: `src/app/explore.tsx`,
    `src/components/`, `src/constants/`, `src/hooks/`, `src/global.css` (if nothing needs it) and `scripts/reset-project.js`
    (+ its `reset-project` script in `package.json`). Delete `LICENSE` (it is Expo's licence; the code goes to NBRM).
    Replace `README.md` with a 5-line placeholder (T30 writes the real one).
  - `app.json`: name `Спореди`, keep the slug.
  - Create every folder from CLAUDE.md §4. Keep `docs/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` and `scripts/set-role.js` as they are.
  - Add `CLAUDE.local.md` to `.gitignore` (each person's role import, see docs/roles/README.md). Keep `scripts/set-role.js`.
- **Done when:** `npx expo start` runs, all 4 tabs open on a phone in Expo Go, `tsc` passes, merged to `main` via PR.

### T02 · Theme tokens · X (lead's AI types it in if X dictates values)

- **Files:** `src/theme/colors.ts`, `spacing.ts`, `typography.ts`, `index.ts`.
- **How it works:**
  - `colors`: `primary` (NBRM navy), `primaryDark`, `accent` (gold), `background`, `surface` (cards), `text`, `textMuted`, `border`, `success` (best offer), `danger` (errors). Values picked from nbrm.mk with a colour picker.
  - `spacing`: `xs 4, sm 8, md 12, lg 16, xl 24, xxl 32`. `radius`: `sm 6, md 10, lg 16`.
  - `typography`: `title 22/bold`, `subtitle 17/semibold`, `body 15`, `caption 13`, `rate 28/bold` (the big % on cards).
  - `index.ts` exports `theme = { colors, spacing, radius, typography }`.
- **Done when:** values are in and the tab bar uses them.

### T03 · Raw and domain types · A (domain types approved by L)

- **Waits on:** saved samples in `docs/api-samples/`.
- **Files:** `src/api/raw-types.ts`, `src/domain/types.ts`.
- **How it works:**
  - `raw-types.ts`: one type per endpoint response, field names **copied exactly** from the JSON samples (typos included). Request body types too: `RawDepositRequest`, `RawLoanRequest`.
  - `domain/types.ts`: the clean types from CLAUDE.md §5 (`Bank`, `Currency`, `RateType`, `LoanType`, `Deposit`, `Loan`), plus:
    - `DepositFilters = { currencyId?: number; termMonths?: number; rateTypeId?: number; bankIds?: number[] }`
    - `LoanFilters = { loanTypeId?: number; incomeTypeId?: number; currencyId?: number; rateTypeId?: number; termMonths?: number; bankIds?: number[] }`
    - `IncomeType = { id: number; name: string }`, and term options as plain `number[]` (months).
    - `SortKey` per list and `SortOrder = 'asc' | 'desc'`.
  - The AI lists any raw field it can't map and any domain field with no source. L decides.
- **Done when:** both files compile, the unmapped-fields list is answered.

### T04 · Mock data · A

- **Files:** `src/api/mocks/*.json` (copies of the real samples), `src/api/mocks/index.ts`.
- **How it works:** exports the raw samples, so `endpoints.ts` can return them when `USE_MOCKS` is true. At least 8 deposits and 8 loans with different banks, currencies and terms, so sorting and filtering can be tested.
- **Done when:** D, N and C can import mock data. Push by 10:45.

---

## Phase 1 — data layer and shared UI

### T05 · API client and config · A

- **Files:** `src/api/config.ts`, `src/api/client.ts`.
- **How it works:**
  - `config.ts`: `BASE_URL = 'https://sporedi.nbrm.mk/to/api/public/'`, `USE_MOCKS = true`, `REQUEST_TIMEOUT_MS = 15000`.
  - `client.ts`: `postJson<T>(path: string, body: object = {}): Promise<T>`
    - `fetch(BASE_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal })`.
    - Timeout with `AbortController`.
    - Non-2xx → throw `new ApiError(status, message)`. Network error / timeout → `ApiError(0, 'network')`.
  - `getJson<T>(path: string): Promise<T>`: same, with `method: 'GET'` and no body (for the 4 GET endpoints).
  - `ApiError extends Error { status: number }`. Helper `userMessage(err)` returns Macedonian text: no internet / server error / timeout.
- **Done when:** a quick call to `currency` from a test button returns data on a phone (then remove the button).

### T06 · Endpoints and mappers · A

- **Waits on:** T03, T04, T05.
- **Files:** `src/api/endpoints.ts`, `src/api/mappers.ts`.
- **How it works:**
  - One async function per endpoint, each returns **domain** types:
    `getBanks()`, `getCurrencies()`, `getRateTypes()`, `getLoanTypes()`, `getDeposits(filters)`, `getLoans(filters)`,
    and from the GET endpoints `getDepositTerms()`, `getLoanTerms()`, `getIncomeTypes()`, `getBank(id)`.
  - Each: if `USE_MOCKS`, map the mock; else `postJson(path, toRequestBody(filters))`, then map.
  - `mappers.ts`: `mapDeposit(raw): Deposit`, `mapLoan(raw): Loan`, `mapBank`, … and `toDepositRequest(filters)` / `toLoanRequest(filters)` which turn domain filters into the raw request field names.
  - Filter out `isActive === false` in lookups.
  - Paging: ask for one big page (`Page: 1, PageSize: 500`). If the API caps the size, loop pages until the response has fewer than the page size.
  - **Sorting is NOT sent to the server.** Lists are sorted on the phone (T09), so changing the sort is instant and needs no network.
  - If server-side filtering turns out not to work for some field, filter that field on the phone in the mapper layer and note it in `docs/api-samples/NOTES.md`.
- **Done when:** with mocks on, `getDeposits({ currencyId: <MKD id> })` returns only MKD deposits as domain objects.

### T07 · Query hooks · A

- **Waits on:** T06.
- **Files:** `src/api/queries.ts`.
- **How it works:**
  - `useBanks()`, `useCurrencies()`, `useRateTypes()`, `useLoanTypes()`, `useIncomeTypes()`, `useDepositTerms()`, `useLoanTerms()`: `staleTime: 24h`.
  - `useDeposits(filters)`, `useLoans(filters)`: key `['deposits', filters]`, `staleTime: 10 min`, `placeholderData: keepPreviousData` (the list doesn't flash empty when a filter changes).
  - `useDepositById(id)` / `useLoanById(id)`: there is **no detail endpoint**, so search every cached `['deposits', …]` query (`queryClient.getQueriesData`) for the id. If not found (app was reopened on a detail screen), return `undefined`; the screen shows "Понудата не е пронајдена" + back button.
- **Done when:** D and N can import the hooks and get mock data.

### T08 · Formatting · A

- **Files:** `src/lib/format.ts` + test.
- **How it works (no `Intl` locales, written by hand):**
  - `formatMoney(60000, 'MKD')` → `60.000,00 ден.`; EUR → `60.000,00 €`; other → `60.000,00 USD`; `null` → `—`.
  - `formatPercent(3.1)` → `3,10%`.
  - `formatTerm(12)` → `12 месеци`, `1` → `1 месец`, `null/0` → `По видување`.
  - `formatDate('2026-12-14T10:00:39')` → `14.12.2026`.
- **Done when:** tests pass.

### T09 · Sorting · A

- **Files:** `src/lib/sort.ts` + test.
- **How it works:** `sortBy<T>(list: T[], key: keyof T, order: SortOrder): T[]`, returns a new array; numbers compare numerically, strings with `localeCompare('mk')`, `null`/`undefined` always last whatever the order. Ties are broken by `bankName` so the order is stable.
- Sort options:
  - Deposits: rate (default, high→low), bank (A→Ш), min amount (low→high), term (short→long).
  - Loans: rate (default, low→high), СВТ (low→high), max amount (high→low), term.
- **Done when:** tests pass.

### T10 · UI kit · X writes the spec, L builds it

- **Files:** `src/ui/*.tsx`.
- **How it works (all props-only, theme tokens only):**
  - `Screen` — safe-area wrapper with background colour and optional title.
  - `Card({ children, onPress?, onLongPress?, selected? })` — surface, radius md, shadow; gold border when `selected`.
  - `Chip({ label, tone?: 'default'|'accent'|'success' })` — small rounded label.
  - `Select({ label, value, options: {id, label}[], onChange, allowAll? })` — tap opens a bottom `Modal` with the options; "Сите" when `allowAll`.
  - `SortBar({ options, value, order, onChange })` — horizontal scroll of chips; tapping the active one flips the order, with an arrow icon.
  - `BankAvatar({ name })` — circle with the bank's initials, colour picked from the name's hash (the API has no logos).
  - `Loading`, `ErrorState({ message, onRetry })`, `EmptyState({ message, onReset? })`.
  - `UpdatedAt({ iso })` — small "Ажурирано на 14.12.2026".
- **Done when:** each renders on a phone in a temporary showcase screen (then delete the screen).

### T11 · Strings · X

- **Files:** `src/i18n/mk.ts`.
- **How it works:** one exported object `t` with every UI text, grouped: `t.tabs.deposits`, `t.filters.currency`, `t.sort.rate`, `t.states.empty`, `t.compare.title`, `t.disclaimer` … Components use `t.x.y`, never literal text.
- Include the data disclaimer from sporedi.nbrm.mk: the data comes from the banks and savings houses, which are responsible for its accuracy; terms may differ, so check with the bank before deciding.
- **Done when:** D and N have the keys they need (they ask X for missing ones).

---

## Phase 2 — the two main screens, on mock data

### T12 · DepositCard · D

- **Files:** `src/features/deposits/components/DepositCard.tsx`.
- **How it works:** props `{ deposit, isBest?, selected?, onPress, onLongPress }`.
  Layout, top to bottom: row of `BankAvatar` + bank name (2 lines max) | big `formatPercent(nominalRate)` right-aligned in `typography.rate`.
  Chips row: term, currency, rate type, and "Најдобра понуда" (success tone) when `isBest`.
  Footer: min amount on the left, `UpdatedAt` on the right.
- **Done when:** a list of mock cards looks right on a small phone (no text cut off).

### T13 · Deposit filters · D

- **Files:** `src/features/deposits/hooks/useDepositFilters.ts`, `components/DepositFilterBar.tsx`.
- **How it works:**
  - Hook holds `filters` and `sort` in `useState`. Defaults like the website: currency MKD, term 12 months, rate type all; sort by rate desc. Returns `{ filters, setFilter(key, value), sort, setSort, reset }`.
  - (Later, T26 makes the hook load/save the last filters.)
  - Filter bar: three `Select`s in a row (currency from `useCurrencies`, term from `useDepositTerms()` (the API's own list of terms) plus 'По видување', rate type from `useRateTypes`), then the `SortBar` under them.
- **Done when:** changing a filter changes the `filters` object (log it once, then remove the log).

### T14 · DepositsScreen · D

- **Waits on:** T07, T10, T12, T13.
- **Files:** `src/features/deposits/DepositsScreen.tsx`, `src/app/(tabs)/index.tsx`.
- **How it works:**
  - `useDepositFilters()` → `useDeposits(filters)` → `sortBy(data, sort.key, sort.order)` in a `useMemo`.
  - `isBest` = the item with the highest `nominalRate` in the current list (all of them if tied).
  - `FlatList` of `DepositCard`, header = filter bar + result count ("12 понуди"), pull-to-refresh → `refetch()`.
  - States: `isLoading` → `Loading`; `isError` → `ErrorState` with retry; empty → `EmptyState` with "Ресетирај филтри".
  - Tap card → `router.push('/deposit/' + id)`. Long-press → nothing yet (T24 adds compare selection).
- **Done when:** filtering, sorting, refresh and all 4 states work on Android and iOS with mocks.

### T15 · DepositDetailScreen · D

- **Files:** `src/features/deposits/DepositDetailScreen.tsx`, `src/app/deposit/[id].tsx`.
- **How it works:** `useDepositById(id)`. Header: bank avatar, name, big rate. Then a list of label/value rows for every field (currency, term, min amount, rate type, sight deposit yes/no, updated). The "Други информации" text in full. Button "Отвори на страната на банката" → `Linking.openURL(url)` (opens the phone's browser, which is allowed, it's not a WebView). Placeholder slot for the calculator (T22). Not-found state from T07.
- **Done when:** every mock deposit opens with all fields filled or shown as `—`.

### T16–T19 · Loans · N

Same as T12–T15 for loans, with these differences:

- **T16 LoanCard:** big number = nominal rate, and under it "СВТ 7,45%" (total cost rate). Chips: loan type, currency, rate type, "Девизна клаузула" if `fxClause`, "Со обезбедување"/"Без обезбедување". Footer: max amount.
- **T17 filters:** loan type (`useLoanTypes`), currency, rate type, term (`useLoanTerms`), and income type (`useIncomeTypes`) in a second row or a "Повеќе филтри" sheet. Default sort: nominal rate low→high. Sort options from T09.
- **T18 LoansScreen:** `isBest` = lowest `totalCostRate` (СВТ is what the loan really costs, so it's the fair "best").
- **T19 LoanDetailScreen:** all fields, plus a one-line explanation under СВТ: "Стапка на вкупни трошоци: вкупната каматна стапка која ги вклучува сите трошоци на кредитот." and under девизна клаузула what it means.

---

## Phase 3 — real data and a real install

### T20 · Switch to the real API · A (with D and N)

- Set `USE_MOCKS = false`. Test every screen against the live API. For each mismatch: save the real response to `docs/api-samples/`, then fix **only** the mapper. Screens should need no change; if they do, the domain type was wrong, so tell L.
- **Done when:** both lists show live data with filters working, on Android and iPhone. **This is the MVP. Merge by 16:45.**

### T31 · Installable APK · L (do the first build as soon as T01 exists, not on Friday)

- **Why:** the jury installs the app on an NBRM phone. Expo Go doesn't count; a simulator gets fewer points.
- **Files:** `eas.json`, `app.json` (name "Спореди", `android.package` e.g. `mk.nbrm.sporedi.hackathon`, icon, splash in NBRM colours).
- **How it works:**
  - `npm i -g eas-cli`, `eas login` (free Expo account), `eas build:configure`.
  - In `eas.json` add a `preview` profile with `"android": { "buildType": "apk" }`.
  - `eas build -p android --profile preview` builds in the cloud and gives a download link + QR for the `.apk`.
    On the free plan the queue can take 10–30+ minutes, so never start the final build after 11:00 on Friday.
  - Install it on an Android phone (allow "install unknown apps"), turn off wifi once to check the error state, check that no dev server is needed.
  - Keep the last good `.apk` on a laptop **and** a USB stick, so it can be installed even if the internet fails.
  - iOS: NBRM installs it on their own test iPhones with their Apple account and trusts it (confirmed in the online meeting).
    Confirm at registration which format they want (the project or a build). Meanwhile, test iOS with Expo Go on the team's iPhone.
- **Done when:** an APK built from `main` installs and runs on a phone that has never had Expo Go.

---

## Phase 4 — creative features (at the event, in this order)

### T21 · Calculations · A (pure functions, no dependencies: can be done any time A is waiting)

- **Files:** `src/lib/calc.ts` + test.
- **How it works:**
  - `depositInterest(amount, ratePercent, months)` = `amount × ratePercent/100 × months/12` (simple interest, before tax).
  - `loanMonthlyPayment(principal, ratePercent, months)`: `r = ratePercent/100/12`; if `r === 0` → `principal / months`; else `principal × r / (1 − (1 + r)^−months)`.
  - `loanTotalPaid(...)` = monthly × months; `loanTotalInterest` = total − principal.
  - Round to 2 decimals only when displaying, never inside the maths.
- **Done when:** tests pass (check one loan against any online annuity calculator).

### T22 · Calculator card · A

- **Files:** `src/features/calculator/components/DepositCalculator.tsx`, `LoanCalculator.tsx`.
- **How it works:** a `TextInput` with numeric keyboard for the amount (deposit default 100.000, loan default = the offer's max amount or 300.000), and for loans a term input defaulting to the offer's term. Results update as you type. Deposit shows interest earned and total at the end. Loan shows monthly payment, total paid and total interest. Every result is labelled "Проценка", with a one-line note that the bank's real calculation may differ.
- D and N place it in their detail screens (one line each, A tells them which).
- **Done when:** typing changes the result instantly; empty or 0 input shows `—`, not `NaN`.

### T32 · Advanced filters ("Повеќе филтри") · A (logic) + D (deposits UI) + N (loans UI)

- **Why:** users think "I have 50.000 ден." or "6 to 24 months", not one exact term.
- **Logic (A):** `src/lib/advancedFilters.ts`, pure functions + tests:
  - Deposits: `termMin`/`termMax` (months, inclusive), `myAmount` (keep offers whose `minAmount` is null or `<= myAmount`), `minRate` (`nominalRate >= minRate`).
  - Loans: `amountNeeded` (keep offers whose `maxAmount` is null or `>= amountNeeded`), `maxTotalCostRate` (`totalCostRate <= value`, the СВТ), `termMin`/`termMax`.
  - Empty/undefined value = no filter. Sight deposits (`termMonths` null) are excluded by a term range.
- **UI (D and N, each on their own screen):** a "Повеќе филтри" button under the filter bar with a count badge of active advanced filters. It opens a bottom sheet (same style as `Select`) with the inputs (numeric keyboards, two term selects for од/до) and "Примени" / "Ресетирај". Applied on the phone after the API result, before sorting.
- A term range replaces the exact term select: setting a range sets the term select to "Сите", and choosing an exact term clears the range.
- All texts in `mk.ts` (`filters.advanced` section). T26 later saves these with the other filters.
- **Done when:** on both tabs, each filter changes the list and count, the badge shows the number of active filters, and reset brings back the full list.

### T23 · Compare selection store · D

- **Files:** `src/store/compareSelection.tsx`, then L adds the provider in `src/app/_layout.tsx`.
- **How it works:** a React context, no library. State `{ kind: 'deposit' | 'loan' | null, items: (Deposit | Loan)[] }`. Functions: `toggle(item, kind)`, `isSelected(id)`, `clear()`. Max **3** items. Selecting a different kind than the current one asks "Започни нова споредба?" and clears. Holds the item objects themselves, so the compare screen needs no fetch.
- **Done when:** a test button can add/remove items and the count is right.

### T24 · Selecting offers to compare · D + N (each owner adds it to their own list screen)

- **How it works:** long-press a card → `toggle()`. Selected cards get the gold border (`Card selected`). When 1+ items are selected, a floating bar at the bottom of the list says "Избрани 2/3 · Спореди" → navigates to the Спореди tab. Trying to add a 4th shows a short message.
- **Done when:** works the same in both lists.

### T25 · CompareScreen · D

- **Files:** `src/features/compare/CompareScreen.tsx`, `src/app/(tabs)/compare.tsx`.
- **How it works:**
  - Empty state: how to use it ("Држете притиснато на понуда за да ја додадете").
  - Otherwise a table: first column = row labels (fixed), then one column per offer (horizontal `ScrollView` if needed). Header row = bank avatar + name + ✕ to remove.
  - Deposit rows: rate, term, currency, min amount, rate type, updated. Loan rows: rate, СВТ, max amount, term, currency, rate type, FX clause, secured.
  - In each numeric row the best value is highlighted (success colour): deposits → highest rate; loans → lowest rate and lowest СВТ, highest max amount.
  - Under the table: the calculator for the same amount across all selected offers ("За 100.000 ден. на 12 месеци: Банка А 3.100 ден., Банка Б 2.600 ден.") — this is the strongest demo moment.
- **Done when:** comparing 3 deposits and 3 loans both look clean on a small phone.

### T26 · Preferences · N

- **Files:** `src/store/preferences.ts`.
- **How it works:** AsyncStorage helpers `loadPrefs()` / `savePrefs()`, key `sporedi.prefs.v1`, shape `{ favouriteBankIds: number[], lastDepositFilters, lastLoanFilters }`. Wrap every read/write in try/catch, and on any error fall back to defaults. D and N call them from their filter hooks: load once on mount, save on change.
- Optional: a "Мои банки" toggle in the filter bar that limits results to the favourite banks (sets `filters.bankIds`), and a place in the More screen to choose them. This is the "user chooses which banks" feature from the slides.
- **Done when:** filters survive closing and reopening the app.

### T27 · Best-offer badge polish · D + N

Already computed in T14/T18. Make sure it shows on only the top result(s), and the detail screen also says "Најдобра понуда за избраните филтри".

---

## Phase 5 — finish (Fri morning; final version installed by 12:00)

### T29 · Review sweep · L

Prompt:

```
Review the whole repo against CLAUDE.md. List: rule violations (WebView, raw API names outside src/api,
hard-coded colours or strings, any, console.log), dead code, missing loading/error/empty states, files with
no clear purpose. Don't fix anything yet. Order the list by how bad it would look to a code reviewer.
```

Fix the top items only. **Code freeze 11:30, tag `v1.0-demo`.**

### T30 · README and demo · X

README: what the app does, 3–4 screenshots, how to run (`npm install`, `npx expo start`, scan with Expo Go), the architecture diagram from CLAUDE.md §3, team names. Demo script (max 4 minutes) is in docs/PLAN.md §4. Record a backup screen video of the demo.

### T28 · More screen · any

- **Files:** `src/features/more/*`, `src/app/(tabs)/more.tsx`, new routes under `src/app/more/` if needed, `src/i18n/mk.ts`, `src/store/preferences.ts` (tutorial flag only).
- **How it works:** a list of rows (icon + title + chevron) that open sub-screens:
  - "Што е депозит, а што кредит?" – short plain-language explanation of both, with one example each.
  - "Поимник" – collapsible rows: номинална каматна стапка, СВТ, фиксна / променлива стапка, девизна клаузула, депозит по видување, обезбеден кредит, рок.
  - "Како се користи апликацијата" – 5 numbered steps with an Ionicon each (filter → sort → open offer → calculator → long-press to compare). Also shown once on first launch; a `tutorialSeen` flag is saved in preferences, and a "Прескокни" button closes it.
  - "За апликацијата" – what it does, that the data comes from the NBRM API and is updated daily, the full disclaimer (T11), app version.
  - Placeholders for later rows: "Јазик" (T35), "Курсна листа" (T36), "Помош" (T37). Don't build them here.
- All text in `mk.ts`. No new libraries.
- **Done when:** every row opens, the tutorial shows once after a fresh install, and it looks right on a small phone.

### T38 · Home screen · any

- **Files:** `src/features/home/*`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/index.tsx` (becomes Home),
  new `src/app/(tabs)/deposits.tsx` (DepositsScreen moves here), `src/i18n/mk.ts`.
- **How it works:**
  - Tabs become: Почетна, Депозити, Кредити, Спореди, Повеќе. Home is the first tab.
  - Header: the NBRM logo (`assets/images/nbrm-logo.png`) and a one-line tagline
    ("Спореди камати на кредити и депозити на едно место").
  - Two highlight cards, each tappable to the offer's detail screen:
    "Највисока камата на депозит" (highest nominal rate among MKD deposits) and
    "Најниска СВТ на кредит" (lowest total cost rate among loans). Big number, bank name, term.
  - Quick actions grid: Депозити, Кредити, Спореди, Како се користи (opens the tutorial),
    plus Курсна листа and Помош only once T36 and T37 exist.
  - Footer: "Податоци од N банки · Ажурирано на <date>".
  - Uses the existing hooks (useDeposits, useLoans, useBanks) with no filters, so the data is
    shared with the lists through the cache. All 4 states, pull to refresh. Uses the new design's
    components (OfferHero, Card, PressableScale…), colours only from the theme.
- **Done when:** the app opens on Home, both highlight cards open the right offer,
  every tab still works, and it looks good on a small phone.

### T33 · Growth chart · any

- **Files:** `src/ui/BarChart.tsx` (dumb, Views only, no chart library), `src/features/calculator/*`, `src/features/compare/*`, `src/lib/calc.ts` (+ test).
- **How it works:**
  - `depositGrowth(amount, rate, months)` in calc.ts returns points `{ month, principal, interest }`. At most 12 points: monthly up to 12 months, then evenly spaced.
  - The deposit calculator shows vertical stacked bars: principal in navy, interest in gold, the final total labelled. The bars grow in with Reanimated (already installed).
  - The compare screen shows horizontal bars of interest earned per selected offer (deposits) or total cost per offer (loans). The best one is highlighted.
  - Labelled "Проценка". Colours from the theme. `accessibilityLabel` with the numbers.
- **Done when:** changing the amount or term updates the chart, and it fits on a small phone.

### T34 · Find a branch · any

- **Files:** deposit and loan detail screens, `src/lib/maps.ts` (+ test), `mk.ts`.
- **How it works:** a "Најди филијала" button opens `https://www.google.com/maps/search/?api=1&query=<encoded bank name>` with `Linking.openURL`. It opens the Maps app or the browser, so no GPS code, no permission and no new library are needed. `mapsSearchUrl(bankName)` is a pure function.
- **Done when:** on Android and iPhone it opens maps searching for that bank.

### T35 · Languages MK / EN / SQ · any (do it LAST of T33–T37, so every string exists)

- **Files:** `src/i18n/*`, every file that imports `mk`, `src/store/preferences.ts`, the More screen.
- **How it works:**
  - `en.ts` and `sq.ts` are typed `typeof mk`, so tsc fails if a key is missing. A `LanguageProvider` + `useStrings()` hook replaces direct `mk` imports. The choice is saved in preferences.
  - A "Јазик / Language / Gjuha" row in More.
  - Data from the API (bank names, loan types) stays in Macedonian. Say so in the More screen.
  - Albanian is checked by a native speaker before the demo if possible.
- **Done when:** switching language changes every screen instantly and survives a restart, and tsc passes.

### T36 · Exchange rates · any

- **Files:** `src/api/*` (separate base URL in config.ts), `docs/api-samples/exchange-rates.json`, a new `src/features/rates/*`, a route, `mk.ts`.
- **How it works:**
  - Source: NBRM's own service, `https://www.nbrm.mk/KLServiceNOV/GetExchangeRate?StartDate=dd.MM.yyyy&EndDate=dd.MM.yyyy&format=json`.
  - FIRST save a real response to `docs/api-samples/` and write the raw types from it. Don't guess field names.
  - Ask for the last 7 days and show the latest date (no rates are published on weekends).
  - Show EUR, USD, CHF, GBP at the top, then the rest: code, name, middle rate (среден курс), and the date.
  - `staleTime` 1 h, all 4 states, pull to refresh.
- New strings go in `mk.ts` **and** `en.ts` / `sq.ts` (T35 is merged; tsc fails if a key is missing). Read them with `useStrings()`, never import `mk` directly.
- **Done when:** it shows the same numbers as nbrm.mk for today.

### T37 · Help ("Помош") · any

- **Spec:** `docs/specs/T37-help-advisor-spec.md` (plain-language companion: `docs/specs/help-assistant-how-it-works.md`).
  A scripted chat (no AI, no network of its own) that explains terms, opens screens and recommends offers from the real data.
- **The spec predates T28, T35 and T38. These amendments win over the spec:**
  - Texts via `useStrings()`, added to `mk.ts`, `en.ts` **and** `sq.ts`.
  - The deposits list is `/deposits` (`/` is Home now).
  - Loan ranking uses `reliableTotalCostRate` (`src/lib/loanCost.ts`); an unreliable СВТ goes last.
  - Loans match the **exact** term, like the loans list, so flow B shows what the list shows. "Не знам" (deposit term) excludes sight deposits.
  - Entry points: the "Помош" row in More (replace the "Наскоро" placeholder) and a quick action on Home.
- **Cuts:**
  - Bank step = only "Сите банки" (no `bankIds` in the needs).
  - Loan flow without steps 5 (income type) and 7 (currency clause / secured): "Сеедно".
  - No presets: "Прикажи ги сите" just opens the list.
  - No `relaxHints`: an empty result shows a bubble + "Промени износ" / "Почни од почеток".
  - No phase 3 text box, no `helpIntents`.
  - Flow D keeps its texts and simple navigation buttons.
- **Split:**
  - **T37a** = `src/lib/advisor.ts` + tests, and `replaceWith()` in `src/store/compareSelection.tsx` + test.
  - **T37b** = flows, `useHelpChat`, `useAdvisorResult`, components, `HelpScreen`, the `/help` route and the entry points.
- **Done when:** every chip leads somewhere, flow A and B show the same top offers as the lists with the same filters, `Спореди ги` opens the compare screen with exactly the recommended offers, the offline error bubble has a retry, and it scrolls well on a small phone.

### T39 · Export (PDF and CSV) · any

- **Libraries (Lead approved):** `expo-print`, `expo-sharing`, `expo-file-system`, installed with `npx expo install`.
- **Files:** `src/lib/export/` (pure builders: `toCsv`, `toHtml` + tests), `src/features/export/` (hook + button/sheet),
  the deposits and loans list screens, the compare screen, `mk.ts`, `en.ts`, `sq.ts`.
- **How it works:**
  - An "Извези" button (icon + label, ≥44 px) on the Deposits list, the Loans list and the Compare screen opens a small
    choice: "PDF" or "Excel (CSV)".
  - Exported rows = exactly what the user sees now: current filters (and "Повеќе филтри") and sort for the lists,
    the selected offers for compare.
  - **PDF** (`expo-print` from HTML): title, "Ажурирано на" date, the active filters as one line, a table with the same
    columns as the cards (bank, rate / СВТ, term, currency, amount, rate type…), the NBRM data disclaimer at the bottom,
    navy/gold header like the app. Uses the current language. A4 portrait, readable font size, table splits across pages.
  - **CSV**: standard CSV, UTF-8 **with BOM**, `,` as separator, `.` as decimal point (fields with `,` `"` or a line break are quoted),
    a header row in the current language, file name like `sporedi-depoziti-2026-12-17.csv`. Written with `expo-file-system`.
    Numbers are plain numbers: rates `3.10`, whole amounts without decimals, an empty cell when unknown. The term is a number
    in a column "Рок (месеци)"; deposits have an extra "По видување" Да/Не column (CSV only), and a sight deposit's term is empty.
    (First written with `;` and decimal commas; Google Sheets and phone viewers then showed one column.)
  - "Сподели" opens the system share sheet (`expo-sharing`) so the user can save, print or send the file. The file must be a
    `file://` file in `Paths.cache` with our name (the share module refuses other locations).
  - "Зачувај на уредот": on Android the user picks a folder (`Directory.pickDirectoryAsync`, asked every time) and the file is
    written there with its mime type, then a short "Зачувано" toast; on iOS it opens the share sheet ("Save to Files").
  - Loading state while generating. If sharing isn't available or it fails, a friendly message.
- **Done when:** a PDF and a CSV of the deposits list, the loans list and a 3-offer comparison open correctly on Android
  (PDF viewer, Excel/Sheets with Cyrillic and decimals right), the content matches the screen, and the builders have tests.

### T40 · "Колку можам да позајмам?" · loans

- **Files:** `src/lib/calc.ts` (+ test), `src/lib/borrow.ts` (+ test), `src/features/borrow/*`, route `src/app/borrow.tsx`,
  the Loans list header, Помош, `mk.ts`, `en.ts`, `sq.ts`.
- **How it works:**
  - `loanPrincipalForPayment(payment, ratePercent, months)`: `r = rate/100/12`; `r === 0` → `payment × months`,
    else `payment × (1 − (1 + r)^−months) / r`. Invalid input → `null`. Test: exact inverse of `loanMonthlyPayment`.
  - Screen: monthly payment I can afford (`NumberField`, MKD), term (chips from existing loan terms, years when whole),
    loan type (chips, default Потрошувачки-ненаменски). Preselected term: 60 months if at least 3 banks offer it for
    that type, else the term with the most banks.
  - Results: loans of that type, MKD, exactly that term; possible = `min(loanPrincipalForPayment(...), maxAmount)`.
    Highest first, one offer per bank, top 5 + "Прикажи ги сите".
  - Card: bank logo, "до X ден.", nominal rate, СВТ (use `reliableTotalCostRate`; an unreliable one is never "best"),
    a note when the amount is capped at the bank's max amount. Tap → loan detail.
  - The lowest reliable СВТ gets "Најдобра понуда" (all if tied), like the loans list. Labelled "Проценка" +
    "Банката одлучува врз основа на вашите примања и кредитна историја."
  - All 4 states. Entry points: a button in the Loans list header + a chip in Помош.
- **Done when:** 10.000 ден./month at 6% over 60 months ≈ 517.000 ден.; the round-trip test passes; fine on a small
  phone in MK / EN / SQ.

---

## If time is short, cut in this order

1. T32 advanced filters
2. T28 More screen → keep only the disclaimer
3. T26 favourites (keep last-filters only, or drop both)
4. T22 loan calculator (keep the deposit one)
5. T25 calculator row under the compare table
   Never cut: loading/error/empty states, both platforms working, the compare screen.
