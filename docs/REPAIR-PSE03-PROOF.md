# Repair proof: FR-PSE-03

Pin: d4538f4c4849392613fa6eac35599e0c8aa64da5. Branch: codex/repair-pse03-build.

## Assumptions and Gate 0

The tree join in probe section 4.2 defines the repair. The first source line anchors a joined statement. A block is not joined. The FAIL-only check remains unchanged.

A fresh clone had the exact pin. The remote branch did not exist. The plain audit gave 38 PASS, 12 FAIL, 34 INDETERMINATE and 9 excluded lines. FR-PSE-03 was FAIL and FR-EXT-03 was INDETERMINATE. The renderer passed one source line at a time to sentenceFor. No renderer test file named or imported renderPseudocode. The selected file was src/render/pseudocode.checks.ts.

npm ci reported 2 vulnerabilities: 1 low and 1 critical. No dependency changed.

## P1 — Plain audit

The branch gave 49 decided of 84: 38 PASS, 11 FAIL, 35 INDETERMINATE. The audit excluded 9 lines. FR-PSE-03 and FR-EXT-03 were INDETERMINATE.

## P2 — Sample audit

The branch gave 52 decided of 84: 41 PASS, 11 FAIL, 32 INDETERMINATE. FR-PSE-03 and FR-EXT-03 were INDETERMINATE. The sample used two copies of the branch plain run as prior folders. The pin sample used two copies of the pin plain run.

## P3 — Verdict comparison

The table compares each statement by ID. Each run had 83 unchanged verdicts and one changed verdict.

| ID | Pin plain | Branch plain | Pin sample | Branch sample |
| --- | --- | --- | --- | --- |
| INT-003 | PASS | PASS | PASS | PASS |
| INT-004 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| INT-005 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| INT-006 | PASS | PASS | PASS | PASS |
| INT-007 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
| FR-EXT-01 | FAIL | FAIL | FAIL | FAIL |
| FR-EXT-02 | PASS | PASS | PASS | PASS |
| FR-EXT-03 | INDETERMINATE | INDETERMINATE | INDETERMINATE | INDETERMINATE |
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
| FR-PSE-03 | FAIL | INDETERMINATE | FAIL | INDETERMINATE |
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

## P4 — Fixture contracts

The renderer tests observed the following text at the first line. The tests also checked that joined forms have one output line.

| Form | Observed text |
| --- | --- |
| Trailing operator | Set total to alpha + beta. |
| Leading operator | Set total to alpha + 42. |
| Ternary | Set total to alpha > 1 ? 3 : 4. |
| Member chain | Set total to alpha.beta. |
| Callback chain | NOT RESOLVED |
| Return parentheses | Return (alpha + beta). |
| Python continuation | Set total to alpha + beta. |
| Comment after operator | Set total to alpha + beta. |
| Split call | Call send with alpha, beta. |
| Split condition | Check condition alpha > 1 && beta > 2. |
| Value on next line | Set total to alpha. |
| Python parentheses | NOT RESOLVED |
| Split for | NOT RESOLVED |
| Split throw | NOT RESOLVED |
| Return operator | Return alpha && beta. |
| Return newline | Return. |

The unchanged sentenceFor rejects the parenthesised Python assignment. A return with no value on its line remains separate from the next expression.

## P5 — Renderer measures

The pin audit had 5,698 lines. The branch audit had 5,094 lines. The probe measured 5,510 lines at its earlier pin and modelled about 4,900. These counts differ from the current source.

To isolate the renderer, both renderers ran on the same pin source and symbols: 5,698 lines became 5,013. The join folded 685 output lines. Of 17 changed texts, all became NOT RESOLVED. No new or changed correct sentence appeared. The longest sentence had 16 words.

On the branch source and symbols, the old renderer gave 5,783 lines and the new renderer gave 5,094. The join folded 689 lines. All 18 changed texts became NOT RESOLVED. No new or changed correct sentence appeared. The longest sentence had 16 words.

## P6 — Verdicts and findings

FR-PSE-02 and FR-PSE-04 stayed PASS. FR-PSE-05 and NFR-05 stayed FAIL. The plain audit had 100 QUAL-HOTSPOT findings versus 97 at the pin. The new joinedStatements and visit functions have branch counts above the limit. The renderPseudocode function also crosses the branch limit. The probe model showed two extra hotspots; this implementation has three.

INTENT-FAIL fell from 12 to 11. INTENT-INDETERMINATE rose from 34 to 35. The other finding counts did not change.

## P7 — Leftovers

The split for and throw fixtures gave NOT RESOLVED. The audit still showed this text at src/checkers/evidence-checks.ts:265:

Check condition id === "FR-IF-02") return interfaces(.

The condition and the start of the body share one source line.

## B1 — Version

The tool reports 0.11.0. The 0.10.0 tool and the 0.11.0 tool audited the same branch source at the same path. The play comparison reported "The tool version changed." The imported runs gave 0 points.

## B2 — Files

Only these files differ from the pin:

- src/render/pseudocode.ts
- src/cli.ts
- src/checkers/intent.checks.ts
- src/render/pseudocode.checks.ts
- docs/REPAIR-PSE03-PROOF.md

## B3 — Build and tests

npm run build passed. The command
`node --test dist/checkers/intent.checks.js dist/play/checks.js dist/render/pseudocode.checks.js`
ran all three test files: 77 tests, 76 passed, 0 failed, 1 skipped. T11 needs optional proof inputs.

The updated tests were "FAIL-only sum patterns and controls" and "FAIL-only fingerprints, changed wording and repeat evidence". The renderer tests are the 16 PSE-03 cases in P4.

## B4 — Audit writes

Git status before and after each plain and sample audit was identical. The audit outputs were outside the repo.

## B5 — Scope

No line rule join, sentenceFor change, check change, 38-word sentence fix, or FR-EXT-03 work was done. No SRS change was made.
