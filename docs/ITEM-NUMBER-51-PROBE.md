# Probe: the item number follows the position (issue #51)

Pin: `main` at `22e52629d7eccb2e9507931e32408cd61414b5ef`. Probed on Dec 25, 2026. This document changes no code.

Marks used: a claim with a file and line, a command, or a session has that source. A claim marked **ASSUMPTION** has none. A line estimate is always an ASSUMPTION.

Environment: macOS 27.2.1 (Darwin 27.2.0), `node --version` v24.15.0. Sessions ran from a fresh clone in a scratch folder with `SLOPRES_PLAY_HOME` set to scratch folders.

Stated assumptions before the work: "within a run" means between one import and the next; the remedy must not change findings or verdicts.

One difference from the recon text: `next` does not serve by position. It picks an item by identity from the session batch (`cli.ts:50-52`) and prints the current position of that item (`cli.ts:45`). `show`, `judge` and `prompt` resolve by position. The defect stands.

## 1. The mechanism at the pin

### 1.1 Steps

| Step | What happens | Source |
|---|---|---|
| List | Each command rebuilds `ordered` from the event log. Nothing about it is stored. | `cli.ts:40`, `campaign.ts:41-67` |
| Leading set | Eligible items. Target size is one fifth, rounded up. Intent gaps first, then whole units by file and scope. | `campaign.ts:51-63` |
| Eligibility | A disputed item is not eligible. A confirmed QUALITY item becomes eligible. | `progress.ts:12-14` |
| Order | Leading set, then the five groups without the leading items. | `campaign.ts:64-65` |
| Print | The header is `Item <number> · <rule>`. The number is `ordered.indexOf(item) + 1`. | `campaign.ts:86`, `cli.ts:45` |
| `show <n>` | Returns `ordered[n-1]`. Writes no event. | `cli.ts:41-44`, `cli.ts:46` |
| `next` | Starts a session if there is none (or `--new`). Builds the batch from the state before that session. Serves the first batch item with no call. Finds it in `ordered` by id and prints its current position. Takes no number. | `cli.ts:47-55` |
| `judge <n>` | Takes `ordered[n-1]` now. Saves that item's `matchKey`, `ordinal`, `runSeq`, and the call. The number is not saved. | `cli.ts:56-66` |
| `prompt <n>` | Takes `ordered[n-1]` now. Writes a prompt file for it. | `cli.ts:67-81` |
| Import summary | Numbers the leading set 1, 2, 3. These are positions at import time. | `cli.ts:84-89` |

`status` and `mode` print no item number (`cli.ts:33-38`, `cli.ts:97-116`). A prompt file holds no item number (`cli.ts:74-80`).

### 1.2 The session from the #47 probe, rerun at the pin

`docs/DISPLAY-47-PROBE.md` section 7 cites session S3. The script is in section 5 of that file. It was extracted with `awk` and run unchanged: `bash session.sh <clone at pin> <work>`. Its S3 output, shortened:

```text
$ next              NFR-01  is Item 1
$ judge 1 dispute
$ next              FR-IF-01 is Item 1
$ judge 1 dispute
$ next              join1 in m1.js is Item 2
$ judge 1 dispute   (the script types 1)
$ next              join1 in m1.js is Item 1
```

The `judged` events in `home-s3/*/events.jsonl`, joined to the run items by `matchKey` and `ordinal`:

| seq | call | item judged |
|---|---|---|
| 3 | dispute | NFR-01 (`3b57e0cb:1`) |
| 4 | dispute | FR-IF-01 (`9af2e1cb:1`) |
| 5 | dispute | **NFR-04** (`d19f3bdb:1`), which `next` did not serve |

The result is the same as in the #47 probe.

### 1.3 A shorter session in the acceptance form

Run at the pin with the same fixture and helpers (section 5 gives the steps):

| Command | Screen or effect |
|---|---|
| `show 1`, `show 2`, `show 3` | NFR-01, FR-IF-01, `join1` in `m1.js` |
| `judge 1 dispute` | disputes NFR-01 (correct) |
| `judge 2 confirm` | confirms **NFR-04** (wrong: screen 2 showed FR-IF-01) |
| `judge 3 defer` | defers `join1` (correct) |

## 2. The identity material

### 2.1 What `id(item)` is

- `id = matchKey + ":" + ordinal` (`types.ts:21`).
- `matchKey` is a SHA-256 hex string (64 characters) of a key list (`import.ts:7`, `import.ts:74`). For most rules the list is rule, file, scope, message with digits replaced, and trimmed source line (`import.ts:46`). Some rules use fewer parts (`import.ts:47-54`). The line number is not a part.
- `ordinal` counts the items with the same `matchKey`, in order of start line, then SARIF order (`import.ts:82-91`).

So `id` is unique within one import by construction.

### 2.2 Counts on real runs

Runs of this repository at the pin with `--intent SRS.md`: A and B plain, C sample (`--verification-runs A,B`). Counts come from `readRun()` on each folder.

| Run | Items | Distinct ids | Distinct `matchKey` | Largest ordinal |
|---|---|---|---|---|
| A | 378 | 378 | 326 | 13 |
| B | 378 | 378 | 326 | 13 |
| C | 375 | 375 | 323 | 13 |

No id collides. 25 keys are shared by 77 items. The largest group is 13 `BUG-NULL-USE` findings on one source line in `src/collectors/tree-sitter.ts` (`scopeChain`).

### 2.3 Survival

| Case | Result |
|---|---|
| Same run folder read again | 378 of 378 ids the same |
| Run B against run A (same code) | 378 of 378 ids the same |
| Run C against run A | 375 ids in common. The 3 ids missing from C are `INTENT-INDETERMINATE` items of `SRS.md`. No new ids. |
| Lines added above a finding | Same id (play check T3, `checks.ts:61`) |

**Limit.** The ordinal is a position inside the group. Test: in a copy of run folder A, the first finding of the 13-item group (`F-0178`) was removed from `findings.sarif`. The second finding (`F-0179`) changed from `5243f26d…:2` to `5243f26d…:1`. It took the id of the removed finding. `compare()` matches by id (`progress.ts:29`), so a call on the removed finding can move to a sibling on a later import (`progress.ts:108-114`). This edit is synthetic. It bears on any shape that keeps identity across imports. It does not affect identity within one run.

### 2.4 What a player can read and type

- The full id is 66 characters or more. It is not for typing.
- A short form is a `matchKey` prefix plus the ordinal, for example `9af2e1.1`. On runs A, B and C, prefixes of 4, 6, 8, 10 and 12 characters with the ordinal were all distinct. A 4-character prefix is distinct here by luck: for 326 keys, the chance of at least one shared 4-character prefix is about 55% (calculation: `1-exp(-326*325/2/65536)`). For 6 characters it is about 0.3%.

### 2.5 What the state stores

- One event log per repository, in a folder named from the repo name and a hash of its path (`state.ts:26-34`).
- Events: `run-imported` (the whole run, with all items), `judged`, `mode-set`, `session-started` (`types.ts:10-18`).
- `judged` stores `matchKey`, `ordinal`, `runSeq` (`types.ts:17`, `cli.ts:64`). `compute()` keys calls by `matchKey:ordinal` (`progress.ts:74`, `progress.ts:122`).
- No item number is stored.
- `readEvents` requires `seq` to equal the line number (`state.ts:39`). `compute()` ignores an event type that it does not know (`progress.ts:86`).

## 3. The remedy shapes, priced

Lines are estimates (ASSUMPTION). "Source" counts exclude tests. Every shape needs one new play check for the session in section 5, about 20 to 30 lines in `checks.ts`.

| Shape | Change | Files | Source lines |
|---|---|---|---|
| **a1. Number per run, derived** | The number is the position in the list as it was at the newest import: `campaign(compute(events up to p.run.seq)).ordered`. `find` and `screen` use that list. Nothing new is stored. | `cli.ts:40-45` | 4 to 7 |
| a2. Number per run, stored at import | The import event carries the ordered ids. Old state needs the a1 derivation as a fallback. | `types.ts:10-16`, `cli.ts:23-45` | 10 to 15 |
| a3. Number per run, stored at first serve | A new event records the ordered ids at the first `next`, `show`, `judge` or `prompt`. | `types.ts`, `cli.ts` | 12 to 18 |
| **b. Printed identifier** | Screens print a short id. Commands resolve a prefix among the run items and reject an ambiguous one. Bare numbers are not accepted. | `campaign.ts:76`, `campaign.ts:86`, `cli.ts:10`, `cli.ts:41-45`, `cli.ts:88` | 10 to 16 |
| **c1. Verify and refuse** | Each screen writes a `shown` event (number, id). `judge`, `show` and `prompt` refuse when `ordered[n-1]` is not the id last shown for `n`. | `types.ts`, `cli.ts:41-66` | 15 to 22 |
| c2. Resolve by the record | Same event. A number resolves to the id last shown for it. | same | 15 to 22 |
| **d. Order frozen at first serve** | A new event stores the ordered ids at the first serve. All later commands of that run use that order, including the `next` batch. | `types.ts`, `cli.ts:40-55` | 12 to 18 |

a1 was checked without a code change: a script over the section 1.3 event log computed the derived list. Numbers 1, 2, 3 gave NFR-01, FR-IF-01, `join1`, as the screens showed. Positions at that time gave FR-IF-01, NFR-04, `join1`.

Shape limits:

- **a1** depends on the sort in `campaign()`. If a later tool version changes the sort, a1 gives different numbers for a run that is already imported. a2 does not.
- **c1 and c2** hold one record per number. Two screens can both say "Item 1" (section 1.2: NFR-01, then FR-IF-01). The later record wins. So for a player who remembers the first screen, c2 acts on the second finding, and c1 does the same unless the order has moved again (then it refuses). `show <n>` also becomes ambiguous: it is both a read and a new record.

Pairs:

| Pair | What it adds | Extra source lines |
|---|---|---|
| a1 + b | Screens print the number and the short id. Commands accept both. The number works within a run; the id also works after a new import. | 8 to 12 |
| a1 + run tag | Screens print `run-number`, for example `2-7`. A number from before an import is refused. | 3 to 6 |

## 4. Per shape

### 4.1 What the player sees and types

| Shape | Screen | Player types |
|---|---|---|
| a1, a2, a3 | `Item 7 · …`. The same finding is always 7 in this run. `next` can print numbers out of sequence, for example 3 then 1. | `judge 7 …` |
| b | `Item 9af2e1.1 · …` | `judge 9af2e1.1 …` |
| c1, c2 | As today. The number changes between screens. | `judge 7 …`; c1 can refuse |
| d | `Item 7 · …`. Stable. `next` serves in number order within a new batch. | `judge 7 …` |

### 4.2 The leading set and the focused order

| Shape | Effect |
|---|---|
| a1, a2, a3 | No change. `campaign()` still moves the leading set, and `next --new` still picks from the newest order (`cli.ts:50-51`). Only the labels are fixed. The numbers no longer show the serving priority. |
| b | No change. |
| c1, c2 | No change. |
| d | The order stops moving within a run. A confirmed QUALITY item no longer joins the front, and a disputed item keeps its place. `next` still skips judged items. Replacement behaviour: the focus is fixed at first serve and moves only at the next import. |

### 4.3 A new import

| Shape | Effect |
|---|---|
| a1, a2 | Numbers restart from the new order. A number read before the import can point to a different finding. The acceptance text covers one run only. The run tag pair closes this. |
| a3, d | A new import clears the frozen list. The first serve after it assigns again. Same risk as a1. |
| a, persist across runs (option) | Known ids keep their number; new ids take new numbers. It can be derived from the log. Numbers grow and have gaps. The limit in section 2.3 can give a number to a sibling finding (77 of 378 items share a key). Extra 8 to 12 lines (ASSUMPTION). |
| b | The id of an unchanged finding stays. The limit in section 2.3 applies. |
| c1, c2 | Records must be discarded at import (compare `runSeq`). |

### 4.4 An old saved state

| Shape | Old log on new build |
|---|---|
| a1 | Loads unchanged. Numbers are derived. |
| a2 | Loads with the fallback derivation. No migration of the file. |
| a3, d | Loads. The first serve appends the new event. An older build ignores it (`progress.ts:86`). |
| b | Loads unchanged. |
| c1, c2 | Loads. No records exist, so the build must say what `judge` does before any screen: refuse, or use the position. |

### 4.5 Checks that read numbers or order

| Check | What it does | a1, a2 | a3, d | b | c1, c2 |
|---|---|---|---|---|---|
| T7 (`checks.ts:127`) | `show 1`, `judge 1`, `prompt 1` on one item | passes | passes | fails | passes |
| T8 (`checks.ts:136`) | same, in zsh and bash | passes | passes | fails | passes |
| T10 (`checks.ts:152`) | `show 1` before `next` | passes | passes | fails | passes |
| T13 (`checks.ts:232`) | `judge 1` directly after import | passes | passes | fails | fails if c refuses with no record |
| P1 (`checks.ts:266`) | calls `card(a,"easy",1,…)` | passes | passes | changes if `card` takes a string | passes |
| P5 (`checks.ts:300`) | asserts the last event `seq` is 3 after import, `next`, import | passes | **fails** | passes | **fails** |
| T9 (`checks.ts:146`) | compares `campaign()` with and without a mode change | passes | passes | passes | passes |

The pass and fail cells are read from the check source, not run (ASSUMPTION). No check has two items that move, so no present check can detect this defect.

**The audit also runs the play CLI.** The audit's own check for FR-PLY-01 runs `show 1`, `judge 1` and `prompt 1` on a fixture (`src/checkers/absence-checks.ts`, function `play`). `show 1` is not inside a `try`. Under shape b without bare numbers, that call would fail and the FR-PLY-01 verdict would change (ASSUMPTION). Other audit checks also read `src/play` source (`src/checkers/intent-checks.ts:41-47`). Any build must rerun both self audits.

## 5. The proof session

### 5.1 Steps

Fixture and helpers: those in `docs/DISPLAY-47-PROBE.md` section 5 (`fixture`, `audit`, `imp`, `show`, `judge`). Then:

```bash
fixture base; audit run1
H=p; imp run1
for n in 1 2 3; do show $n; done
judge 1 dispute; judge 2 confirm; judge 3 defer
```

Then read the `judged` events and join them to the run items by `matchKey` and `ordinal`.

Pass line for the build: **each `judged` event names the finding that its screen showed.**

### 5.2 Expected results

| Shape | Typed | `judge 2 confirm` lands on | Result |
|---|---|---|---|
| Pin (measured) | 1, 2, 3 | NFR-04 | fails |
| a1, a2 | 1, 2, 3 | FR-IF-01 | passes (a1 derivation checked; no build) |
| a3, d | 1, 2, 3 | FR-IF-01 | passes (ASSUMPTION) |
| b | `3b57e0.1`, `9af2e1.1`, `b344b9.1` | FR-IF-01 | passes (ASSUMPTION) |
| c1 | 1, 2, 3 | nothing: refused | no wrong write, but the pass line fails (ASSUMPTION) |
| c2 | 1, 2, 3 | FR-IF-01 | passes (ASSUMPTION) |

A second case for the build, from section 1.2: two `next` screens both say "Item 1" under positions. c1 and c2 cannot pass it for the first screen. a, b and d never give the same label to two findings in one run (ASSUMPTION).

## 6. Questions for the owner

1. **Which shape?** (Ruled: see section 7.)
   - a1: 4 to 7 lines, one file, no new state. Recommended.
   - b: 10 to 16 lines, four checks and one audit check affected, longer typing.
   - a1 + b: a1 plus 8 to 12 lines.
   - c1 or c2: 15 to 22 lines, keeps positions, does not cover two screens with one number.
   - d: 12 to 18 lines, stops the focused order within a run.
2. **If a: derived or stored?** (Ruled: see section 7.)
   - a1 derived: smallest; numbers can change if a later version changes the sort.
   - a2 stored at import: 10 to 15 lines; numbers stay as imported.
3. **A number read before a new import:** (Ruled: see section 7.)
   - Leave as is (inside the acceptance text, which covers one run).
   - Run tag: 3 to 6 lines; the player types `2-7`.
   - Persist numbers across runs: 8 to 12 lines; carries the sibling limit of section 2.3.
4. **If b: stay with bare numbers too?** Accepting positions again brings back the defect. Accepting fixed numbers is the a1 + b pair. (Ruled: see section 7.)
5. **Is it acceptable that `next` prints numbers out of sequence** (a and b keep the focused order)? If not, the choice is d. (Ruled: see section 7.)
6. **Is the ordinal slide of section 2.3 filed as its own issue?** It is a finding of this probe, outside #51. This lane files nothing. (Ruled: see section 7.)

## 7. Ruling record

The owner ruled the #51 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #51 by Muse as comment 8073047328. One build, version 0.20.0.

- Question 1: shape a1. Each item keeps one fixed number within a run: its position at the latest import.
- Question 2: derived, not stored. The number is worked out from the event log. Nothing new is stored, and no state migrates. The named cost stands: a later version that changes the sort can change the numbers a run would get; within a run at one version, they cannot move.
- Question 3: leave as is. The acceptance covers one run. After a new import, the numbers belong to the new run, and the import screen prints the leading set with its new numbers, as today. No run tag, no cross-run memory.
- Question 4: not in play. Bare numbers stay, as the fixed numbers of shape a1. No typed identifiers.
- Question 5: acceptable. `next` keeps the focused serving order and may print numbers out of sequence. The number is an identity within the run, not a queue position.
- Question 6: yes. The ordinal slide (section 2.3 of this probe) is filed as issue #53, sequenced after #50. It is outside #51.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #51 and closes it after verifying the build merge.
