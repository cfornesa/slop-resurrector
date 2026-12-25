# Repair 46 proof

## Scope and assumptions

Build only. The pin is `c5612b679936524d1a40ccd6a199208678cfce16`.
The ruling is in UNUSED-VAR-46-PROBE.md, section 11, with the later-declarator
widening in the build brief. No issue, merge, or deployment changes are in scope.
The evidence audit uses a Git archive of commit
`8b0660aa7b864df9e8f65310be0b29465ef5f2d9`. The evidence working tree is not
an audit subject. Audit output is outside both source trees.

## Build

1. Record reads of resolved imported names at their use sites. Exclude all
   identifiers inside import statements.
2. Resolve namespace member values and names in default exports. Keep namespace
   calls as calls only.
3. Skip the declarator name instead of the whole declarator. Keep binding
   identifiers out of the read pass.
4. Mark module-scope exported variables. This includes each declarator of an
   export statement and names exported by a list or a default export. Report
   INDETERMINATE when a reader may be in a file that was not parsed.
5. Add QUAL-UNUSED-VARIABLE to the reducedCoverage mark. Set both CLI version
   values to 0.17.0.

## Gate 0

A fresh clone had the stated origin, exact pin and a clean working tree.
The remote branch did not exist. npm ci and npm run build passed.
The full suite gave 89 tests, 88 passed, 0 failed and 1 skipped.
T11 requires optional proof inputs. Both self audits exited 2.
jscpd, opengrep and scip-typescript were absent. Plain intent counts were
40 PASS, 11 FAIL and 33 INDETERMINATE. Sample counts were 43 PASS, 11 FAIL
and 30 INDETERMINATE. Both had 84 statements and 9 excluded lines.
The identifier pass, import return, declarator skip, member loop, unused rule,
dead-code guard, coverage mark and both 0.16.0 literals matched the brief.

## Pass lines

| Line | Result and test |
|---|---|
| P1 | PASS. Imported source value and function have no unused finding. The function passed as a value has no dead-code finding. |
| P2 | PASS. The only reader is tests/prove.mjs. The declaration has no unused finding. |
| P3 | PASS. Unused import and parameter shadow retain findings. The import-two and import-three fixtures retain 2 and 3 dead-code findings. |
| P4 | PASS. A namespace member value and a default-exported name clear their findings. |
| P5 | PASS. Direct, imported and exported declarator values record reads. The unread x, a, b, w and pattern-bound v retain findings. |
| P6 | PASS. The 262,283-byte reader and re-export fixtures state the gap. An unused parsed import does not clear the finding. The private control keeps its plain message. |
| P7 | PASS. Both a and the later b in an exported declaration state the gap. |
| P8 | PASS. The partial audit adds the count and one evidence sentence. The private control has the same message in full and partial audits. The full audit has no mark. |
| P9 | PASS. The imported function value fixture clears the false dead-code finding. Evidence stays at 887 dead-code findings and this repo stays at 71. |
| P10 | PASS. The evidence copy has no finding for improvementSystemPrompt, WEBSITE_REVIEW_OUTCOME_CLASSES or octets. theme and savedPublicProfile still have findings. Eight i findings remain. Unused findings: 34 to 27. Reads: 16,687 to 17,065. |
| P11 | PASS. All 84 plain and all 84 sample verdicts match the pin by ID. No differing verdicts. Counts remain 40/11/33 and 43/11/30, with 9 excluded lines each. |
| P12 | PASS. The specified full suite gave 97 tests, 96 passed, 0 failed and 1 skipped. T11 remains skipped. Both CLI literals and the run record read 0.17.0. |

## Audit counts

The no-intent audits used the pin build and the final build on the same
evidence archive. The self audit used each build on its own source tree.
New checks and source changes contribute to the self relation totals.

| Measure | Evidence pin | Evidence build | Self pin | Self build |
|---|---:|---:|---:|---:|
| calls | 11,301 | 11,301 | 4,229 | 4,342 |
| reads | 16,687 | 17,065 | 7,249 | 7,718 |
| imports | 542 | 542 | 270 | 273 |
| writes | 365 | 365 | 110 | 112 |
| total relations | 28,895 | 29,273 | 11,858 | 12,445 |
| unused variable | 34 | 27 | 12 | 5 |
| dead code | 887 | 887 | 71 | 71 |

## Files changed

- src/collectors/tree-sitter.ts — read resolution and exported-variable flag.
- src/checkers/findings.ts — exported-variable guard.
- src/cli.ts — coverage mark and version.
- src/collectors/tree-sitter.checks.ts — P1 to P8 fixtures and P9 function-value check.
- src/collectors/coverage-49.checks.ts — update the prior checks for the ruled
  mark and the default-export read.
- docs/REPAIR-46-PROOF.md — this record.

No revision ruling was needed. The final remote main check matched the pin.
