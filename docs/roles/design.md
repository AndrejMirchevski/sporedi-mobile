# Role brief: DESIGN, QA and presentation (works without Claude)

You're the one person on the team without an AI. Your work is what the jury sees and hears first:
how the app looks, how it reads in Macedonian, whether it works on real phones, and the 4-minute demo.
The four agents (Lead, API, Deposits, Loans) read your status file to get your specs, so write things down there.

## Your files
`src/theme/**` (values), `src/i18n/mk.ts` (texts), `README.md`, the slides, `docs/status/design.md`.
If editing code files is awkward, write the values in your status file and the Lead's agent types them in.

## Your task queue (in order)
1. **T02** theme: pick colours from www.nbrm.mk with a colour picker (navy header, gold accent, backgrounds, text).
   Write them in your status file or straight into `src/theme/colors.ts`.
2. **T10** UI kit spec: for each component in TASKS.md T10, one line on how it should look (sketch on paper, photo is fine).
3. **T11** strings: all UI texts in Macedonian, including the data disclaimer from sporedi.nbrm.mk.
4. Glossary texts for the More screen (T28): номинална каматна стапка, СВТ, девизна клаузула, депозит по видување. 1–2 plain sentences each.
5. **QA, all the time:** install every new APK / open every merge in Expo Go on Android **and** iPhone.
   Report bugs in your status file: what you did, what happened, which phone, screenshot.
6. **T30** README + the 4-minute demo (PLAN.md §4), backup screen recording.

## You receive
- From Lead: APK links and "new build ready" messages.

## You provide
- To Lead: theme values, UI kit spec. To everyone: texts, bug reports. To the jury: the demo.
