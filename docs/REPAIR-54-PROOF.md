# Repair #54 proof

Version 0.24.0. Build lane only. The keyword-less header stays unchanged under #58.

## Change

The collector declares loop and catch names, including pattern names. The loop or catch clause supplies the scope. A var header uses the function binding. A parameter shares the var binding of the same name. Unread names remain eligible for unused-variable findings.

## Gate 0 and comparison

The fresh clone used main at b04a086137cc6a68fff7a286e02656a19a146fce. The remote branch was absent. The tree was clean. Darwin 27.2.0 arm64 and Node v24.15.0 were in use. The AugmentrART and My Own Making checkouts existed. The suite had 122 tests, 121 passed, 0 failed and 1 skipped.

The CLI self audits used SRS.md. Each mode had 84 statements. Plain had 18 PASS, 2 FAIL and 64 INDETERMINATE at the pin and on the branch. Sample had 21 PASS, 2 FAIL and 61 INDETERMINATE at the pin and on the branch. Comparison of intent.json by ID found zero verdict changes in either mode. Each audit exited 2.

## Fixture results

| Line | Result |
|---|---|
| L1 | PASS. The loop name receives the read. The outer name has a finding. |
| L2 | PASS. The catch name receives the read. The outer name has a finding. |
| L3 | PASS. Inner and separate outer owners use their own targets. |
| L4 | PASS. The inside read resolves. The after read has no relation. |
| L5 | PASS. Separate blocks have distinct targets. |
| L6 | PASS. Pattern reads use the inner names. |
| L7 | PASS. Unread outer and inner names have findings. |
| L8 | PASS. Var headers and declarations share the function binding. |
| L9 | PASS. Var and parameter share a binding without ambiguity. |
| L10 | PASS. The block read uses catch. The return uses var. |
| L11 | PASS. The closure reads the loop name. |
| L12 | PASS. TypeScript targets match JavaScript. |
| L13 | PASS. Catch without a name and the keyword-less header stay unchanged. |
| L14 | PASS. R1 to R7 pass. Both self audits match all 84 verdicts. |
| L15 | PASS. The archive audit meets the evidence terms below. |

The branch suite had 135 tests, 134 passed, 0 failed and 1 skipped.

## Evidence

The CLI audit used DESIGN.md on a git archive of My Own Making at 8b0660aa7b864df9e8f65310be0b29465ef5f2d9. The working tree was not used. The pin had 19 unused-variable findings, 17,069 reads relations and 887 dead-code findings. The branch had 22 unused-variable findings, 17,873 reads relations and 887 dead-code findings.

The new findings were index at public/app.js line 857 and error at src/server.js lines 756 and 763. The two wrong reads of level at public/app.js line 489 and the wrong read of field at src/run-pipeline.js line 68 were removed. Unresolved reads remained at 5,771 with no new relations.

The plain CLI self audit used SRS.md. Both wrong reads of verdict at src/checkers/absence-checks.ts line 262 were removed. Unused-variable findings remained at 5 and dead-code findings at 71.

## Price

Git diff measured 11 added and 4 removed source lines in tree-sitter.ts and 2 added and 2 removed lines in cli.ts. The price was 13 added source lines. Checks and this record are excluded. The version literals read 0.24.0.
