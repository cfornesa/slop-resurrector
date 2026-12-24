# C3 step 3 proof

Base: fd70954bd49cc10322f70066b4b10bbfb518b038

Branch: codex/intent-c3-step3-nfr05

Result: PASS. NFR-05 fails in both reports as predicted.

## Assumptions

The check reads the report from the current run. The report marks source
quotes with q elements. The second cell of each gap table row holds the
statement text. The check leaves both out. It counts words separated by
spaces. It uses report block boundaries and the three specified marks.

The sample runs use two earlier plain run folders and the current run.
The baseline and built runs use the same kind of sample. The local
collectors are absent. Audit exit code 2 records reduced coverage.

## Proof

| Proof | Expected | Observed | Result |
| --- | --- | --- | --- |
| P1 | 84 counted, 49 decided, 36 PASS, 13 FAIL, 35 INDETERMINATE, 8 excluded | 84 counted, 49 decided, 36 PASS, 13 FAIL, 35 INDETERMINATE, 8 excluded | PASS |
| P2 | 84 counted, 52 decided, 39 PASS, 13 FAIL, 32 INDETERMINATE, 8 excluded | 84 counted, 52 decided, 39 PASS, 13 FAIL, 32 INDETERMINATE, 8 excluded | PASS |
| P3 | No other verdict changes | All 83 other verdicts match the respective step 2 runs. Only NFR-05 changed from INDETERMINATE to FAIL. | PASS |
| P4 | Sentence, word count, and report-only scope in evidence | Both runs give the evidence below | PASS |

The NFR-05 evidence in both runs was

> The sentence "Spaghetti coverage: files in scope 45, parsed 45, failed 0; import edges resolved 153, unresolved 81; call relations resolved 1026, unresolved 2474; functions measured for parameter counts 941, functions measured for duplicates 941, files scanned for duplicates 44" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched.

## Acceptance

| Line | Result | Evidence |
| --- | --- | --- |
| N1 | PASS | P1 matches the plain counts. |
| N2 | PASS | P2 matches the sample counts. |
| N3 | PASS | P4 records the FAIL evidence in both runs. |
| N4 | PASS | P3 compares all retained IDs. |
| N5 | PASS | The clean report fixture gives INDETERMINATE. |
| N6 | PASS | The source quote and statement quote fixture gives INDETERMINATE. |
| N7 | PASS | The current fingerprint matches. Changed wording gives INDETERMINATE. |
| N8 | PASS | The companion reads the 0.5.0 and 0.6.0 fixture runs. The import gives zero points. |
| N9 | PASS | The build passed. Both test files passed. The test run gave 47 passed and 1 skipped. Git status was unchanged across both audits. |

## Install

npm ci reported 4 vulnerabilities. Two were low and two were critical.
No dependencies changed. The skipped test requires optional proof inputs.
