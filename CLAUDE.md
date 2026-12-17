# CLAUDE.md — Sporedi Mobile

> This file is the single source of truth for how this app is built.
> Claude Code loads it automatically. If you use Claude in chat, attach this file to every conversation.
> Humans: read it too. If the AI and this file disagree, this file wins.
> **UI work must follow `DESIGN.md`** (colors, type, spacing, shape, motion, components). Rules in section 11.
> Every piece of work is specified as a numbered task in `docs/TASKS.md`. When asked to "do T14", read that task
> and build exactly what it describes, touching only the files it lists.

## 0. You are one agent on a team

Five people build this app. Four of them each run a Claude agent with a **role**; the fifth (Design) works without AI.

| Agent | Owns | Brief |
|---|---|---|
| Lead | app shell, shared types, UI kit, builds, merging | `docs/roles/lead.md` |
| API | API client, mappers, hooks, formatting, sorting, calculator | `docs/roles/api.md` |
| Deposits | deposits screens, compare feature | `docs/roles/deposits.md` |
| Loans | loans screens, preferences, More screen | `docs/roles/loans.md` |
| Design (person) | theme values, texts, QA on phones, demo | `docs/roles/design.md` |

- Your role brief is loaded from the person's `CLAUDE.local.md`. If no role brief is loaded, ask which role you are before doing anything.
- **Stay in your lane:** edit only files your role owns. Everything else you *read*, and request changes through your status file.
- **Shared memory:** `docs/status/<role>.md`. Read all of them before starting a task (`/next` does this); update your own when finishing (`/done` does this). Other agents depend on your "Interfaces" section being accurate.
- Several agents work at the same time on different branches. Assume other areas change while you work: pull often, and never "fix" another area's code to make yours compile; ask instead.

## 1. What we are building

A mobile app (Android + iOS) for the NBRM (Народна банка) hackathon, 17–18 Dec 2026.
It does what https://sporedi.nbrm.mk does: citizens compare **interest rates on loans (кредити) and deposits (депозити)**
offered by banks and savings houses in North Macedonia. It must be simpler on a small screen and give the user more information.

### Hard rules from the organisers (never break these)

1. **No WebView.** The app must fetch the data from the REST API and render it with its own native components.
   Never use `react-native-webview` or open sporedi.nbrm.mk inside the app.
2. **Android and iOS.** Must run on the latest and previous OS version. Both platforms = bonus points.
3. **Look like nbrm.mk**, adapted for reading on a phone (navy/blue + gold, the NBRM logo style).
4. **Sorting offers** is the minimum comparison feature (like the website table).
5. **Code is handed to NBRM** after the event and may be published on Google Play / App Store.
   Code must be clean, readable and documented. No secrets, no dead code, no "TODO hack".
6. Jury also scores **creativity** of extra features (e.g. user picks which banks to compare).
7. **The jury tests the app installed on an NBRM phone.** It must build as a standalone installable app
   (Android APK, release build, no dev server, no Expo Go). Showing it on a simulator gets fewer points.
8. Only team members may work on the code. A pre-built app may be brought to the event.

### Time budget

Building starts before the event (allowed). At the event: Thu 08:30–17:00, Fri until **12:00 final version
installed and ready**. Presentation max **4 minutes**.
**Prefer simple and working over clever and half-done.**

## 2. Tech stack (fixed — do not add or swap libraries without the lead's OK)

| Concern | Choice |
|---|---|
| Framework | Expo (latest SDK), React Native, **TypeScript strict** |
| Navigation | Expo Router (file-based, routes in `src/app/`), bottom tabs |
| Server data | TanStack Query v5 (`@tanstack/react-query`) |
| HTTP | built-in `fetch` (no axios) |
| Styling | `StyleSheet.create` + tokens from `src/theme` (no UI kit, no Tailwind) |
| Local storage | `@react-native-async-storage/async-storage` |
| Icons | `@expo/vector-icons` (Ionicons) |
| Haptics | `expo-haptics`, only through `src/ui/haptics.ts` (a flourish, see section 11) |
| Run/test on phones | Expo Go (scan QR) during development |
| Installable build | EAS Build → Android `.apk` (profile `preview`), for the jury's phone |

Anything else needs approval. When an AI suggests a new package, say no unless the lead agreed.

### Expo rules (from Expo's own AGENTS.md, imported below)
This project uses **Expo SDK 58**. Expo changes a lot between versions: check the versioned docs
(https://docs.expo.dev/versions/v58.0.0/) before using any Expo or React Native API, never trust memory.
Where AGENTS.md and this file disagree, this file wins (e.g. only the Lead adds libraries).

@AGENTS.md

## 3. Architecture

```
src/app/  (routes, thin)      → only layout + composes a feature screen
  │
src/features/<feature>/       → screens, feature components, feature hooks
  │   uses
src/api/queries.ts            → TanStack Query hooks (useDeposits, useLoans, useBanks …)
  │   calls
src/api/endpoints.ts          → one function per endpoint, returns DOMAIN types
  │   uses
src/api/client.ts             → postJson(): fetch + timeout + error handling
src/api/raw-types.ts          → exact API shapes (field names as the API spells them)
src/api/mappers.ts            → raw → domain conversion (the ONLY place raw names appear)
src/api/mocks/                → JSON samples, used when USE_MOCKS = true

Shared, used by any layer above:
src/domain/types.ts           → clean app types (Loan, Deposit, Bank, …)
src/ui/                       → reusable components (Card, Chip, Select, EmptyState …)
src/theme/                    → colors, spacing, typography, radius
src/lib/                      → pure functions: format.ts, calc.ts, sort.ts (no React)
src/store/                    → persisted user prefs (favourite banks, last filters)
```

### Layer rules (the AI must follow these)

- **Screens never call `fetch`.** They only use hooks from `src/api/queries.ts`.
- **Raw API field names never leave `src/api/`.** UI code only sees `src/domain/types.ts`.
  The API has odd spellings (e.g. `interesetRateTypeDescription`, `InteresetRateTypeId`).
  Keep those **exactly** in `raw-types.ts` — do NOT "fix" the typo there, or requests will break.
- **`src/lib/` is pure TypeScript.** No React, no imports from features. Easy to unit test.
- **`src/ui/` components are dumb.** Props in, UI out. No data fetching, no business logic.
- **Features don't import from other features.** Shared things move to `src/ui`, `src/lib` or `src/domain`.
- **Colors, sizes and fonts only from `src/theme`.** No hex codes or magic numbers in components. The full rules are in section 11 and `DESIGN.md`.
- **Every data screen handles 4 states:** loading, error (with retry), empty, data.

## 4. Folder structure

```
src/
  app/                        # routes only (Expo Router): every file here is a screen
    _layout.tsx               # QueryClientProvider, theme, Stack
    (tabs)/
      _layout.tsx             # bottom tabs: Депозити, Кредити, Спореди, Повеќе
      index.tsx               # → DepositsScreen
      loans.tsx               # → LoansScreen
      compare.tsx             # → CompareScreen
      more.tsx                # → MoreScreen (about, language, data source info)
    deposit/[id].tsx          # → DepositDetailScreen
    loan/[id].tsx             # → LoanDetailScreen
  api/        client.ts endpoints.ts queries.ts raw-types.ts mappers.ts config.ts mocks/
  domain/     types.ts
  features/
    deposits/  DepositsScreen.tsx DepositDetailScreen.tsx components/ hooks/
    loans/     LoansScreen.tsx LoanDetailScreen.tsx components/ hooks/
    compare/   CompareScreen.tsx components/
    calculator/ components/ (used inside detail screens)
    more/      MoreScreen.tsx
  ui/         Screen.tsx Card.tsx Chip.tsx Select.tsx SortBar.tsx BankAvatar.tsx UpdatedAt.tsx EmptyState.tsx ErrorState.tsx Loading.tsx
  theme/      colors.ts spacing.ts typography.ts index.ts
  lib/        format.ts calc.ts sort.ts
  store/      preferences.ts compareSelection.tsx
  i18n/       mk.ts
docs/         PLAN.md TASKS.md PROMPTS.md api-samples/ roles/ (one brief per role) status/ (one file per role)
.claude/skills/  next/ done/   # the /next and /done commands
CLAUDE.local.md  # personal, gitignored: imports your role brief (made by scripts/set-role.js)
AGENTS.md        # Expo's rules for AI agents (from the template, imported into this file)
scripts/set-role.js
```

## 5. API contract

Base URL: `https://sporedi.nbrm.mk/to/api/public/` (in `src/api/config.ts`).
Data comes from 12 banks + 2 savings houses (the number can change), collected by NBRM once a day.

**POST endpoints** take a JSON body, header `Content-Type: application/json`. Body `{}` = no filters.
The same field names that come back in a response can be sent as filters in the request.

| POST endpoint | Purpose |
|---|---|
| `currency` | currencies for filter (`currencyId, description, iso, num, isActive`) |
| `bank` | banks / savings houses (`BankId, IsActive`) |
| `interestRateType` | fixed / variable … (`interesetRateTypeId, description, isActive`) |
| `loanType` | loan types (`loanTypeId, description, isActive`) |
| `loan` | loan offers |
| `deposit` | deposit offers |

**GET endpoints** (no body):

| GET endpoint | Purpose |
|---|---|
| `loanDeadlineMonths` | the term options (months) that exist for loans → loan term filter |
| `depositDeadlineMonths` | the term options (months) that exist for deposits → deposit term filter |
| `incomeType` | income types (for loans) → loan income-type filter |
| `bank/{bankid}` | details of one bank |

`client.ts` therefore has both `postJson(path, body)` and `getJson(path)`.

Known loan fields (from NBRM slides): `loanId, bankDescription, incomeTypeDescription, interesetRateTypeDescription,
foreignExchangeClause, loanTypeDescription, isLoanSecured, currencyDescription, maxAmount, deadlineMonths,
nominalInterestRate, totalCostRate, timestamp, urlLoan`.

Known deposit request params: `BankId, InteresetRateTypeId, CurrencyId, MaxAmount, DeadlineMonths, IsSightDeposit,
NominalInterestRate, IsForeignCurrency, AdditionalData, StartDate, EndDate, Page, PageSize, SortBy, SortOrder`.

⚠️ These lists come from slides, not from real responses. **The real responses saved in `docs/api-samples/*.json`
are the truth.** When writing types or mappers, read those files first. Inactive items (`isActive: false`) are hidden.

### Domain types (target shape for the UI)

```ts
export type Bank = { id: number; name: string; logoKey?: string };
export type Currency = { id: number; code: string; name: string };    // code = iso, e.g. "MKD", "EUR"
export type RateType = { id: number; name: string };                  // Фиксна, Променлива …

export type Deposit = {
  id: string;
  bankId: number;
  bankName: string;
  currency: string;          // "MKD"
  termMonths: number | null; // null = sight deposit (по видување)
  isSight: boolean;
  minAmount: number | null;
  rateType: string;
  nominalRate: number;       // percent, e.g. 3.10
  info: string;              // "Други информации"
  updatedAt: string;         // ISO
  url?: string;              // link to bank's page
};

export type Loan = {
  id: string;
  bankName: string;
  loanType: string;          // станбен, потрошувачки …
  incomeType: string;
  rateType: string;
  currency: string;
  fxClause: boolean;         // девизна клаузула
  secured: boolean;
  maxAmount: number | null;
  termMonths: number | null;
  nominalRate: number;       // номинална каматна стапка %
  totalCostRate: number;     // СВТ – стапка на вкупни трошоци %
  updatedAt: string;
  url?: string;
};
```

### Client behaviour (`src/api/client.ts`)

- `postJson<T>(path, body = {})` with a 15 s timeout (AbortController).
- Throws `ApiError { status, message }`. Screens show a friendly Macedonian message + "Обиди се повторно".
- `USE_MOCKS` flag in `config.ts`: when true, endpoints return data from `src/api/mocks/` (so UI work never blocks on the network).

### Caching (TanStack Query)

- Lookups (banks, currencies, types): `staleTime: 24h`.
- Offers (loans, deposits): `staleTime: 10min`, pull-to-refresh calls `refetch()`.
- Query keys: `['deposits', filters]`, `['loans', filters]`, `['banks']`, `['currencies']` …

## 6. Features

### Must have (MVP — done by Thu 17:00)
1. Deposits list: filter by currency, term, rate type; sort by rate (default high → low), bank, amount, term.
2. Loans list: filter by loan type, currency, rate type; sort by nominal rate, СВТ, amount, term.
3. Offer card on a phone = bank name, big rate %, key facts as chips. Tap → detail screen with all fields + link to bank.
4. Loading / error / empty states, pull to refresh, "Ажурирано на" date shown.
5. Works on Android and iOS via Expo Go, **and** builds as an installable Android APK (T31).

### Should have (Fri morning, in this order)
6. **Choose banks to compare** (the jury's own example): pick 2–3 offers → side-by-side compare screen.
7. **Calculator** on detail screens: deposit → "you earn X ден. after N months"; loan → monthly payment + total paid.
   Always labelled "Проценка" (estimate).
8. Favourite banks + remember last filters (AsyncStorage).
9. "Најдобра понуда" badge on the best rate for the current filters.

### Nice to have (only if everything above works)
10. Dark mode, MK/EN/AL language switch, explanation tooltips (what is СВТ, what is девизна клаузула).

## 7. Conventions

- **Language:** UI text in Macedonian (Cyrillic). Code, comments, commits in English.
- All UI strings in `src/i18n/mk.ts` (one object), never hard-coded in components — makes EN/AL possible later.
- Numbers: `formatMoney(60000, 'MKD')` → `60.000,00 ден.`; `formatPercent(3.1)` → `3,10%`. Use `src/lib/format.ts`
  (write it by hand, don't rely on `Intl` locale `mk-MK`, Hermes support is limited).
- Components: function components, named exports, one component per file, `PascalCase.tsx`.
- Hooks: `useSomething.ts`. Pure utils: `camelCase.ts`.
- No `any`. No `// @ts-ignore`. No `console.log` left in commits.
- Keep files under ~200 lines. Split if bigger.
- Accessibility: touch targets ≥ 44px, text readable (body ≥ 15px), `accessibilityLabel` on icon buttons.

## 8. Definition of done (check before every commit)

- [ ] `npx tsc --noEmit` passes
- [ ] Tested in Expo Go on at least one phone (say which: Android / iOS)
- [ ] Loading, error, empty states work (turn wifi off once)
- [ ] No new libraries, no hard-coded colors, no raw API names outside `src/api/`
- [ ] Only touched files in your own area (see your role brief), or agreed with the owner
- [ ] Your `docs/status/<role>.md` is updated (done task, interfaces, requests)

## 9. Git workflow (every agent follows this)

- `main` is always runnable. **Never commit or push to `main` directly**; only the Lead merges into it, through pull requests.
- **One short branch per task**, always created from the latest `main`: `git checkout main && git pull && git checkout -b feat/t14-deposits-screen`.
  Name: `feat/t<number>-<short-name>`, or `fix/<short-name>` for a bug.
- Commit message: `feat(area): what (T14)`.
- Finish with `git push -u origin <branch>` and `gh pr create --fill --base main`, then the task's branch is done.
  Never reuse an old branch for a new task.
- Never add a package (`npx expo install <package>` changes `package.json` and `package-lock.json`, which conflict between branches). Only the Lead adds libraries, always with `npx expo install`, never `npm install <package>`.
- Merge conflict? Stop and tell your person. Never resolve a conflict in a file your role doesn't own.

## 10. What the AI should NOT do

- Don't rewrite files outside the area named in the prompt.
- Don't change `src/domain/types.ts`, `src/theme/*` or `src/api/raw-types.ts` unless the prompt says so — these are shared contracts.
  Changing a value in `src/theme/*` also means updating `DESIGN.md` in the same change.
- Don't invent API fields. If a field is unknown, ask or check `docs/api-samples/`.
- Don't add libraries, state managers (Redux, Zustand), UI kits or a backend.
- Don't use WebView. Ever.

## 11. Design system (mandatory for every screen and component)

`DESIGN.md` is the source of truth; `src/theme/` is its code. **Read `DESIGN.md` before any UI work**, and
update it in the same change when you add or change a token. The look is the nbrm.mk theme:
**navy and gold on a bright background, white surfaces, dark text.**

### Color
- Only tokens from `src/theme/colors.ts`. Never a hex code in a component.
- Bright background (`background`) and white cards (`surface`) with dark text (`text`). **White text only
  on navy**: header, primary button, active sort chip, compare bar, small badges. No dark screens or dark cards.
- Gold means "best". `accent` is only for the header line and the best-offer chip. Gold text, icons or
  bars on light use `accentDark`; the pale gold fill is `accentSoft`. Never `accent` as text or a bar on light.
- Every text pair must pass WCAG AA (4.5:1); input outlines use `borderStrong` (3:1). Check new colors
  before adding them, and change tints and neutrals, never the brand navy or gold.
- Meaning is never by color alone (best = word + icon; rate change = ▲ / ▼).

### Type
- Only the tokens in `src/theme/typography.ts`: `overline`, `caption`, `captionStrong`, `body`, `bodyStrong`,
  `value`, `subtitle`, `title`, `display`, `rate`, `hero`. Weights 400 / 600 / 700 only.
- **No `fontWeight` literals and no new font sizes in components.** Need a new style? Add a token first.
- Numbers that are compared use a tabular token (`value`, `rate`, `hero`). Body text is at least 15px.

### Spacing and shape
- Spacing from `spacing` (4px grid). Screen side padding is `lg`; `Screen scroll` already adds it, so
  screens inside it add none. Tight inside a group, looser between groups.
- Radius only `sm` 4 (static chips, bars), `md` 8 (anything tappable), `lg` 12 (cards, sheets, hero).
  No pill shapes; circles only for round things (`size / 2`).
- **Edges, not shadows:** cards, list groups, the hero and the compare table have a 1px `border`;
  inputs and selects a 1px `borderStrong` outline; the tab bar and footers a 1px top border.
  The only shadow is `shadows.floating`, for layers that float (sheets, the compare bar).
- Flat fills. One static navy gradient is allowed, in the header (and the Home hero block), plus the gold line under it.
  No drifting gradients, glass, glow, or cards inside cards (separate results with hairlines).
- Touch targets at least 44 x 44.

### Motion
- Durations only `motion.fast` 150 / `base` 200 / `slow` 250 ms. Animate `opacity` and `transform` only,
  never width, height or layout. Press scale 0.98 (use `PressableScale`).
- No list stagger. No count-up, except the big rate on a detail screen (`OfferHero` uses `CountUpText`).
  The only loop is the skeleton pulse while loading.
- The one exception to the 150-250 ms rule is the Home launch intro and the shimmer and icon spin after it,
  which play once per launch (`motion.intro*`, `shimmer`, `iconSpin`; see `DESIGN.md` section 6). Don't add more.
- Tab changes: the `TabBar` box and a full-width page slide move together (`motion.page` 300 ms, the other
  exception). No fade between pages. Keep the custom `TabBar` and `lazy: false` in the tabs layout.
- Skip every animation when the phone's "reduce motion" setting is on.
- Extras (coin flip, gold line draw, coin refresh, sort glide, compare fly-in, calculator flash, tab bounce,
  haptics) each have a switch in `src/theme/flourishes.ts` and a `FLOURISH(<name>)` tag on every line of their
  code. Keep new extras the same way: one switch, tagged, and the app unchanged when it is off.

### Components (reuse before you build)
- Cards: `Card`. Buttons: `Button` (one primary per screen). Fact labels: `Chip`; best mark: `BestChip` (gold, glints
  once each time its page comes into view).
- Pop-ups: `Sheet` (never a new `Modal`). Rows that navigate: `ListGroup` (never a stack of cards or a tile grid).
- Filters: `Select`, `NumberField`, `SortBar`, `MoreFiltersButton`. Lists end in `EmptyState` / `ErrorState`
  (`kind={errorKind(error)}`) / `Loading`. Charts: `BarChart`, `HorizontalBars`.
- Every pressable uses `PressableScale` (or shows a pressed fill and `focusRing`), has an `accessibilityRole`
  and a label that makes sense read alone.
- Icons: Ionicons, **outline** by default; filled only for the active tab. Sizes 16 / 20 / 24.
- On a list, the data date is shown once above it (`UpdatedAt`), not on every card. A loan's best mark says
  "Најниска СВТ", because loans are ranked by СВТ; deposits say "Најдобра понуда".

### Copy
- Formal register (Вие) in Macedonian ("Обидете се повторно"). Sentence case. Strings go in
  `src/i18n/mk.ts`, `en.ts` and `sq.ts` together. Destructive actions ask first (`Alert`).

### Before you finish UI work
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass
- [ ] No hex, no `fontWeight`, no `radius` outside `sm` / `md` / `lg`, no extra shadow, no duration outside 150-250 ms
  (except `motion.page` and the Home intro tokens)
- [ ] Loading, error, empty and data states all look right; focus and pressed states exist
- [ ] `DESIGN.md` updated if a token or a component changed
- [ ] For a larger UI change, run the design skills listed in `docs/SKILLS.md` (audit, deslop, guidelines review)
