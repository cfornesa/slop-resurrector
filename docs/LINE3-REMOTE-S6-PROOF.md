# Line 3 remote S6 proof

## Gate 0

PASS. `git ls-remote` and the fresh clone both gave
`263f57b35ea8536a308a9c45a6e2ecd34025a75b` for
`codex/line3-remote-s5-rerun3`. The clean build gave 351 tests, 350 pass,
0 fail and 1 skipped. The tool was 0.38.0, licence schema 1.2, rules 8.
The self licence run with own-code no gave Unclear, 135 parts.
Recorded parity gave 119 cases and 0 differences.

R4 and R7 were read from the design branch at
`f31248c73d231a0460caf3ac6cba29e0b7050f90`. The design file was absent
from the pinned base. Q6 Choice A retires Load history. Q9 requires the
fence on each load. The engine and its records stay unchanged.

## R7 screens

| Screen | State |
|---|---|
| Grant | Token link, deletion steps, claims and public choice. The fence must pass before the controls open. The token stays in page memory. |
| Repo | List from GitHub or owner/name. Shows the empty list and host errors. |
| Commit | Default branch, branch list or hash. Shows the selected commit date and short hash. |
| Before the run | Shows repo, commit, file count, size and request cost. Markdown candidates start selected. Select all and Deselect all act on the whole list. No selection is allowed. |
| Running | Shows file fetch progress and tool progress. Stop cancels the fetch or stops the worker. |
| Report | Shows the licence answer, coverage, family names and the sandboxed report. Save report downloads the view. |
| Item | Shows the local card and family name. The user can record a call and reason where the item permits it. |
| Show | Accepts an item number. An invalid number gives `Give a valid item number.` |
| Prompt | Shows the generated prompt for the selected tool. Copy and Save prompt use its text. |
| Status | Shows the run summary and browser history notice. |
| Import | Shows history and the comparison. Run again, Save history and Clear history remain. There is no file input. |

The page uses the R2 bound and host error sentences. The empty markdown
sentence is `No markdown file was found. You can run without one.` The
stopped sentence is `The run stopped. Nothing was saved. Your repo was not changed.`
The empty history sentence is `No history yet. Run the tool to start.`

## Page design

The stylesheet uses the dashboard Simple.css rules and its control,
focus, spacing, card and colour rules. The web page adds a wrapping
navigation row, touch sizes, a single column at phone width, and a
scrolling report frame. The dashboard does not change.

## Intent, licence and history

The page allows a run with no selected intent file. It says
`You can run without an intent file.` Oversize files remain subject to
the engine read limit.

The Report screen says

- The licence check passed a test on ten repos, read without installed packages.
- Licence coverage: this run read the files in the repo only. Installed packages were not read.
- A local run with installed packages can give a different answer, including Not allowed.

Beside indeterminate intent results it says
`The checks could not judge this repo's intent. They only check this tool's own requirement IDs. This repo does not have those IDs.`

History is stored in browser IndexedDB under the host and repo number.
The local comparison function compares the run records, including runs
at different commits. Run again uses the newest commit of the same
branch and the in-memory token. Save history downloads JSON. Clear
history deletes the browser record. The Status screen says
`History lives in this browser. It cannot move to another browser. It is lost if the browser deletes its data.`
The token step says
`You can make the token on another device. Then paste it here.`
The page says `Keep this page open until the run ends.`

## New checks

The browser checks used recorded GitHub responses and a headless
Chrome engine build. They exercised the built page. The base and fix
used the same check file.

| Check | Base | Fix |
|---|---|---|
| Intent candidates start selected | FAIL | PASS |
| Select all and Deselect all set the whole list | FAIL | PASS |
| Report carries the licence claim and both coverage sentences | FAIL | PASS |
| The whole page bundle has no 79 of 79 claim | PASS, guard | PASS |
| Intent results explain the limit | FAIL | PASS |
| No file input exists on any screen | PASS, guard | PASS |
| History save, run again, compare and clear write no token | FAIL | PASS |

The history check inspected cookies, local storage, IndexedDB and
session storage after the run and after clear. The test token was absent.

## Part 2 owner session

PENDING. The owner has not reported verdicts. Engine build results do
not establish the named browser or phone results.

| Screen | Chrome desktop | Firefox desktop | Safari desktop | Phone and browser |
|---|---|---|---|---|
| Grant | Pending | Pending | Pending | Pending |
| Repo | Pending | Pending | Pending | Pending |
| Commit | Pending | Pending | Pending | Pending |
| Before the run | Pending | Pending | Pending | Pending |
| Running | Pending | Pending | Pending | Pending |
| Report | Pending | Pending | Pending | Pending |
| Item | Pending | Pending | Pending | Pending |
| Show | Pending | Pending | Pending | Pending |
| Prompt | Pending | Pending | Pending | Pending |
| Status | Pending | Pending | Pending | Pending |
| Import | Pending | Pending | Pending | Pending |

History round trip and non-owner repo intent explanation: pending owner
report. Phone memory remains unproven.

## Regression and bundle

| Measure | Base | Fix |
|---|---|---|
| Clean suite | 351 tests, 350 pass, 0 fail, 1 skipped | 351 tests, 350 pass, 0 fail, 1 skipped |
| Recorded parity | 119 cases, 0 differences | 119 cases, 0 differences |
| Self licence | Unclear, 135 parts | Unclear, 135 parts |

Self licence part fingerprints: 0 added, 0 removed, 0 changed.
The seven new checks run in the browser harness. The clean Node suite
count does not change.

Built file sizes in bytes

| File | Bytes |
|---|---:|
| index.html | 5260 |
| start.js | 8907512 |
| style.css | 28355 |

The style sheet includes the licence notices from the build.

## Diff files

- esbuild.web.mjs
- src/web/page.html
- src/web/style.css
- src/web/start.ts
- src/web/repo-host.ts
- src/web/probe-worker.ts
- src/web/repo-host.checks.ts
- src/web/screens.checks.mjs
- docs/LINE3-REMOTE-S6-PROOF.md
