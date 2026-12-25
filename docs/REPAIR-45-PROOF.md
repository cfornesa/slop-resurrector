# Repair proof for #45

Pin `470d45ac40b8d225e03f095484ba19827141447e`. Branch `codex/repair-45-arrow-param`.

## Gate 0

The existing clone was at the pin on the named branch. Git status showed the eight scoped source and fixture files. Both CLI version literals were 0.15.0. The collector read the function's own parameter fields. The signature expression and the declaration pass matched the pin. Remote main matched the pin. The remote branch did not exist.

The build lane reproduced the defect before the repair. The evidence fixture gave create and erase required 0, max 0 and rest false. Each one-argument call produced a POTENTIAL finding with range 0 to 0.

## P1 — Fixture models and findings

The new test passed. The table gives required, max and rest. Each call without a finding had no signature mismatch.

| File | Function | Model | Calls and outcomes |
|---|---|---|---|
| evidence.mjs | create | 1, 1, false | Line 3 none |
| evidence.mjs | erase | 1, 1, false | Lines 4 and 5 none |
| mismatch.mjs | create | 1, 1, false | Line 3 POTENTIAL, 1 to 1 |
| mismatch.mjs | erase | 1, 1, false | Line 4 POTENTIAL, 1 to 1 |
| controls.mjs | single | 1, 1, false | Line 6 none |
| controls.mjs | empty | 0, 0, false | Line 7 none, line 8 POTENTIAL, 0 to 0 |
| controls.mjs | pair | 2, 2, false | Line 9 none |
| controls.mjs | optional | 1, 2, false | Lines 10 and 11 none, line 12 POTENTIAL, 1 to 2 |
| controls.mjs | rest | 0, null, true | Lines 13 and 14 none |
| nested.mjs | wrap | 1, 1, false | Line 2 none |
| nested.mjs | anonymous-1-39 | 2, 2, false | Callback has no direct call |
| typed.ts | pick | 1, 1, false | Line 2 none |

## P2 — Plain audit

The pin and the working tree each gave 40 PASS, 11 FAIL and 33 INDETERMINATE. Both excluded 9 lines. The comparison of all 84 IDs found no verdict change.

## P3 — Sample audit

The pin and the working tree each gave 43 PASS, 11 FAIL and 30 INDETERMINATE. Both excluded 9 lines. The comparison of all 84 IDs found no verdict change.

The audits ran before this proof document was written. This document is not a code, fixture or test file. The audits were not run again after it was written.

## P4-R — Finding and count comparison

Both audit pairs gave the same finding changes.

### P4-R1 — Group A, pre-existing files

No concrete finding was added, removed or changed on a pre-existing file. The two aggregate entries changed as follows.

| Rule | Marker | Pin site and value | Working tree site and value | Cause |
|---|---|---|---|---|
| QUAL-DUPLICATES | INDETERMINATE | fixtures/spaghetti/call-two/a.ts:1, jscpd absent | fixtures/signature-arrow/controls.mjs:1, jscpd absent | The new fixture became the pointed location for the global entry |
| BUG-CALL-SIGNATURE-MISMATCH | INDETERMINATE | src/checkers/intent.checks.ts:24, 554 library calls | Same site, 556 library calls | Two library calls in src/collectors/tree-sitter.checks.ts |

The signature aggregate has no required range or concrete call site.

### P4-R2 — Group B, new scoped files

Exactly seven findings appeared on new files in each audit.

| Rule | Marker | Site | Result |
|---|---|---|---|
| QUAL-DUPLICATES | INDETERMINATE | fixtures/signature-arrow/controls.mjs:1 | jscpd absent |
| BUG-CALL-SIGNATURE-MISMATCH | POTENTIAL | fixtures/signature-arrow/controls.mjs:8 | empty(1), range 0 to 0 |
| BUG-CALL-SIGNATURE-MISMATCH | POTENTIAL | fixtures/signature-arrow/controls.mjs:12 | optional(), range 1 to 2 |
| BUG-CALL-SIGNATURE-MISMATCH | POTENTIAL | fixtures/signature-arrow/mismatch.mjs:3 | create(), range 1 to 1 |
| BUG-CALL-SIGNATURE-MISMATCH | POTENTIAL | fixtures/signature-arrow/mismatch.mjs:4 | erase with two arguments, range 1 to 1 |
| BUG-NULL-USE | POTENTIAL | src/collectors/tree-sitter.checks.ts:14 | FALSE, as ruled by Muse |
| BUG-NULL-USE | POTENTIAL | src/collectors/tree-sitter.checks.ts:31 | FALSE, as ruled by Muse |

At line 14, models is initialized with an array literal. One tuple holds null as the maximum for the rest case. The checker reads the tuple value as a property of the variable. At line 31, calls is initialized with an array literal. Some tuples hold null as the expected message for no finding. The checker reads that value as a property of the variable. Neither variable is null. These findings were left unchanged under the lane ruling.

### P4-R3 — Group C, metrics and counts

| Metric | Pin | Working tree | Files that account for the change |
|---|---:|---:|---|
| collectTreeSitter lines | 166 | 168 | src/collectors/tree-sitter.ts |
| collectTreeSitter branch markers | 479 | 483 | src/collectors/tree-sitter.ts |
| SPG-VERBOSE-BRANCHES count at line 128 | 144 | 147 | src/collectors/tree-sitter.ts |
| SPG-VERBOSE-LENGTH count at line 128 | 166 | 168 | src/collectors/tree-sitter.ts |
| Library calls | 554 | 556 | src/collectors/tree-sitter.checks.ts |
| QUAL-DEAD-CODE filter references at src/checkers/intent.checks.ts:107 | 170 | 173 | New test and fixture sources |
| FR-PSE-05 pseudocode lines checked | 5,188 | 5,236 | New test, five fixtures and two added collector lines |
| Files in scope, read and parsed | 46 | 52 | New test and five fixtures |
| Files failed | 0 | 0 | No change |
| Import edges resolved | 162 | 165 | New test |
| Import edges unresolved | 88 | 91 | New test |
| Call relations resolved | 1,209 | 1,230 | New test, fixtures and collector |
| Call relations unresolved | 2,809 | 2,827 | New test and nested.mjs |
| Functions measured for parameters | 1,074 | 1,092 | New test and fixtures |
| Functions measured for duplicates | 1,074 | 1,092 | New test and fixtures |
| Files scanned for duplicates | 45 | 51 | New test and fixtures |
| SARIF findings, plain | 364 | 370 | Group A and B changes |
| SARIF findings, sample | 361 | 367 | Group A and B changes |
| Meta prompt files | 232 | 256 | Added findings and changed finding output |

NFR-05 evidence reported the changed coverage counts. Its sentence length remained 38 words. Its verdict remained FAIL. The pseudocode line increase comprised 34 lines in the new test, 12 in the five fixtures and 2 in the collector.

### P4-R4 — Verdicts

All 84 verdicts matched the pin by ID in each audit. Both audits excluded 9 lines. P2 and P3 give the totals.

## P5 — Full suite

The build passed. The suite ran dist/checkers/intent.checks.js, dist/play/checks.js, dist/render/pseudocode.checks.js and dist/collectors/tree-sitter.checks.js. It ran 83 tests with 82 passed, 0 failed and 1 skipped. T11 requires optional proof inputs. The new test also passed alone.

## B1 — Version

Both toolVersion literals in src/cli.ts read 0.15.0.

## B2 — Scope

The nine scoped files are listed below.

- src/collectors/tree-sitter.ts
- src/cli.ts
- src/collectors/tree-sitter.checks.ts
- fixtures/signature-arrow/evidence.mjs
- fixtures/signature-arrow/mismatch.mjs
- fixtures/signature-arrow/controls.mjs
- fixtures/signature-arrow/nested.mjs
- fixtures/signature-arrow/typed.ts
- docs/REPAIR-45-PROOF.md

## B3 — Build and tests

npm run build passed. P5 lists all four test files and the counts. There were zero failures.

## B4 — Audit status

Git status before and after the audits was unchanged. Audit output was outside the repo.

## B5 — Work outside scope

No checker change was made. Line 235 of the pin was unchanged. No signature text changed. No other Slice R issue was touched. No merge was performed.
