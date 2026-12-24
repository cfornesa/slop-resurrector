# C4 build proof

Base pin 09129e2dd8c27ff9f03e31a2b74217ceab4e044c. Branch codex/intent-c4-build. Tool version 0.4.0.

## Assumptions

The build uses the current source and the matching dist files. The checks apply to the tool package root. The fixture files and outputs are temporary. The inventory does not inspect dependency code.

## Runs

The fresh clone passed Gate 0. The remote branch did not exist. The design status was RULED and section 8 held the ruling record. npm ci completed. npm reported 4 dependency vulnerabilities. No dependency changes were made.

The 0.3.0 baseline gave 41 decided for the plain run and 44 for the sample run. The built branch gave the results below.

| Proof | Expected | Observed | Result |
| --- | --- | --- | --- |
| P1 | 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE | 46 decided, 34 PASS, 12 FAIL, 45 INDETERMINATE | FAIL |
| P2 | 51 decided, 39 PASS, 12 FAIL, 40 INDETERMINATE | 49 decided, 37 PASS, 12 FAIL, 42 INDETERMINATE | FAIL |
| P3 | One new FAIL, FR-PLY-02 | FR-PLY-02 only | PASS |
| P4 | 84 other statements unchanged in each run | 84 unchanged in each run | PASS |

FR-PLY-02 evidence

> The event log as a link to a missing file in the repo caused the companion to write that file in the audited repo. Bounded search. Searched: the companion source write calls and temporary state path cases. Not searched: Node writes and links changed between the test and the write. A PASS holds inside this bound only.

FR-PLY-01 and NFR-02 stayed INDETERMINATE in both runs. FR-PLY-01 treated the companion types import as outside the allowed path. NFR-02 included the companion CLI and import clock uses in the audit clock search. These are implementation limits. No checks or fixtures were changed after the proof mismatch.

## Acceptance lines

| Line | Result | Evidence |
| --- | --- | --- |
| B1 Plain self audit | FAIL | P1 has 46 decided. |
| B2 Sample self audit | FAIL | P2 has 49 decided. |
| B3 One new FAIL | PASS | P3 names the link case. |
| B4 Other verdicts | PASS | P4 found no differences in either run. |
| B5 Bound notes | PASS | All 7 verdicts contain both fields. The report prints evidence in the gap table. |
| B6 Planted inside | PASS | The table test passed for all 7 checks. |
| B7 Planted outside | PASS | The table test passed for all 7 checks. |
| B8 Hiding and control | PASS | The computed import and failed control tests passed. |
| B9 Wording and foreign root | PASS | The changed word and foreign root tests passed. |
| B10 Audit writes | PASS | Git status was unchanged in the plain audit. The fixture and companion status tests passed. |
| B11 Version import | PASS | The version comparison test gave no resolution points. |
| B12 Build and tests | PASS | npm run build passed. The two test files gave 38 passed, 0 failed, 1 skipped. T11 requires optional proof inputs. |

The table tests use stand-ins. The version test uses run events in memory. The full command sequence for importing both versioned run folders was not exercised.

The proof mismatch stops this build. No commit or push was made.
