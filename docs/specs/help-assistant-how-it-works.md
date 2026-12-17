# The help assistant ("Помош"): how it works and what it covers

This is the plain-language companion to `T37-help-advisor-spec.md`. It explains the idea, why it is built this way,
and shows, feature by feature, how the assistant covers everything a user can do in Sporedi Mobile.

---

## 1. The idea in one paragraph

The assistant looks like a chat, but the user answers by **tapping chips** (and typing an amount when asked).
It has three jobs: **explain** things in simple Macedonian, **take the user to the right screen**, and
**find the best offers for them** by asking a few questions and then reading today's real NBRM data.
It runs completely on the phone. It never invents numbers: every rate comes from the API,
every "you will earn / pay" figure comes from the same calculator code as the detail screens, and is marked **"Проценка"**.

## 2. Why it is not an AI chatbot

| Question | AI chatbot (ChatGPT, Claude …) | Our scripted assistant |
|---|---|---|
| Needs an API key in the app? | Yes. Anything in an APK can be extracted, and the rules forbid secrets. | No |
| Needs a server? | Yes, to hide the key. The rules forbid a backend. | No |
| Can it give a wrong rate? | Yes, models can make things up. Bad for a central bank's app. | No, it only shows API data |
| Works offline / on a weak network? | No | Explanations and navigation yes; offers use the cached data |
| Needs a new library? | Usually | No |
| Running cost for NBRM after the event | Per message | None |
| Works the same on Android and iOS | Depends | Yes, plain React Native |

So the assistant is "smart" in the way that matters here: it asks the right questions and does the
filtering, ranking and maths for the user, with real data.

## 3. What the user sees

```
 ┌─────────────────────────────────────────┐
 │  ← Помош                                │
 │                                         │
 │  🤖 Здраво! Како можам да помогнам?     │
 │                                         │
 │  [Најди најдобар депозит]               │
 │  [Најди најповолен кредит]              │
 │  [Објасни ми поим]  [Како да …?]        │
 │  [Спореди понуди]                       │
 │                                         │
 │                 Најди најдобар депозит 👤│
 │  🤖 Во која валута?                      │
 │  [МКД] [EUR] [USD] [← Назад]            │
 │                              МКД 👤      │
 │  🤖 Колку пари сакате да вложите?        │
 │  [50.000] [100.000] [300.000] [Друго…]  │
 │   …                                     │
 │  🤖 За 300.000 ден. на 12 месеци         │
 │     најдобри се:                         │
 │   ┌───────────────────────────────┐     │
 │   │ Банка А        3,40%          │     │
 │   │ заработувате ≈ 10.200,00 ден. │     │
 │   │ Проценка · Ажурирано 17.12.   │     │
 │   │                    [Отвори]   │     │
 │   └───────────────────────────────┘     │
 │   (+ 2 more banks)                      │
 │   ⚠ Проверете ги условите кај банката.  │
 │  [Спореди ги] [Прикажи ги сите]         │
 │  [Промени износ] [Почни од почеток]     │
 └─────────────────────────────────────────┘
```
(Numbers above are only an illustration.)

## 4. How it works inside (simple version)

```
 User taps a chip
       │
       ▼
 useHelpChat (state machine)  ── remembers the answers so far (currency, amount, term …)
       │                         and which question comes next, from flows.ts
       │
       ├── explanation?  → shows a text from mk.ts (the same texts as the Поимник)
       ├── navigation?   → router.push('/loans'), '/filters/deposits', '/compare' …
       └── "find best"?  → useAdvisorResult
                               │ asks for data with the existing hooks (useDeposits / useLoans)
                               │ → same cache as the lists, no extra network work
                               ▼
                           src/lib/advisor.ts (pure functions, unit tested)
                               │ 1. keep offers that fit the answers
                               │ 2. rank them (deposits: highest rate; loans: lowest СВТ)
                               │ 3. one offer per bank, top 3
                               │ 4. add the estimate with src/lib/calc.ts
                               ▼
                           result cards + "Спореди ги" (fills the compare selection)
```

- **`flows.ts`** is the script: a list of "nodes". Each node has the bot's sentence and the chips under it, and every chip says
  what happens next. Adding a new question or explanation means adding one object.
- **`useHelpChat`** walks through the nodes and keeps the conversation on screen. `Назад` goes one step back,
  `Почни од почеток` clears everything. Nothing is saved when the screen closes.
- **`advisor.ts`** does the thinking. It is plain TypeScript, so it is tested like `sort.ts` and `calc.ts`.
- If nothing fits ("no bank gives 5 years for EUR in that amount"), the bot does not just say "no results":
  it checks which single answer is too strict and offers chips like `Пробај без избор на банка` or `Пробај 24 месеци`.

## 5. How it decides the "best option"

**Deposit:**
1. Same currency as the user chose.
2. The bank's minimum amount is not above the user's amount.
3. The term is the one the user chose (or "by sight" if they need the money any time, or any term up to a maximum if they said "Не знам").
4. Rate type and banks, only if the user chose them.
5. Highest nominal rate first. The card shows "заработувате ≈ X ден." for that amount and term.

**Loan:**
1. The loan type the user needs (housing, consumer …) and the currency.
2. The bank lends at least the amount needed, for at least the term needed.
3. The user's choices on rate type, currency clause, secured loan and where the salary is paid.
4. **Lowest СВТ first**, because СВТ includes the fees and shows the real cost. The bot says so in one line,
   so the user also learns why. Offers without a СВТ go last.
5. The card shows "месечна рата ≈ X", "вкупно враќате ≈ Y", calculated like the loan calculator.

Only the best offer of each bank is shown in the top 3, so the user sees three different banks to compare.

## 6. Coverage: everything the app can do, and how the assistant covers it

Legend: **Explain** = it can say what it is. **Go** = it opens the screen. **Do** = it does it for the user.

### Deposits tab
| What the app can do | How the assistant covers it |
|---|---|
| Filter by currency | Explain + Go ("Како да филтрирам депозити?"); Do: flow A asks the currency |
| Filter by term (incl. "по видување") | Explain (Рок, Депозит по видување) + Go; Do: flow A steps 3–4 |
| Filter by rate type | Explain (Фиксна / променлива) + Go; Do: flow A step 5 |
| Choose several banks | Explain + Go; Do: flow A step 6 (all / favourites / pick) |
| "Повеќе филтри": term range, my amount, minimum rate | Explain + Go (`/filters/deposits`); Do: the amount question and "Не знам" term range |
| Sort by rate, bank, amount, term | Explain + Go; Do: results are already sorted by the best rate |
| "Најдобра понуда" badge | Explain ("Што значи Најдобра понуда?") |
| Pull to refresh, "Ажурирано на" | Explain ("Од каде се податоците?"); every result card shows the date |

### Loans tab
| What the app can do | How the assistant covers it |
|---|---|
| Filter by loan type, income type, currency, rate type, term | Explain + Go; Do: flow B asks each one |
| Secured / unsecured | Explain (Обезбеден кредит); Do: flow B step 7 |
| Choose several banks | Do: flow B step 8 |
| "Повеќе филтри": term range, amount needed, maximum СВТ | Explain + Go (`/filters/loans`); Do: amount needed, ranking by СВТ |
| Sort by rate, СВТ, amount, term | Explain + Go; Do: results sorted by СВТ |
| Currency clause (девизна клаузула) | Explain; Do: flow B asks whether it is acceptable |

### Offer detail
| What the app can do | How the assistant covers it |
|---|---|
| See all fields of an offer | Go: `Отвори` on every result card |
| Calculator (earnings / monthly payment) | Do: every result already shows the estimate; Explain + Go to the calculator |
| Link to the bank's page | Explain ("Како да одам на страницата на банката?"); Go: via the detail screen |

### Compare tab
| What the app can do | How the assistant covers it |
|---|---|
| Select up to 3 offers (long press), not mixing deposits and loans | Explain ("Како да споредам понуди?") |
| Compare side by side, compare calculator | Do: `Спореди ги` puts the 3 recommended offers in the comparison and opens it; Go: `Имам веќе избрано` |

### Remembered settings
| What the app can do | How the assistant covers it |
|---|---|
| Last filters and sort remembered | Explain |
| Favourite banks | Do: "Само омилените" in the bank step (when favourites exist) |

### More tab
| What the app can do | How the assistant covers it |
|---|---|
| Што е депозит, а што кредит? | Explain (same text and examples) |
| Поимник (7 terms) | Explain: every term is a chip in "Објасни ми поим" |
| Tutorial | Go: `Отвори водич` |
| About / disclaimer / data source | Explain ("Дали податоците се точни?", "Од каде се податоците?"); the disclaimer is under every recommendation |

### Planned features (covered once they exist)
| Task | How the assistant will cover it |
|---|---|
| T38 Home screen | "Помош" quick action opens the assistant |
| T33 growth chart | `Покажи раст` chip after a deposit result |
| T34 find a branch | `Најди филијала` chip on a result card |
| T35 languages | Texts come from the language hook, so the assistant switches language too |
| T36 exchange rates | "Колку е еврото?" → explanation + `Отвори курсна листа` |

## 7. What it deliberately does NOT do

- It does not give financial advice. It says "these offers match what you told me", with the disclaimer, and never "you should take this loan".
- It does not store the conversation or any personal data.
- It does not answer questions outside the app's topic. Unknown text (in the optional text box) → "Не разбрав" + the main menu.
- It does not apply for a loan or open a deposit. It sends the user to the bank's page through the detail screen.

## 8. Who builds what

- **API agent:** `advisor.ts` + tests, the help screen, flows, texts. Most of it is new files, so there are no merge conflicts.
- **Deposits:** a small `replaceWith()` in the compare selection store (today `toggle` cannot add 3 offers in one go),
  and later an optional "open the list with these filters" preset.
- **Loans:** wire the "Помош" row in More (and the same optional preset for loans).
- **Lead:** approve the new files and route. No new library, no change to shared types or theme.
- **Design:** review the texts and the bubble look; check it on the jury phone.

## 9. Why the jury should like it

- It answers the organisers' example directly: "the user picks which banks to compare", but the app helps them pick.
- It makes the app usable for people who don't know what СВТ or a currency clause is, which is NBRM's goal for citizens.
- It is honest: real data, estimates labelled, disclaimer shown.
- Demo in about 20 seconds: Помош → Најди најдобар депозит → МКД → 300.000 → 12 мес. → 3 offers → Спореди ги.
