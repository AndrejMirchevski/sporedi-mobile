# T37 (extended) · Help assistant "Помош" — spec and build plan

> Status: **proposal, not approved.** It replaces the current T37 text in `docs/TASKS.md` once the Lead agrees.
> Written by the API agent. Nothing in the repo has been changed.

## 1. Goal

A chat-style helper inside the app that can:

1. **Explain** any term or feature (what is СВТ, fixed vs variable, sight deposit, currency clause …).
2. **Navigate**: take the user to the screen that does what they asked ("how do I filter?" → opens the filter page).
3. **Advise**: ask the user a few questions (amount, currency, term …) and show the **best matching offers**
   from today's NBRM data, with an estimate of interest earned or the monthly payment, and one tap to compare them.

## 2. Hard limits (from CLAUDE.md, never break)

- **No AI model, no network call of its own, no API key, no backend.** The bot is a scripted dialogue that runs on the phone.
  Its only data is the same TanStack Query hooks the lists use (`useDeposits`, `useLoans`, lookups).
- **No new libraries.** Only React Native, Expo Router, `@expo/vector-icons` and the existing `src/ui` components.
- **No WebView.**
- **All texts in `src/i18n/mk.ts`** (new `help` section). Reuse `mk.glossary`, `mk.more`, `mk.disclaimer` texts; do not copy them.
- **Colours and sizes only from `src/theme`.** Touch targets ≥ 44 px, body text ≥ 15 px, `accessibilityLabel` on icon buttons.
- **Every number is real.** Rates come from the API; earnings and payments come from `src/lib/calc.ts` and are labelled **"Проценка"**.
  The bot never states a rate it did not read from the data, and it always shows the disclaimer under a recommendation.
- Every data step handles the **4 states**: loading (typing bubble), error (bubble + "Обиди се повторно"), empty (bubble that says
  what to relax), data.

## 3. Files

| File | Owner | New / changed | What |
|---|---|---|---|
| `src/lib/advisor.ts` (+ `advisor.test.ts`) | API | new | Pure ranking: `recommendDeposits`, `recommendLoans`, `relaxHints` |
| `src/lib/helpIntents.ts` (+ test) | API | new | Pure keyword → intent matching for the optional text box (phase 3) |
| `src/features/help/HelpScreen.tsx` | API (T37 is "any") | new | Chat screen: message list + chip row |
| `src/features/help/flows.ts` | API | new | The script: nodes, questions, answers, which node comes next |
| `src/features/help/hooks/useHelpChat.ts` | API | new | State machine: walks the nodes, keeps the transcript |
| `src/features/help/hooks/useAdvisorResult.ts` | API | new | Calls `useDeposits`/`useLoans` with the answers, runs `advisor.ts` |
| `src/features/help/components/Bubble.tsx` | API | new | Bot / user bubble |
| `src/features/help/components/ChipRow.tsx` | API | new | Answer chips (wrap, ≥ 44 px) |
| `src/features/help/components/AmountInput.tsx` | API | new | Number entry bubble, reuses `src/ui/NumberField` |
| `src/features/help/components/OfferResult.tsx` | API | new | Result card: bank, rate, estimate, "Отвори" |
| `src/app/help.tsx` | API | new | Route, renders `HelpScreen` |
| `src/i18n/mk.ts` | shared | changed | New `help: { … }` section only |
| `src/features/more/MoreScreen.tsx` | Loans | changed | **Request:** "Помош" row opens `/help` (it is a placeholder today) |
| `src/store/compareSelection.tsx` | Deposits | changed | **Request:** add `replaceWith(kind, items)` (see §7) |
| `src/features/deposits/hooks/useDepositFilters.ts` | Deposits | changed, phase 2 | **Request:** accept a preset (see §7) |
| `src/features/loans/hooks/useLoanFilters.ts` | Loans | changed, phase 2 | **Request:** accept a preset (see §7) |

No change to `src/domain/types.ts`, `src/theme/*`, `src/api/raw-types.ts` or `package.json`.

## 4. How the screen works

- Opens with a greeting bubble and the **main menu chips**:
  `Најди најдобар депозит` · `Најди најповолен кредит` · `Објасни ми поим` · `Како да …?` · `Спореди понуди`
- The user taps a chip → it appears as a **user bubble** → the bot answers with a **bot bubble** and the next chips.
- Every bot message ends with chips; there is always `← Назад` (one step back) and `Почни од почеток`.
- Number questions show an `AmountInput` bubble with quick chips (e.g. `50.000`, `100.000`, `300.000`, `Друго…`).
- The list auto-scrolls to the newest bubble (`FlatList` + `scrollToEnd`). The transcript lives in memory only and resets when
  the screen closes (nothing personal is stored).
- Action buttons inside bubbles (`Отвори филтри`, `Отвори понуда`, `Спореди ги`) navigate with `router.push` / `router.navigate`.

### 4.1 Data model (`flows.ts`)

```ts
type ChipAction =
  | { type: 'goto'; node: NodeId }                           // next question / answer
  | { type: 'answer'; key: AnswerKey; value: AnswerValue; node: NodeId } // stores an answer, then goes on
  | { type: 'navigate'; href: Href }                         // opens a screen
  | { type: 'runAdvisor'; kind: 'deposit' | 'loan' }         // shows results
  | { type: 'compareResults' }                               // results → compare screen
  | { type: 'back' } | { type: 'restart' };

type Chip = { label: string; action: ChipAction };

type HelpNode = {
  id: NodeId;
  /** Text of the bot bubble; may use earlier answers. */
  say: (answers: Answers) => string;
  /** Static chips, or chips built from lookup data (currencies, terms, loan types, banks). */
  chips: Chip[] | ((ctx: { answers: Answers; lookups: Lookups }) => Chip[]);
  /** Shows a number input instead of / above the chips. */
  input?: { key: 'amount'; quick: number[] };
};
```

The flows are **data**, so adding a question or an explanation means adding an object, not new screen code.

### 4.2 Advisor logic (`src/lib/advisor.ts`, pure, unit tested)

```ts
export type DepositNeeds = {
  currency: string;          // ISO, e.g. "MKD"
  amount: number;            // in that currency
  /** Wanted term in months; 0 = needs the money any time (sight deposit); null = "не знам" (any term up to `maxMonths`). */
  months: number | null;
  maxMonths?: number;
  rateType?: string;         // undefined = any
  bankIds?: number[];        // undefined/empty = all banks
};

export type DepositPick = { offer: Deposit; earned: number | null; total: number | null };

/** Best deposits for the needs, highest nominal rate first, at most `limit`. */
export function recommendDeposits(all: readonly Deposit[], needs: DepositNeeds, limit = 3): DepositPick[];

export type LoanNeeds = {
  loanType: string;          // "Станбени" …
  currency: string;
  amount: number;
  months: number;
  rateType?: string;
  fxClauseOk: boolean;       // false = hide loans with девизна клаузула
  securedOk: boolean;        // false = only unsecured loans
  incomeType?: string;       // "Банката" / "Друга банка"
  bankIds?: number[];
};

export type LoanPick = { offer: Loan; monthly: number | null; totalPaid: number | null; totalInterest: number | null };

/** Best loans for the needs, lowest СВТ first (СВТ 0 = not given → after the others, then by nominal rate). */
export function recommendLoans(all: readonly Loan[], needs: LoanNeeds, limit = 3): LoanPick[];

/** When nothing matches: which single condition, if dropped, gives results (for the "try this" chips). */
export function relaxHints(...): RelaxHint[];
```

Rules:
- **Deposits** keep: same currency; `minAmount` null or ≤ amount; term = exactly the chosen term (or `isSight` for 0, or any term
  ≤ `maxMonths` for "не знам"); rate type and banks if chosen. Sort by `nominalRate` desc, ties by bank name (reuse `sortBy`).
  Estimate: `depositInterest(amount, nominalRate, termMonths ?? 12)`; for sight deposits the bubble says "за 12 месеци".
- **Loans** keep: loan type, currency; `maxAmount` null or ≥ amount; `termMonths` null or ≥ months; filters for rate type,
  currency clause, secured, income type, banks. Sort by `totalCostRate` asc (0 last), then `nominalRate` asc.
  Estimate: `loanMonthlyPayment`, `loanTotalPaid`, `loanTotalInterest` with the **nominal** rate (same as the calculator card),
  labelled "Проценка"; the bubble explains that СВТ is used for the ranking because it includes fees.
- **One offer per bank** in the top 3 (the best one of each bank), so the user sees 3 different banks. A chip
  `Прикажи ги сите` opens the full list (phase 2: with the same filters).
- **Empty result:** `relaxHints` checks, in this order, dropping: bank choice → rate type → exact term (use nearest term) →
  amount → currency clause/secured, and offers the first ones that give results as chips (`Пробај без избор на банка` …).

`useAdvisorResult` asks the API with the coarse filters it can (`currencyId`, `termMonths`, `loanTypeId`, `rateTypeId`) through the
existing hooks, so the data is shared with the lists through the cache, then calls `recommend*` on the phone.

## 5. The flows (content)

### A. "Најди најдобар депозит"
1. Валута? → chips from `useCurrencies` (MKD, EUR, USD … only currencies that have deposits).
2. Колку пари? → `AmountInput` (quick: 50.000 / 100.000 / 300.000 / 1.000.000 for MKD; 1.000 / 5.000 / 10.000 for others).
3. Дали ќе ви требаат парите пред рокот? → `Да, во секое време` (→ sight deposit, skip step 4) · `Не`.
4. На колку време? → chips from `useDepositTerms` (`3 мес.`, `6 мес.`, `12 мес.`, `24 мес.` …) + `Не знам`
   (→ "Најмногу колку?" chips 12 / 24 / 36).
5. Вид на стапка? → `Сеедно` + one chip per rate type from `useRateTypes` (Фиксна, Варијабилна …) + `Што е ова?` (glossary answer inline, then back to the question).
6. Банки? → `Сите банки` · `Само омилените` (if the user has favourites) · `Избери…` (multi-select chips from `useBanks`, max ~5).
7. **Result:** "За 300.000 ден. на 12 месеци, најдобри се:" + 3 `OfferResult` cards (bank, `3,10%`, "заработувате ≈ 9.300,00 ден.",
   "Проценка", `Ажурирано на …`) + disclaimer + chips: `Спореди ги` · `Отвори понуда` (per card) · `Прикажи ги сите` · `Промени износ` · `Почни од почеток`.

### B. "Најди најповолен кредит"
1. За што ви е кредитот? → chips from `useLoanTypes` (Станбени, Потрошувачки-наменски …).
2. Валута? → chips from currencies used by loans + `Што е девизна клаузула?`.
3. Колку пари ви требаат? → `AmountInput`.
4. На колку години/месеци? → chips from `useLoanTerms` (shown as years where whole).
5. Каде ви легнува платата? → chips from `useIncomeTypes` + `Сеедно`.
6. Вид на стапка? → `Сеедно` + one chip per rate type from `useRateTypes`.
7. Дали може девизна клаузула? / Дали може обезбеден кредит (хипотека, жирант)? → `Да` · `Не` · `Што е ова?`.
8. Банки? → same as A.6.
9. **Result:** top 3 loans by СВТ with "Месечна рата ≈ …", "Вкупно враќате ≈ …", one-line reason ("најниска СВТ: 5,2%") +
   disclaimer + same action chips.

### C. "Објасни ми поим"
Chips: Номинална стапка · СВТ · Фиксна / променлива · Девизна клаузула · Депозит по видување · Обезбеден кредит · Рок ·
Што е депозит, а што кредит? · Дали податоците се точни? · Од каде се податоците?
Answers = existing `mk.glossary.*`, `mk.more.depositText/loanText` + examples, `mk.disclaimer.text`, `mk.more.aboutUpdates`.
Each answer ends with a related next step (e.g. after СВТ: `Најди кредит со најниска СВТ`).

### D. "Како да …?" (navigation help)
| Chip | Bot explains (short) | Action button |
|---|---|---|
| Како да филтрирам депозити? | the filter bar: currency, term, rate type, banks | `Отвори депозити` → `/` |
| Како да филтрирам кредити? | loan type, income, currency, rate type, term, secured, banks | `Отвори кредити` → `/loans` |
| Што се „Повеќе филтри“? | term range, my amount / amount needed, min rate / max СВТ | `Отвори повеќе филтри` → `/filters/deposits` or `/filters/loans` |
| Како да подредам? | sort bar: rate, bank, amount, term; tap again to reverse | `Отвори депозити` / `кредити` |
| Како да споредам понуди? | long-press up to 3 offers of the same kind → bar at the bottom → Спореди | `Отвори споредба` → `/compare`, or `Најди ги за мене` → flow A/B |
| Како да пресметам заработка / рата? | open an offer → calculator card | `Најди понуда` → flow A/B |
| Што значи „Најдобра понуда“? | badge = best rate for the current filters | — |
| Како да одам на страницата на банката? | detail screen → link button | — |
| Дали апликацијата ги памти филтрите? | yes, the last filters and sort are remembered | — |
| Покажи ми го водичот | — | `Отвори водич` → `/more/tutorial` |

### E. "Спореди понуди"
`Имам веќе избрано` → `/compare` · `Помогни ми да изберам` → flow A or B, whose result ends with `Спореди ги`.

## 6. Build plan

Phases 1–2 are the core for the demo; phase 3 is optional.

### Phase 1 — core (≈ 3–4 h)
1. **advisor.ts + tests** (API, pure TS, no UI dependency; can start at once).
   Tests: currency/amount/term filtering, sight deposits, "не знам" term range, СВТ 0 last, one offer per bank, limit,
   empty → `relaxHints`, null amounts/terms, ties by bank name.
2. **mk.ts `help` section** (all bot texts; reuse glossary keys by reference in `flows.ts`).
3. **flows.ts** with flows A, B, C, E and the main menu.
4. **useHelpChat** (transcript, current node, answers, back, restart) + **useAdvisorResult** (hooks + 4 states).
5. **Components** Bubble, ChipRow, AmountInput, OfferResult; **HelpScreen**; route `src/app/help.tsx`.
6. **Entry point:** request to Loans to wire the "Помош" row in More to `/help`.
7. **Compare:** request to Deposits for `replaceWith` (below); until it lands, `Спореди ги` adds offers one by one
   only if the store's `toggle` is made safe for repeated calls (it reads `selection` from the closure today, so three calls
   in a row would keep only the last offer). Do **not** work around this in help code.

### Phase 2 — navigation depth (≈ 1–2 h, needs Deposits/Loans)
8. Flow D (how-to + navigation buttons).
9. **Presets:** `Прикажи ги сите` opens the list with the bot's filters already set (request below). Without it the button
   just opens the list with the user's own last filters, and the bubble says which filters to choose.
10. Entry points: a "Помош" quick action on Home (T38, if it exists) and an `EmptyState` action "Прашај го помошникот"
    on the lists (owners' choice).

### Phase 3 — optional
11. **Text box** with `helpIntents.ts`: lower-case, strip punctuation, match Macedonian stems
    (`свт|трошок` → СВТ, `клаузул` → currency clause, `спореди|спореду` → compare help, `депозит|штед` → flow A,
    `кредит|заем|рата` → flow B, `филтр` → filter help). No match → "Не разбрав, изберете:" + main menu.
    Also parses a number in the text as the amount ("имам 200000 денари" → flow A with amount pre-filled).
12. Links to later features when they exist: T33 chart (`Покажи раст`), T34 `Најди филијала`, T36 exchange rates
    ("колку е еврото?" → `/exchange`), T35 languages (texts come from `useStrings()` instead of `mk`).

### Cut order if time is short
Phase 3 → flow D action buttons (keep the texts) → bank choice step → loan steps 5 and 7 (use "Сеедно").
Never cut: real data only, "Проценка" label, disclaimer, the 4 states.

## 7. Requests to other roles (to put in their status files)

- **Deposits (`src/store/compareSelection.tsx`):** add
  `replaceWith(kind: CompareKind, items: CompareItem[]): void` — sets the selection to at most `MAX_COMPARE_ITEMS` items of
  one kind (no confirm dialog; the help screen asks first if a different selection exists). Reason: `toggle` uses the
  `selection` from its closure, so calling it several times in one tick keeps only the last item.
- **Deposits / Loans (phase 2):** let `useDepositFilters` / `useLoanFilters` accept a preset from route params
  (e.g. `/?preset=<json>` or a small `pendingPreset` in `AdvancedFiltersProvider`) that overrides the saved filters once.
- **Loans (`MoreScreen.tsx`):** "Помош" row → `router.push('/help')`.
- **Lead:** approve the new files in `src/lib/` and the `/help` route; no package or shared-type change is needed.

## 8. Definition of done

- [ ] `npx tsc --noEmit` and `npx expo lint` pass; `advisor.test.ts` and `helpIntents.test.ts` pass.
- [ ] Every chip in every flow leads somewhere (no dead end); `Назад` and `Почни од почеток` work from every node.
- [ ] Flow A with MKD / 300.000 / 12 мес. shows the same top bank and rate as the deposits list with MKD, 12 мес.,
      "Мој износ" 300.000, sorted by rate.
- [ ] Flow B shows the same order as the loans list with the same filters sorted by СВТ.
- [ ] `Спореди ги` opens the compare screen with exactly the recommended offers.
- [ ] Offline: the bot shows the error bubble with "Обиди се повторно"; with impossible answers it shows the relax chips.
- [ ] Tested in Expo Go on Android and iOS, on a small phone (scrolling, keyboard does not cover the amount input).
- [ ] No hard-coded strings or colours, no new library, no raw API names, files under ~200 lines.
- [ ] `docs/status/api.md` updated: done task, new interfaces (`recommendDeposits`, `recommendLoans`, `relaxHints`, `/help` route).

## 9. Demo line (≈ 20 s of the 4 minutes)
"Помош" → `Најди најдобар депозит` → MKD → 300.000 → Не → 12 мес. → Сеедно → Сите банки →
3 offers with "заработувате ≈ … ден." → `Спореди ги` → compare table. This is the jury's own example (rule 6).
