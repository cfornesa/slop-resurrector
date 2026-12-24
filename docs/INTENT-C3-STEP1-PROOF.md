# C3 step 1 proof

Base: 7ab668743161c8e2c4924eeeaa4f47ff63ebb48b.
Branch: codex/intent-c3-step1-build. Tool version: 0.5.0.

## Assumptions

The plain run uses SRS.md without markers. The parser fixtures use temporary files.
The run outputs and companion state are outside the audited repo.
The local collectors jscpd, opengrep, and scip-typescript are absent.
The audit exits with code 2 for reduced coverage. The run and report record the missing collectors.

## Proof

| Proof | Expected | Observed | Result |
| --- | --- | --- | --- |
| P1 | 91 statements, 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE, 0 excluded | 91 statements, 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE, 0 excluded | PASS |
| P2 | Same verdict for every ID as the 0.4.0 plain run | 91 IDs compared. No differences. | PASS |
| P3 | INT-003 and INT-006 PASS | Both PASS | PASS |

The 0.4.0 baseline and 0.5.0 run used the same clone and named intent file.
The report shows 75%, on 48 of 91 statements decided.

## Acceptance

| Line | Result | Evidence |
| --- | --- | --- |
| E1 Plain self audit | PASS | P1 and P2 match. |
| E2 Named IDs | PASS | P3 matches. |
| E3 Marked block | PASS | Fixture audit lists both lines with file, line, and reason in run.json and report.html. The summary shows 2 lines excluded. |
| E4 Requirement bullet | PASS | Fixture keeps FR-INT-01. The report states that the marker was ignored. |
| E5 Open block | PASS | Fixture keeps the line. The run and report record the open block. |
| E6 Numbering order | PASS | The fixture keeps the IDs from the plain file after the excluded block. |
| E7 Companion import | PASS | Imported the 0.4.0 run and then the 0.5.0 run. Both status calls showed 0 points. The version change made the runs not comparable. |
| E8 Audit isolation | PASS | The fixture Git status was unchanged. The self audit Git status was unchanged. No network call, model call, or agent run was used by the fixtures. |
| E9 Build and tests | PASS | npm run build passed. Both test files passed: 43 passed, 0 failed, 1 skipped. T11 requires optional proof inputs. |

## Install

npm ci reported 2 vulnerabilities: 1 low and 1 critical.
No dependency changes were made.
