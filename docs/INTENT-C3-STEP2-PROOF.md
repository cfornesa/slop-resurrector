# C3 step 2 proof

Base: d6a9dc2e219b4925b210faeaa8439b9c3afd328b.
Branch: codex/intent-c3-step2-srs.
Result: STOP. A1 fails. The corrected run lists 8 excluded lines.

## Assumptions

The original run stopped at A1 with 11 exclusions. The history block
covered three other old history entries and the new history entry.
The new placement puts the new entry inside the first history block.
The run outputs and baseline clone are outside the amended clone.
The local collectors are absent. Audit exit code 2 records reduced coverage.

## Proof

| Proof | Expected | Observed | Result |
| --- | --- | --- | --- |
| P1 | 84 statements, 36 PASS, 12 FAIL, 36 INDETERMINATE, 7 excluded | 84 statements, 36 PASS, 12 FAIL, 36 INDETERMINATE, 8 excluded | FAIL |
| P2 | 51 decided of 84, 39 PASS, 12 FAIL, 33 INDETERMINATE, 7 excluded | 51 decided of 84, 39 PASS, 12 FAIL, 33 INDETERMINATE, 8 excluded | FAIL |
| P3 | INT-003 and INT-006 PASS. No retained verdict changes. | Both PASS. All 84 retained IDs match the respective plain and sample baseline verdicts. No differences. | PASS |
| P4 | Exact design text on one line. NFR-05 INDETERMINATE in both runs. | Exact match. Both verdicts INDETERMINATE. | PASS |

The plain report first screen shows "75%, on 48 of 84 statements decided (8 lines excluded)."
The sample report shows "76%, on 51 of 84 statements decided (8 lines excluded)."
Both run records and reports list these exclusions.

| File | Line | Reason |
| --- | --- | --- |
| SRS.md | 4 | document metadata |
| SRS.md | 5 | document metadata |
| SRS.md | 81 | timing and scope note |
| SRS.md | 94 | timing and scope note |
| SRS.md | 148 | revision history |
| SRS.md | 149 | revision history |
| SRS.md | 150 | revision history |
| SRS.md | 156 | revision history |

The history blocks cover lines 148 to 150 and line 156.
Line 150 is the new history entry. It is listed as excluded even though
it adds no counted statement. The other seven lines correspond to
INT-001, INT-002, INT-008, INT-009, INT-010, INT-011 and INT-012.
The counted total remains 84.

The baseline used a fresh clone at the pin and SRS.md.
The plain baseline gave 36 PASS, 12 FAIL and 43 INDETERMINATE.
The sample baseline gave 39 PASS, 12 FAIL and 40 INDETERMINATE.
The sample runs used two earlier run folders and the current run.
No check was added for NFR-05.

## Acceptance

| Line | Result | Evidence |
| --- | --- | --- |
| A1 | FAIL | P1 counts 84 but lists 8 exclusions instead of 7. |
| A2 | PASS | P1 gives 48 decided of 84, with 36 PASS, 12 FAIL and 36 INDETERMINATE. |
| A3 | PASS | P2 gives 51 decided of 84, with 39 PASS, 12 FAIL and 33 INDETERMINATE. |
| A4 | PASS | P3 matches both baselines. INT-003 and INT-006 PASS. |
| A5 | PASS | The diff against the pin contains only markers, one history entry and the NFR-05 replacement. |
| A6 | PASS | The new history entry is inside the first history block. The counted total is 84. |
| A7 | PASS | P4 matches the design and both verdicts remain INDETERMINATE. |
| A8 | PASS | The build passed. Both test files passed, with 43 tests passed and 1 skipped. Git status was unchanged across the audits. |

## Install

npm ci reported 4 vulnerabilities, 2 low and 2 critical, in each clone.
No dependencies were changed. The skipped test requires optional proof inputs.

## Owner ruling and final confirmation

Owner ruling, Dec 24, 2026, Choice A. Accept 8 excluded lines.
The list names every line the markers keep out of the counted set.
It names the seven statements and the new revision history line as itself.
The counted total stays 84. The decided-share line reads "(8 lines excluded)".
The parser and the new history line stay as they are.

The first run stopped at A1 with 11 exclusions.
The second run stopped at A1 with 8 exclusions under the first form of A1.
The results above record the second run under that form.

| Proof | Confirmation | Result |
| --- | --- | --- |
| P1 | 84 counted, 48 decided, 36 PASS, 12 FAIL, 36 INDETERMINATE, 8 excluded | PASS |
| P2 | 84 counted, 51 decided, 39 PASS, 12 FAIL, 33 INDETERMINATE, 8 excluded | PASS |
| P3 | INT-003 and INT-006 PASS. All 84 retained verdicts match both baselines. | PASS |
| P4 | NFR-05 matches the design on one line. Both verdicts are INDETERMINATE. | PASS |

The confirmation lists the same eight file, line and reason entries
as the second run. The plain and sample reports both show
"(8 lines excluded)". Line 150 is the new history entry.

| Line | Result | Evidence |
| --- | --- | --- |
| A1 (ruled form) | PASS | 84 counted. Exactly 8 lines are listed in run.json and the report. They are INT-001, INT-002, INT-008, INT-009, INT-010, INT-011, INT-012 and the new history line. The table above gives each file, line and reason. |
| A2 | PASS | P1 gives 48 decided of 84. |
| A3 | PASS | P2 gives 51 decided of 84. |
| A4 | PASS | P3 shows both named IDs PASS and no retained verdict changes. |
| A5 | PASS | The diff contains only markers, one new history entry and the NFR-05 replacement. |
| A6 | PASS | Line 150 is inside the first history block. The total is 84. |
| A7 | PASS | P4 matches the design. Both verdicts are INDETERMINATE. |
| A8 | PASS | The build passed. Both test files passed, with 43 passed and 1 skipped. Git status was unchanged across the confirmation audits. |

Final result: PASS under the ruled form of A1.
