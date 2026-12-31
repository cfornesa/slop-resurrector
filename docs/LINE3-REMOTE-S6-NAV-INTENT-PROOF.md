# Line 3 remote S6 nav and intent fixes proof

Date: Dec 31, 2026. Branch: `antigravity/line3-remote-s6-nav-intent-fix`.
Base: `antigravity/line3-remote-s6-walk-fixes` at `01fbf279a915e0b627749e3a122ca02c69d9a352`.

## Gate 0

- `git ls-remote https://github.com/cfornesa/slop-resurrector.git refs/heads/antigravity/line3-remote-s6-walk-fixes` returned `01fbf279a915e0b627749e3a122ca02c69d9a352`, matching the pin character for character.
- Fresh durable clone: `/Users/Fornesus/Code/slop-resurrector-line3-remote-s6-nav-intent` (new branch `antigravity/line3-remote-s6-nav-intent-fix`).
- Clean build (`rm -rf dist && npm run build && npm run build:web`) and Node suite (`dist/**/*checks.js` excluding `dist/checkers/absence-checks.js`, `dist/checkers/evidence-checks.js`, `dist/checkers/intent-checks.js`): 351 tests, 350 pass, 0 fail, 1 skipped.
- Tool version `0.38.0`, licence schema `1.2`, rules `8`.
- Self licence (`--own-code no`): `Unclear`, 135 parts (scored: 100 clear of 102, rate `98%`, badge level 2, 2 open parts, 4 open points).
- Recorded parity (`node src/web/remote-parity.mjs /Users/Fornesus/Code/slop-resurrector-line3-stage3-inputs`): 119 cases, 0 failed.
- Existing browser checks against the base web build (`dist/web`, all unedited):
  - `node src/web/screens.checks.mjs dist/web`: 7 of 7 PASS.
  - `node src/web/redesign.checks.mjs dist/web`: 9 of 9 PASS.
  - `node src/web/repo-search.checks.mjs dist/web`: 4 of 4 PASS.
  - `node src/web/walk-fixes.checks.mjs dist/web`: 6 of 6 PASS.

## Fix 2 trace: every run-start path

Before this fix, the page had two questions on `#before-screen` (`Before the run`):
1. `Intent files` (`#intents` checkboxes, with `Select all` and `Deselect all`).
2. `Did you write this code?` (`#own`, options: `Not sure` / `Yes` / `No`).

| Run-start path | Route before this fix | Questions asked before this fix | Route after this fix | Questions asked after this fix |
| --- | --- | --- | --- | --- |
| Fresh repo pick with a token (typed `owner/name`) | Grant (`#grant`) → Repo (`#repo` + `#load`) → Commit (`#commit` → `prepare()`) → Before the run (`#before-screen`) → Run (`#run` → `execute()`) | Own-code question (`#own`, kept previous DOM value across fresh picks) and intent file selection (`#intents`, all checked) | Same route, ending on `#before-screen` | Own-code question (`#own`, reset to `Not sure`) and intent file selection (`#intents`, all checked, `Select all` / `Deselect all`) |
| Fresh public pick with no token | Grant (`#public`) → Repo (`#repo` + `#load`) → Commit (`#commit` → `prepare()`) → Before the run (`#before-screen`) → Run (`#run` → `execute()`) | Own-code question (`#own`, kept previous DOM value across fresh picks) and intent file selection (`#intents`, all checked) | Same route, ending on `#before-screen` | Own-code question (`#own`, reset to `Not sure`) and intent file selection (`#intents`, all checked, `Select all` / `Deselect all`) |
| Pick from the repo search list | Grant (`#grant`) → Repo (`#repo-search` + click `.repo-option` + `#load`) → Commit (`#commit` → `prepare()`) → Before the run (`#before-screen`) → Run (`#run` → `execute()`) | Own-code question (`#own`, kept previous DOM value across fresh picks) and intent file selection (`#intents`, all checked) | Same route, ending on `#before-screen` | Own-code question (`#own`, reset to `Not sure`) and intent file selection (`#intents`, all checked, `Select all` / `Deselect all`) |
| `Run again` from a stored run (`#again` on Import) | Import (`#again` → `execute(true)`) → Running (`#running-screen`), skipping `#before-screen` | **None.** Reused `current.intent` and whatever `#own` happened to hold silently; never showed `#before-screen` | Import (`#again` → `prepare({ targetBranch, targetRef, presetIntent, presetOwnCode })`) → Before the run (`#before-screen`) → Run (`#run` → `execute()`) | Own-code question (`#own`, pre-filled with stored `ownCode` or derived from stored report HTML) and intent file selection (`#intents`, pre-filled with stored `current.intent`), both changeable before `#run` |

Note: No other code path in `src/web/start.ts` calls `execute()`. `button("run").onclick = () => void execute();` is now the only caller.

## Fixes built

### Fix 1. Back to the Report

- In `src/web/page.html`, wrapped `<h2>Item</h2>` in `<div class="screen-head">` and added one visible secondary button: `<button id="back-to-report" type="button" class="btn-secondary">Back to report</button>`.
- In `src/web/style.css`, added `.screen-head` flex layout and kept `Back to report` inline on the heading row at phone width (`<= 720px`) so it sits above the fold on both `1280×800` and `390×844` without scrolling or horizontal overflow.
- In `src/web/start.ts`, wired `button("back-to-report").onclick` to call `screen("report")` (falling back to `render()` only if `current` exists and `#worklist` has not yet been rendered).
- Returning via `Back to report` does not call `history.back()`, starts no new run, makes no network call, and keeps the same repo, counts, score (including any judgment update), and open/closed `<details>` sections.
- Confirming, disputing, deferring, or noting an item does not move or remove `Back to report`.

### Fix 2. Every run start asks its questions

- In `src/web/start.ts`:
  - Added `ownCode?: OwnCode` (`"yes" | "no" | "not answered"`) to `RecordData` and saved it on `pending` in `execute()`.
  - Added `storedOwnCode(record)` which reads `record.ownCode` when present, or falls back to matching `You said (?:that )?you wrote this code\.` / `You said (?:that )?you did not write this code\.` in stored `record.html`.
  - Extended `intentList(preset?: string[])`: fresh picks leave all markdown checkboxes checked (with `Select all` / `Deselect all`); `Run again` pre-checks only paths in `preset`. `#no-intent` updates to reflect whether any checkbox is checked.
  - Extended `prepare(opts)` to accept `targetBranch`, `targetRef`, `presetIntent`, and `presetOwnCode`. Resets `#own` to `"not answered"` on fresh picks so earlier answers do not leak across repos, and pre-fills stored `ownCode` on `Run again`.
  - Removed the `again` parameter from `execute()`. Every run now reads `#intents` and `#own` directly from `#before-screen` and fetches the commit SHA prepared by `prepare()`.
  - Changed `button("again").onclick` to call `prepare(...)` instead of `execute(true)`.
- No question words changed. No answer effect changed. The fence check and token flow did not change.

## Owner-approved test updates for Fix 2

Because Fix 2 makes `#again` land on `#before-screen` instead of auto-starting `#running-screen`, three existing `Run again` checks needed `#before-screen` wait + `#run` click (explicitly approved by the owner in this conversation):
- `src/web/screens.checks.mjs`: 1 `Run again` step (check 7 of 7).
- `src/web/redesign.checks.mjs`: 2 `Run again` steps (check 5 of 9 and check 6 of 9).

`src/web/repo-search.checks.mjs` and `src/web/walk-fixes.checks.mjs` were not edited.

## New checks (`src/web/nav-intent.checks.mjs`)

Base build: scratch snapshot of `01fbf279a915e0b627749e3a122ca02c69d9a352` (`base-web`). Fixed build: `dist/web`.

| Check | Base | Build |
| --- | --- | --- |
| Back to report returns to the same Report on desktop with no new network calls | FAIL (`Missing #back-to-report button on Item screen`) | PASS |
| Back to report is reachable without scrolling at 390x844 and returns to the same Report | FAIL (`Missing #back-to-report button on Item screen`) | PASS |
| After a judgement on Item screen, Back to report stands and returns to the same Report | FAIL (`Missing #back-to-report button on Item screen`) | PASS |
| Every run-start path lands on Before the run with questions visible | FAIL (`locator.waitFor: Timeout 5000ms exceeded.` — Path 4 `Run again` skipped `#before-screen`) | PASS |
| Run again shows stored answers pre-filled and changeable | FAIL (`locator.waitFor: Timeout 5000ms exceeded.` — `Run again` skipped `#before-screen`) | PASS |

Note on base Check 5: during initial drafting before matching the engine's exact `"You said that you wrote this code."` phrasing, Check 5 failed on an assertion; after matching the engine's exact sentence, Check 5 fails on base at `#before-screen` timeout and passes on the fixed build.

## Screenshots (`docs/s6-redesign-shots/`)

Captured using `src/web/capture-shots.mjs` with `--nav-intent` on the same 82-file stubbed repo as the earlier lanes:

- `nav-intent-item-1280-before.png` / `nav-intent-item-1280-after.png`
- `nav-intent-item-390-before.png` / `nav-intent-item-390-after.png`
- `nav-intent-run-again-before-1280-before.png` / `nav-intent-run-again-before-1280-after.png`

Visual check confirmed:
- On `1280×800` and `390×844`, `Back to report` sits cleanly opposite the `Item` heading, matching the page's secondary button styling and reachable without scrolling or horizontal overflow.
- On `Run again`, the base build jumps straight to `Running` (`The page is reading the repo.`), while the fixed build stops on `Before the run` with the stored answers pre-filled (`AGENTS.md` unchecked, `CLAUDE.md` and `DESIGN.md` checked, `Did you write this code?` set to `Yes`).

## Regression lines

- Clean Node suite (same filter as Gate 0): 351 tests, 350 pass, 0 fail, 1 skipped (unchanged from Gate 0).
- `node src/web/screens.checks.mjs dist/web`: 7 of 7 PASS (1 owner-approved `Run again` step updated).
- `node src/web/redesign.checks.mjs dist/web`: 9 of 9 PASS (2 owner-approved `Run again` steps updated).
- `node src/web/repo-search.checks.mjs dist/web`: 4 of 4 PASS (file unedited).
- `node src/web/walk-fixes.checks.mjs dist/web`: 6 of 6 PASS (file unedited).
- `node src/web/nav-intent.checks.mjs dist/web`: 5 of 5 PASS.
- Recorded parity (`node src/web/remote-parity.mjs /Users/Fornesus/Code/slop-resurrector-line3-stage3-inputs`): 119 cases, 0 failed.
- Self licence (`--own-code no`): `Unclear`, 135 parts, 0 added, 0 removed, 0 changed, `scoreEqual: true` vs Gate 0.
- No token in cookies, `localStorage`, `sessionStorage`, `IndexedDB`, saved `report.html`, or saved `history.json`.
- No file input (`input[type="file"]` or `webkitdirectory`) anywhere in `dist/web/index.html`.
- CSP meta tag is exact and verbatim; `#token` starts `disabled` until the network fence check passes.

## Bundle sizes

| File | Bytes |
| --- | ---: |
| `dist/web/index.html` | 15,409 |
| `dist/web/start.js` | 8,977,662 |
| `dist/web/style.css` | 55,703 |

`style.css` includes the build licence notices.

## INDETERMINATE until the owner's walk resumes

- Real Chrome desktop behaviour and visual feel.
- Real Firefox desktop behaviour and visual feel.
- Real Safari desktop behaviour and visual feel.
- Real phone browsers (Safari on iOS and Chrome on Android), including memory and touch ergonomics.
- Whether `Back to report` and the `Before the run` pre-fill flow feel clear and complete during the owner's walk.

## Diff files

- `src/web/page.html`
- `src/web/style.css`
- `src/web/start.ts`
- `src/web/screens.checks.mjs`
- `src/web/redesign.checks.mjs`
- `src/web/capture-shots.mjs`
- `src/web/nav-intent.checks.mjs`
- `docs/s6-redesign-shots/nav-intent-item-1280-before.png`
- `docs/s6-redesign-shots/nav-intent-item-1280-after.png`
- `docs/s6-redesign-shots/nav-intent-item-390-before.png`
- `docs/s6-redesign-shots/nav-intent-item-390-after.png`
- `docs/s6-redesign-shots/nav-intent-run-again-before-1280-before.png`
- `docs/s6-redesign-shots/nav-intent-run-again-before-1280-after.png`
- `docs/LINE3-REMOTE-S6-NAV-INTENT-PROOF.md`
