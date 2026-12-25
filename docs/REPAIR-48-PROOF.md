# Repair proof for #48

Pin `97911eb60c843d9a8a2408a4902cea552b64240c`. Branch `codex/repair-48-lesson-fit`. This lane does not merge or change the issue.

## Assumptions and Gate 0

The supplied ruling sets the allowed lessons. The two new links are assumptions. Their status is UNVERIFIED. The audit gate compares verdicts on this machine.

- OS: Darwin 27.2.0 arm64. Node: v24.15.0.
- AugmentrART checkout exists at `/Users/Fornesus/Code/augmentrart`.
- My Own Making checkout exists at `/Users/Fornesus/Code/my-own-making-release-merge`.
- Origin matched cfornesa/slop-resurrector. HEAD and remote main matched the pin. The tree was clean. The remote branch did not exist.
- `npm ci` and `npm run build` passed. The pin suite gave 102 tests, 101 passed, 0 failed and 1 skipped. T11 had no proof inputs.
- The source mapping, 28 entries, titles, filter, uncertain test and both version literals matched the request. No code or check named Validation and ESLint. The design table named it.
- Plain runs A and B each gave 40 PASS, 11 FAIL and 33 INDETERMINATE. Sample run C gave 43 PASS, 11 FAIL and 30 INDETERMINATE. A and B had no verdict differences.
- All three audits exited 2. jscpd, opengrep and scip-typescript were absent.

## Build

1. Resource entries can name rules. The filter checks the concept and mode, then the optional rule list.
2. The mismatch rule gets two new entries. The hard entry stays shared with SPG-PARAMS.
3. Failure handling and the cycle entry use rule lists. The unused code entry that fits no rule was removed.
4. The filter checks membership in the concept list. An unmapped rule has no resource.
5. The card uses the existing uncertain test. An uncertain item has no resource.
6. The play check pins the served triples. The design table and M4 describe the filter.

The campaign import now includes conceptRules. The filter uses this list to reject unmapped rules.

## Changed files

- `src/play/resources.json`
- `src/play/campaign.ts`
- `src/play/checks.ts`
- `src/cli.ts`
- `docs/GAMIFIED-DESIGN.md`
- `docs/REPAIR-48-PROOF.md`

## Pass lines

- P1 PASS. Scripted show: mismatch served Functions from javascript.info at easy and MDN at medium, both UNVERIFIED. Hard served More on Functions, VERIFIED.
- P2 PASS. SPG-PARAMS showed its three original lessons in their modes. Neither new entry appeared.
- P3 PASS. Resource not closed showed no resource in any mode. Throw without handler kept its three lessons.
- P4 PASS. Cycle call showed no medium resource and kept its easy and hard lessons. Cycle import kept its three lessons.
- P5 PASS. No screen showed Validation and ESLint. Both unused code rules kept the other lessons.
- P6 PASS. Hotspot, INTENT-INDETERMINATE, an unknown rule and an uncertain SPG-PARAMS item showed no resource.
- P7 PASS. The pinned list and served triples match. The count changed from 50 to 44. No test revision was needed.
- P8 PASS. The full suite gave 103 tests, 102 passed, 0 failed and 1 skipped. T11 had no proof inputs.
- P9 PASS. Plain A versus G and B versus H each had 84 verdicts and 0 differences. Sample C versus I had 84 verdicts and 0 differences. All build audits exited 2. The same three collectors were absent.
- P10 PASS. Both version literals read 0.19.0. The design table and M4 match the shipped entries and filter.

The scripted sessions used a scratch play home. The 42 show screens were checked against the pin lessons and the ruling. The screen log is in the scratch folder as session.log.

## Pin verdicts

Each row identifies the statement in gap-table.json. Plain is run A. Sample is run C.

| Statement | Plain | Sample |
|---|---|---|
| INT-003 | PASS | PASS |
| INT-004 | INDETERMINATE | INDETERMINATE |
| INT-005 | INDETERMINATE | INDETERMINATE |
| INT-006 | PASS | PASS |
| INT-007 | INDETERMINATE | INDETERMINATE |
| FR-EXT-01 | FAIL | FAIL |
| FR-EXT-02 | PASS | PASS |
| FR-EXT-03 | PASS | PASS |
| FR-EXT-04 | INDETERMINATE | INDETERMINATE |
| FR-QUAL-01 | INDETERMINATE | INDETERMINATE |
| FR-QUAL-02 | FAIL | FAIL |
| FR-QUAL-03 | PASS | PASS |
| FR-QUAL-04 | PASS | PASS |
| FR-BUG-01 | FAIL | FAIL |
| FR-BUG-02 | FAIL | FAIL |
| FR-BUG-03 | FAIL | FAIL |
| FR-BUG-04 | FAIL | FAIL |
| FR-BUG-05 | PASS | PASS |
| FR-INT-01 | PASS | PASS |
| FR-INT-02 | PASS | PASS |
| FR-INT-03 | PASS | PASS |
| FR-INT-04 | PASS | PASS |
| FR-INT-05 | PASS | PASS |
| FR-INT-06 | INDETERMINATE | INDETERMINATE |
| FR-INT-07 | INDETERMINATE | INDETERMINATE |
| FR-PSE-01 | PASS | PASS |
| FR-PSE-02 | PASS | PASS |
| FR-PSE-03 | PASS | PASS |
| FR-PSE-04 | PASS | PASS |
| FR-PSE-05 | FAIL | FAIL |
| FR-REP-01 | PASS | PASS |
| FR-REP-02 | PASS | PASS |
| FR-REP-03 | PASS | PASS |
| FR-REP-04 | PASS | PASS |
| FR-REP-05 | PASS | PASS |
| FR-REP-06 | INDETERMINATE | PASS |
| FR-REP-07 | INDETERMINATE | INDETERMINATE |
| FR-REP-08 | INDETERMINATE | PASS |
| FR-REP-09 | INDETERMINATE | PASS |
| FR-REP-10 | INDETERMINATE | INDETERMINATE |
| FR-META-01 | PASS | PASS |
| FR-META-02 | PASS | PASS |
| FR-META-03 | PASS | PASS |
| FR-IF-01 | PASS | PASS |
| FR-IF-02 | PASS | PASS |
| FR-IF-03 | PASS | PASS |
| FR-IF-04 | INDETERMINATE | INDETERMINATE |
| FR-SPG-01 | PASS | PASS |
| FR-SPG-02 | PASS | PASS |
| FR-SPG-03 | PASS | PASS |
| FR-SPG-04 | FAIL | FAIL |
| FR-SPG-05 | FAIL | FAIL |
| FR-SPG-06 | PASS | PASS |
| FR-SPG-07 | INDETERMINATE | INDETERMINATE |
| FR-SPG-08 | INDETERMINATE | INDETERMINATE |
| FR-ARC-01 | INDETERMINATE | INDETERMINATE |
| FR-ARC-02 | INDETERMINATE | INDETERMINATE |
| FR-MD-01 | INDETERMINATE | INDETERMINATE |
| FR-MD-02 | INDETERMINATE | INDETERMINATE |
| FR-DOC-01 | INDETERMINATE | INDETERMINATE |
| FR-PSE-06 | INDETERMINATE | INDETERMINATE |
| FR-INT-08 | INDETERMINATE | INDETERMINATE |
| FR-REP-11 | INDETERMINATE | INDETERMINATE |
| FR-APL-01 | INDETERMINATE | INDETERMINATE |
| FR-APL-02 | INDETERMINATE | INDETERMINATE |
| FR-APL-03 | INDETERMINATE | INDETERMINATE |
| FR-PLY-01 | PASS | PASS |
| FR-PLY-02 | PASS | PASS |
| FR-PLY-03 | PASS | PASS |
| FR-PLY-04 | PASS | PASS |
| FR-PLY-05 | PASS | PASS |
| FR-PLY-06 | FAIL | FAIL |
| FR-PLY-07 | PASS | PASS |
| NFR-01 | PASS | PASS |
| NFR-02 | PASS | PASS |
| NFR-03 | INDETERMINATE | INDETERMINATE |
| NFR-04 | PASS | PASS |
| NFR-05 | FAIL | FAIL |
| NFR-06 | INDETERMINATE | INDETERMINATE |
| ACC-01 | INDETERMINATE | INDETERMINATE |
| ACC-02 | INDETERMINATE | INDETERMINATE |
| ACC-03 | INDETERMINATE | INDETERMINATE |
| ACC-04 | INDETERMINATE | INDETERMINATE |
| KILL-01 | INDETERMINATE | INDETERMINATE |

## Served triples

| Rule | Mode | Title |
|---|---|---|
| SPG-CYCLE-IMPORT | easy | Circular dependency |
| SPG-CYCLE-IMPORT | medium | JavaScript modules |
| SPG-CYCLE-IMPORT | hard | Dependency inversion principle |
| SPG-CYCLE-CALL | easy | Circular dependency |
| SPG-CYCLE-CALL | hard | Dependency inversion principle |
| SPG-SHARED-STATE | easy | Global variable |
| SPG-SHARED-STATE | medium | Variable scope, closure |
| SPG-SHARED-STATE | hard | Reading 8: Mutability & Immutability |
| SPG-VERBOSE-LENGTH | easy | Long Method |
| SPG-VERBOSE-LENGTH | medium | Extract Method |
| SPG-VERBOSE-LENGTH | hard | Replace Nested Conditional with Guard Clauses |
| SPG-VERBOSE-BRANCHES | easy | Long Method |
| SPG-VERBOSE-BRANCHES | medium | Extract Method |
| SPG-VERBOSE-BRANCHES | hard | Replace Nested Conditional with Guard Clauses |
| SPG-VERBOSE-NESTING | easy | Long Method |
| SPG-VERBOSE-NESTING | medium | Extract Method |
| SPG-VERBOSE-NESTING | hard | Replace Nested Conditional with Guard Clauses |
| SPG-VERBOSE-DUPLICATE | easy | Duplicate Code |
| SPG-VERBOSE-DUPLICATE | medium | Reading 4: Code Review |
| SPG-VERBOSE-DUPLICATE | hard | Beck Design Rules |
| QUAL-DUPLICATES | easy | Duplicate Code |
| QUAL-DUPLICATES | medium | Reading 4: Code Review |
| QUAL-DUPLICATES | hard | Beck Design Rules |
| SPG-PARAMS | easy | Long Parameter List |
| SPG-PARAMS | medium | Introduce Parameter Object |
| SPG-PARAMS | hard | More on Functions |
| BUG-CALL-SIGNATURE-MISMATCH | hard | More on Functions |
| BUG-CALL-SIGNATURE-MISMATCH | easy | Functions |
| BUG-CALL-SIGNATURE-MISMATCH | medium | Functions |
| BUG-THROW-WITHOUT-HANDLER | easy | Error handling, "try...catch" |
| BUG-THROW-WITHOUT-HANDLER | medium | Control flow and error handling |
| BUG-THROW-WITHOUT-HANDLER | hard | Errors |
| BUG-NULL-USE | easy | Null |
| BUG-NULL-USE | medium | Optional chaining '?.' |
| BUG-NULL-USE | hard | Narrowing |
| QUAL-DEAD-CODE | easy | Dead Code |
| QUAL-DEAD-CODE | medium | no-unused-vars |
| QUAL-DEAD-CODE | hard | Knip |
| QUAL-UNUSED-VARIABLE | easy | Dead Code |
| QUAL-UNUSED-VARIABLE | medium | no-unused-vars |
| QUAL-UNUSED-VARIABLE | hard | Knip |
| INTENT-FAIL | easy | Automated testing with Mocha |
| INTENT-FAIL | medium | Reading 6: Specifications |
| INTENT-FAIL | hard | 6.005 Software Construction |
