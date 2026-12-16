# Team plan and devlog — Sporedi Mobile

5 people, 4 with Claude. The trick for working with AI in parallel:
**everyone owns separate folders**, and the shared contracts (types, theme, API) are written **first**.
Then four AIs can generate code at the same time without overwriting each other.

The official instructions say a **pre-built app may be brought** to the event (only team members may work on it).
So the plan is: build the MVP before Thursday, use the event for creative features and polish.

## 1. Roles and file ownership

| # | Role | Owns (only this person's AI edits these) | Uses Claude? |
|---|---|---|---|
| 1 | **Lead / integrator** (Andrej) | repo, `CLAUDE.md`, docs, `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `src/domain/types.ts`, `src/ui/**` (T10), `eas.json`/`app.json` + APK builds (T31), merges PRs | yes |
| 2 | **API & data + calculator** | `src/api/**`, `src/lib/format.ts`, `src/lib/sort.ts`, `src/lib/calc.ts`, `src/features/calculator/**`, `docs/api-samples/` | yes |
| 3 | **Deposits + compare** | `src/features/deposits/**`, `src/features/compare/**`, `src/store/compareSelection.tsx`, `src/app/(tabs)/index.tsx`, `src/app/(tabs)/compare.tsx`, `src/app/deposit/[id].tsx` | yes |
| 4 | **Loans + preferences + More** | `src/features/loans/**`, `src/features/more/**`, `src/store/preferences.ts`, `src/app/(tabs)/loans.tsx`, `src/app/(tabs)/more.tsx`, `src/app/loan/[id].tsx` | yes |
| 5 | **Design, QA & presentation** (no Claude) | `src/theme/**`, UI kit spec (Lead builds it), `src/i18n/mk.ts`, `README.md`, slides, testing on devices | no |

Why person 5 fits the role without Claude: design tokens, Macedonian copy, device testing on Android and iOS,
the README and the demo are all high-value and don't need an AI. They are also the "fresh eyes" reviewer of the UI.

Shared-file rule: need a change in someone else's file? **Ask the owner** under "Requests" in your `docs/status/<role>.md`.
Full details per person: `docs/roles/<role>.md`. Agent setup: `docs/roles/README.md`.

## 2. Git workflow

- `main` is always runnable. Nobody pushes directly to `main` except the lead.
- Branch per task: `feat/t14-deposits-screen`, `feat/t05-api-client`, `fix/loan-sort` …
- Small PRs, merged often (every 60–90 min while working together). The lead merges and tells the team to pull.
- Commit message: `feat(deposits): sort bar (T13)`.
- Before opening a PR: run the Definition of Done in `CLAUDE.md` §8.
- Merge conflict in a shared file → the owner resolves it, not the AI of someone else.

## 3. Devlog — the build plan

### Open questions — ask the organisers today (edukacija@nbrm.mk)
- [x] Judging phones: NBRM has several test phones (Android and iPhone) and installs the app as a package and trusts it, no store.
- [x] iOS: NBRM said in the online meeting their test iPhones have an Apple account and they can install the app and trust it as a source. No Mac or Apple account needed on our side.
- [ ] At registration Thursday, just confirm the format they want for iOS (the project or a build) and for Android (APK).
- [ ] Is there a rate limit on the API, and do the `SortBy` / paging params work on `loan` too?

### Tue 15 – Wed 16 Dec: build the MVP (phases 0–3 of TASKS.md)
- [ ] Everyone: laptop setup (Node, Git, VS Code, Claude Code), Expo Go on phone, read `CLAUDE.md` (10 min)
- [ ] API & data: Postman collection for all endpoints (POST and GET); save each response to `docs/api-samples/<endpoint>.json`
- [ ] Lead: GitHub repo, T01 scaffold, **T31 first APK build right away** (proves the build pipeline works before anything else)
- [ ] X: theme values from nbrm.mk (T02), strings (T11)
- [ ] Phases 1–2 in parallel (T05–T19), on mocks
- [ ] T20 real data. **Goal Wednesday evening: an APK with deposits + loans lists working on live data.**
- [ ] Everyone: one 30-min call Wednesday evening to see what works and agree on Thursday's tasks

### Thu 17 Dec — at NBRM, 08:30–17:00 (wifi provided, bring own equipment)
- 08:30 register, set up. Check the venue wifi works with `npx expo start` (else `--tunnel` or phone hotspot).
- Ask the mentors anything unclear about the data (e.g. what some fields mean). They're there for that.
- Morning: phase 4 in order: T23–T25 compare, T21–T22 calculator.
- Afternoon: T26 preferences, T27 best-offer badge, T28 More screen. Fix bugs X finds.
- 16:30 merge everything, **build an APK**, install on Android, test.
- End of day: lead writes 3 lines in the devlog below.

### Fri 18 Dec — deadline 12:00
- 09:00–10:00 bugs and polish only. **No new features.**
- **10:00 code freeze.** T29 review sweep, fix only the worst items.
- **10:30 final APK build** (the free build queue can be slow). Tag the commit `v1.0-final`; this is the code you hand to NBRM.
- 11:00–11:45 install on phones, test everything, rehearse the 4-minute demo twice.
- **12:00 app finalised and installed.** Jury evaluates until 14:30, then presentations.

## 4. Demo script — max 4 minutes (X drives the phone, lead talks)

1. **(20 s)** The problem: the website table is hard to read on a phone.
2. **(60 s)** Депозити, MKD, 12 months → sorted cards, best offer badge → tap → detail → calculator: "100.000 ден. → you earn X ден."
3. **(60 s)** Long-press 3 offers → Спореди → side by side, best values highlighted, the same amount compared across banks.
4. **(40 s)** Кредити → СВТ explained → monthly payment estimate. Favourite banks, filters remembered.
5. **(30 s)** It runs on **both** Android (installed APK) and iPhone. Own native UI, data from the NBRM API, no WebView.
6. **(30 s)** Code is clean and documented: one architecture slide (CLAUDE.md §3 diagram). Ready for NBRM to publish.

Backup: screen recording of the demo on a laptop, and the APK on a USB stick.

## 5. Devlog entries

| When | Who | Note |
|---|---|---|
| Tue 15 Dec | Andrej | CLAUDE.md, PLAN.md, TASKS.md, PROMPTS.md written; updated after the official instructions (pre-built app allowed, judged on NBRM phone, 4-min demo, GET endpoints) |
|  |  |  |
