# Line 3 remote S6 redesign proof

Date: Dec 31, 2026. Branch: `antigravity/line3-remote-s6-redesign`.
Base: `codex/line3-remote-s6-screens` at `8a56b63f0853620c3e87bac6e510d6c83975ad03`.
Brief: `docs/LINE3-REMOTE-S6-REDESIGN-BRIEF.md` on `claude/line3-remote-s6-redesign-brief` at `f4af894f39074dd0180bc1de5cdfe40fadcab965`.

## Gate 0

- `git ls-remote` matched both pins character for character:
  - `codex/line3-remote-s6-screens`: `8a56b63f0853620c3e87bac6e510d6c83975ad03`
  - `claude/line3-remote-s6-redesign-brief`: `f4af894f39074dd0180bc1de5cdfe40fadcab965`
- Fresh durable clone: `/Users/Fornesus/Code/slop-resurrector-line3-remote-s6-redesign` (branch `antigravity/line3-remote-s6-redesign`).
- Clean build and suite (`dist/*checks.js` excluding `absence-checks.js`, `evidence-checks.js`, `intent-checks.js`): 351 tests, 350 pass, 0 fail, 1 skipped.
- Tool version `0.38.0`, licence schema `1.2`, rules `8`.
- Self licence (`--own-code no`): `Unclear`, 135 parts (33 development parts, 25 `notRead` entries, decided by `docs/LICENCE-BUILD-PROOF.md`, line 1).
- Recorded parity: 119 cases, 0 differences.
- Existing S6 checks (`node src/web/screens.checks.mjs dist/web`): 7 of 7 PASS. File unedited.

## Part A. Redesign build

### What was built, per brief section

- **Section 2 (Scope and ruled sentence fix):**
  - Updated `write()` in `src/remote-file-layer.ts` to replace the full engine sentence `"If you wrote it, add --own-code yes to the command."` with `browser.hostSentences[0]` (`"Answer Yes if you wrote this code."`) before the shorter replacement runs.
  - Updated `normalize()` in `src/web/remote-parity.mjs` to map `"Answer Yes if you wrote this code."` back to `"If you wrote it, add --own-code yes to the command."`.
  - Kept the Content Security Policy, required IDs, control sets, engine, `src/play/`, `src/render/report.ts`, `src/dashboard/`, and the Simple.css block of `src/web/style.css` (lines 1–66) unchanged.
- **Section 3 & 5 (Feel and visual system):**
  - Appended the Section 5.1 palette (warm paper `--paper`, card `--card`, amber reward `--reward-bg`/`--reward-ink`/`--reward-line`, `--pass`, `--danger`, `--unsure`) for light and dark (`prefers-color-scheme`), cards, buttons (primary/secondary/danger), chips, stat tiles, progress bars, focus outlines (including `summary`), `forced-colors` rules, and optional 250ms bar fill under `prefers-reduced-motion: no-preference`.
  - Added inline SVG icon and shield set in `src/web/icons.ts` (zero external images, zero `data:` URLs, zero icon fonts).
- **Section 4.1 (Readability rules for all screens):**
  - Strict heading hierarchy (`h1` product name, `h2` screen name, `h3` block, `h4` group).
  - Compact single-row header (`<= 72px` height), single-row desktop topbar with `aria-current="page"` filled pill, `#status` notice bar (`data-kind="info"|"error"`, hidden when empty), `max-width: 65ch` prose, `52rem` main (`68rem` Report), Rule 4.1.6 `Show {n} more` toggles for lists longer than 5 entries.
  - Replaced `location.hash = ...` with `history.replaceState` + `window.scrollTo(0, 0)` in `screen()` so tall screens open with the header, topbar, and screen heading visible at the top.
- **Section 4.2 (Report blocks in R7 order):**
  - Block 1 (`#licence`, `data-block="licence"`): built by `src/web/licence-view.ts` from the same engine lines without dropping any line (claim, 2.5rem answer with shape, use/reason/source/legal, always-visible coverage note with "i" icon, own-code lines, `Licence score`, `What needs your eye` concern cards with `Show {n} more`, closed `All parts` grouped by verdict, closed `Limits of this check`). Closed `#licence` height is `<= 1600px` at 1280px width.
  - Block 2 (`#score`, `data-block="score"`): side-by-side right column at `>= 1000px` width, holding game points, change since last run, and licence pass badge.
  - Intent notice (`#intent-reason`) and family chips (`#families-report`) sit full width below.
  - Block 3 (`#worklist`, `data-block="worklist"`): counts from `current.sarif` in fixed order (`INTENT GAP`, `POTENTIAL BUG`, `SPAGHETTI CODE`, `QUALITY`), `INDETERMINATE` counted only as `not decided` in a dashed neutral chip, `Open Item to judge one.`, plus the first 5 decided items as text.
  - Block 4 (`#record`, `data-block="record"`): `Save report` first, then the sandboxed report frame (`sandbox=""`) inside a closed `<details>` (`Open the full report`).
- **Section 4.3 (Report for an AI agent):**
  - `src/web/report-format.ts` builds the saved/frame report HTML: adds `<section id="run-summary">` first in `<body>` with the 14 fixed `<dd data-field="..." data-value="...">` fields (no points, no badge, no history, no token; missing values read `NOT RESOLVED`).
  - Wraps each engine section (`gap-table`, `quality-findings`, `potential-bug-findings`, `spaghetti-code-findings`, `pseudocode`) in a closed `<details>` with heading and entry count.
  - Keeps the claim and both coverage sentences in the saved report and omits the licence answer (Ruling 4).
  - Applies the Section 5 palette, bordered finding cards, mono quoted source boxes, and stacked gap-table cards below 720px (zero horizontal scroll at 340px).
  - Every number on `#score` and `#worklist` carries `data-field` and `data-value`.
- **Section 6 (All 11 screens in R7 order):**
  - Implemented layout, primary/secondary/danger button roles, stat tiles, step track (fetch bar hidden after fetch), item grouping and coin line, Show inline error, Prompt button prominence swap, Status visual tiles (matching Report repo total per Ruling 3), and Import change bar / dashed gap note.
- **Section 7 (Game layer):**
  - Added `renumberEvents()` (on copies only, never mutating stored rows) and the `score` message handler in `src/web/probe-worker.ts`.
  - Computes `repoPoints`, `runPoints`, `health` (`need-second`, `comparable`, or `gap`), intent counts, and `summaryText` with the repo total.
  - Licence `Open points` remain inside `#licence` under `Licence score`; game points stay inside `#score`. They are never added together.
  - No levels, no family levels (Ruling 6), no bonus points (Ruling 8). No other Section 11 items changed.
- **Section 8 (Phone width `<= 720px`):**
  - One column, compact header (`<= 72px`), wrapping nav row, half-width topbar action buttons, full-width screen buttons, 3-in-row stat tiles (stacking below 340px), 80vh iframe, zero horizontal scroll at 390px and 340px on all 11 screens and inside `#gap-table`.
- **Visual polish from screenshot inspection:**
  - Suppressed Simple.css duplicate checkmark overlay (`input[type="checkbox"]:checked::after{content:none}`).
  - Made the Change and Badge tiles span full width of the `#score` panel (`.score-tile-wide`) so sentences read horizontally without narrow wrapping.
  - Restored bottom border and padding on `.role-card` and `.reward-card` when matched by Simple.css's `section:last-child`.

### New user-facing text beyond the brief (ASD-STE100)

- `Before you start` (Grant left card heading)
- `Connect GitHub` (Grant right card heading)
- `Files`, `Bytes`, `Requests` (Before the run stat tile labels)
- `Fetch`, `Check`, `Report` (Running step track labels)
- `Show {n} parts` (closed All parts `<summary>`)
- `Show limits ({n})` (closed Limits of this check `<summary>`)
- `Run summary` (saved report `#run-summary` heading)
- `Search repos`, `Filter by owner/name`, `No matching repo.`, `Public`, `Private` (Part B repo search and tags)

### Part A checks (`src/web/redesign.checks.mjs`)

Base build: `scratch/base-web` (built from `8a56b63f0853620c3e87bac6e510d6c83975ad03`). Redesigned build: `dist/web`.

| Check | Base | Build |
| --- | --- | --- |
| Licence text is complete and closed height <= 1600px | FAIL (`Closed #licence height 46490px > 1600px`) | PASS |
| Ruled own-code sentence fix on Not sure | FAIL (`Found garbled sentence`) | PASS |
| No horizontal scroll at 390px and 340px | FAIL (`iframe gap-table at 390px overflows: 1593 > 390`) | PASS |
| First screen rules at 1280x800 and 390x844 | FAIL (`Header height 140.1875 > 72`) | PASS |
| Two-run renumbered totals match hand count 31 | FAIL (missing `#score`) | PASS |
| Gap shows no number and no bar | FAIL (missing `#score`) | PASS |
| Badge states: incomplete, not passed, passed | FAIL (missing `#score`) | PASS |
| Saved report run-summary fields in order and Ruling 4 | FAIL (`#run-summary must be the first section`) | PASS |
| No token in storage, saved report, or history file | PASS (guard) | PASS |

### Corrected own-code sentence on Report

With code author answer `Not sure` (`ownCode = "not answered"`):
- Before (`12-own-code-line-before.png`): `If you wrote it, Answer Yes if you wrote this code. to the command.`
- After (`12-own-code-line-after.png`): `Answer Yes if you wrote this code.`

### Part A screenshot pairs (`docs/s6-redesign-shots/`)

Both sides used the same stubbed 82-file fixture from `8a56b63f0853620c3e87bac6e510d6c83975ad03` and `src/web/capture-shots.mjs`.

- `01-grant-1280-before.png` / `01-grant-1280-after.png`
- `02-repo-1280-before.png` / `02-repo-1280-after.png` (after updated after Part B)
- `03-commit-1280-before.png` / `03-commit-1280-after.png`
- `04-before-1280-before.png` / `04-before-1280-after.png`
- `04-before-390-before.png` / `04-before-390-after.png`
- `05-running-1280-before.png` / `05-running-1280-after.png`
- `05-running-390-before.png` / `05-running-390-after.png`
- `06-report-1280-before.png` / `06-report-1280-after.png`
- `06-report-1280-dark-before.png` / `06-report-1280-dark-after.png`
- `06-report-1280-full-before.png` / `06-report-1280-full-after.png`
- `06-report-390-before.png` / `06-report-390-after.png`
- `06-report-390-full-before.png` / `06-report-390-full-after.png`
- `07-item-1280-before.png` / `07-item-1280-after.png`
- `08-show-1280-before.png` / `08-show-1280-after.png`
- `09-prompt-1280-before.png` / `09-prompt-1280-after.png`
- `10-status-1280-before.png` / `10-status-1280-after.png`
- `11-import-1280-before.png` / `11-import-1280-after.png`
- `12-own-code-line-before.png` / `12-own-code-line-after.png`

## Part B. Repo search and visibility tags

Started only after Part A passed all checks and visual inspection.

### What was built

- Added `#repo-picker` above the typed `owner/name` field on `#repo-screen` with one search input (`#repo-search`, `type="search"`) and a clickable list (`#repo-list`).
- Filtering matches `fullName` case-insensitively in memory on the already-loaded `/user/repos` array. Clearing `#repo-search` restores the full list. Zero new network calls.
- Each entry shows an inline icon plus a word tag: `Public` (globe icon) or `Private` (lock icon), read from `private` on the `/user/repos` response. Never colour alone.
- Kept `<select id="repos">` synced with the filtered entries inside `.sr-only` so existing unedited S6 checks continue to work.
- Typed `owner/name` entry and the no-token public repo path work unchanged.

### Part B checks (`src/web/repo-search.checks.mjs`)

Stubbed `/user/repos` list: `cfornesa/slop-resurrector` (`Public`), `cfornesa/emoji-generator` (`Private`), `other/sample-app` (`Public`).

| Check | Part A | Part B |
| --- | --- | --- |
| Each repo entry shows the correct Public or Private word tag | FAIL | PASS |
| Typing in search filters the list with zero new network calls | FAIL | PASS |
| Clearing search restores the full list with zero new network calls | FAIL | PASS |
| Picking a filtered entry picks that repo; typed and public paths still work | FAIL | PASS |

### Part B screenshots (`docs/s6-redesign-shots/`)

- `13-repo-search-unfiltered-1280.png` (all 3 stubbed entries visible with `Public` and `Private` tags)
- `13-repo-search-filtered-1280.png` (filtered to `cfornesa`, showing `cfornesa/slop-resurrector` `Public` and `cfornesa/emoji-generator` `Private`)

## Regression lines

- Clean Node suite: 351 tests, 350 pass, 0 fail, 1 skipped (unchanged from Gate 0; new checks run in browser harnesses).
- Existing S6 checks (`node src/web/screens.checks.mjs dist/web`): 7 of 7 PASS. `src/web/screens.checks.mjs` is unedited.
- Recorded parity (`node src/web/remote-parity.mjs`): 119 cases, 0 differences.
- Self licence (`--own-code no`): `Unclear`, 135 parts, 0 added, 0 removed, 0 changed vs Gate 0.
- No token in cookies, `localStorage`, `sessionStorage`, `IndexedDB`, saved `report.html`, or saved `history.json`.
- No file input (`input[type="file"]` or `webkitdirectory`) anywhere in the page. No local folder pick.
- CSP meta tag is exact and verbatim. `#token` starts `disabled` until the network fence check passes.

## Built file sizes

| File | Bytes |
| --- | ---: |
| `dist/web/index.html` | 15,197 |
| `dist/web/start.js` | 8,958,938 |
| `dist/web/style.css` | 51,605 |

`style.css` includes the build licence notices.

## INDETERMINATE until the owner's walk

- Real Chrome desktop behaviour and visual feel.
- Real Firefox desktop behaviour and visual feel.
- Real Safari desktop behaviour and visual feel.
- Real phone browsers (Safari on iOS and Chrome on Android), including memory and touch ergonomics.
- Whether the redesigned page feels warm, friendly, and game-like to the owner.

## Diff files

- `src/remote-file-layer.ts`
- `src/web/page.html`
- `src/web/style.css`
- `src/web/start.ts`
- `src/web/probe-worker.ts`
- `src/web/remote-parity.mjs`
- `src/web/icons.ts`
- `src/web/licence-view.ts`
- `src/web/report-format.ts`
- `src/web/redesign.checks.mjs`
- `src/web/repo-search.checks.mjs`
- `src/web/capture-shots.mjs`
- `docs/s6-redesign-shots/` (38 PNG files listed above)
- `docs/LINE3-REMOTE-S6-REDESIGN-PROOF.md`
