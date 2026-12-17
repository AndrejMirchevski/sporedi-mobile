# Design skills for this project

Skills are folders of instructions that a Claude agent loads on demand. These five were used for the UI/UX
overhaul (see `DESIGN.md`). Any agent doing a larger UI change can use them to audit its work.

**For the agent reading this:** check whether each skill is already installed (a folder with a `SKILL.md`
under `~/.claude/skills/<name>/`, which on Windows is `C:\Users\<user>\.claude\skills\<name>\`). If one is
missing and the task needs it, **tell the user which skill and ask for permission before installing it.**
Never install without asking. Follow the safety steps at the bottom.

The project rules in `CLAUDE.md` section 11 and `DESIGN.md` always win over a skill's own taste. If a skill
suggests a new font, a new palette, gradients, glass or a new library, ignore that part.

## The skills

| Skill | What it is for | Source (public GitHub) | Needed? |
|---|---|---|---|
| `impeccable` | Audit and critique of UI (`audit`, `critique`, `polish`, `typeset`, `layout`, `animate`, `harden` ...). Has a native-app audit for React Native. | `github.com/pbakaus/impeccable` | Recommended |
| `frontend-design-deslop` | Checks a UI for the generic "AI-made" look: fonts, color, layout, motion. | `github.com/samber/cc-skills` (skill: `frontend-design-deslop`) | Recommended |
| `web-design-guidelines` | Reviews UI code against Vercel's Web Interface Guidelines (accessibility, focus, touch, forms). | `github.com/vercel-labs/agent-skills` (folder `web-design-guidelines`) | Recommended |
| `frontend-design` | General guidance for distinctive, intentional visual design. | `github.com/anthropics/skills` (folder `frontend-design`) | Optional |
| `ui-ux-pro-max` | Searchable UI/UX data: UX guidelines, typography and spacing, chart types. Use its typography, spacing and UX data only, **never its palettes** (the colors are fixed by NBRM). | `github.com/nextlevelbuilder/ui-ux-pro-max-skill` (`.claude/skills/ui-ux-pro-max`) | Optional |

An AccessLint plugin (`github.com/AccessLint/skills`) was considered and skipped. Contrast is checked with a
small script instead: compute the WCAG ratio of each text/background pair in `src/theme/colors.ts` and
require 4.5:1 for text and 3:1 for input outlines.

## How to install one

Pick the way that fits; do the safety steps first.

- **skills CLI** (works for `frontend-design-deslop`):
  `npx skills add https://github.com/samber/cc-skills --skill frontend-design-deslop`
- **Copy the folder** (works for the others):
  1. `git clone --depth 1 <repo url>` into a **new empty temporary folder** (never inside this project).
  2. Find the skill folder named in the table (it contains `SKILL.md`).
  3. Copy that folder to `~/.claude/skills/<skill name>/`.
  4. Delete the temporary clone.
- Start a new Claude Code session so the skill is listed.

## Safety steps before installing (always)

1. Read the skill's `SKILL.md` and every file in its `scripts/` folder. A skill can include code that runs.
2. Do not install anything that sends project data to a server, edits settings or hooks, or downloads and
   runs other files, unless the user has read it and agreed. (`impeccable` downloads a helper engine the first
   time it runs and offers to install hooks; decline the hooks, they are not needed here.)
3. Do not run a skill's own "report" or storage commands that write files into this repo unless asked.
4. Use `DO_NOT_TRACK=1` when running a skill's command line tool.

## How to use them on a UI change

1. Read `DESIGN.md` and `CLAUDE.md` section 11.
2. Build the change with the existing components in `src/ui`.
3. Audit, without letting a skill edit anything you did not ask for:
   - `impeccable`: `audit` using its native (React Native) reference, and `critique`.
   - `frontend-design-deslop`: check for generic AI patterns (nested cards, pill shapes, glow, gradients, eyebrow labels, hero-metric tiles).
   - `web-design-guidelines`: review the changed files for accessibility and touch/focus problems.
4. Fix the real findings, then re-run `npx tsc --noEmit`, `npx expo lint` and `npx jest`.
5. Update `DESIGN.md` if a token or component changed.

Score from the first overhaul (2026-12-17), for comparison: audit 13/20 before, about 18/20 after; critique
28/40 before, about 34/40 after (scored by reading the code).
