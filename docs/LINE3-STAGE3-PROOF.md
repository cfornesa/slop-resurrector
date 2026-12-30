# Line 3 Stage 3 proof

## W2 prove-first

PASS on Chrome desktop. The page and its blob worker each received a
connect-src policy violation for the start test. The worker parsed the
TypeScript fixture and returned a function_declaration node. The local
server received only the page and script requests. Safari automation
could not start because Allow remote automation is disabled. Firefox was
not installed in /Applications. No result is claimed for either browser.

## Gate 0

PASS for the fresh durable clone. HEAD and origin/main matched
dc51de4da66c0dce52b66f3f3459bc8a1f9bec22. The clean build passed on Node
24.15.0. The suite had 321 tests, 320 pass, 0 fail and 1 skipped.
The installed tool reported 0.37.0, rules 8 and schema 1.2.

## Pin audit baseline

The installed tool audited the clone with --own-code no before source
changes. The plain run read and parsed 70 files. It recorded 0 PASS,
0 FAIL and 176 INDETERMINATE. The sample run read and parsed 70 files.
It used samples/first-run-intent.md and recorded 1 PASS, 1 FAIL and
176 INDETERMINATE. All three outside collectors were absent. The self
licence was Unclear with 106 parts, decided by
docs/LICENCE-BUILD-PROOF.md.

## Work

- W1 partial. The esbuild configuration builds the start test and its
  embedded parser and TypeScript grammar. It does not pack the engine
  or the full data set.
- W2 passed on Chrome as stated above. The test used a local static
  server and Chrome remote debugging.
- W3 stopped before implementation.
- W4, W5, W6 and W7 were not built.

## Scope boundary

The current audit orchestration is in src/cli.ts. It starts the
subprocess collectors and creates graph.db without a host condition.
The requested shared browser audit and additive host records need an
orchestration change. The request does not name src/cli.ts among the
deliverables. The lane stopped before changing it. The owner must name
that file as in scope before this route can proceed.

## Pass lines

- B1 PASS on Chrome for the prove-first test.
- B2 FAIL. No parity runs were completed on any browser. No input
  differences or link folder differences were measured.
- B3 FAIL. Licence parity was not tested.
- B4 FAIL. The full repository browser run was not timed.
- B5 FAIL. The pin suite passed. No post-change suite or audit
  differential was measured. New checks added 0.
- B6 PASS. The pin self licence was Unclear with 106 parts.
- B7 FAIL. The D8 amendments were not applied.
- B8 FAIL. Browser host records and absent collector records were not
  implemented.
- B9 FAIL. The version remains 0.37.0. Rules remain 8 and schema 1.2.

## Browser and input results

Chrome passed the start test only. Firefox and Safari have no automated
results. No D4 input completed a parity run. The ten evaluation repos
and link folders were not run. The owner still needs one real folder
pick per named browser at the merge gate. This lane is not ready for
that gate.

## Changed files

- package.json
- package-lock.json
- esbuild.web.mjs
- src/web/start-test.ts
- src/web/start.ts
- src/web/probe-worker.ts
- docs/LINE3-STAGE3-PROOF.md
