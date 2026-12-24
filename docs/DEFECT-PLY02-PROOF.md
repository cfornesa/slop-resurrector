# FR-PLY-02 repair proof

Base 64d4830e51d1ba3df6cfef938a721a95e13174ef. Branch codex/defect-ply02-link.

## Assumptions

The clone matches the pin. The remote branch was absent. The state-layer test file is src/play/checks.ts. The build uses the matching source and dist files.

## Results

npm ci reported 2 low and 2 critical vulnerabilities. No dependency changed.

P1. T12 passed. The import command refused the dangling link with “The event log points into the audited repo. The command cannot run.” The target did not appear. The scratch repo status did not change.

P2. The plain self audit gave 84 counted, 48 decided, 36 PASS, 12 FAIL and 36 INDETERMINATE. The audit excluded 8 lines. FR-PLY-02 was INDETERMINATE. The expected result was 49 decided, 37 PASS, 12 FAIL and 35 INDETERMINATE. The probe uses execFileSync and expects the command to succeed. The required refusal throws. The check catches the error and returns INDETERMINATE. Audit exit code 2 recorded reduced coverage. The audited repo status did not change during the audit.

P3. Not run. P2 did not match. The lane stopped.

P4. T7 passed for the ordinary path. It ran import and judgment and checked the audited repo status after each command. Events were recorded. T13 passed for a linked state folder outside the repo.

## Pass lines

F1 PASS. P1 and T12 cover refusal and the unchanged scratch repo.

F2 FAIL. P2 gave 48 decided. FR-PLY-02 did not PASS.

F3 INDETERMINATE. P3 was not run after the stop.

F4 INDETERMINATE. The full verdict comparison was not run after the stop.

F5 PASS. P4 covers the ordinary path.

F6 PASS. T13 covers the linked state folder outside the repo.

F7 PASS. T14 imported the 0.6.0 and 0.7.0 fixture runs and checked that both showed zero points.

F8 INDETERMINATE. The build passed. The play test file gave 26 PASS, 0 FAIL and 1 skipped test. T11 requires optional proof inputs. The audited repo status stayed the same during P2. The full test suite was not run after the stop.

## Stop

P2 failed. No commit or push was made. The check and its prediction remain unchanged.

## Continuation

The approved scope adds the FR-PLY-02 outcome rule in src/checkers/absence-checks.ts and its test in src/checkers/intent.checks.ts. The companion still exits with an error for the refusal. The check first tests for the target file. It accepts the refusal only with exit code 1 and the exact error text.

## Proof on the completed work

| Proof | Observed | Result |
| --- | --- | --- |
| P1 | T12 refused the write with the named error. No target file appeared. Scratch repo status stayed the same. | PASS |
| P2 | 84 counted, 49 decided, 37 PASS, 12 FAIL, 35 INDETERMINATE, 8 excluded. FR-PLY-02 PASS. | PASS |
| P3 | 84 counted, 52 decided, 40 PASS, 12 FAIL, 32 INDETERMINATE, 8 excluded. FR-PLY-02 PASS. | PASS |
| P4 | T7 imported and judged on a normal state path. Events were recorded. Repo status stayed the same after each command. | PASS |
| P5 | The refusal test gave PASS. An unrelated error gave INDETERMINATE. A file created before an error gave FAIL. | PASS |

The plain and sample audits each returned exit code 2 for reduced coverage. The audited repo status stayed the same across the audits. The pin runs used a fresh clone at the base commit. In each kind of audit, only FR-PLY-02 changed from FAIL to PASS. All other 83 verdicts matched.

## Pass lines

| Line | Result | Evidence |
| --- | --- | --- |
| F1 | PASS | P1 |
| F2 | PASS | P2 |
| F3 | PASS | P3 |
| F4 | PASS | Only FR-PLY-02 changed in the plain and sample runs. |
| F5 | PASS | P4 |
| F6 | PASS | T13 imported and judged with a linked state folder outside the repo. |
| F7 | PASS | T14 imported 0.6.0 and 0.7.0 fixture runs. Both status calls showed zero points. |
| F8 | PASS | The build passed. Both test files passed 51 tests in total. T11 was skipped because its optional proof inputs were absent. Repo status stayed the same during the commands and audits. |
| F9 | PASS | P5 |
