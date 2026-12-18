# DESIGN.md - Sporedi Mobile

The design system for the app, in plain words. Code in `src/theme/` is the implementation of this file.
If the two disagree, fix whichever is wrong on purpose, then update both.

Status: **Applied** (2026-12-17). Every screen and shared component uses the tokens below.

## 1. Context

- Product: a native mobile app (Android + iOS, Expo / React Native) for comparing loan and deposit rates
  from banks in North Macedonia, published by the national bank (NBRM).
- Audience: ordinary citizens on a phone, often older, reading Macedonian. Not finance experts.
- Primary action: find the best rate for my situation, then open the bank's page.
- Adjectives: **trustworthy, plain, precise, calm.**
  - trustworthy -> navy and gold from nbrm.mk, no decoration that looks like marketing.
  - plain -> one font family, three weights, flat surfaces, short labels.
  - precise -> tabular numbers, aligned columns, small radii, 1px edges.
  - calm -> short, functional motion only; nothing moves unless the user did something.
- Single-minded impression: *an official tool you can trust, that is easy to read.*
- Avoid: fintech-startup look (glowing gradients, glass, animated counters, giant rounded cards).
- Mode: light only (`app.json` `userInterfaceStyle: "light"`). Density: balanced.

## 2. Color

Source: `src/theme/colors.ts`. The nbrm.mk theme stays: **navy and gold on a bright background with
white surfaces and dark text.** White text appears only on navy: the header, primary buttons, the
selected sort chip, the compare bar and badges. Brand values (`primary`, `accent`) are unchanged; the
overhaul only adjusted tints and neutrals so every pair passes WCAG AA.

### Roles

| Token | Hex | Role |
|---|---|---|
| `primary` | #002F6A | NBRM navy. Active tab, primary button, selected chip, rates, compare bar. |
| `primaryDark` | #012452 | Headings on light surfaces; header gradient start; text on gold. |
| `primaryMid` | #0A3F86 | Header gradient end. |
| `primaryLight` | #1152AF | Focus ring. |
| `accent` | #D1AC66 | NBRM gold. Only two uses: the line under the header and the best-offer chip fill. **Never text or a chart bar on light.** |
| `accentLight` | #EBD3A0 | Highlight in the gold header line. |
| `accentDark` | #856628 | Gold for text, icons and bars on light surfaces: best values in the compare table, the best bar, loan interest. |
| `accentSoft` | #F8F0DF | Pale gold fill behind the best value in comparisons. |
| `background` | #F0F3F8 | Screen background. |
| `surface` | #FFFFFF | Cards, sheets, inputs, list groups. |
| `text` | #1A2342 | Body text. |
| `textMuted` | #596275 | Secondary text, captions, units, inactive tabs. |
| `border` | #DCE2EB | Card edges, separators, tab bar and footer top edge. |
| `borderStrong` | #7D879A | Input, select and filter-field outlines (3:1). |
| `link` | #1152AF | Text links. |
| `success` / `successSoft` | #2E7D32 / #EEF7EF | Rising exchange rates. |
| `danger` | #C62828 | Errors, falling exchange rates. |
| `onPrimary` / `onPrimaryMuted` | #FFFFFF / white 78% | Text on navy. |
| `onPrimarySoft` | white 14% | Separators on navy. |
| `primarySoft` | #E3EAF5 | Fact chip fill; pressed state of white rows; bar track. |
| `selectedBg` | #EAF1FB | Card selected for comparison. |
| `skeleton` | #E4E9F1 | Loading placeholders. |
| `accentTint` / `accentClear` | gold at 32% / 0% | The one-off shimmer band over the big Home buttons (`gradients.shimmer`). Decoration only, never behind text it must keep readable. |
| `accentLightClear` | light gold at 0% | With `accentLight`, the glint over the gold best chip (`gradients.glint`). Navy text stays above 7:1 on it. |
| `overlay` | navy 50% | Backdrop behind sheets. |
| `shadow` | #012452 | Shadow tint (navy, never black). |
| `avatarPalette` | 6 colors | Bank avatar fills behind white initials. |

Distribution: about 70% neutral, 25% navy, 5% gold. **Gold means "best".** Apart from the header line, a
gold thing on screen is the best offer for the current filters.

### Measured contrast (WCAG 2.x, all pass)

| Pair | Ratio | Needs |
|---|---|---|
| `text` on `background` / `surface` / `selectedBg` / `accentSoft` | 13.85 / 15.41 / 13.55 / 13.59 | 4.5 |
| `textMuted` on `background` / `surface` / `primarySoft` / `selectedBg` | 5.51 / 6.12 / 5.06 / 5.39 | 4.5 |
| `link` on `surface` / `background` | 7.37 / 6.63 | 4.5 |
| `primary` on `surface` / `primarySoft` | 13.01 / 10.75 | 4.5 |
| `primaryDark` on `accent` (best chip) | 7.13 | 4.5 |
| `accentDark` on `surface` / `background` / `accentSoft` | 5.35 / 4.81 / 4.71 | 4.5 |
| `success` / `danger` on `surface` | 5.13 / 5.62 | 4.5 |
| `borderStrong` on `surface` / `background` | 3.62 / 3.25 | 3 (UI edge) |
| white on `primary` / `primaryDark` / `primaryMid` | 13.01 / 15.27 / 10.15 | 4.5 |
| white on each `avatarPalette` color | 4.84 to 13.01 | 4.5 |

`border` (1.30 on white) is decorative: it outlines cards that are already readable by their content.
Anything the user must find to operate (inputs, selects) uses `borderStrong`.

## 3. Typography

Family: the **platform system font** (San Francisco on iOS, Roboto on Android). Full Cyrillic, no
bundle cost, feels native. No custom fonts.

Weights: **400, 600, 700.** Numbers that are compared use `fontVariant: ['tabular-nums']`
(`value`, `rate`, `hero` have it built in).

| Token | Size / line height | Weight | Tracking | Use |
|---|---|---|---|---|
| `overline` | 12 / 16 | 600 | +0.4, caps | Offer count, More section headings, hero rate label. |
| `caption` | 13 / 18 | 400 | 0 | Meta, units, helper text. |
| `captionStrong` | 13 / 18 | 600 | 0 | Chip and sort labels, badge numbers. |
| `tabLabel` | 12 / 16 | 600 | 0 | Tab bar labels (five fit on a 320px phone). |
| `body` | 15 / 22 | 400 | 0 | Body text. Minimum size for reading. |
| `bodyStrong` | 15 / 22 | 600 | 0 | Row labels, button labels, select values. |
| `value` | 15 / 22 | 600 | 0, tabular | A number in a row or table. |
| `subtitle` | 17 / 24 | 600 | 0 | Bank names, card titles, section headings. |
| `title` | 22 / 28 | 700 | -0.2 | Sheet titles, the Home tagline. |
| `display` | 28 / 34 | 700 | -0.3 | Large screen title in the header. One per screen. |
| `rate` | 28 / 32 | 700 | -0.3, tabular | The rate on an offer card. |
| `hero` | 40 / 44 | 700 | -0.6, tabular | The rate on a detail screen. One per screen. |

Rules:
- Components use these tokens as they are. **No `fontWeight` literals in components**; add a token instead.
- Sentence case everywhere. Caps only in `overline`.

## 4. Spacing and layout

Base unit **4px**, main rhythm **8px**: `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `xxl` 32, `xxxl` 48.

- Tight inside, loose between.
- Screen side padding is `lg` (16), set once by `Screen` (scroll) or the list's content style.
  Screens inside `Screen scroll` do not add their own padding.
- Touch targets at least 44 x 44 (`hitSlop` where the visual is smaller, e.g. 36px sort chips).
- Numbers right-aligned in rows and tables, labels left-aligned.

## 5. Shape: radius, edges, shadow

| Token | px | Use |
|---|---|---|
| `radius.sm` | 4 | Fact chips, the best chip, bar ends, skeleton lines. |
| `radius.md` | 8 | Controls: buttons, inputs, selects, sort and choice chips, help answers. |
| `radius.lg` | 12 | Containers: cards, hero, list groups, compare table, sheets (top), compare bar. |

- Circles only for things that are round by nature (bank avatars, badges, the check mark): `size / 2`.
- Static fact chips (not tappable) use `sm`; anything tappable uses `md`, so shape tells them apart.

**Edges in flow, shadow only when floating.**
- Cards, list groups, the hero and the compare table get a **1px `border`** edge and no shadow.
  Inputs, selects and the "more filters" field get a 1px `borderStrong` outline.
- The tab bar and screen footers get a 1px top `border`, not a shadow.
- Only `shadows.floating` exists (navy, opacity 0.12, radius 16, y 4, elevation 8), used by bottom
  sheets and the compare bar.
- Fills are flat. Gradients are static and allowed only in the header (`gradients.navy`, also used by
  the Home hero block) and the gold line under it (`gradients.gold`). `gradients.shimmer` is not a fill:
  it is the band that crosses the big Home buttons once after the launch intro. No drifting gradients, sheen or
  glass. No cards inside cards: results inside a
  card are separated by hairlines.

## 6. Motion

All durations between **150 and 250 ms** (`motion.fast` 150, `base` 200, `slow` 250), except the
tab change (`page` 300, a full-width slide needs it to read as smooth) and the Home launch intro below,
which plays once per app launch.

- Easing: enter `Easing.out(Easing.cubic)`, move `Easing.inOut(Easing.cubic)`.
- Animate only `opacity` and `transform`. Chart bars are full-size and slide in with `translateX` /
  `translateY` inside a clipped track.
- Press: `PressableScale` scales to **0.98** in `fast` (opacity 0.8 with reduce motion). Plain
  `Pressable` rows and options show a pressed fill (`primarySoft`) instead.
- Lists have **no entrance animation** and no stagger. State messages fade in (`slow`); the compare
  bar fades in (`base`) and out (`fast`); help bubbles fade in (`base`).
- Numbers appear at their final value, with one exception: the big rate on a detail screen
  (`OfferHero`, via `CountUpText`) counts up from 0 in `countUp` 800 ms, ease-out. Screen readers hear
  the final value; reduce motion shows it at once. List cards never count up.
- Sheets: the backdrop fades, the sheet slides up (`slow`).
- Tabs (`TabBar`): a `primarySoft` box (radius `md`) sits behind the open tab and slides to the new one
  (`page` 300 ms, in-out cubic). The pages move with it like a strip: the open page slides a full screen
  width out while the next slides in from the side of its tab, no fade (two pages are never seen on top
  of each other), on the native driver. Tabs a change skips over stay off screen. Every tab is built at
  launch (`lazy: false`) so no list is built mid-slide. Reduce motion: no slide, the box jumps.
- **Home launch intro** (once per launch, `HomeIntroLayer` + `IntroCurtain`): the logo rests in the
  middle of a full solid-navy screen (the splash colour) for `introHold` 300 ms, then for `introMove`
  700 ms (in-out cubic) the navy panel slides up until its gold edge meets the hero's while the logo
  shrinks from 1.3x into its place; the curtain then fades (`slow`) over the identical hero. Covers the
  tab bar; waits until Home is really on screen (not under the first-run tutorial); gives up and fades
  after 2 s if Home never shows.
- After the intro, once: a pale gold band sweeps across each big Home button (`Shimmer`, `shimmer`
  900 ms) and the icon in its navy badge turns once with a small pop to 1.15x (`iconSpin` 600 ms).
  Both buttons together, no stagger.
- Best chip (`BestChip`): each time its page comes into view, a light-gold glint (`Shimmer tone="glint"`,
  `shimmer` 900 ms) crosses the gold chip once, after `page` so it plays once the slide has finished.
  Nothing loops.
- The only loop: the skeleton opacity pulse (`motion.pulse` 800 ms each way, down to 0.55), stopped
  when data arrives and skipped with reduce motion.
- Every animation is skipped when the OS "reduce motion" setting is on (the intro, shimmer and spin too).

### Flourishes (each one switchable)

Small extras, each with its own switch in `src/theme/flourishes.ts`. Set one to `false` and the app is exactly
as it was before it; every line of its code is tagged `FLOURISH(<name>)` for removal (`grep -rn "FLOURISH(name)" src`).

| Switch | What it does | Timing |
|---|---|---|
| `coinFlip` | Home intro: the coin half of the logo flips once (3D `rotateY`) before the logo slides up; the rest pauses for it. | `coinFlip` 700 |
| `goldLineDraw` | Home intro: the panel has no gold line; the hero's line grows from the centre (`scaleX`) once the intro ends. | `lineDraw` 450 |
| `coinRefresh` | Pull-to-refresh on Home and the deposit and loan lists: the stock spinner is made invisible and the gold coin (`Coin`) turns at the top while refreshing. Loops only while refreshing. | `coinTurn` 900 a turn |
| `sortGlide` | Offer cards glide to their new places when the sort or filters change (`LinearTransition` on the list). | `page` 300 |
| `compareFly` | Adding an offer to the comparison: its bank logo arcs from the finger into the compare bar (`useCompareFlight`), then the bar's counter pops. | `fly` 550, pop `popScale` 1.15 |
| `calcFlash` | A calculator result washes pale gold (`accentSoft`) when its value changes. | `flash` 600 |
| `tabBounce` | The icon of a newly opened tab pops once as the tab bar's box lands. | `fast` + `base` |
| `haptics` | Light vibration ticks (`expo-haptics`, `src/ui/haptics.ts`): tab change, sort change, removing from the comparison; a light impact when adding. Not on the web. | none |

## 7. Components and states

- **Buttons** (`Button`): primary = flat `primary` fill + white label; secondary = white + 1px `primary`
  outline. Height 48, radius `md`, label `bodyStrong`.
- **Every pressable:** pressed = scale or pressed fill; focused = 2px `primaryLight` outline, 2px offset
  (`focusRing` in `PressableScale`, also used by `Select`); selected = `primary` fill with white text
  (chips) or `selectedBg` + navy edge + check badge (cards).
- **Selects and number fields:** label above (`caption`, `textMuted`, wraps to 2 lines), value in
  `bodyStrong`, 1px `borderStrong` outline, radius `md`.
- **Offer cards:** bank avatar + name (`subtitle`), rate (`rate`), the best chip first, then up to three
  fact chips (loans add "девизна клаузула" when it applies), and one amount line. The data date is shown
  **once** above the list, next to the offer count, not on every card.
- **Best mark:** `BestChip` (a `Chip tone="best"` with the glint): gold fill, navy text, `ribbon-outline`. Deposits say
  "Најдобра понуда"; loans say **"Најниска СВТ"**, because that is what they are ranked by.
  In comparisons the best value gets `accentSoft` + `accentDark` and a ribbon icon.
- **Compare screen** (any number of offers): a two-part switch at the top (`ViewToggle`: 1px `borderStrong`
  outline, radius `md`, the chosen half `primary` with white text) picks the view. **Една табела**: fixed label
  column, one column per bank, columns scroll sideways and snap; a thin scrollbar (`CompareScrollbar`: 4px
  `border` track, 6px `primary` thumb, radius `sm`, 44px touch area) is pinned on a white strip with a 1px top
  `border` just above the tab bar, under the bank columns, with "Банки 1–2 од 5" in the label column.
  **По банки**: banks as rows (`BankRowsTable`), key numbers first (sortable headers, arrow on the active one),
  facts equal for all offers in one "Исто кај сите" line, the rest in tables of at most three columns.
- **List groups** (`ListGroup`): one white surface with hairline separators, outline icons, chevron
  (or `open-outline` for rows that leave the app). Used on Home and More instead of tile grids and
  stacks of cards.
- **Home** has no header bar. Top to bottom: a short navy hero block (`HomeHero`: `gradients.navy`
  top to bottom, the large NBRM logo and the tagline centred, ending in the gold line), then on the
  bright background two big white buttons stacked, Депозити then Кредити (`HomeLink`: icon badge,
  `title` text, one-line hint, chevron), centred in the space left, then a `ListGroup` of the other
  shortcuts and the "data from N banks · updated" line at the bottom. No offer highlights on Home.
  On launch it plays the intro described in section 6.
- **Tab bar** (`TabBar`): white, 1px top `border`, five tabs with a 24px icon over a `tabLabel`; the
  open tab has a filled navy icon and label on a sliding `primarySoft` box.
- **Loading:** skeleton cards shaped like offer cards. No spinners for whole screens.
- **Empty:** plain icon, one line, one secondary button (reset filters, or open deposits on Compare).
- **Error:** icon by cause (`cloud-offline-outline` no connection, `time-outline` timeout,
  `warning-outline` server), plain message, "Обидете се повторно". Never a raw error code.
- **Sheets** (`Sheet`): fade backdrop, sheet slides up, `title` + 44px close button, `floating` shadow,
  safe-area bottom padding. No drag handle (it cannot be dragged, so it is not drawn).
- **Destructive actions** ask first (clearing the comparison uses a native confirm dialog).
- **Copy:** formal register (Вие) everywhere: "Обидете се повторно", "Ресетирајте ги филтрите".

## 8. Iconography

- Ionicons only. **Outline** by default; **filled** only for the active tab.
- Sizes: 14-16 next to captions, 20 in buttons and fields, 22-24 in rows, the tab bar and the header.
- Icon color follows the text next to it.
- Icon-only buttons have an `accessibilityLabel` and a 44 x 44 target.

## 9. Accessibility

- Contrast: AA everywhere (section 2).
- Body text at least 15px; OS font scaling respected.
- Every pressable has `accessibilityRole` and a label that makes sense read alone; offer cards also
  read out the best mark.
- Meaning never by color alone: best has a word and an icon; rate changes have ▲ / ▼.
- Reduce motion respected (section 6). Keyboard / switch focus is visible.

## 10. Implementation map

| Topic | File |
|---|---|
| Colors, gradients | `src/theme/colors.ts` |
| Spacing, radius, border width | `src/theme/spacing.ts` |
| Type scale | `src/theme/typography.ts` |
| Shadow | `src/theme/shadows.ts` |
| Motion | `src/theme/motion.ts` |
| Press feedback, focus ring | `src/ui/PressableScale.tsx` |
| Bottom sheet | `src/ui/Sheet.tsx` |
| Grouped rows | `src/ui/ListGroup.tsx` |
| Tab bar | `src/ui/TabBar.tsx` |
| Flourish switches | `src/theme/flourishes.ts` |
| Shimmer band, best chip, count-up | `src/ui/Shimmer.tsx`, `src/ui/BestChip.tsx`, `src/ui/CountUpText.tsx` |
| Home launch intro | `src/features/home/intro/` |

## Changelog

- 2026-12-17: First version. Colors extracted unchanged, contrast measured, target system defined.
- 2026-12-17: Applied. Neutrals and tints retuned for AA (`textMuted`, `border`, `link`, `successSoft`,
  new `borderStrong`, `accentDark` darkened, new `accentSoft`). Type scale with `captionStrong`,
  `bodyStrong`, `value`; all `fontWeight` overrides and weight 800 removed. Radius 4/8/12. One
  `floating` shadow. Motion 150/200/250 ms, no stagger, no count-up, no drifting gradient. Removed
  `GradientFill`, `CountUp`, `HomeTabIcon`, `QuickActions`, `MoreRow`; added `Sheet`, `ListGroup`.
  Best offer is gold everywhere; loans' best mark says "Најниска СВТ". Error icons by cause, confirm
  before clearing the comparison, formal copy.
- 2026-12-17: Home redesign. Removed the two "best offer" cards and the header bar on Home; added the
  navy `HomeHero` block with the gold edge and `HomeLink`. Removed `HighlightCard`, `HighlightMessage`,
  `bestDeposit`, `cheapestLoan`.
- 2026-12-18: Motion. Custom `TabBar` with a sliding `primarySoft` box and a full-width page slide
  between tabs (`motion.page` 300, replacing the stock fade-and-shift, which looked choppy). Home launch intro (logo on navy sliding into the hero), then a one-off gold shimmer and
  icon spin on the big Home buttons. New tokens: `motion.introHold`, `introMove`, `introLogoScale`,
  `shimmer`, `iconSpin`, `iconPopScale`; `colors.accentTint`, `accentClear`; `gradients.shimmer`;
  `typography.tabLabel`.
- 2026-12-18: Best chip glint (`BestChip`, `gradients.glint`, `accentLightClear`) and the detail rate count-up
  (`CountUpText`, `motion.countUp`). `Shimmer` moved to `src/ui`.
- 2026-12-18: Flourishes, each behind a switch in `src/theme/flourishes.ts`: coin flip, gold line draw, coin
  pull-to-refresh, sort glide, compare fly-in, calculator flash, tab bounce, haptics (`expo-haptics` added).
