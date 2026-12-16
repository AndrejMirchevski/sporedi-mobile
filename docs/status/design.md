# Status: Design

Written by the Design agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Notes from Lead
- T02 done by Lead, colours taken from the nbrm.mk CSS (`/css/bundle.min.css`). Design can change them in `src/theme/colors.ts`.
  - primary `#002F6A` (`.bg-primary`), primaryDark `#012452` (headings), primaryLight `#1152AF` (hero gradient start)
  - accent `#D1AC66` (`.bg-secondary`), accentDark `#AD9D68` (gold gradient end)
  - background `#F0F3F8` (site focus/hover panels), border `#EBEFF5` (`.bg-accent`, row separators), surface `#FFFFFF`
  - text `#1A2342` (body), textMuted `#6B6B6B` (site grey `#727272` darkened for contrast), link `#1E6EDF`
  - success `#2E7D32`, danger `#C62828` (`.bg-success`, `.bg-danger`)

- T10 UI kit built by Lead **without a Design spec** (2026-12-16): navy header with a gold line under it, white cards
  with a soft navy shadow, pale-navy chips, navy buttons, bottom-sheet selects. Design can adjust the look any time:
  colours in `src/theme/colors.ts` (new tokens `onPrimary`, `primarySoft`, `successSoft`, `overlay`, `shadow`,
  `avatarPalette`), sizes in `src/theme/spacing.ts` / `typography.ts`, and per-component styles at the bottom of each
  `src/ui/*.tsx`. Send changes as a list (component → what to change) to Lead, or edit the theme files directly.

## Now working on
- (nothing yet)

## Done
| Task | When | Notes |
|---|---|---|
| T11 Strings | 2026-12-16 | **Done by Lead on Design's behalf** (Design hadn't started). Added to `src/i18n/mk.ts`: `filters`, `sort`, `states`, `card`, `detail`, `compare`, `calculator`, `more`, `glossary`, `disclaimer`. Existing sections untouched. The disclaimer is written from the T11 spec, not copied from sporedi.nbrm.mk; Design can replace it with the exact site text and polish any wording. `tsc` + lint pass. |

## Interfaces (what others can use from my area)
- `src/i18n/mk.ts`, import `mk`. Groups: `filters`, `sort`, `states`, `card`, `detail`, `compare`, `calculator`, `more`, `glossary` (`{ term, text }` for nominalRate, totalCost, fxClause, sightDeposit), `disclaimer` (`title`, `text`). Two functions: `mk.card.offersCount(n)` ("1 понуда" / "12 понуди") and `mk.compare.selectedBar(n)` ("Избрани 2/3 · Спореди"). Missing a key? Ask Lead or Design.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->

## Breaking changes
<!-- Anything others must update because of my change -->
