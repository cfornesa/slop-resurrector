# Line 3 intent fault fixes

## Decision and continuation

Gate 0 matched the remote base 74f7e137022c4788db27c9f64291b1ffb596fa68 and diagnosis 369ce89ff086a50919f0820cd2be8f9f807dadcb. The first build stopped before pushing. The browser and CLI differed on FR-PLY-01 and FR-PLY-04. The full suite also had three failures.

The owner approved changes to A7 and the bounded fingerprint assertion in src/checkers/intent.checks.ts. The owner also approved repair of the remote engine build shim. No other existing test assertions changed.

## Results

| Measure | Base web | Final web | Final CLI |
|---|---:|---:|---:|
| Markdown files selected | 100 | 100 | 100 |
| Source files read | 70 | 70 | 70 |
| Statements | 10858 | 10858 | 10858 |
| PASS | 14 | 36 | 36 |
| FAIL | 4 | 12 | 12 |
| Decided statements | 18 | 48 | 48 |
| Displayed decided entries | 5 | 48 | 48 |
| Not decided with ID | 81 | 51 | 51 |
| No ID | 10759 | 10759 | 10759 |
| Banner | Visible | Hidden | Not applicable |

The base worklist hid PASS and counted FR-INT-05 twice. The final web and CLI comparison checked all 10858 statement verdicts. It found zero differences.

| Reason for an undecided ID | Base | Final |
|---|---:|---:|
| Static without a match | 40 | 41 |
| Folder gate | 29 | 0 |
| Uncheckable | 6 | 4 |
| Metric data absent | 3 | 2 |
| Earlier sample required | 2 | 3 |
| Test file absent | 1 | 0 |
| Source inventory unresolved | 0 | 1 |

F5 moves definitions to SRS.md. FR-INT-06 moves from a test statement to a static statement. FR-REP-09 moves from a metric statement to an output check. FR-EXT-03 and FR-PSE-03 move from uncheckable mentions to their SRS definitions. F2 removes the folder restriction for 29 checks. NFR-02 remains indeterminate because the source inventory cannot resolve it. The other 28 checks give 19 PASS and 9 FAIL. F8 changes FR-INT-05 from FAIL to PASS. F7 removes its duplicate result. F6 shows both verdicts in the count. F10 hides the false banner. F11 records actions for the selected item.

## Fix evidence

- F2. src/checkers/intent-checks.ts no longer tests the folder path. The browser reads the audited source inventory. FR-PLY-01 runs two audits on the same fixture and checks the first run and repo for changes. The browser uses the shared points engine for the companion actions. FR-PLY-04 runs the same resolved-state cases as the CLI. The live cases replace the cached verdicts for these two IDs.
- F5. src/intent/registry.ts gives an ID definition priority over a mention. The SRS record owns FR-INT-05. The new engine check failed on the base and passed on the build.
- F6. src/web/report-format.ts and src/web/start.ts count statement verdicts. The new browser check failed on the base with 5 instead of 18. It passed on the build.
- F7. src/checkers/intent.ts evaluates FR-INT-05 once after the other verdicts. The new engine check failed on the base and passed on the build.
- F8. src/checkers/intent.ts leaves UNCHECKABLE records indeterminate. The new engine check failed on the base and passed on the build.
- F10. src/web/start.ts tests for IDs with checks. The new browser check failed on the base and passed on the build. The banner sentence stayed unchanged.
- F11. src/web/start.ts passes the selected item to the action recorder. The new browser check opened and prompted a decided bug from a mixed rule. It failed on the base with zero opened actions. It passed on the build with one opened action and one prompt action.

## Approved assertions

A7 previously asserted INDETERMINATE and a package-root reason for each copied-root check. It now asserts that a result exists and has no running-tool-package-root reason. The foreign-package assertion stays in place.

The bounded fingerprint test previously asserted INDETERMINATE for /foreign-root. It now asserts the same verdict and evidence as the local-root check. Changed wording still gives INDETERMINATE.

## Build and parity

The remote engine shim in src/web/remote-engine-check.mjs now exports the browser intent implementation instead of slicing the old absence-check source. The source inventory and play evidence are shared with the CLI. The tool fixture results are built locally. Hosts without a build define use the recorded tool fixture results. The two live checks do not use those results.

The clean build ran 361 tests. 360 passed. Zero failed. One was skipped. The base ran 357 tests with 356 passed and one skipped. The four new engine tests failed on the base and passed on the build.

The browser checks passed on the build. Screens 7/7, redesign 9/9, repo search 4/4, walk fixes 6/6, nav intent 5/5, and purpose 11/11. The new browser checks failed on the base and passed on the build.

Recorded parity ran 119 cases with zero differences. The self licence was Unclear on both builds. It had 135 parts. Zero were added, removed, or changed. Schema 1.3 and rules 9 stayed unchanged.

FR-PSE-05 and NFR-05 remain unchecked. NFR-01 remains a merge item. This lane did not change its rules.

## Later walk

The later F1 design can change ID ownership, the set of decidable IDs, and the banner test. It can also change which records receive checks. This lane did not widen intent scope.

Real browsers, phone use, and the feel of the report remain INDETERMINATE until the owner resumes the walk. The screenshot pair uses headless Chrome at 1280 x 800.

## Changed files

- docs/LINE3-INTENT-FAULT-FIXES-PROOF.md
- docs/s6-redesign-shots/intent-fixes-1280-after.png
- docs/s6-redesign-shots/intent-fixes-1280-before.png
- esbuild.web.mjs
- src/browser-file-layer.ts
- src/checkers/absence-checks.ts
- src/checkers/browser-intent.ts
- src/checkers/evidence-checks.ts
- src/checkers/intent-checks.ts
- src/checkers/intent-fixes.checks.ts
- src/checkers/intent.checks.ts
- src/checkers/intent.ts
- src/checkers/play-evidence.ts
- src/checkers/source-inventory.ts
- src/checkers/tool-fixture-results.ts
- src/intent/decidable-ids.ts
- src/intent/registry.ts
- src/web/build-intent-fixtures.mjs
- src/web/intent-fixes.checks.mjs
- src/web/remote-engine-check.mjs
- src/web/report-format.ts
- src/web/start.ts
