# Line 3 remote S2 proof

## Rulings and Gate 0

The owner selected remote-only web processing, a memory-only read-only token and a public no-token path. Q7 sets the bounds at 2,000 files, 50 MiB and 50 files without a token. Q8 names the browsers. Q12 permits the repo host fetch. Q13 keeps the build on the Stage 3 line until one final merge.

The fresh durable clone and origin branch matched 1fef67acfe0f4f8f5adb8b10fafbb4d726feb498. The clean baseline had 327 tests, 326 pass, 0 fail and 1 skipped. The installed tool reported 0.38.0, schema 1.2 and rules 8. The self licence run used own-code no on the installed repo. It had 135 parts. docs/LICENCE-BUILD-PROOF.md decided the Unclear answer.

The starter governs the bound ruling and the requirement to record each bound failure. The base branch still has the Stage 3 NFR-01 text. This stage leaves that text and its checker unchanged. The design is at a9837cc8abd807084f338a951cb65e0114b11fa7. The design and S1 proof were read at their recorded commits.

## Scope and assumptions

The fetch counts blob entries as files. The byte bound counts content that will be fetched. Files over 2 MiB remain in the tree without their bytes. The adapter identifies outside links without reading their targets. The S1 serial measurement gives no proof of safe concurrent speed. The checks use recorded responses and a simulated clock.

## Files

- src/web/repo-host.ts resolves the canonical repo and commit, checks the tree, fetches and verifies blobs, and handles rate limits.
- src/remote-file-layer.ts serves the tree and in-memory output. It exposes the repo number, host, project and submodule count.
- src/web/repo-host.checks.ts checks bounds, response messages, hash verification, pacing, links, virtual files and the fetch source rule.
- src/web/remote-parity.mjs builds the browser engine with the remote layer and compares its output with the Node engine on the same fixture files. It writes test output under runs/.
- docs/LINE3-REMOTE-S2-PROOF.md records this proof.

## Checks and parity

The clean build used Node 24.15.0. The suite had 336 tests, 335 pass, 0 fail and 1 skipped. The delta from 327 is 9 new checks in src/web/repo-host.checks.ts.

The checks cover exact file, byte and public limits, truncated trees, insufficient or absent rate evidence, all failure sentences, raw hash matches and mismatches, secondary retry, the rolling minute and the eight-worker cap. They cover links inside and outside the repo, loops, broken links, a submodule, a large file, committed node_modules, the virtual HEAD and run-only writes. The source scan permits the existing start-test fence call and finds the repo host fetch in src/web/repo-host.ts only.

Recorded parity passed on 119 inputs. These include the Stage 3 licence, limit and repo fixtures. The harness makes Git blob records from the fixture bytes and serves them through the remote adapter. It compares audit files and the run-imported event with the Node reference. It normalizes A1 paths, A2 dates, A3 collector wording, A4 browser host fields and the absent graph database, and A5 host instructions. No difference outside A1 to A6 remained. The harness preserves source quotations in import events. It runs each full repo in a separate process to isolate parser tables. The two repo inputs use clean copies without installed packages, build outputs or Git metadata. Their virtual commit values are normalized to the absent Node commit.

The link fixture first showed a different outside-link reason. The adapter now returns the outside path for the boundary check. It does not read outside bytes. The final comparison has no remaining differences.

## Self runs and licence account

The base installed audit used a package built from the pinned Git archive. The audited snapshot had the base files and installed dependencies. The snapshot had no Git metadata. The branch installed audit used the branch package on the working repo. Both used SRS.md and own-code no. The base run read 84 files and the branch run read 88. Both reported Unclear, 135 parts, 33 development parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md decided both answers at line 1.

The part fingerprint comparison found 0 added, 0 removed and 0 changed parts. The file account follows.

| New file | Added licence parts | Removed or changed parts |
| --- | ---: | ---: |
| src/web/repo-host.ts | 0 | 0 |
| src/remote-file-layer.ts | 0 | 0 |
| src/web/repo-host.checks.ts | 0 | 0 |
| src/web/remote-parity.mjs | 0 | 0 |
| docs/LINE3-REMOTE-S2-PROOF.md | 0 | 0 |

The installed base audit recorded 17 PASS, 3 FAIL and 289 INDETERMINATE. The installed branch audit recorded 17 PASS, 3 FAIL and 308 INDETERMINATE. Audit exit code 2 records findings. The branch still contains the Stage 3 network-rule text and checker. The starter places the new rule on main. This stage does not change those files.

## Pass lines

| Line | Result | Evidence |
| --- | --- | --- |
| P1 | PASS | Pin, clean baseline and installed self audit above. |
| P2 | PASS | Fetch sequence and source scan. |
| P3 | PASS | Bound checks stop before blob requests. |
| P4 | PASS | Recorded response and sentence checks. |
| P5 | PASS | Adapter operation checks and recorded link fixture. |
| P6 | PASS | 119 recorded inputs. No differences outside A1 to A6. |
| P7 | PASS | 336 tests, 335 pass, 0 fail and 1 skipped. |
| P8 | PASS | Five named files. No licence part delta. The branch is for the final merge. |

## S3 reliance and limits

- S3 may use the completed in-memory tree, canonical name, commit, host and repo number.
- S3 may use the adapter for run output and the submodule count for the report.
- S3 must keep tokens in memory and show reduced coverage for unread files.
- The checks do not prove live host behaviour, safe concurrent speed, browser memory or browser policy enforcement. S4 covers live host parity. The S1 serial result does not establish a safe concurrent speed.
