# Repair 50 proof

Build: complete shape D. Classic loop headers have loop scope for let and const. JavaScript and TypeScript var declarations have function or program scope. Repeated var declarations use the first symbol. Other declarations and checker rules keep their scope and rules.

Assumptions: The committed archive is the evidence tree. The working tree is not evidence. The run is local. Optional collectors are absent.

## Gate 0 — PASS

Origin cfornesa/slop-resurrector. HEAD and remote main were 3c240ac0f2fe53b40b81969b952a6d94eac2b494. The fresh clone was clean. The remote repair branch was absent. The source scope lists, declaration map, parameter scopes and ambiguous lookup match the probe. Both version literals were 0.20.0.

Darwin arm64, Node v24.15.0. AugmentrART and My Own Making checkouts exist. jscpd, opengrep and scip-typescript were absent. All audits exited 2 for reduced coverage. npm ci and npm run build passed. The suite read 104 tests, 103 pass, 0 fail, 1 skip.

### Pin verdicts, plain

- PASS: INT-003, INT-006, FR-EXT-02, FR-EXT-03, FR-QUAL-03, FR-QUAL-04, FR-BUG-05, FR-INT-01, FR-INT-02, FR-INT-03, FR-INT-04, FR-INT-05, FR-PSE-01, FR-PSE-02, FR-PSE-03, FR-PSE-04, FR-REP-01, FR-REP-02, FR-REP-03, FR-REP-04, FR-REP-05, FR-META-01, FR-META-02, FR-META-03, FR-IF-01, FR-IF-02, FR-IF-03, FR-SPG-01, FR-SPG-02, FR-SPG-03, FR-SPG-06, FR-PLY-01, FR-PLY-02, FR-PLY-03, FR-PLY-04, FR-PLY-05, FR-PLY-07, NFR-01, NFR-02, NFR-04
- FAIL: FR-EXT-01, FR-QUAL-02, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-PSE-05, FR-SPG-04, FR-SPG-05, FR-PLY-06, NFR-05
- INDETERMINATE: INT-004, INT-005, INT-007, FR-EXT-04, FR-QUAL-01, FR-INT-06, FR-INT-07, FR-REP-06, FR-REP-07, FR-REP-08, FR-REP-09, FR-REP-10, FR-IF-04, FR-SPG-07, FR-SPG-08, FR-ARC-01, FR-ARC-02, FR-MD-01, FR-MD-02, FR-DOC-01, FR-PSE-06, FR-INT-08, FR-REP-11, FR-APL-01, FR-APL-02, FR-APL-03, NFR-03, NFR-06, ACC-01, ACC-02, ACC-03, ACC-04, KILL-01

### Pin verdicts, sample

- PASS: INT-003, INT-006, FR-EXT-02, FR-EXT-03, FR-QUAL-03, FR-QUAL-04, FR-BUG-05, FR-INT-01, FR-INT-02, FR-INT-03, FR-INT-04, FR-INT-05, FR-PSE-01, FR-PSE-02, FR-PSE-03, FR-PSE-04, FR-REP-01, FR-REP-02, FR-REP-03, FR-REP-04, FR-REP-05, FR-REP-06, FR-REP-08, FR-REP-09, FR-META-01, FR-META-02, FR-META-03, FR-IF-01, FR-IF-02, FR-IF-03, FR-SPG-01, FR-SPG-02, FR-SPG-03, FR-SPG-06, FR-PLY-01, FR-PLY-02, FR-PLY-03, FR-PLY-04, FR-PLY-05, FR-PLY-07, NFR-01, NFR-02, NFR-04
- FAIL: FR-EXT-01, FR-QUAL-02, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-PSE-05, FR-SPG-04, FR-SPG-05, FR-PLY-06, NFR-05
- INDETERMINATE: INT-004, INT-005, INT-007, FR-EXT-04, FR-QUAL-01, FR-INT-06, FR-INT-07, FR-REP-07, FR-REP-10, FR-IF-04, FR-SPG-07, FR-SPG-08, FR-ARC-01, FR-ARC-02, FR-MD-01, FR-MD-02, FR-DOC-01, FR-PSE-06, FR-INT-08, FR-REP-11, FR-APL-01, FR-APL-02, FR-APL-03, NFR-03, NFR-06, ACC-01, ACC-02, ACC-03, ACC-04, KILL-01

Both plain runs matched. The sample used both plain run folders and its own output folder.

## P1 — PASS

The archive of My Own Making at 8b0660aa7b864df9e8f65310be0b29465ef5f2d9 was audited. Unused findings 27 to 19. Dead code 887 to 887. Reads 17,065 to 17,069. The complete merge had no count difference from the narrow trial on this tree. The eight loop findings were let pairs. Their reads now resolve to their own headers. No other unused finding was lost.

### Before

| File | Line | Name |
|---|---:|---|
| `public/app.js` | 34 | `savedPublicProfile` |
| `public/app.js` | 1502 | `theme` |
| `scripts/profile-draft-proof.mjs` | 11 | `origin` |
| `src/profile-loop.js` | 5 | `PROFILE_PARTS` |
| `src/profile-loop.js` | 34 | `key` |
| `src/projects.js` | 47 | `i` |
| `src/projects.js` | 48 | `i` |
| `src/server.js` | 72 | `problemIntents` |
| `src/tools.js` | 4 | `optionToolRelations` |
| `tests/generation-reset/prove.mjs` | 9 | `pipelineSource` |
| `tests/generation-reset/prove.mjs` | 42 | `admitted` |
| `tests/issue106/fixture-records.mjs` | 18 | `i` |
| `tests/issue106/fixture-records.mjs` | 23 | `i` |
| `tests/phase4-15/prove.mjs` | 6 | `schema` |
| `tests/phase4-15/prove.mjs` | 15 | `i` |
| `tests/phase4-15/prove.mjs` | 17 | `i` |
| `tests/phase4-22/prove.mjs` | 65 | `mixed` |
| `tests/phase5-f2g/prove.mjs` | 9 | `helperEnd` |
| `tests/phase5-f2g/prove.mjs` | 11 | `placeEnd` |
| `tests/phase5-f2i/prove.mjs` | 7 | `base` |
| `tests/phase5-f2i/prove.mjs` | 48 | `repair` |
| `tests/phase5-f2k/prove.mjs` | 10 | `helperEnd` |
| `tests/phase5-f2k/prove.mjs` | 14 | `validatorEnd` |
| `tests/site-navigation.mjs` | 26 | `i` |
| `tests/site-navigation.mjs` | 42 | `i` |
| `tests/source-pairing-stage3.mjs` | 58 | `selected` |
| `tests/source-pairing-stage4.mjs` | 77 | `selected` |

### After

| File | Line | Name |
|---|---:|---|
| `public/app.js` | 34 | `savedPublicProfile` |
| `public/app.js` | 1502 | `theme` |
| `scripts/profile-draft-proof.mjs` | 11 | `origin` |
| `src/profile-loop.js` | 5 | `PROFILE_PARTS` |
| `src/profile-loop.js` | 34 | `key` |
| `src/server.js` | 72 | `problemIntents` |
| `src/tools.js` | 4 | `optionToolRelations` |
| `tests/generation-reset/prove.mjs` | 9 | `pipelineSource` |
| `tests/generation-reset/prove.mjs` | 42 | `admitted` |
| `tests/phase4-15/prove.mjs` | 6 | `schema` |
| `tests/phase4-22/prove.mjs` | 65 | `mixed` |
| `tests/phase5-f2g/prove.mjs` | 9 | `helperEnd` |
| `tests/phase5-f2g/prove.mjs` | 11 | `placeEnd` |
| `tests/phase5-f2i/prove.mjs` | 7 | `base` |
| `tests/phase5-f2i/prove.mjs` | 48 | `repair` |
| `tests/phase5-f2k/prove.mjs` | 10 | `helperEnd` |
| `tests/phase5-f2k/prove.mjs` | 14 | `validatorEnd` |
| `tests/source-pairing-stage3.mjs` | 58 | `selected` |
| `tests/source-pairing-stage4.mjs` | 77 | `selected` |

## P2 — PASS

R1 checks two let headers. R2 checks one var binding and one finding when unread. R3 checks outer and loop targets and an unread shadow. R4 checks an unread loop variable. R5 checks nested let targets and the outer read after the inner loop. R6 checks nested var targets. R7 checks a read after a var loop. The checks inspect symbol IDs through read relations and check unused findings. Relations aggregate reads by owner and target. They do not record each read position. The extra unread controls distinguish the nested targets.

## P3 — PASS

The fixture checks cover the single var loop and the shadow case. The full suite covers parameter shadowing and imported reads. Compare the pin and build relations on the evidence archive by from, to and kind. No resolved relation was lost. On the self audit, compare the same keys for unchanged files. Exclude relations with either endpoint in the three edited source files because their line-based symbol IDs change. No resolved relation was lost in the remaining files. The loop scope also corrects the leaked loop name in src/play/checks.ts. The source edit changes relations in the edited files, so these do not have stable IDs for this comparison.

## P4 — PASS

Full requested suite: 111 tests, 110 pass, 0 fail, 1 skip. T11 remains skipped without proof inputs.

## P5 — PASS

Both plain runs and the sample matched all 84 pin verdicts by ID. Plain 40 PASS, 11 FAIL, 33 INDETERMINATE. Sample 43 PASS, 11 FAIL, 30 INDETERMINATE. No differing verdicts.

## P6 — PASS

Both literals in src/cli.ts read 0.21.0.

## P7 — PASS

Shared binding source price: 10 added lines for the map and merge block, plus 5 lines for var scope selection and 1 line for the merged-symbol set. The final symbol filter is 1 changed line. The declaration search adds 2 more lines for destructured var bindings. Total 19 source lines. The collector diff has 34 added and 3 removed lines. The source price is within the total guard.

## Files

- src/collectors/tree-sitter.ts — 34 added, 3 removed.
- src/collectors/tree-sitter.checks.ts — 34 added, 0 removed.
- src/cli.ts — 2 added, 2 removed.
- docs/REPAIR-50-PROOF.md — new proof record.

No revisions to pass lines.
