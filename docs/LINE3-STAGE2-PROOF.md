# Line 3 Stage 2 proof

## Gate 0

PASS. A fresh clone was made at the requested durable path. HEAD and origin/main
both matched 391dae50763081a8b0dd84b42ef9a43769677491.
The clean build passed on Node 24.15.0. The suite had 310 tests, 309 pass,
0 fail and 1 skipped. The self licence output reported tool 0.36.0,
rules 8, schema 1.2, Unclear and 106 parts.

## Baseline and assumptions

The baseline is in /Users/Fornesus/Code/slop-resurrector-line3-stage2-baseline.
It contains plain and second plain audits, a sample audit using
samples/first-run-intent.md and the two plain runs, the self licence JSON,
and graph-rows.jsonl from the plain graph. The audits used --own-code no.
The sample used the same repo as the plain audit. Licence fixture JSON
baselines were not collected before the stop.

The requested comparison uses the working clone as both tool and audit input.
D3 also requires the new interface to be a TypeScript file. The audit
includes TypeScript files in its input list.

## Work and stop

The branch was created from the pin. A first interface file was added.
The build passed. A plain self audit then read 68 files instead of 67.
The new file was src/file-layer.ts. Symbol count changed from 4757 to 4759.
The change came from the new source file. It cannot be explained as a run date.
The kill rule stops the lane. No adapter or routing work was done.

## Pass lines

- B1 FAIL. The Node adapter is absent.
- B2 FAIL. Routing was not done.
- B3 FAIL. The plain audit changed its input list and symbols. Remaining
  comparisons were not completed after the stop.
- B4 FAIL. Layer tests were not added.
- B5 FAIL. The baseline suite passed. No post-change suite was run.
  New tests added 0.
- B6 FAIL. Both verdict comparisons were not completed.
- B7 FAIL. Repeat baseline plain runs matched, but the full post-change
  determinism and read-only checks were not completed.
- B8 FAIL. The baseline versions matched. The full final version check
  was not completed.

## Output comparisons

The baseline plain and second plain top-level files matched in the same day.
The probe differed in filesRead and symbols as listed above. The probe
and baseline both had 0 PASS, 0 FAIL and 106 INDETERMINATE without an intent
file. Graph row, sample and licence fixture comparisons after the change
were not completed. No passing parity claim is made.

## Decision

The strict self-audit gate includes the changed tool source as input.
A fixed source snapshot would allow a separate engine parity test.
The requested self-audit gate remains failed.

## Clarification C1 to C5 and resumed results

The earlier stop and FAIL records above remain on record. The owner adopted
the frozen-tree comparison. The frozen clone is at
/Users/Fornesus/Code/slop-resurrector-line3-stage2-frozen.
It remained clean at the pin. The pin build is in the baseline folder under
pin. The working clone supplied the branch build.

The pin produced 111 licence fixture outputs before routing. All 111
branch outputs matched byte for byte. The frozen licence JSON also matched.
The frozen plain and sample runs had the same file sets and byte contents.
This included graph.db. Its rows therefore matched in every table.
The same output paths were used for both builds. The pin outputs were
retained with the -saved suffix.

The live self licence remained Unclear with 106 parts. docs/LICENCE-BUILD-PROOF.md
was the deciding evidence. The live plain and sample verdict counts were
0 PASS, 0 FAIL, 176 INDETERMINATE and 1 PASS, 1 FAIL, 176 INDETERMINATE.
The pin counts were 0, 0, 106 and 1, 1, 106 respectively.

## Live-repo kill rule

FAIL. Findings changed outside the named source files. In
src/graph/store.ts the QUAL-DEAD-CODE evidence for getSymbolRelations
changed from "67 parsed files" to "70 parsed files". The file itself
did not change. Finding IDs also changed in untouched files, including
src/play/checks.ts. The global input count is included in evidence.
The frozen comparison passed, but C4 permits changes only to findings
in the lane's own files. The kill rule stops further work here.

## Live source file counts

| File | Pin symbols | Branch symbols |
| --- | ---: | ---: |
| src/adapters/meta-prompts.ts | 20 | 20 |
| src/adapters/verification-file.ts | 54 | 54 |
| src/checkers/absence-checks.ts | 168 | 168 |
| src/checkers/duplicate-share.ts | 46 | 46 |
| src/checkers/findings.ts | 160 | 160 |
| src/checkers/intent-checks.ts | 135 | 135 |
| src/checkers/intent.ts | 77 | 77 |
| src/checkers/spaghetti.ts | 161 | 161 |
| src/cli.ts | 305 | 305 |
| src/collectors/dependency-state.ts | 93 | 93 |
| src/collectors/licence-baseline.ts | 41 | 41 |
| src/collectors/licence.ts | 385 | 385 |
| src/collectors/tree-sitter.ts | 327 | 327 |
| src/evidence/source-lines.ts | 18 | 18 |
| src/file-layer.checks.ts | 0 | 26 |
| src/file-layer.ts | 0 | 2 |
| src/intent/registry.ts | 40 | 40 |
| src/node-file-layer.ts | 0 | 53 |
| src/play/campaign.ts | 49 | 49 |
| src/play/import.ts | 69 | 69 |
| src/play/progress.ts | 164 | 164 |
| src/play/state.ts | 27 | 19 |
| src/render/pseudocode.ts | 45 | 45 |
| src/render/report.ts | 101 | 101 |

## Final pass lines under the clarified method

- B1 PASS. The synchronous interface and Node adapter are present. No browser
  adapter or dependency was added.
- B2 PASS. The named I/O modules use the adapter. The Node-only fixture
  operations remain native.
- B3 FAIL. The frozen and fixture comparisons passed. The live audit changed
  findings outside the lane files, as shown above.
- B4 PASS. All eight layer tests passed.
- B5 PASS. The clean suite had 318 tests, 317 pass, 0 fail and 1 skipped.
  The eight new tests are File layer list and entry shape, kind and size,
  UTF-8 byte order mark, paths, asset and host facts, sha256, events and lock,
  and prompt.
- B6 PASS. Both frozen audits had identical verdicts.
- B7 PASS. The frozen input stayed clean. The live audit did not change the
  working tree. Repeated frozen plain runs matched.
- B8 PASS. Tool 0.36.0, rules 8 and schema 1.2 remained unchanged.
  No design text or version file changed.

No merge was performed. The live-repo gate remains failed.

## Continuation 2 — corrected C4

The owner replaced C4 with the following rule.

On the live repo, a difference from the pin self-audit is permitted only when
it traces to the lane's added source files, in one of these four shapes.

1. A global count that includes the added files, such as "67 parsed files"
   becoming "70 parsed files", where the rise equals the number of added
   source files.
2. An evidence string that quotes such a count, in any file.
3. A finding ID that changed while its rule, class, file and symbol stayed
   the same. Finding IDs are unstable. Match on rule, class, file and symbol.
4. A finding that stands inside one of the lane's added files.

Every other difference fails B3. This includes a changed verdict on any
pre-existing finding, a changed symbol count in any pre-existing file, a new
or vanished finding in a pre-existing file matched on rule, class, file and
symbol, or a count rise that does not equal the added files.

### V1

PASS. The added source files are src/file-layer.ts,
src/node-file-layer.ts and src/file-layer.checks.ts. The parsed file count
rose from 67 to 70, a rise of three.

### V2

FAIL. The plain run's INDETERMINATE count rose from 106 to 176.
The SARIF results with an INDETERMINATE verdict rose from 104 to 174.
Only 17 of these results stand in the added files. All 17 stand in
src/node-file-layer.ts. Neither src/file-layer.ts nor
src/file-layer.checks.ts has such a result. The remaining net rise of 53
stands in pre-existing files.

For example, src/cli.ts rose from 5 to 9 such results. The branch has
BUG-CALL-SIGNATURE-MISMATCH results for calls to readFile at lines 64, 65
and 503 and to readdir at line 280. The targets are overloaded functions
in src/node-file-layer.ts. These are new results in a pre-existing file.

The sample's PASS and FAIL counts stayed at 1 and 1. Its INDETERMINATE
count rose from 106 to 176.

### V3

FAIL. Some changes are count evidence or ID changes. The new call findings
in src/cli.ts above cannot be matched to a pin finding with the same
rule, class, file and symbol. They are not ID changes. The full set of
changed findings therefore does not satisfy the rule.

### V4

FAIL. The earlier table includes all changed source files. A separate
comparison covered all 67 pre-existing paths in run.json, including paths
with zero symbols. One count changed. src/play/state.ts had 27 symbols at
the pin and 19 on the branch. The other 66 paths had equal counts.
The earlier table alone did not establish coverage of all 67 paths.

### Final pass lines

- B1 PASS.
- B2 PASS.
- B3 FAIL. V2, V3 and V4 fail under corrected C4. The lane stops.
- B4 PASS.
- B5 PASS.
- B6 PASS. The frozen audits matched.
- B7 PASS.
- B8 PASS.

This continuation changed only this proof. No code change or merge was made.
