# Repair proof for #51

Pin `003a57e3e29b308b7c9c0eb8a4ab34532193d710`. Branch `codex/repair-51-item-number`.

## Assumptions and Gate 0

The ruling in ITEM-NUMBER-51-PROBE.md section 7 sets the scope. A number belongs to the newest import at this tool version. The order used to serve items can still change.

- OS: Darwin 27.2.0 arm64. Node: v24.15.0.
- AugmentrART exists at `/Users/Fornesus/Code/augmentrart`.
- My Own Making exists at `/Users/Fornesus/Code/my-own-making-release-merge`.
- A fresh scratch clone had origin cfornesa/slop-resurrector, the exact pin, and a clean tree. Remote main matched the pin. The remote repair branch was absent.
- Both version literals were 0.19.0. The source matched the probe: campaign rebuilt the order, next selected by identity and printed the current position, and show, judge and prompt used positions. State stored the key, ordinal and run sequence.
- npm ci and npm run build passed. The full suite gave 103 checks, 102 passed, 0 failed and 1 skipped. T11 had no proof inputs.
- Two plain audits A and B gave 40 PASS, 11 FAIL and 33 INDETERMINATE. Sample C used A and B and gave 43 PASS, 11 FAIL and 30 INDETERMINATE. All audits exited 2. jscpd, opengrep and scip-typescript were absent.
- All play sessions used scratch play homes. The fixture used the steps in DISPLAY-47-PROBE.md section 5.

## Build and changed files

The play CLI derives the numbered list from events through the newest import. The card and number commands use this list. The import summary reads positions from the same order. The serving order still uses the current progress. No state field or event changed.

- `src/play/cli.ts`: derive the list and use it for summary numbers.
- `src/play/checks.ts`: add the session check for #51.
- `src/cli.ts`: set both version literals to 0.20.0.
- `docs/REPAIR-51-PROOF.md`: record the results.

## Pass lines

- P1 PASS. The fixture screens and judged events match in the session table below.
- P2 PASS. After all three judgments, show 1, 2 and 3 showed NFR-01, FR-IF-01 and join1 again. NFR-01 left the leading set after the dispute.
- P3 PASS. A focused session after the dispute served numbers 2, 7 and 3. Each card matched its fixed number. No number was shared.
- P4 PASS. Both import summary rows matched the cards for the same numbers.
- P5 PASS. The pin play CLI wrote an import and a session start. The build showed item 2 without changing the log. A judgment appended one event. The earlier two events stayed unchanged.
- P6 PASS. The full suite gave 104 checks, 103 passed, 0 failed and 1 skipped. T7, T8, T10 and T13 passed. T11 stayed skipped without proof inputs. No check was revised.
- P7 PASS. Plain A and B and sample C each matched all 84 pin verdicts. Each comparison had 0 differences. All build audits exited 2 with the same absent collectors.
- P8 PASS. Both literals in src/cli.ts read 0.20.0.

## Session record

The screens were shown before any judgment. The event key and ordinal identify the item in the imported run.

| Screen | Finding | Command | Event key and ordinal |
|---|---|---|---|
| 1 | NFR-01 | judge 1 dispute | `3b57e0cb2963c944c39dfecb46ca86371181d5d118995f8079aa813c2f7b5f78:1` |
| 2 | FR-IF-01 | judge 2 confirm | `9af2e1cbe1c91d856988acae71644283738e55e9450b1d52076dc37bc6b540f2:1` |
| 3 | join1 in m1.js | judge 3 defer | `b344b96dfdf873893be3adb5322a483a26ccb0c247eace03a45155e05f734141:1` |

## Pin verdicts

Each row gives the statement verdict in plain A and B and in sample C. The final build matched each row in the corresponding mode.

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
