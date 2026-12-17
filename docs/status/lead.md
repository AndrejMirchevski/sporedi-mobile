# Status: Lead

Written by the Lead agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- (nothing; T33 done on `feat/t33-growth-chart`, waiting for the phone check and PR)

## Done
| Task | When | Notes |
|---|---|---|
| UI for T32 | 2026-12-17 | Added at Andrej's request, for the "Повеќе филтри" pages: `src/ui/FormScreen.tsx` (page with scrolling fields and a fixed footer for buttons; `KeyboardAvoidingView` padding on iOS only), `src/ui/MoreFiltersButton.tsx` (full-width field with a count badge), `NumberField` restyled like `Select` (white field, theme border, same radius, min height 44) with new props `decimal`, `placeholder`, `suffix` (unit inside the field) and `onCard` (keeps the grey fill on the white calculator cards: added to the 3 calculator call sites), plus `parseDecimal`; `currencyLabel(code)` added to `src/lib/format.ts` ("ден.", "€"; the filter pages get the list's currency as a route param), and `AdvancedFiltersProvider` around the Stack in `src/app/_layout.tsx` (store in `src/store/advancedFilters.tsx`). Replaced a first Modal-sheet version (`FilterSheet`, deleted). `tsc`, lint, tests pass. Not yet checked on a phone. |
| NumberField to UI kit (with T25) | 2026-12-17 | Moved `NumberField` + `parseDigits` from `src/features/calculator/components/` to `src/ui/NumberField.tsx` (`git mv`, no code change), because the compare calculator (features/compare) needs it and features must not import each other. `DepositCalculator` and `LoanCalculator` now import it from `@/ui/NumberField`. `tsc`, lint and tests pass. Not yet checked on a phone. |
| Card selected style | 2026-12-17 | `Card selected`: 3px `primaryLight` border (always reserved as a transparent 3px border, so selecting never shifts content), `selectedBg` tint (new theme token `#EAF1FB`, approved by Andrej), and a 28px check badge (filled `primaryLight` circle, white `checkmark`, label `mk.card.selected` "Избрано") at the bottom-right, 8px from the edges. The old gold border is gone; unselected cards lose the faint 2px `border` outline. `tsc` + lint pass. Not yet checked on a phone. |
| T24 CompareBar | 2026-12-17 | New `src/ui/CompareBar.tsx` (added in T24 at Andrej's request): `CompareBar({ count, onPress })`, navy bar with gold top line, "Избрани 2/3 · Спореди", hidden when `count` is 0. Used under both offer lists. |
| T23 CompareProvider | 2026-12-17 | Added `CompareProvider` around the Stack in `src/app/_layout.tsx`, together with Deposits' T23 (Andrej holds both roles). `tsc` + lint pass. |
| T31 Installable APK | 2026-12-17 | First `preview` APK built with EAS and tested by Andrej on Android: installs from the EAS link, runs without a dev server, real data on both tabs, detail screens and bank links work, error state shows with wifi off. Config:  `eas.json` (profiles `preview` = APK, `production`), `app.json`: `android.package` and `ios.bundleIdentifier` = `mk.nbrm.sporedi.hackathon`, adaptive icon and splash background = theme navy `#002F6A`, `web` block removed. Icon and splash images are still the Expo template's (needs the NBRM logo from Design). Not yet tested on iOS. Keep the last good `.apk` on a laptop and a USB stick. |
| T10 UI kit | 2026-12-16 | 11 components in `src/ui/` + shared `StateMessage`. No Design spec: nbrm.mk look from the theme; Design may restyle. New theme tokens and `mk.ui` strings (approved by Andrej). Checked on a phone via a temporary showcase tab (removed). `tsc` + lint pass. |
| T02 Theme tokens | 2026-12-16 | Real colours from nbrm.mk CSS (list in design.md). New tokens: `primaryLight`, `accentDark`, `link`. Gold only for fills/icons/badges. |
| T01 Scaffold | 2026-12-15 | Template code removed, folders from CLAUDE.md §4 created, 4 placeholder tabs, QueryClientProvider, temporary theme values. Needs a quick Expo Go check of the 4 tabs. |

## Interfaces (what others can use from my area)
- `NumberField({ label, value, onChange, decimal? })`, `parseDigits(text): number` and `parseDecimal(text): number` in `@/ui/NumberField`: digits-only input with a numeric keyboard (moved here from the calculator feature, T25); `decimal` also allows one `,` or `.`.
- `FormScreen({ title, onBack, footer, children })` in `@/ui/FormScreen`: full page for input fields (scrolls, fixed footer for the buttons); `MoreFiltersButton({ count, onPress })` in `@/ui/MoreFiltersButton` (T32).
- `src/store/advancedFilters.tsx`: `AdvancedFiltersProvider` (in `_layout.tsx`) and `useAdvancedFilters(): { deposit, setDeposit, loan, setLoan }`; the values of the "Повеќе филтри" pages (T32).
- `CompareBar({ count, onPress })` in `@/ui/CompareBar`: bar under an offers list for the compare selection (T24).
- `src/app/_layout.tsx`: `QueryClientProvider` (`retry: 1`) and a Stack with headers hidden. `CompareProvider` (from `@/store/compareSelection`) wraps the Stack.
- `src/app/(tabs)/_layout.tsx`: 4 tabs. Each tab file only renders `<XScreen />` from `src/features/<x>/`. Replace the placeholder screens in place (`DepositsScreen`, `LoansScreen`, `CompareScreen`, `MoreScreen`).
- `src/theme`: `import { colors, spacing, radius, typography, theme } from '@/theme'`. Colours come from nbrm.mk (T02). New tokens: `primaryLight`, `accentDark` (gold text only), `link`. Gold `accent` is for fills, icons and badges, never text.
- `src/i18n/mk.ts`: `mk` object for all UI strings; add your own sections, don't hard-code text.
- Path alias `@/` points to `src/`.
- **UI kit (T10)**, import each from `@/ui/<Name>` (named exports, props only, no data fetching):
  - `Screen({ title?, scroll?, onBack?, footer?, children })`: navy header + gold line, safe area, app background. `onBack` (e.g. `router.back`) adds a ← button (44px, label "Назад") on the left of the header; use it on detail screens. `scroll` wraps children in a padded ScrollView; leave it off when the screen has its own `FlatList`.
  - `Card({ children, onPress?, onLongPress?, selected?, accessibilityLabel? })`: white, padded (`spacing.lg`), children spaced `spacing.md`; gold border when `selected`. Tappable only if a handler is given.
  - `Chip({ label, tone?: 'default' | 'accent' | 'success' })`: non-tappable label. `success` = "Најдобра понуда".
  - `Select<T extends string | number>({ label, value: T | null, options: SelectOption<T>[], onChange(value: T | null), allowAll? })`: `SelectOption<T> = { id: T; label: string }`. Bottom-sheet modal; `allowAll` adds "Сите" which sends `null`. Has `flex: 1`, so put several in a row.
  - `SortBar<K extends string>({ options: SortOption<K>[], value: K, order: SortOrder, onChange(key: K, order: SortOrder) })`: `SortOption<K> = { key, label, defaultOrder }`. New chip → its `defaultOrder` (use `DEPOSIT_SORT_ORDERS[key]` / `LOAN_SORT_ORDERS[key]` from `@/lib/sort`); active chip → flips.
  - `BankAvatar({ name, size? = 44 })`: initials circle, colour fixed per name. Also exports `bankInitials(name)`.
  - `Button({ label, onPress, variant?: 'primary' | 'secondary', icon?, loading? })`: min height 44. `loading` shows a spinner and ignores taps. Use for "Повеќе за услугата".
  - `Loading()`, `ErrorState({ message, onRetry })` (pass `userMessage(error)`), `EmptyState({ message, onReset? })` ("Ресетирај филтри" button when `onReset`). All fill the space they get (`flex: 1`).
  - `DetailRow({ label, value, hint? })`: one "label … value" line of a detail screen (value column wider, no mid-word hyphenation on Android); `hint` is a small explanation under it. Moved here from `features/deposits` (used by both detail screens).
  - `Screen footer`: fixed bar under the scroll area, padded by the bottom safe-area inset (above the Android nav bar / iPhone home indicator). Detail screens put the "Повеќе за услугата" button and its note there.
  - `CollapsibleText({ text, maxLines? = 4 })`: long text cut to `maxLines` with "Прикажи повеќе" / "Прикажи помалку"; used for "Други информации".
  - `UpdatedAt({ iso })`: "Ажурирано на 14.12.2026".
- Theme tokens added in T10: `onPrimary`, `primarySoft`, `successSoft`, `overlay`, `shadow`, `avatarPalette`. Strings: `mk.ui.*`.
- Installed: `@tanstack/react-query`, `@react-native-async-storage/async-storage`, `@expo/vector-icons`, ESLint (`npx expo lint`).

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
- Template folders `src/components`, `src/constants`, `src/hooks` and `src/global.css` are deleted. Do not import from them.
- `.claude/settings.json` now disables the Claude co-author line in commits and PRs.
