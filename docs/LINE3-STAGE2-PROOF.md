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
