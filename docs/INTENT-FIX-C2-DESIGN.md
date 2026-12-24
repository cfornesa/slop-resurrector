# Design: C2 repair and the FR-BUG-05 false FAIL

Status: DRAFT for an owner ruling. No code is changed. Based on [INTENT-DIAGNOSIS.md](INTENT-DIAGNOSIS.md), pin `0eea342`.

## 1. Result first

The first version of the diagnosis said the C2 fix could move 8 statements. It is now corrected. Testing each statement clause by clause gives a lower number.

| Run | Decided | PASS | FAIL | Alignment |
| --- | --- | --- | --- | --- |
| Today | 17 of 91 | 15 | 2 | 88% |
| After this design, plain run | 20 of 91 | 19 | 1 | 95% |
| After this design, run with a verification sample | 23 of 91 | 22 | 1 | 96% |

These are predictions. Nothing was built. The remaining FAIL is FR-PSE-05.

- 3 statements move on any self audit: INT-003, INT-006, NFR-03.
- 3 more move only when a sample is written: FR-REP-06, FR-REP-08, FR-REP-09. A sample needs two earlier run folders.
- 2 do not move: INT-005, FR-INT-06.

The first diagnosis ceiling of 60 falls to **58**, and 3 of the 58 need the sample run.

## 2. Fix A: FR-BUG-05

**Cause.** `src/checkers/intent.ts:110` takes every result whose rule starts with `BUG-`. That includes 24 INDETERMINATE items. They report that a check could not decide. They are not bug findings.

**Change.**

1. A bug finding is a `BUG-` result whose `verdict` is not `INDETERMINATE`.
2. Each bug finding must have `verdict` `POTENTIAL` and a non-empty `evidence` string. A missing verdict still fails.
3. If there is no bug finding, the verdict is INDETERMINATE. Today an empty set passes.
4. The evidence text states both counts: bug findings checked, and INDETERMINATE items left out.

Expected on this repo: PASS, 30 checked, 24 left out.

## 3. Fix B: routing

### 3.1 A check registry comes first

Put the new checks in one table. Each entry holds:

- the statement ID;
- a fingerprint: a hash of the statement text, with spaces normalised;
- the clauses the check tests;
- the phase (section 3.3).

A check runs only when the ID **and** the fingerprint match. A changed statement becomes INDETERMINATE with the reason "The statement text changed after this check was written."

This is needed for two reasons. INT-003 and INT-006 are numbered by position, so one new line above them gives their ID to another statement. And an ID in another repo can mean something else (gap G8).

A registered statement has class STATIC. It must not be UNCHECKABLE, because FR-INT-05 forbids a verdict for that class.

The new checks also run only on a self audit (`package.json` name is `slop-resurrector`). Some of them read the output of the tool that is running. That says nothing about another repo.

### 3.2 Classifier

| Route | Today | Proposed |
| --- | --- | --- |
| METRIC | the words "metric" or "measured", or a number with a unit | a number with a unit or a limit. Text after "Example form:" is ignored. |
| TEST | "test", "acceptance", "hand check" and others | "acceptance test", "test run", "last run", "fixture", "tests shall pass" |
| STATIC, UNCHECKABLE | unchanged | unchanged |

A simulation over the 91 statements changes 15 class labels and no verdict by itself. New totals: STATIC 78, UNCHECKABLE 10, METRIC 3, TEST 0.

The classifier change is label hygiene. The registry is what moves verdicts.

### 3.3 Order of work in one run

Today FR-INT-05 runs in the middle of the loop. Records after it still hold the default INDETERMINATE, so it cannot fail for them. The output checks also run before all findings exist. Use this order:

1. Run all checks that read only source files.
2. Add spaghetti results. Attach source quotes. Write the report and, if requested, the sample.
3. Run the output checks (FR-REP-06, 08, 09) on those files.
4. Run FR-INT-05 last.
5. Write the gap table, SARIF, report and sample again with the final verdicts.

The sample draw is deterministic. The check in step 3 tests structure, not verdict values.

## 4. The checks

**Verdict rule.** FAIL if one tested clause is false. PASS if every clause about the tool's code or output is true. INDETERMINATE if one such clause cannot be tested. A clause about what a person does is named in the evidence as "not checked".

| Statement | What the check tests | Expected |
| --- | --- | --- |
| INT-003 | In the named intent file, each bullet in the requirement and acceptance sections starts with an ID. No ID repeats in the raw file. Each ID has one row in the gap table. Read the raw file, because the parser drops repeats. | PASS (79 ID lines, no repeat, no bullet without an ID) |
| INT-006 | A companion command exists in `package.json`. It reads run folders (`readRun`). It appends decisions to a local path (`src/play/state.ts`). `src/play/` holds no network API (the NFR-01 scan, same patterns). | PASS |
| NFR-03 | `LICENSE` holds the Apache License, Version 2.0 text. The evidence says that publication is not checked. | PASS |
| FR-REP-06 | Every finding has a quote or a stated reason, in SARIF and in the report. Every sample item has a quoted source block. | PASS with a sample. INDETERMINATE without one. |
| FR-REP-08 | The finding sections of the report are lists with no `<table>`. The sample has one nested block for each finding and no table row. The gap table is a table. | PASS with a sample. INDETERMINATE without one. |
| FR-REP-09 | The sample file exists, opens with the listed instructions, names each repo path, and each item has all listed fields with empty verdict and evidence. Person actions are "not checked". | PASS with a sample. INDETERMINATE without one. |
| INT-005 | CLI, report and the three languages can be tested. "Three test subjects" cannot be tested from this repo. | INDETERMINATE |
| FR-INT-06 | No METRIC verdict is ever based on stored data with a date range, because no parser for such data exists. The rule holds only because nothing is judged. | INDETERMINATE |

A check run today on a sample from three self runs found all listed fields and instructions on 56 items, and 287 of 287 findings with a quote or a reason. This supports the expected PASS results. It is not the check itself.

**Trust.** Several of these checks show that a named thing exists in one run. A PASS is one passed check, not proof.

## 5. Guard for the play layer

A verdict that changes from FAIL to PASS counts as Resolved, and a confirmed item then pays points. Here the checker changed, not the code.

Change `toolVersion` from 0.1.0 to 0.2.0 wherever it is written. `compare` in `src/play/progress.ts` then marks the two runs as not comparable and pays nothing.

## 6. Files a build would touch

| File | Change |
| --- | --- |
| `src/checkers/intent-checks.ts` (new) | The registry and the new checks |
| `src/checkers/intent.ts` | FR-BUG-05 filter, registry dispatch, two phases |
| `src/intent/registry.ts` | Classifier |
| `src/cli.ts` | Order of work, tool version |
| `src/checkers/intent.checks.ts` (new) | Tests |

## 7. Acceptance lines for a build

- B1: FR-BUG-05 is PASS on this repo. A fixture with one decided bug finding without `POTENTIAL` gives FAIL. A fixture with no bug finding gives INDETERMINATE.
- B2: A plain self audit gives 20 decided, 19 PASS, 1 FAIL.
- B3: A self audit with two earlier run folders gives 23 decided, 22 PASS, 1 FAIL.
- B4: A changed word in a registered statement gives INDETERMINATE.
- B5: An audit of another repo runs none of the new checks.
- B6: Each new check has one fixture that makes it FAIL.
- B7: A play import of a 0.1.0 run, then a 0.2.0 run, pays no points.

## 8. Rulings needed

1. **Person clauses.** This design lets a statement pass when only its person actions are unchecked (FR-REP-09). The stricter choice leaves FR-REP-09 INDETERMINATE.
2. **INT-005.** It stays INDETERMINATE here. If "three test subjects" counts as a person action, it can pass.
3. **Open source.** NFR-03 passes on the licence file. If "open source" must mean published, it stays INDETERMINATE.

Not in this design: the 107 count in `run.json`, the thin PASS on FR-PSE-04, and the vacuous paths in other existing checks.
