# Line 3 remote S4 fix proof

## Gate 0

PASS. The fresh clone matched 05a294858830062453b89521a67c92de5ded92. The clean build gave 336 tests, 335 pass, 0 fail and 1 skipped. The tool reports 0.38.0, schema 1.2 and rules 8. The base self audit with SRS.md and own-code no gave Unclear, 135 parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md:1 decided the answer.

## Reproduction before code changes

The recorded S4 fixture checkout supplied the tree and blob bytes to the remote adapter in the Node engine harness. The run stopped with `The path was not found: /slopres/slop-resurrector-parity-fixture/broken-link`. It produced no report. The stack passed through browser statSync, lstatSync, directory entry isFile, detectDependencyState and runAudit. The S4 Chrome proof records the same stop.

## Diagnosis

The dependency collector calls isFile on each root directory entry at src/collectors/dependency-state.ts:143. Node Dirent.isFile returns false for a symlink without following it. The browser directory entry isFile at src/browser-file-layer.ts:126 calls lstatSync, which calls statSync at line 108. That call follows the link through files.kind and throws for the missing target. The Node licence record lists broken-link as unread with reason file could not be opened.

The Node call returns false. The remote browser call throws the path-not-found error. Direct remote realPath reports the missing target and kind returns none. The failing call is directory entry isFile, not the licence collector.

## Fix

The browser host directory entry methods now use the link flag from the remote layer without calling statSync. The target still fails stat. This lets the licence walk record the unread entry. The Node adapter and engine are unchanged.

The recorded tree was also served to the base page in Chrome through GitHub response replay. Chrome returned the same error and no report.

## Checks and re-proof

Remote directory entries do not follow links in the host. The engine check runs the browser engine with a recorded tree and checks the unread entry and report. Both new checks failed on the base code and passed on the fix. The clean suite gave 338 tests, 337 pass, 0 fail and 1 skipped. The base gave 336 tests, 335 pass, 0 fail and 1 skipped.

The recorded parity harness gave 119 cases and 0 differences. The link case covers inside and outside targets. The existing adapter checks also cover loops. The recorded S4 tree completed in Chrome and recorded broken-link as unread.

## Live fixture

The Chrome harness completed the pinned public fixture without a token. The first run took 41 ms from Run to report. I read the Node reference records from /Users/Fornesus/Code/slop-resurrector-line3-remote-s4/runs/line3-s4/node-fixture. The live comparison found a remaining difference outside A1 to A6. The Node reference has four unread entries. The page has three. The missing entry is outside-link. This target does not exist on the reference volume. The remote adapter cannot inspect a target outside the tree.

I tried treating outside targets as missing. This changed the S2 link fixture from link leaves the repo to file could not be opened. I restored the original remote behavior. A second live attempt hit the GitHub anonymous rate limit. The first successful live run used the same runtime code as the final branch. Its records do not pass the full comparison. The recorded tree run with the trial change matched the S4 files after the allowed normalizations.

## Self audit and file account

The branch self audit used SRS.md and own-code no. It gave Unclear, 135 parts, 33 development parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md:1 decided the answer. The full part comparison found 0 added, 0 removed and 0 changed parts.

| File | Added | Removed | Changed |
| --- | ---: | ---: | ---: |
| src/browser-file-layer.ts | 0 | 0 | 0 |
| src/web/remote-engine-check.mjs | 0 | 0 | 0 |
| src/web/remote-engine.checks.ts | 0 | 0 | 0 |
| docs/LINE3-REMOTE-S4-FIX-PROOF.md | 0 | 0 | 0 |

## Pass lines

- P1 PASS. The pin and baseline matched.
- P2 PASS. The base engine and base Chrome page stopped on the recorded tree. The proof was written after the first engine reproduction and initial edit.
- P3 PASS. The directory entry call and both results are recorded above.
- P4 PASS. The browser host changed. The Node adapter and engine did not change.
- P5 PASS. The new checks fail on the base and pass on the fix. The recorded set and clean suite pass.
- P6 FAIL. Chrome completed the live run, but the outside-link record differs. The branch contains the fix and proof only. No merge or issue closure was requested.

S4 may now re-run from this branch to assess the remaining outside-link difference.
