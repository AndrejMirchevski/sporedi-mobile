# Status: Lead

Written by the Lead agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T10 waiting for PR merge, next: T31 first APK build)

## Done
| Task | When | Notes |
|---|---|---|
| T10 UI kit | 2026-12-16 | 11 components in `src/ui/` + shared `StateMessage`. No Design spec: nbrm.mk look from the theme; Design may restyle. New theme tokens and `mk.ui` strings (approved by Andrej). Checked on a phone via a temporary showcase tab (removed). `tsc` + lint pass. |
| T02 Theme tokens | 2026-12-16 | Real colours from nbrm.mk CSS (list in design.md). New tokens: `primaryLight`, `accentDark`, `link`. Gold only for fills/icons/badges. |
| T01 Scaffold | 2026-12-15 | Template code removed, folders from CLAUDE.md §4 created, 4 placeholder tabs, QueryClientProvider, temporary theme values. Needs a quick Expo Go check of the 4 tabs. |

## Interfaces (what others can use from my area)
- `src/app/_layout.tsx`: `QueryClientProvider` (`retry: 1`) and a Stack with headers hidden. A comment marks where `CompareProvider` goes (T23).
- `src/app/(tabs)/_layout.tsx`: 4 tabs. Each tab file only renders `<XScreen />` from `src/features/<x>/`. Replace the placeholder screens in place (`DepositsScreen`, `LoansScreen`, `CompareScreen`, `MoreScreen`).
- `src/theme`: `import { colors, spacing, radius, typography, theme } from '@/theme'`. Colours come from nbrm.mk (T02). New tokens: `primaryLight`, `accentDark` (gold text only), `link`. Gold `accent` is for fills, icons and badges, never text.
- `src/i18n/mk.ts`: `mk` object for all UI strings; add your own sections, don't hard-code text.
- Path alias `@/` points to `src/`.
- **UI kit (T10)**, import each from `@/ui/<Name>` (named exports, props only, no data fetching):
  - `Screen({ title?, scroll?, onBack?, children })`: navy header + gold line, safe area, app background. `onBack` (e.g. `router.back`) adds a ← button (44px, label "Назад") on the left of the header; use it on detail screens. `scroll` wraps children in a padded ScrollView; leave it off when the screen has its own `FlatList`.
  - `Card({ children, onPress?, onLongPress?, selected?, accessibilityLabel? })`: white, padded (`spacing.lg`), children spaced `spacing.md`; gold border when `selected`. Tappable only if a handler is given.
  - `Chip({ label, tone?: 'default' | 'accent' | 'success' })`: non-tappable label. `success` = "Најдобра понуда".
  - `Select<T extends string | number>({ label, value: T | null, options: SelectOption<T>[], onChange(value: T | null), allowAll? })`: `SelectOption<T> = { id: T; label: string }`. Bottom-sheet modal; `allowAll` adds "Сите" which sends `null`. Has `flex: 1`, so put several in a row.
  - `SortBar<K extends string>({ options: SortOption<K>[], value: K, order: SortOrder, onChange(key: K, order: SortOrder) })`: `SortOption<K> = { key, label, defaultOrder }`. New chip → its `defaultOrder` (use `DEPOSIT_SORT_ORDERS[key]` / `LOAN_SORT_ORDERS[key]` from `@/lib/sort`); active chip → flips.
  - `BankAvatar({ name, size? = 44 })`: initials circle, colour fixed per name. Also exports `bankInitials(name)`.
  - `Button({ label, onPress, variant?: 'primary' | 'secondary', icon?, loading? })`: min height 44. `loading` shows a spinner and ignores taps. Use for "Повеќе за услугата".
  - `Loading()`, `ErrorState({ message, onRetry })` (pass `userMessage(error)`), `EmptyState({ message, onReset? })` ("Ресетирај филтри" button when `onReset`). All fill the space they get (`flex: 1`).
  - `UpdatedAt({ iso })`: "Ажурирано на 14.12.2026".
- Theme tokens added in T10: `onPrimary`, `primarySoft`, `successSoft`, `overlay`, `shadow`, `avatarPalette`. Strings: `mk.ui.*`.
- Installed: `@tanstack/react-query`, `@react-native-async-storage/async-storage`, `@expo/vector-icons`, ESLint (`npx expo lint`).

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
- Template folders `src/components`, `src/constants`, `src/hooks` and `src/global.css` are deleted. Do not import from them.
- `.claude/settings.json` now disables the Claude co-author line in commits and PRs.
