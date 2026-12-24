# C4 build proof

Base pin 09129e2dd8c27ff9f03e31a2b74217ceab4e044c. Branch codex/intent-c4-build. Tool version 0.4.0.

## Assumptions

The build uses matching source and dist files. The checks apply to the tool package root. The fixture files and outputs are temporary.

## Proof

The first build stopped at 46 decided in the plain run and 49 in the sample run. The diagnosis found two implementation gaps. The completion allowed companion type imports and removed the companion entry point from the audit clock inventory. It also added symbols and relations to the two-run comparison. No bound changed.

| Proof | Expected | Observed | Result |
| --- | --- | --- | --- |
| P1 | 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE | 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE | PASS |
| P2 | 51 decided, 39 PASS, 12 FAIL, 40 INDETERMINATE | 51 decided, 39 PASS, 12 FAIL, 40 INDETERMINATE | PASS |
| P3 | One new FAIL, FR-PLY-02 | FR-PLY-02 only | PASS |
| P4 | 84 other statements unchanged in each run | 84 unchanged in each run | PASS |

FR-PLY-02 evidence

> The event log as a link to a missing file in the repo caused the companion to write that file in the audited repo. Bounded search. Searched: the companion source write calls and temporary state path cases. Not searched: Node writes and links changed between the test and the write. A PASS holds inside this bound only.

## Acceptance lines

| Line | Result | Evidence |
| --- | --- | --- |
| B1 Plain self audit | PASS | P1 matches. |
| B2 Sample self audit | PASS | P2 matches. |
| B3 One new FAIL | PASS | P3 names the link case. |
| B4 Other verdicts | PASS | P4 found no differences. |
| B5 Bound notes | PASS | All 7 verdicts contain both fields. The report prints evidence in the gap table. |
| B6 Planted inside | PASS | The table test passed for all 7 checks. |
| B7 Planted outside | PASS | The table test passed for all 7 checks. |
| B8 Hiding and control | PASS | The computed import and failed control tests passed. |
| B9 Wording and foreign root | PASS | The changed word and foreign root tests passed. |
| B10 Audit writes | PASS | The fixture and companion status tests passed. |
| B11 Version import | PASS | The companion imported the 0.3.0 and 0.4.0 plain runs in order. Both status calls showed 0 points. The second import reported that the tool version changed. |
| B12 Build and tests | PASS | npm run build passed. Both test files gave 38 passed, 0 failed, 1 skipped. T11 requires optional proof inputs. |

The table tests use stand-ins. The full B11 test used the companion import command and a temporary state home.
