# FR-PLY-04 amendment proof

Base pin `e7661538d370051bd87de0d4656345bb948e865f`. Branch `codex/ply04-amendment`.

## Assumptions and Gate 0

The companion already supports deleted anchor files. This work changes the SRS and the registered check. It does not change companion behavior.

A fresh clone matched the pin. The remote branch did not exist before branch creation. `npm ci` reported 4 vulnerabilities, 2 low and 2 critical. No dependencies changed.

SRS.md line 112 matched the original wording. The design condition said each anchor file was parsed in the new run, or the user deleted the file. The import command in src/play/cli.ts built deletedFiles from previous items whose files no longer exist. The Run type declared deletedFiles. The compare path in src/play/progress.ts kept a file unknown when it was neither read nor deleted.

The plain pin audit counted 84 statements. It decided 49, with 37 PASS, 12 FAIL and 35 INDETERMINATE. It excluded 8 lines. FR-PLY-04 was FAIL. Gate 0 passed.

## P1 Plain self audit

The amended run counted 84 statements. It decided 49, with 38 PASS, 11 FAIL and 35 INDETERMINATE. It excluded 9 lines. FR-PLY-04 was PASS. The audit exited with code 2 for reduced coverage.

## P2 Sample self audit

The amended run counted 84 statements. It decided 52, with 41 PASS, 11 FAIL and 32 INDETERMINATE. It excluded 9 lines. FR-PLY-04 was PASS. The sample used the pin plain run and the amended plain run. The audit exited with code 2 for reduced coverage.

## P3 Verdict stability

The pin sample decided 52 of 84, with 40 PASS, 12 FAIL and 32 INDETERMINATE. Both plain and sample comparisons matched statements by ID. Only FR-PLY-04 changed, from FAIL to PASS. Every other statement retained its verdict in each comparison.

The pin and amended audit runs had identical collector states. Both had intent and tree-sitter OK. Both had jscpd, opengrep and scip-typescript absent.

## P4 Fixtures

The registered check called the companion compare function with in-memory runs. The first and second run collectors were both empty lists in every case. No fixture ran a real audit.

- File parsed and finding absent: Resolved.
- Anchor file deleted and finding absent: Resolved.
- File failed to parse: Unknown. No resolved count.
- File out of scope: Unknown. No resolved count.

The amended fingerprint is `5dfb42e52890aaaeea1b3613ad9f82bea518b2a57f0639d717fd9f704ba2c30b`. A changed word returned INDETERMINATE in the registered check test.

## Version and test checks

The companion imported the pin plain run at 0.7.0, then the amended plain run at 0.8.0. The status showed 0 points. The comparison reported that the tool version changed.

The build passed. All 26 tests passed. Git status was identical before and after the audits. Audit output and companion state were outside the repo.
