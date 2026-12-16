# Status: Lead

Written by the Lead agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T02 waiting for PR merge, next: T31 first APK build)

## Done
| Task | When | Notes |
|---|---|---|
| T02 Theme tokens | 2026-12-16 | Real colours from nbrm.mk CSS (list in design.md). New tokens: `primaryLight`, `accentDark`, `link`. Gold only for fills/icons/badges. |
| T01 Scaffold | 2026-12-15 | Template code removed, folders from CLAUDE.md §4 created, 4 placeholder tabs, QueryClientProvider, temporary theme values. Needs a quick Expo Go check of the 4 tabs. |

## Interfaces (what others can use from my area)
- `src/app/_layout.tsx`: `QueryClientProvider` (`retry: 1`) and a Stack with headers hidden. A comment marks where `CompareProvider` goes (T23).
- `src/app/(tabs)/_layout.tsx`: 4 tabs. Each tab file only renders `<XScreen />` from `src/features/<x>/`. Replace the placeholder screens in place (`DepositsScreen`, `LoansScreen`, `CompareScreen`, `MoreScreen`).
- `src/theme`: `import { colors, spacing, radius, typography, theme } from '@/theme'`. Colours come from nbrm.mk (T02). New tokens: `primaryLight`, `accentDark` (gold text only), `link`. Gold `accent` is for fills, icons and badges, never text.
- `src/i18n/mk.ts`: `mk` object for all UI strings; add your own sections, don't hard-code text.
- Path alias `@/` points to `src/`.
- Installed: `@tanstack/react-query`, `@react-native-async-storage/async-storage`, `@expo/vector-icons`, ESLint (`npx expo lint`).

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
- Template folders `src/components`, `src/constants`, `src/hooks` and `src/global.css` are deleted. Do not import from them.
- `.claude/settings.json` now disables the Claude co-author line in commits and PRs.
