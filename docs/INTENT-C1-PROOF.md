# C1 evidence build proof

Base pin `bfe9a81db9ff024d2ab22246155c8ae6a91c2be4`. Tool version 0.3.0.

## Assumptions

The audit runs the current build on temporary fixtures. The package root must match the running build. The checks do not establish behavior outside the named cases. The build does not detect a stale dist folder. The sample uses two earlier run folders.

## Runs

```sh
node dist/cli.js audit --repo . --intent SRS.md --out /private/tmp/c1-proof-plain
node dist/cli.js audit --repo . --intent SRS.md --out /private/tmp/c1-proof-sample --verification-runs /private/tmp/c1-base-plain,/private/tmp/c1-proof-plain
```

The baseline used version 0.2.0 on the same clone. The plain baseline had 19 decided. The sample baseline had 22 decided. The collectors jscpd, opengrep, and scip-typescript were absent. Both proof audits returned exit code 2 for reduced coverage.

### P1 Plain self audit

41 decided. 30 PASS, 11 FAIL, 50 INDETERMINATE. Matches the prediction.

### P2 Sample self audit

44 decided. 33 PASS, 11 FAIL, 47 INDETERMINATE. Matches the prediction.

### P3 New FAIL verdicts

Both runs have the same 10 new FAIL verdicts. The plain run evidence follows. The sample run evidence is identical for these statements.

#### FR-EXT-01

> Fixture grade D. sample gave function a.ts:1-4 (expected). item gave no definition (failed). err gave no definition (failed). Box gave class a.ts:5-8 (expected). field gave no definition (failed). method gave function a.ts:7-7 (expected). Shape gave structure a.ts:9-9 (expected). value gave variable a.ts:10-10 (expected).

#### FR-QUAL-02

> Fixture grade D. no incoming call gave a finding (expected). entry point gave no finding (expected). reference without call gave no finding (failed).

#### FR-BUG-01

> Fixture grade D. declared unchecked gave a finding (expected). inferred unchecked gave no finding (failed). checked gave no finding (expected).

#### FR-BUG-02

> Fixture grade D. file open gave a finding (expected). handle open gave a finding (expected). connection open gave a finding (expected). file closed gave a finding (failed). close on one path gave no finding (failed).

#### FR-BUG-03

> Fixture grade D. count mismatch gave a finding (expected). named mismatch gave no finding (failed). correct call gave no finding (expected).

#### FR-BUG-04

> Fixture grade D. inside handler gave no finding (expected). no handler gave a finding (expected). after unrelated handler gave no finding (failed).

#### FR-SPG-04

> Fixture grade D. SPG-CYCLE-IMPORT call-two/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: call-two/a.ts -> call-two/b.ts. call-two/a.ts -> call-two/b.ts removed. Cycle remains: no. (expected). SPG-CYCLE-IMPORT cycles/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: cycles/a.ts -> cycles/b.ts. cycles/a.ts -> cycles/b.ts removed. Cycle remains: yes. (failed). SPG-CYCLE-IMPORT import-two/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: import-two/a.ts -> import-two/b.ts. import-two/a.ts -> import-two/b.ts removed. Cycle remains: no. (expected). SPG-CYCLE-CALL call-two/a.ts gave Move one call edge from the shortest cycle behind a new function boundary. Recheck the same function group. Selected edge: a -> b. a -> b removed. Cycle remains: no. (expected). SPG-CYCLE-CALL cycles/a.ts gave Move one call edge from the shortest cycle behind a new function boundary. Recheck the same function group. Selected edge: a -> b. a -> b removed. Cycle remains: yes. (failed).

#### FR-SPG-05

> Fixture grade D. SPG-VERBOSE-LENGTH single gave Move the selected top-level block to a helper function. Selected block: single.ts:103-103. lines change: 104 to 104. (failed). SPG-VERBOSE-LENGTH lengthOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:100-100. lines change: 101 to 101. (failed). SPG-VERBOSE-BRANCHES branchesOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:205-205. branches change: 21 to 20. (expected). SPG-VERBOSE-NESTING nestingOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:254-254. The selected top-level block contains all measured nesting. The change moves the depth into a helper function. (expected). SPG-VERBOSE-DUPLICATE duplicateOver gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 12 to 6. (expected). SPG-VERBOSE-DUPLICATE branchesOver gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 20 to 14. (expected). SPG-VERBOSE-DUPLICATE branchesAt gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 20 to 14. (expected).

#### FR-PLY-04

> Fixture grade D. second file failed gave Resolved (failed). both files parsed gave Resolved (expected).

#### FR-PLY-06

> Fixture grade D. dispute followed by move gave points 1, call undefined (failed).

### P4 Verdict stability

The 69 statements outside the 22 links kept their 0.2.0 verdicts in both runs. No differences. The earlier FAIL is FR-PSE-05.

## Acceptance lines

| Line | Result | Evidence |
| --- | --- | --- |
| A1 | PASS | P1 gives 41 decided, 30 PASS, 11 FAIL, 50 INDETERMINATE. |
| A2 | PASS | P2 gives 44 decided, 33 PASS, 11 FAIL, 47 INDETERMINATE. |
| A3 | PASS | P3 quotes the 10 new FAIL results. |
| A4 | PASS | P4 compares all 69 other statements in both runs. |
| A5 | PASS | The A5 test checks the real result and an opposite stand-in for each of the 22 checks. All 44 cases passed. |
| A6 | PASS | The A6 test changes a word and gets INDETERMINATE. |
| A7 | PASS | The A7 test checks a foreign root and a copy. A separate audit of the copy gave INDETERMINATE with the root guard reason for all 22 checks. |
| A8 | PASS | The A8 test throws an error and gets INDETERMINATE. |
| A9 | PASS | The play command imported the 0.2.0 and 0.3.0 plain runs in order. Status showed 0 points and no resolved items. The version change was reported. |
| A10 | PASS | The output of git status --porcelain=v1 was identical before and after both audits. |
| A11 | PASS | npm run build passed. The intent test file passed 9 tests. The play test file passed 23 tests and skipped T11 because it requires optional proof inputs. The full suite passed. |

## Document conflicts

FR-QUAL-02 asks for no incoming call and no entry point mark. The tool counts a reference as a use and reads no entry point marks. FR-PLY-04 asks for parsed files. The companion design also permits a deleted file to count as resolved. The SRS remains unchanged.
