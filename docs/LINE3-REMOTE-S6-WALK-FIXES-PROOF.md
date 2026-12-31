# Line 3 remote S6 walk fixes proof

Date: Dec 31, 2026. Branch: `antigravity/line3-remote-s6-walk-fixes`.
Base: `antigravity/line3-remote-s6-redesign` at `78018c2facebc85cd294deb5390cbde668bdbed6`.

## Gate 0

- `git ls-remote https://github.com/cfornesa/slop-resurrector.git refs/heads/antigravity/line3-remote-s6-redesign` returned `78018c2facebc85cd294deb5390cbde668bdbed6`, matching the pin character for character.
- Fresh durable clone: `/Users/Fornesus/Code/slop-resurrector-line3-remote-s6-walk-fixes` (new branch `antigravity/line3-remote-s6-walk-fixes`).
- Clean build (`rm -rf dist && npm run build && npm run build:web`) and Node suite (`dist/**/*checks.js` excluding `dist/checkers/absence-checks.js`, `dist/checkers/evidence-checks.js`, `dist/checkers/intent-checks.js`): 351 tests, 350 pass, 0 fail, 1 skipped.
- Tool version `0.38.0`, licence schema `1.2`, rules `8`.
- Self licence (`--own-code no`): `Unclear`, 135 parts (33 development parts, 25 `notRead` entries; scored: 100 clear of 102, 2 open, 4 open points).
- Recorded parity (`node src/web/remote-parity.mjs /Users/Fornesus/Code/slop-resurrector-line3-stage3-inputs`): 119 cases, 0 failed.
- Existing browser checks against the base web build (`dist/web`):
  - `node src/web/screens.checks.mjs dist/web`: 7 of 7 PASS.
  - `node src/web/redesign.checks.mjs dist/web`: 9 of 9 PASS.
  - `node src/web/repo-search.checks.mjs dist/web`: 4 of 4 PASS.
  - None of these three files was edited in this lane.

## Fixes built

### Fix 1. Class rows open, and every item is reachable

- In `src/web/start.ts` (`renderWorklist`) and `src/web/style.css`, each of the four class rows (`INTENT GAP`, `POTENTIAL BUG`, `SPAGHETTI CODE`, `QUALITY`) is now a closed, non-exclusive native `<details class="worklist-class">` toggle with `<summary class="worklist-row">` and a CSS directional chevron (`::before`, rotating on open under `prefers-reduced-motion: no-preference`).
- Closed-row `decided` and `not decided` counts keep the same chips and `data-field` / `data-value` attributes as before (with Fix 4's exclusion applied to `INTENT GAP`).
- Opening a row lists that class's items with original 1-based item number, rule ID, and file (`Item <n>. <ruleId>. <file>`), chunked with group size `25` (`WORKLIST_CHUNK = 25`).
- When more items remain, a `Show more` button (`btn-secondary btn-small worklist-more`) appends the next group of 25 items and updates `Showing <shown> of <total> items.` until every item is reachable, then removes the button.
- Each item row is a `<button type="button" class="worklist-item-btn">` that calls `showItem(entry.num)` to open that exact item on the Item screen (using the same navigation path as Item/Show). Undecided items carry a dashed neutral border (`data-undecided="true"`).
- The old flat 5-item preview list under the four rows was removed; each class's `<ul class="worklist-items decided-preview">` retains `.decided-preview` so existing unedited `redesign.checks.mjs` Check 5 continues to pass.

### Fix 2. The Report names its run

- In `src/web/report-format.ts`, added `formatRunDateTime`, `getRunLineFields`, and `renderRunLineBlock`.
- In `src/web/page.html` and `src/web/start.ts` (`render`), added `<div id="run-line" class="run-line-bar" data-block="run-line">` at the top of `#report-content`, above `.report-top` (`#licence` and `#score`).
- Displayed fields come strictly from the existing `current` run record (zero new network calls):
  - `Repo`: `owner/name` (`current.repo`).
  - `Commit`: short 7-character hash on screen (`current.commit.slice(0, 7)`), with full 40-character hash in `data-value`.
  - `Run`: UTC date and time (`YYYY-MM-DD HH:MM:SS UTC` when `current.date` is an ISO timestamp).
  - `Files read`: `current.run.filesRead.length`.
  - `Files not read`: `current.run.failedFiles.length`, shown only when greater than zero.
- In `buildSavedReportHtml` (`src/web/report-format.ts`), the same `#run-line` block is prepended inside `<section id="run-summary">` (above its `<dl>`) with the full 40-character commit hash. The 14 `<dd>` fields in `#run-summary dl` remain unchanged and in exact order.
- Added compact phone styling at `<= 720px` so the first-screen checks in `redesign.checks.mjs` continue to pass at `390×844`.

### Fix 3. Licence numbers reconcile

#### Code trace (before any change)

All counts come from `src/collectors/licence.ts`, `src/collectors/licence-score.ts`, and `src/web/licence-view.ts`. No engine scoring rule, verdict, part answer, or weight was changed.

1. **Total listed parts** (`result.parts.length`, shown in `All parts` `<summary>`): counts every discovered part in the repo — `root`, `bundled`, and `dependency` — including development packages (`p.dev === true`) and the root project when `ownCode === "yes"`.
2. **Scored (judged) parts denominator** (`s.total` in `scoreLicence` at `src/collectors/licence-score.ts:44`): `const parts = data.parts.filter(p => judged(p, data.ownCode))`, where `judged(p, own) = !p.dev && !(p.kind === "root" && own === "yes")`. Development packages and an own-code root project are excluded from the clear-rate denominator and badge rules.
3. **Why the clear-rate denominator is lower than listed parts, and why `Unclear` differs**:
   - In the owner's case (and reproduced on the 82-file stubbed repo with `ownCode = "not answered"`):
     - Listed parts: `134` on the 82-file stub (`106` on the owner's run) = `101` scored + `33` not scored development packages (`5` not scored on the owner's run).
     - `Unclear` across all listed parts includes both scored `Unclear` parts and excluded (not scored) `Unclear` parts (`104` vs `100` on the owner's run).
     - Clear rate denominator is `101` (the scored parts only), not total listed parts.
4. **Why `Open points: 101` accompanies `Text not known: 1 × 2 = 2.` and `Not read: 99 × 1 = 99.`**:
   - The engine assigns weights per concern in `src/collectors/licence-rules.json`: `forbidden: 5`, `no-licence: 3`, `two-licences: 2`, `text-not-known: 2`, `unknown-name: 2`, `not-read: 1`.
   - Part counts in the two rows sum to `1 + 99 = 100` **open scored parts**.
   - Weighted points in the two rows sum to `(1 × 2) + (99 × 1) = 2 + 99 = 101` **points**.
   - The printed `101` in `Open points: 101.` matched the `101` scored-parts denominator by coincidence (different units: weighted points vs scored parts).

#### What was changed (labels and reconciliation only)

- In `src/web/licence-view.ts`, added `buildLicenceBreakdown` and `formatExcludedReason`, and rendered `<div class="licence-reconcile" data-block="licence-reconcile">` directly under `<h4>Licence score</h4>` (keeping every original engine `<p>` line verbatim):
  - `Parts listed: <totalListed> total = <scoredTotal> scored + <excludedTotal> not scored (<reasons>).`
  - `Scored parts: <scoredTotal> = <scoredClear> clear + <scoredOpen> open (<scoredNotAllowed> Not allowed, <scoredUnclear> Unclear).`
  - `Open points: <openPoints> points from <openPartsFromRows> open scored parts (part count × weight = points).`
- Updated the `All parts` `<summary>` to read `Show all <N> listed parts (<scored> scored, <excluded> not scored)` (or `(<scored> scored)` when none excluded).
- Updated each verdict group heading inside `All parts` to read `<Verdict> (<total> total: <scored> scored, <excluded> not scored)` when it contains excluded parts, or `<Verdict> (<scored> scored)` otherwise.
- Tagged each excluded part card with a compact chip: `Not scored: development package` or `Not scored: own code`.
- In `src/web/start.ts` (`renderScoreCard`), updated the badge tile line to read `Clear rate: <clear> of <total> scored parts, <rate>%.` and added `<excluded> parts are not scored (<reasons>); <totalListed> listed in total.` when `excludedTotal > 0`.

### Fix 4. Intent statements with no requirement ID collapse

- In `src/web/report-format.ts`, added `isNoIdIntentItem` and `countNoIdIntent`, and updated `countFindings` (web page report layer only; engine, CLI, and dashboard are unchanged).
- In `src/intent/registry.ts`, statements carrying a requirement ID keep that ID (`FR-XXX-00`, `NFR-00`, `ACC-00`, `KILL-00`), while statements without a requirement ID receive synthesized `INT-001`, `INT-002`, etc.
- `isNoIdIntentItem` matches `class === "INTENT GAP"`, `verdict === "INDETERMINATE"`, and an empty or `/^INT-\d+$/` `intentId`.
- Such items are excluded from `INTENT GAP`'s `not decided` count and from its item list.
- When `collapsedNoId > 0`, one summary line stands directly inside the `INTENT GAP` section (`.worklist-section[data-class="INTENT GAP"]`):
  - Singular: `1 intent statement carries no requirement ID. The tool cannot judge it.`
  - Plural: `<total> intent statements carry no requirement ID. The tool cannot judge them.`
- On the 82-file stubbed repo (`walk-fixes-report-open-1280-after.png`): `INTENT GAP` moved from `4 decided, 5085 not decided` (before) to `4 decided, 81 not decided` (after), with `5004 intent statements carry no requirement ID. The tool cannot judge them.` (`5004 + 81 = 5085`).
- The `#intent-reason` banner sentence (`The checks could not judge this repo's intent...`) stands unchanged.
- Note on this repo's own `SRS.md`: `SRS.md` has `93` records carrying requirement IDs and `7` unnumbered prose statements (`INT-003`–`INT-009`). Recorded parity (`119` cases, `0` differences) is unchanged because the engine is untouched. Stubbed Check 6 proves that a run with ID-carrying intent items only shows no summary line and unchanged counts (`3` not decided, `3` listed items).

## New checks (`src/web/walk-fixes.checks.mjs`)

Base build: scratch snapshot of `78018c2facebc85cd294deb5390cbde668bdbed6` (`base-web`). Fixed build: `dist/web`.

| Check | Base | Build |
| --- | --- | --- |
| Class row opens and Show more reaches the last item | FAIL (`QUALITY class row must be a <details> toggle`) | PASS |
| An item in a class list opens that item on the Item screen | FAIL (`QUALITY class row must be a <details> toggle`) | PASS |
| Report run line shows repo, commit, date/time, files read, and files not read | FAIL (`Missing #run-line on Report`) | PASS |
| Licence numbers reconcile by printed labels | FAIL (`Missing #licence .licence-reconcile block`) | PASS |
| No-ID intent statements collapse into one summary line | FAIL (`Expected one collapsed no-ID intent summary line`) | PASS |
| ID-carrying intent items show no summary line and unchanged counts | FAIL (`locator.click: Timeout 15000ms exceeded.` — no `<details>` toggle on base) | PASS |

## Screenshots (`docs/s6-redesign-shots/`)

Captured using `src/web/capture-shots.mjs` with `--walk-fixes` on the same 82-file stubbed repo as the redesign lane:

- `walk-fixes-report-open-1280-before.png` / `walk-fixes-report-open-1280-after.png`
- `walk-fixes-report-open-390-before.png` / `walk-fixes-report-open-390-after.png`
- `walk-fixes-licence-1280-before.png` / `walk-fixes-licence-1280-after.png`

Visual check after CSS tuning confirmed: single-line run bar at `1280×800`, crisp two-line run bar at `390×844` keeping `#licence` claim and coverage note on the first phone screen, clear reconciliation box under `Licence score`, readable open `QUALITY` class toggle showing 25 items and `Show more`, and `INTENT GAP` showing `4 decided`, `81 not decided`, and the collapsed `5004` summary line.

## Regression lines

- Clean Node suite (same filter as Gate 0): 351 tests, 350 pass, 0 fail, 1 skipped (unchanged from Gate 0).
- `node src/web/screens.checks.mjs dist/web`: 7 of 7 PASS (file unedited).
- `node src/web/redesign.checks.mjs dist/web`: 9 of 9 PASS (file unedited).
- `node src/web/repo-search.checks.mjs dist/web`: 4 of 4 PASS (file unedited).
- `node src/web/walk-fixes.checks.mjs dist/web`: 6 of 6 PASS.
- Recorded parity (`node src/web/remote-parity.mjs /Users/Fornesus/Code/slop-resurrector-line3-stage3-inputs`): 119 cases, 0 failed.
- Self licence (`--own-code no`): `Unclear`, 135 parts, 0 added, 0 removed, 0 changed, `scoreEqual: true` vs Gate 0.
- No token in cookies, `localStorage`, `sessionStorage`, `IndexedDB`, saved `report.html`, or saved `history.json`.
- No file input (`input[type="file"]` or `webkitdirectory`) anywhere in the page.
- CSP meta tag is exact and verbatim; `#token` starts `disabled` until the network fence check passes.

## Bundle sizes

| File | Bytes |
| --- | ---: |
| `dist/web/index.html` | 15,272 |
| `dist/web/start.js` | 8,972,824 |
| `dist/web/style.css` | 55,399 |

`style.css` includes the build licence notices.

## INDETERMINATE until the owner's walk resumes

- Real Chrome desktop behaviour and visual feel.
- Real Firefox desktop behaviour and visual feel.
- Real Safari desktop behaviour and visual feel.
- Real phone browsers (Safari on iOS and Chrome on Android), including memory and touch ergonomics.
- Whether the redesigned page feels warm, friendly, and game-like to the owner.
- Whether the Report now reads as transparent to the owner.

## Diff files

- `src/web/page.html`
- `src/web/style.css`
- `src/web/start.ts`
- `src/web/report-format.ts`
- `src/web/licence-view.ts`
- `src/web/capture-shots.mjs`
- `src/web/walk-fixes.checks.mjs`
- `docs/s6-redesign-shots/walk-fixes-licence-1280-before.png`
- `docs/s6-redesign-shots/walk-fixes-licence-1280-after.png`
- `docs/s6-redesign-shots/walk-fixes-report-open-1280-before.png`
- `docs/s6-redesign-shots/walk-fixes-report-open-1280-after.png`
- `docs/s6-redesign-shots/walk-fixes-report-open-390-before.png`
- `docs/s6-redesign-shots/walk-fixes-report-open-390-after.png`
- `docs/LINE3-REMOTE-S6-WALK-FIXES-PROOF.md`
