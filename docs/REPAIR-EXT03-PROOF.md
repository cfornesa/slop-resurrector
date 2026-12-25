# FR-EXT-03 repair proof

Pin: 080cc6262d14f92205d7da3a688ca62ec1006c0b. Branch: codex/repair-ext03-build.

## Assumptions and gate

The repair marks same-name functions when an ambiguous call is found. A duplicate name without a call keeps the existing dead code result. This follows R1 and the guard column in section 3.1. Export lists use module declarations. Default exports keep their existing path.

A fresh clone had the exact pin and no remote branch of this name. The collector contained the two paths described in the starter. The plain pin audit gave 38 PASS, 13 FAIL and 33 INDETERMINATE. Both FR-EXT-03 and FR-PSE-03 failed. The install reported 2 vulnerabilities, 1 low and 1 critical. No dependency changed. A second fresh clone used for the pin sample reported 4 vulnerabilities, 2 low and 2 critical.

## P1 Plain self audit

50 of 84 decided. 38 PASS, 12 FAIL, 34 INDETERMINATE. 9 lines excluded. FR-EXT-03 is INDETERMINATE. FR-PSE-03 is FAIL.

## P2 Sample self audit

53 of 84 decided. 41 PASS, 12 FAIL, 31 INDETERMINATE. FR-EXT-03 is INDETERMINATE. FR-PSE-03 is FAIL. The sample used two copies of the pin plain run and the current run.

## P3 Verdict comparison

Each row compares the pin and branch verdict for the same statement. P means PASS, F means FAIL and I means INDETERMINATE.

| Statement | Plain pin | Plain branch | Sample pin | Sample branch |
| --- | --- | --- | --- | --- |
| INT-003 | P | P | P | P |
| INT-004 | I | I | I | I |
| INT-005 | I | I | I | I |
| INT-006 | P | P | P | P |
| INT-007 | I | I | I | I |
| FR-EXT-01 | F | F | F | F |
| FR-EXT-02 | P | P | P | P |
| FR-EXT-03 | F | I | F | I |
| FR-EXT-04 | I | I | I | I |
| FR-QUAL-01 | I | I | I | I |
| FR-QUAL-02 | F | F | F | F |
| FR-QUAL-03 | P | P | P | P |
| FR-QUAL-04 | P | P | P | P |
| FR-BUG-01 | F | F | F | F |
| FR-BUG-02 | F | F | F | F |
| FR-BUG-03 | F | F | F | F |
| FR-BUG-04 | F | F | F | F |
| FR-BUG-05 | P | P | P | P |
| FR-INT-01 | P | P | P | P |
| FR-INT-02 | P | P | P | P |
| FR-INT-03 | P | P | P | P |
| FR-INT-04 | P | P | P | P |
| FR-INT-05 | P | P | P | P |
| FR-INT-06 | I | I | I | I |
| FR-INT-07 | I | I | I | I |
| FR-PSE-01 | P | P | P | P |
| FR-PSE-02 | P | P | P | P |
| FR-PSE-03 | F | F | F | F |
| FR-PSE-04 | P | P | P | P |
| FR-PSE-05 | F | F | F | F |
| FR-REP-01 | P | P | P | P |
| FR-REP-02 | P | P | P | P |
| FR-REP-03 | P | P | P | P |
| FR-REP-04 | P | P | P | P |
| FR-REP-05 | P | P | P | P |
| FR-REP-06 | I | I | P | P |
| FR-REP-07 | I | I | I | I |
| FR-REP-08 | I | I | P | P |
| FR-REP-09 | I | I | P | P |
| FR-REP-10 | I | I | I | I |
| FR-META-01 | P | P | P | P |
| FR-META-02 | P | P | P | P |
| FR-META-03 | P | P | P | P |
| FR-IF-01 | P | P | P | P |
| FR-IF-02 | P | P | P | P |
| FR-IF-03 | P | P | P | P |
| FR-IF-04 | I | I | I | I |
| FR-SPG-01 | P | P | P | P |
| FR-SPG-02 | P | P | P | P |
| FR-SPG-03 | P | P | P | P |
| FR-SPG-04 | F | F | F | F |
| FR-SPG-05 | F | F | F | F |
| FR-SPG-06 | P | P | P | P |
| FR-SPG-07 | I | I | I | I |
| FR-SPG-08 | I | I | I | I |
| FR-ARC-01 | I | I | I | I |
| FR-ARC-02 | I | I | I | I |
| FR-MD-01 | I | I | I | I |
| FR-MD-02 | I | I | I | I |
| FR-DOC-01 | I | I | I | I |
| FR-PSE-06 | I | I | I | I |
| FR-INT-08 | I | I | I | I |
| FR-REP-11 | I | I | I | I |
| FR-APL-01 | I | I | I | I |
| FR-APL-02 | I | I | I | I |
| FR-APL-03 | I | I | I | I |
| FR-PLY-01 | P | P | P | P |
| FR-PLY-02 | P | P | P | P |
| FR-PLY-03 | P | P | P | P |
| FR-PLY-04 | P | P | P | P |
| FR-PLY-05 | P | P | P | P |
| FR-PLY-06 | F | F | F | F |
| FR-PLY-07 | P | P | P | P |
| NFR-01 | P | P | P | P |
| NFR-02 | P | P | P | P |
| NFR-03 | I | I | I | I |
| NFR-04 | P | P | P | P |
| NFR-05 | F | F | F | F |
| NFR-06 | I | I | I | I |
| ACC-01 | I | I | I | I |
| ACC-02 | I | I | I | I |
| ACC-03 | I | I | I | I |
| ACC-04 | I | I | I | I |
| KILL-01 | I | I | I | I |

Only FR-EXT-03 moved in either run. Counts refer to statements, not all findings.

## P4 Fixture contracts

The test “FR-EXT-03 ambiguous calls and controls” checked these relations.

| Fixture | Observed call |
| --- | --- |
| Python duplicate | UNRESOLVED, AMBIGUOUS |
| JavaScript script duplicate | UNRESOLVED, AMBIGUOUS |
| ES module duplicate | UNRESOLVED, AMBIGUOUS |
| TypeScript duplicate bodies | UNRESOLVED, AMBIGUOUS |
| TypeScript duplicate constants | UNRESOLVED, AMBIGUOUS |
| Python nested duplicates | UNRESOLVED, AMBIGUOUS |
| Python call between definitions | UNRESOLVED, AMBIGUOUS |
| Python repeated variable with A.run and module run | UNRESOLVED, AMBIGUOUS |
| Python repeated variable with A.run and B.run | UNRESOLVED, AMBIGUOUS |
| Python function then lambda assignment | UNRESOLVED, AMBIGUOUS |
| Python definitions in separate arms | UNRESOLVED, NOT-FOUND |
| TypeScript declarations without a body | UNRESOLVED, NOT-FOUND |
| TypeScript overload signatures and body | The body is the target. overloaded is true. |
| TypeScript sibling functions | Each call targets its own g. |
| TypeScript method overload | this.m targets the method body. |

The test “FR-EXT-03 dead code guard fixtures and report” checked the following findings.

| Fixture | Observed finding |
| --- | --- |
| Duplicate f with call | Lines 1 and 4 INDETERMINATE |
| Duplicate f without call | Lines 1 and 4 LIKELY |
| One f with call | No dead code finding |
| One f without call | Line 1 LIKELY |

The test “FR-EXT-03 module export and signature findings” checked the export fixture. Both the import and call target the module run on line 4 of a.ts. The method on line 2 is not the target.

## P5 Export fix on this repository

The same source ran with the fixed collector and with only the export list lookup restored in the compiled collector. The compiled change was temporary. The fixed collector was restored after the comparison.

The two plain audits had 10,776 identical relations and 357 identical findings. All 84 statement verdicts were identical. No relation, finding or verdict changed because of the export fix. The MCP fixture evidence contained a different temporary directory name on each run. Its verdict stayed PASS.

## P6 Finding effects

The signature test exposed a POTENTIAL mismatch for the module f with 1 required argument and a call with 2 arguments. Nested definitions of f did not hide the mismatch. The duplicate-name call gave no signature finding and no false “target is overloaded” result. The real TypeScript overload retained its overloaded mark and gave INDETERMINATE with the reason “the target is overloaded”.

## P7 Guard report text

The called.py fixture rendered this Layer 1 text.

> INDETERMINATE: function f shares its name with another definition. The tool cannot tell which definition a call runs.

The Layer 2 explanation included this text.

> Two or more definitions share this name. The graph cannot identify which definition a call runs.

The report test checked that the closure explanation did not appear.

## B1 Version and play

The run recorded 0.10.0. The play comparison used the same run items with 0.9.0 and 0.10.0 metadata. It returned “The tool version changed.” The earlier judgment paid 1 point. The version gap paid 0 points and no resolved award.

## B2 Changed files

Exactly these six files changed from the pin.

- src/collectors/tree-sitter.ts
- src/checkers/findings.ts
- src/render/report.ts
- src/cli.ts
- src/checkers/intent.checks.ts
- docs/REPAIR-EXT03-PROOF.md

## B3 Build and tests

npm run build passed. Both test files, intent.checks.js and play/checks.js, ran. All 61 tests passed, with 0 failures and 0 skips. T11 used the plain run and a recorded judgment for its proof inputs.

The updated tests were “FAIL-only definition patterns and controls” and “FAIL-only fingerprints, changed wording and repeat evidence”. The new tests were “FR-EXT-03 ambiguous calls and controls”, “FR-EXT-03 dead code guard fixtures and report”, and “FR-EXT-03 module export and signature findings”.

## B4 Audit write boundary

Git status before and after the plain, sample and export comparison audits was identical. The audit output folders were outside the clone. The play write boundary tests also passed.

## B5 Scope

No order reading was added. Reads behavior and the FAIL-only check stayed unchanged. No FR-PSE-03 work was done. No other guess path was repaired. The default export path stayed unchanged. No issue was edited or closed.
