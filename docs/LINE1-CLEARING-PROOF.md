# Line 1 clearing and achievements proof

## Baseline

Fresh clone at `ed50511870f8c66ba818aab78720beeb501e86d7`. The branch starts at this pin.
The suite had 178 tests, 177 pass, 0 fail, 1 skipped. T11 needs proof run folders.
The build passed. npm reported one low and one critical dependency vulnerability. No dependency changed.

| Audit | PASS | FAIL | INDETERMINATE |
| --- | ---: | ---: | ---: |
| Plain baseline | 40 | 11 | 34 |
| Sample baseline | 43 | 11 | 31 |
| Plain after | 40 | 11 | 34 |
| Sample after | 43 | 11 | 31 |

Each audit counted 85 statements. The sample used two copies of the plain run for verification. Both audits exited 2 because optional collectors were absent.
Comparison by statement ID and verdict found no changes in either audit. The after results are from the line 1 build audit runs in `/private/tmp/line1-final/plain` and `/private/tmp/line1-final/sample`. The pin update changes only a test expectation and this proof.

## Tests

The build passed. The final suite had 184 tests, 183 pass, 0 fail, 1 skipped.
The Status screen pin at index 7 changed from `d2683acef8ee563c1e8d87d6329a7b0163c7288514f37250526d7fbcdbc94ca9` to `6bdaec5468cca0fdb64754e24b33ff4f6ba59197bfd26c8c0115dfd6ed1a7c71` because line 1 added the ruled status text. The other 10 pinned screen hashes did not change. No dashboard source changed.
All T and D2 tests passed. The new tests cover R10, R11 and R13, blocking calls, a dispute after import, repeat imports, a version change, and the requested wording.
A fixture imports a finding, confirms it and imports the fixed result. It checks the first proof and clear lines in import, and compares CLI Status lines with the dashboard response.
The replay map is checked against the import map. Replay does not load the run reader.

## Pass and kill lines

- P1 and P2 passed in the replay and import fixtures. The ledger has one 20-point concept entry. A third import adds no points.
- P3 passed in the CLI and dashboard response fixture.
- P4 passed for statement verdicts in both audits. The finding differences for the plain audit are listed below.
- K1 and K2 did not occur in the fixtures. Achievements require a rewarded resolution from a comparable pair. No stored event or run file format changed.

The shared group function is in `src/play/groups.ts`. Its group order and tests are unchanged. Campaign and replay both use it.

## Release note

Existing users get new lines in status and import. Points and level can rise on the first command after the upgrade, with no new run, because totals come from the existing log.
Commands, run folders and logs do not change. Removing this feature removes computed values only.

## Finding differences

The comparison uses rule ID, message and location file names. It ignores source line numbers. Changed messages appear as one removal and one addition.


### Plain

Added 44. Removed 44.


Added

- 1 × `BUG-CALL-SIGNATURE-MISMATCH` · fixtures/changed-step-57/probe.mjs · INDETERMINATE: 814 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none).

- 1 × `INTENT-FAIL` · SRS.md · FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 6928 pseudocode lines were checked for source-only construct words.

- 1 × `INTENT-FAIL` · SRS.md · FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 60, parsed 60, failed 0; import edges resolved 250, unresolved 127; call relations resolved 1884, unresolved 3771; functions measured for parameter counts 1439, functions measured for duplicates 1439, files scanned for duplicates 59" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 219 relations name filter.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-129-17 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-161-191 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-162-191 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-164-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-165-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-166-187 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-167-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-168-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-169-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-170-179 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-171-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-172-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-173-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-174-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-175-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-176-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-177-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-178-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-179-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-180-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-181-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-182-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-183-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-184-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-185-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-186-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-187-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-188-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-189-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-190-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-191-207 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-192-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-HOTSPOT` · src/play/checks.ts · Hotspot: anonymous-166-110 has 48 lines and 23 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/progress.ts · Hotspot: compute has 99 lines and 75 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: execute has 69 lines and 50 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: status has 24 lines and 11 branch markers.

- 1 × `SPG-CYCLE-CALL` · No location · INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 60; files parsed: 60; files failed: 0; unresolved call relations: 3771. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. The imported call target compare is not resolved. The imported call target readRun is not resolved. The imported call target mkdtempSync is not resolved.

- 1 × `SPG-CYCLE-IMPORT` · No location · INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 60; files parsed: 60; files failed: 0; unresolved import edges: 127. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Relative target ../../dist/play/import.js was not found or does not export readRun. Relative target ../../dist/play/progress.js was not found or does not export compare. Bare specifier node:assert/strict is a library.

- 1 × `SPG-VERBOSE-BRANCHES` · src/play/progress.ts · compute has 25 branches; the limit is 20.

- 1 × `SPG-VERBOSE-NESTING` · src/play/progress.ts · compute has 8 levels; the limit is 4.


Removed

- 1 × `BUG-CALL-SIGNATURE-MISMATCH` · fixtures/changed-step-57/probe.mjs · INDETERMINATE: 805 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none).

- 1 × `INTENT-FAIL` · SRS.md · FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 6818 pseudocode lines were checked for source-only construct words.

- 1 × `INTENT-FAIL` · SRS.md · FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 59, parsed 59, failed 0; import edges resolved 241, unresolved 127; call relations resolved 1837, unresolved 3711; functions measured for parameter counts 1420, functions measured for duplicates 1420, files scanned for duplicates 58" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 214 relations name filter.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-129-17 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-161-191 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-162-191 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-164-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-165-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-166-187 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-167-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-168-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-169-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-170-179 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-171-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-172-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-173-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-174-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-175-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-176-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-177-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-178-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-179-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-180-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-181-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-182-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-183-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-184-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-185-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-186-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-187-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-188-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-189-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-190-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-191-207 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-192-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-HOTSPOT` · src/play/checks.ts · Hotspot: anonymous-165-110 has 48 lines and 23 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/progress.ts · Hotspot: compute has 77 lines and 61 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: execute has 68 lines and 50 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: status has 23 lines and 11 branch markers.

- 1 × `SPG-CYCLE-CALL` · No location · INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 59; files parsed: 59; files failed: 0; unresolved call relations: 3711. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. The imported call target compare is not resolved. The imported call target readRun is not resolved. The imported call target mkdtempSync is not resolved.

- 1 × `SPG-CYCLE-IMPORT` · No location · INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 59; files parsed: 59; files failed: 0; unresolved import edges: 127. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Relative target ../../dist/play/import.js was not found or does not export readRun. Relative target ../../dist/play/progress.js was not found or does not export compare. Bare specifier node:assert/strict is a library.

- 1 × `SPG-VERBOSE-BRANCHES` · src/play/progress.ts · compute has 22 branches; the limit is 20.

- 1 × `SPG-VERBOSE-NESTING` · src/play/progress.ts · compute has 5 levels; the limit is 4.


### Sample

Added 44. Removed 44.


Added

- 1 × `BUG-CALL-SIGNATURE-MISMATCH` · fixtures/changed-step-57/probe.mjs · INDETERMINATE: 814 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none).

- 1 × `INTENT-FAIL` · SRS.md · FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 6928 pseudocode lines were checked for source-only construct words.

- 1 × `INTENT-FAIL` · SRS.md · FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 60, parsed 60, failed 0; import edges resolved 250, unresolved 127; call relations resolved 1884, unresolved 3771; functions measured for parameter counts 1439, functions measured for duplicates 1439, files scanned for duplicates 59" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 219 relations name filter.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-129-17 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-161-191 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-162-191 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-164-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-165-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-166-187 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-167-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-168-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-169-185 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-170-179 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-171-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-172-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-173-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-174-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-175-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-176-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-177-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-178-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-179-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-180-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-181-211 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-182-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-183-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-184-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-185-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-186-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-187-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-188-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-189-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-190-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-191-207 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-192-209 is stored in run. Code that reads it by name is not typed. 39 relations name run.

- 1 × `QUAL-HOTSPOT` · src/play/checks.ts · Hotspot: anonymous-166-110 has 48 lines and 23 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/progress.ts · Hotspot: compute has 99 lines and 75 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: execute has 69 lines and 50 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: status has 24 lines and 11 branch markers.

- 1 × `SPG-CYCLE-CALL` · No location · INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 60; files parsed: 60; files failed: 0; unresolved call relations: 3771. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. The imported call target compare is not resolved. The imported call target readRun is not resolved. The imported call target mkdtempSync is not resolved.

- 1 × `SPG-CYCLE-IMPORT` · No location · INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 60; files parsed: 60; files failed: 0; unresolved import edges: 127. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Relative target ../../dist/play/import.js was not found or does not export readRun. Relative target ../../dist/play/progress.js was not found or does not export compare. Bare specifier node:assert/strict is a library.

- 1 × `SPG-VERBOSE-BRANCHES` · src/play/progress.ts · compute has 25 branches; the limit is 20.

- 1 × `SPG-VERBOSE-NESTING` · src/play/progress.ts · compute has 8 levels; the limit is 4.


Removed

- 1 × `BUG-CALL-SIGNATURE-MISMATCH` · fixtures/changed-step-57/probe.mjs · INDETERMINATE: 805 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none).

- 1 × `INTENT-FAIL` · SRS.md · FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 6818 pseudocode lines were checked for source-only construct words.

- 1 × `INTENT-FAIL` · SRS.md · FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 59, parsed 59, failed 0; import edges resolved 241, unresolved 127; call relations resolved 1837, unresolved 3711; functions measured for parameter counts 1420, functions measured for duplicates 1420, files scanned for duplicates 58" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 214 relations name filter.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent.checks.ts · INDETERMINATE: closure-stored anonymous-129-17 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-161-191 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-162-191 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-164-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-165-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-166-187 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-167-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-168-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-169-185 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-170-179 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-171-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-172-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-173-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-174-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-175-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-176-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-177-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-178-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-179-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-180-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-181-211 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-182-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-183-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-184-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-185-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-186-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-187-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-188-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-189-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-190-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-191-207 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-DEAD-CODE` · src/checkers/intent-checks.ts · INDETERMINATE: closure-stored anonymous-192-209 is stored in run. Code that reads it by name is not typed. 37 relations name run.

- 1 × `QUAL-HOTSPOT` · src/play/checks.ts · Hotspot: anonymous-165-110 has 48 lines and 23 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/progress.ts · Hotspot: compute has 77 lines and 61 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: execute has 68 lines and 50 branch markers.

- 1 × `QUAL-HOTSPOT` · src/play/cli.ts · Hotspot: status has 23 lines and 11 branch markers.

- 1 × `SPG-CYCLE-CALL` · No location · INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 59; files parsed: 59; files failed: 0; unresolved call relations: 3711. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. The imported call target compare is not resolved. The imported call target readRun is not resolved. The imported call target mkdtempSync is not resolved.

- 1 × `SPG-CYCLE-IMPORT` · No location · INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 59; files parsed: 59; files failed: 0; unresolved import edges: 127. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Relative target ../../dist/play/import.js was not found or does not export readRun. Relative target ../../dist/play/progress.js was not found or does not export compare. Bare specifier node:assert/strict is a library.

- 1 × `SPG-VERBOSE-BRANCHES` · src/play/progress.ts · compute has 22 branches; the limit is 20.

- 1 × `SPG-VERBOSE-NESTING` · src/play/progress.ts · compute has 5 levels; the limit is 4.
