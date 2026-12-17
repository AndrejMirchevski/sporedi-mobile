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
- Fills are flat. The header keeps **one static** gradient (`gradients.navy`) and the gold line
  (`gradients.gold`). No drifting gradients, sheen or glass. No cards inside cards: results inside a
  card are separated by hairlines.

## 6. Motion

All durations between **150 and 250 ms** (`motion.fast` 150, `base` 200, `slow` 250).

- Easing: enter `Easing.out(Easing.cubic)`, move `Easing.inOut(Easing.cubic)`.
- Animate only `opacity` and `transform`. Chart bars are full-size and slide in with `translateX` /
  `translateY` inside a clipped track.
- Press: `PressableScale` scales to **0.98** in `fast` (opacity 0.8 with reduce motion). Plain
  `Pressable` rows and options show a pressed fill (`primarySoft`) instead.
- Lists have **no entrance animation** and no stagger. State messages fade in (`slow`); the compare
  bar fades in (`base`) and out (`fast`); help bubbles fade in (`base`).
- Numbers appear at their final value. No count-up.
- Sheets: the backdrop fades, the sheet slides up (`slow`).
- The only loop: the skeleton opacity pulse (`motion.pulse` 800 ms each way, down to 0.55), stopped
  when data arrives and skipped with reduce motion.
- Every animation is skipped when the OS "reduce motion" setting is on.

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
- **Best mark:** `Chip tone="best"`: gold fill, navy text, `ribbon-outline`. Deposits say
  "Најдобра понуда"; loans say **"Најниска СВТ"**, because that is what they are ranked by.
  In comparisons the best value gets `accentSoft` + `accentDark` and a ribbon icon.
- **List groups** (`ListGroup`): one white surface with hairline separators, outline icons, chevron
  (or `open-outline` for rows that leave the app). Used on Home and More instead of tile grids and
  stacks of cards.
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

## Changelog

- 2026-12-17: First version. Colors extracted unchanged, contrast measured, target system defined.
- 2026-12-17: Applied. Neutrals and tints retuned for AA (`textMuted`, `border`, `link`, `successSoft`,
  new `borderStrong`, `accentDark` darkened, new `accentSoft`). Type scale with `captionStrong`,
  `bodyStrong`, `value`; all `fontWeight` overrides and weight 800 removed. Radius 4/8/12. One
  `floating` shadow. Motion 150/200/250 ms, no stagger, no count-up, no drifting gradient. Removed
  `GradientFill`, `CountUp`, `HomeTabIcon`, `QuickActions`, `MoreRow`; added `Sheet`, `ListGroup`.
  Best offer is gold everywhere; loans' best mark says "Најниска СВТ". Error icons by cause, confirm
  before clearing the comparison, formal copy.
