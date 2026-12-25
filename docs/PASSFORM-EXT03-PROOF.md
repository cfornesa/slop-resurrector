# PASS form proof for FR-EXT-03

## Gate 0
Fresh clone at 986f4ad82ca9bb997c8bb71f6ba420c2064f4488. The remote branch did not exist. The new branch is codex/passform-ext03-build. Tool version at the pin was 0.12.0.
npm ci reported 4 vulnerabilities, 2 low and 2 critical. Dependencies did not change.
The plain gap table had 84 statements, 38 PASS, 11 FAIL, 35 INDETERMINATE, and 9 excluded lines. The sample had 41 PASS, 11 FAIL, 32 INDETERMINATE. FR-EXT-03 and FR-PSE-03 were INDETERMINATE. The FR-EXT-03 check returned only FAIL or INDETERMINATE. The default export fixture bound both the import and the call to the module function, not the class method.
The first build stopped on export default at pin b4a77274. The set was not narrowed. Issue #44 repaired the defect. The full set ran again at this pin.

## P1 Plain self audit
50 decided of 84. 39 PASS, 11 FAIL, 34 INDETERMINATE. 9 excluded lines. FR-EXT-03 PASS. FR-PSE-03 INDETERMINATE.

## P2 Sample self audit
53 decided of 84. 42 PASS, 11 FAIL, 31 INDETERMINATE. FR-EXT-03 PASS. FR-PSE-03 INDETERMINATE. The sample used three copies of the plain self audit output.

## P3 Verdict comparison
Each row compares the same statement ID. Pin and branch each have 84 rows. Only FR-EXT-03 changed in either run.

| ID | Pin plain | Branch plain | Pin sample | Branch sample |
| --- | --- | --- | --- | --- |
| INT-003 | PASS | PASS | PASS | PASS |
| INT-004 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| INT-005 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| INT-006 | PASS | PASS | PASS | PASS |
| INT-007 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-EXT-01 | FAIL | FAIL | FAIL | FAIL |
| FR-EXT-02 | PASS | PASS | PASS | PASS |
| FR-EXT-03 | INDETERMINATE | PASS | INDETERMINATE | PASS |
| FR-EXT-04 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-QUAL-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-QUAL-02 | FAIL | FAIL | FAIL | FAIL |
| FR-QUAL-03 | PASS | PASS | PASS | PASS |
| FR-QUAL-04 | PASS | PASS | PASS | PASS |
| FR-BUG-01 | FAIL | FAIL | FAIL | FAIL |
| FR-BUG-02 | FAIL | FAIL | FAIL | FAIL |
| FR-BUG-03 | FAIL | FAIL | FAIL | FAIL |
| FR-BUG-04 | FAIL | FAIL | FAIL | FAIL |
| FR-BUG-05 | PASS | PASS | PASS | PASS |
| FR-INT-01 | PASS | PASS | PASS | PASS |
| FR-INT-02 | PASS | PASS | PASS | PASS |
| FR-INT-03 | PASS | PASS | PASS | PASS |
| FR-INT-04 | PASS | PASS | PASS | PASS |
| FR-INT-05 | PASS | PASS | PASS | PASS |
| FR-INT-06 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-INT-07 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-PSE-01 | PASS | PASS | PASS | PASS |
| FR-PSE-02 | PASS | PASS | PASS | PASS |
| FR-PSE-03 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-PSE-04 | PASS | PASS | PASS | PASS |
| FR-PSE-05 | FAIL | FAIL | FAIL | FAIL |
| FR-REP-01 | PASS | PASS | PASS | PASS |
| FR-REP-02 | PASS | PASS | PASS | PASS |
| FR-REP-03 | PASS | PASS | PASS | PASS |
| FR-REP-04 | PASS | PASS | PASS | PASS |
| FR-REP-05 | PASS | PASS | PASS | PASS |
| FR-REP-06 | INDETERMINATE | INDETERMINATE | PASS | PASS |
| FR-REP-07 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-REP-08 | INDETERMINATE | INDETERMINATE | PASS | PASS |
| FR-REP-09 | INDETERMINATE | INDETERMINATE | PASS | PASS |
| FR-REP-10 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-META-01 | PASS | PASS | PASS | PASS |
| FR-META-02 | PASS | PASS | PASS | PASS |
| FR-META-03 | PASS | PASS | PASS | PASS |
| FR-IF-01 | PASS | PASS | PASS | PASS |
| FR-IF-02 | PASS | PASS | PASS | PASS |
| FR-IF-03 | PASS | PASS | PASS | PASS |
| FR-IF-04 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-SPG-01 | PASS | PASS | PASS | PASS |
| FR-SPG-02 | PASS | PASS | PASS | PASS |
| FR-SPG-03 | PASS | PASS | PASS | PASS |
| FR-SPG-04 | FAIL | FAIL | FAIL | FAIL |
| FR-SPG-05 | FAIL | FAIL | FAIL | FAIL |
| FR-SPG-06 | PASS | PASS | PASS | PASS |
| FR-SPG-07 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-SPG-08 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-ARC-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-ARC-02 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-MD-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-MD-02 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-DOC-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-PSE-06 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-INT-08 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-REP-11 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-APL-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-APL-02 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-APL-03 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-PLY-01 | PASS | PASS | PASS | PASS |
| FR-PLY-02 | PASS | PASS | PASS | PASS |
| FR-PLY-03 | PASS | PASS | PASS | PASS |
| FR-PLY-04 | PASS | PASS | PASS | PASS |
| FR-PLY-05 | PASS | PASS | PASS | PASS |
| FR-PLY-06 | FAIL | FAIL | FAIL | FAIL |
| FR-PLY-07 | PASS | PASS | PASS | PASS |
| NFR-01 | PASS | PASS | PASS | PASS |
| NFR-02 | PASS | PASS | PASS | PASS |
| NFR-03 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| NFR-04 | PASS | PASS | PASS | PASS |
| NFR-05 | FAIL | FAIL | FAIL | FAIL |
| NFR-06 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| ACC-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| ACC-02 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| ACC-03 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| ACC-04 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| KILL-01 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |

## P4 Fixture cases
Each row shows the expected and recorded target. UNRESOLVED requires a relation. Reads and writes have no line in the relation record. Their fixtures each contain one function and one use.

| Case | Expected | Recorded |
| --- | --- | --- |
| Python module duplicate (calls) | UNRESOLVED | UNRESOLVED |
| JavaScript script duplicate (calls) | UNRESOLVED | UNRESOLVED |
| JavaScript module duplicate (calls) | UNRESOLVED | UNRESOLVED |
| TypeScript function duplicate (calls) | UNRESOLVED | UNRESOLVED |
| TypeScript const duplicate (calls) | UNRESOLVED | UNRESOLVED |
| Python nested duplicate (calls) | UNRESOLVED | UNRESOLVED |
| Python call between definitions (calls) | UNRESOLVED | UNRESOLVED |
| Python variable and method (calls) | UNRESOLVED | UNRESOLVED |
| Python variables and two methods (calls) | UNRESOLVED | UNRESOLVED |
| Python def then lambda (calls) | UNRESOLVED | UNRESOLVED |
| Python if and else definitions (calls) | UNRESOLVED | UNRESOLVED |
| Unknown receiver (calls) | UNRESOLVED | UNRESOLVED |
| Computed call (calls) | UNRESOLVED | UNRESOLVED |
| Library import (calls) | UNRESOLVED | UNRESOLVED |
| Missing module (calls) | UNRESOLVED | UNRESOLVED |
| Target not parsed (calls) | UNRESOLVED | UNRESOLVED |
| Scope lookup (calls) | a.ts:3:2:f | a.ts:3:2:f |
| Export list (calls) | a.ts:2:0:run | a.ts:2:0:run |
| Export default (calls) | a.ts:2:15:run | a.ts:2:15:run |
| Re-export (calls) | a.ts:2:0:run | a.ts:2:0:run |
| Python module export (calls) | a.py:4:0:run | a.py:4:0:run |
| This method (calls) | a.ts:3:2:run | a.ts:3:2:run |
| Namespace import (calls) | a.ts:2:7:run | a.ts:2:7:run |
| One definition (calls) | a.py:1:0:f | a.py:1:0:f |
| TypeScript overload (calls) | a.ts:3:0:f | a.ts:3:0:f |
| Sibling scope first (calls) | a.ts:2:2:f | a.ts:2:2:f |
| Sibling scope second (calls) | a.ts:6:2:f | a.ts:6:2:f |
| Method overload (calls) | a.ts:4:2:m | a.ts:4:2:m |
| Read (reads) | a.ts:1:4:value | a.ts:1:4:value |
| Write (writes) | a.ts:1:4:value | a.ts:1:4:value |
| Import (imports) | a.ts:1:7:f | a.ts:1:7:f |
| TSX parser (calls) | a.tsx:1:0:f | a.tsx:1:0:f |

Calls, reads, writes, and imports are present. JavaScript, TypeScript, TSX, and Python are present.

## P5 PASS evidence
Bounded check. Checked: duplicate definitions and variables, method collisions, def then lambda, if and else definitions, unknown receivers, computed calls, library imports, missing modules, unparsed targets, scope lookup, export lists, export default, re-exports, Python module exports, this methods, namespace imports, single definitions, overloads, sibling scopes, calls, reads, writes, imports, JavaScript, TypeScript, TSX, Python. Not checked: .jsx, .cjs, .mts, .cts, and code forms outside the fixture set. A PASS holds inside this bound only.

## P6 Construction
PASS from the full fixture set. FAIL from a guessed target. The test also checks a missing relation and a wrong control target. Changed wording, a foreign root, and a thrown error each returned INDETERMINATE. An empty set returned INDETERMINATE. Repeat runs returned identical evidence.

## B1 Version
The audit reports 0.13.0. The play comparison of the pin and branch reports "The tool version changed." and pays 0 points. A second comparison used the same branch run with only its version set to 0.12.0. It also reports the version gap and pays 0 points.

## B2 File scope
Only the following six files changed from the pin.
- src/checkers/evidence-checks.ts
- src/checkers/intent-checks.ts
- src/checkers/intent.checks.ts
- src/cli.ts
- docs/DEFECT-REPAIR-PROBE.md
- docs/PASSFORM-EXT03-PROOF.md

## B3 Build and tests
npm run build passed. All three test files ran with node --test dist/checkers/intent.checks.js dist/render/pseudocode.checks.js dist/play/checks.js. 81 tests, 80 passed, 0 failed, 1 skipped. T11 requires optional proof run and event inputs.
Updated and new tests include FR-EXT-03 bounded outcomes and fixture cases, FR-EXT-03 definition controls use collected symbols, and FAIL-only fingerprints, changed wording and repeat evidence. The FR-EXT-03 bounded test checks each case and the full evidence form. The FR-PSE-03 test parts stayed unchanged.

## B4 Audit repository status
The audit output was outside the clone. A repeat audit left git status and the tracked diff hash unchanged. The optional jscpd, opengrep, and scip-typescript collectors were absent. The reports record reduced coverage.

## B5 Work outside this build
No defect repair was made. The FR-PSE-03 check did not change. No collector change or SRS edit was made.

## Assumptions
The ruled fixture forms in section 7.2 define the bound. The known-failure rule applies to the statement of its own kind. No known outside failure stood for FR-EXT-03 at the pin. The proof does not cover code forms outside the fixtures.
