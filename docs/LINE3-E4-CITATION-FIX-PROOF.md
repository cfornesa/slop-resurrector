# Line 3, E4 citation fix proof

## Stopped

The self check found one new bundled part. This fails the part-list kill line.
The changes remain uncommitted. No passing claim is made.

## Gate 0

HEAD and origin/main both matched 7ec98eacd6b60335391d0b785d73474ffaa4c44d.
The branch was codex/line3-e4-citation-fix. The tree was clean.
The tool was 0.34.0, schema 1.2, rules 8.

The first full search ran three helper files as test files.
Each file added one test entry. The files were
dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and
dist/checkers/intent-checks.js. They export checks and do not define tests.
The resulting count was 304 tests, 303 pass, 0 fail and 1 skipped.

After deleting dist and building, the suite used all *checks.js files except
those three helpers. This includes dist/play/checks.js and
dist/repair-57.checks.js. The count was 301 tests, 300 pass, 0 fail and 1 skipped.
The same file selection was used for the branch suite.

## Audit baseline

The clone had installed packages. Both audits used --own-code no.
Plain had no intent file. Sample used samples/first-run-intent.md.
Outputs were outside the clone. The gap table counts intent statements.
The licence parts are in licence.json and do not count as intent statements.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain | 0 | 0 | 0 | Unclear | 106 |
| Sample | 1 | 1 | 0 | Unclear | 106 |

The decider was docs/LICENCE-BUILD-PROOF.md:1 in both runs.

## Work and suite

The design adds Choice A. The collector records reference markers in
licence-rules.json and uses the matching marker for whole-text file evidence.
Statement evidence keeps its existing line. The version changed to 0.35.0.
Rules stayed at 8. The collector holds the version constant and the CLI imports it.

The new fixtures F1 root Apache, F2 root MIT, F3 installed Apache and F4
installed statement passed. The clean suite gave 305 tests, 299 pass, 5 fail
and 1 skipped. The four new fixtures account for the count increase.
Existing L3 cases 5, 10, 12a and 12b still expect line 1. The worked summary
test found 107 parts instead of 106. The lane stopped at the part-list failure.

## Self check and scope failure

The own-code no self run gave Unclear, 107 parts, with
docs/LICENCE-BUILD-PROOF.md:1 as decider. One bundled part was added at
src/collectors. It cites src/collectors/licence-rules.json:1 and is Unclear.
The new identifying marker contains the literal licence trigger
"Licensed under the Apache License". The file scan reads that marker as
licence text. No existing part changed its answer or ID in this run.
The lane stopped before the remaining spot checks and audit differential.

## Pass lines

| Line | Result | Reason |
| --- | --- | --- |
| B1 | PASS | All four new fixtures passed. |
| B2 | FAIL | The spot re-checks were not completed after the stop. |
| B3 | FAIL | The self run had 107 parts. The yes run was not checked. |
| B4 | FAIL | The self part list changed. |
| B5 | FAIL | Five existing tests failed. The count rose by four. |
| B6 | FAIL | The branch audits were not run after the stop. |
| B7 | FAIL | Run determinism and the unchanged audited repo were not verified after the stop. |
| B8 | PASS | The tool version is 0.35.0, rules are 8, and only the ruled design definition changed. |

The requests and httpie branch spot checks were not run. No complete moved
citation list was established. The branch has no commit for this work.

## Second continuation

### Gate 0 and correction

HEAD and origin/main remained at the pin. The branch and six changed files
matched the stopped run. The clean suite reproduced 305 tests, 299 pass,
5 fail and 1 skipped. The five failures were the worked summary and L3 cases
5, 10, 12a and 12b.

C1 replaces literal markers with line numbers in the canonical text files.
The collector reads the canonical line and compares cleaned lines in the
matched file. If no line matches, it keeps the first line of the text block.
Statement citations remain unchanged. The packaging pointer has no named
identifying line. It remains a pointer, not a whole-text licence match.

F5 passed. The MIT copyright line changed from a year slot to 2020.
The whole text still matched. The changed line did not match the canonical
line. The citation fell back to line 1 of the block, which was blank.

C2 changed only these expected lines.

| Test | File | Old | New |
| --- | --- | ---: | ---: |
| L3 case 5 | node_modules/a/LICENSE | 1 | 5 |
| L3 case 10 | LICENSE | 1 | 3 |
| L3 case 12a | idna LICENSE.rst | 1 | 4 |
| L3 case 12b | LICENSE | 1 | 3 |

### Suite and audits

The clean suite gave 306 tests, 305 pass, 0 fail and 1 skipped.
F5 was the only addition to the stopped suite of 305 tests.

| Audit | Stage | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| Plain | Before | 0 | 0 | 0 | Unclear | 106 |
| Plain | After | 0 | 0 | 0 | Unclear | 106 |
| Sample | Before | 1 | 1 | 0 | Unclear | 106 |
| Sample | After | 1 | 1 | 0 | Unclear | 106 |

All statement IDs and verdicts matched. Both audits exited 2. Both deciders
remained docs/LICENCE-BUILD-PROOF.md:1. The new data no longer created the
src/collectors part.

### Spot checks

Both self runs gave Unclear, 106 parts and the same decider at
docs/LICENCE-BUILD-PROOF.md:1. The parts were identical under both own-code
answers. The only moved citation in each was root LICENSE:1 to LICENSE:2.

The requests clone matched c2b307dbefe21177af03f9feb37181a89a799fcc.
The total was Unclear with 18 parts. The moved citations were root LICENSE:1
to LICENSE:3 and idna LICENSE.rst:1 to LICENSE.rst:4. All answers and IDs
matched the record. The requests statement cited METADATA:14. The record
cited METADATA:15. The clone has the classifier at line 14. This difference
was present before the fix. The statement citation stays with the statement.

The httpie clone matched 42af2f786f4e3bf005636aca02e4442128f0115e.
The total was Unclear with 13 parts. The only moved citation was idna
LICENSE.rst:1 to LICENSE.rst:4. All answers and IDs matched the record.
The two Apache declaration rows kept their METADATA citations.
The httpie root kept LICENSE:1 because the canonical line did not match
a complete line in the file.

### Pass lines

| Line | Result | Reason |
| --- | --- | --- |
| B1 | PASS | F1 through F5 passed. |
| B2 | FAIL | The requests statement line differs from the record as noted above. |
| B3 | PASS | Both self runs had 106 parts and the expected total and decider. |
| B4 | PASS | No answer, ID or part-list change. C2 changed four test expectations only. |
| B5 | PASS | 306 tests, 0 fail. F5 was the only addition to 305. |
| B6 | PASS | Both audit verdict lists matched the baseline. |
| B7 | PASS | Repeated licence output was identical. The tracked diff was unchanged by the run. Both external clones had clean Git status. |
| B8 | PASS | Tool 0.35.0, rules 8. Only the ruled design definition changed. |
