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

- W1 built with npm run build:web. The bundle includes the compiled engine,
  parser, four grammars, licence rules and texts, family and resource data,
  and prompt templates. LICENSE-NOTICES.txt accompanies the static files.
- W2 stands on the Chrome prove-first result above.
- W3 built the folder adapter. It reads picked files in the worker, keeps
  writes in memory, and supplies packed assets, POSIX paths and SHA-256.
  Empty folders and links are not exposed by a folder pick.
- W4 built src/play/families.json with one primary family per rule.
  The worker loads the packed data through the file layer.
- W5 added the browser host records and absent collectors. The CLI skips
  subprocesses and graph creation on the browser host. The browser
  report names the missing graph and MCP server.
- W6 applied the D8 texts and changed the NFR-01 fingerprint and the
  start-test exception. The self audit fails NFR-01 as described below.
- W7 stopped at licence case 056 under the kill line. Chrome reported
  Unclear where Node reported Allowed with conditions. No new allowance
  was added. The remaining inputs were not run in this matrix.

## C1 and Node evidence

The CLI selects the host from the layer tool root, skips subprocesses and
graph creation on the browser host, and adds the two run fields there.
The Node path keeps the existing calls and fields. The frozen pin and
branch builds audited the same installed pin copy. Plain compared 488
files and sample compared 492. Both had zero differences after normalizing
the run date, tool version and output location. SQLite tables were
compared as ordered logical rows.

The live branch plain and sample audits read 84 files. Their counts
were 0/0/209 and 1/1/209 for PASS/FAIL/INDETERMINATE. The pin read
70 files and counted 0/0/176 and 1/1/176. The sample NFR-01 remains FAIL
and NFR-04 remains PASS. The extra source files account for the
coverage count change.

## Suite and versions

A clean dist build passed. The suite ran 327 tests, with 326 pass,
0 fail and 1 skip. The baseline was 321 tests, 320 pass, 0 fail and
1 skip. The six new checks are

- Browser SHA-256 matches Node for text and bytes
- Browser paths follow POSIX rules without a working folder
- Browser writes stay in run memory
- Browser assets retain the byte order mark
- Browser folder entries use the supplied paths
- Browser family rules have one known primary family

The tool reports 0.38.0. Licence schema is 1.2 and rulesVersion is 8.

## Browser method and input results

Chrome used the installed desktop Chrome through Playwright. Firefox
used the Playwright Firefox engine build. Safari coverage used the
Playwright WebKit engine build. These are engine builds and do not
establish results for the installed Firefox or Safari applications.
WebKit folder paths were supplied explicitly from the same files
because its directory upload omitted hidden paths. Earlier test
driver path problems were traced to missing input files and corrected.

The Node reference in this matrix used the branch engine, as D4
requires the same commit. The frozen pin comparison above establishes
Node continuity separately. JSON was compared by record in order and
text by bytes after the listed A1 to A6 normalizations. The shared
import event was not compared. No unexpected requests or better
browser licence answers were recorded in the completed runs.

Chrome ran 56 inputs. Firefox and WebKit each ran 55. The first 55
matched on all three. Chrome failed on case 056. The rest of the
licence fixtures, repo fixtures, limit fixtures, evaluation repos
and the final self run were not reached. The earlier self probe on
the preceding build took 8841 ms on Chrome, 11168 ms on Firefox
and 10687 ms on WebKit. These times do not prove the final build.

Case 056 has an empty .venv/lib/python3/site-packages folder. Node
sees that folder and reports no unread indirect packages. The pick
has no file in that folder, so the browser cannot derive it. It
reports indirect packages are not listed. The differences are
licence.json, licence-summary.md, run.json and report.html. This
is outside A1 to A6. The changed total stops the lane.

| Input | Chrome desktop | Firefox engine build | WebKit engine build |
| --- | --- | --- | --- |
| case-001 | PASS | PASS | PASS |
| case-002 | PASS | PASS | PASS |
| case-003 | PASS | PASS | PASS |
| case-004 | PASS | PASS | PASS |
| case-005 | PASS | PASS | PASS |
| case-006 | PASS | PASS | PASS |
| case-007 | PASS | PASS | PASS |
| case-008 | PASS | PASS | PASS |
| case-009 | PASS | PASS | PASS |
| case-010 | PASS | PASS | PASS |
| case-011 | PASS | PASS | PASS |
| case-012 | PASS | PASS | PASS |
| case-013 | PASS | PASS | PASS |
| case-014 | PASS | PASS | PASS |
| case-015 | PASS | PASS | PASS |
| case-016 | PASS | PASS | PASS |
| case-017 | PASS | PASS | PASS |
| case-018 | PASS | PASS | PASS |
| case-019 | PASS | PASS | PASS |
| case-020 | PASS | PASS | PASS |
| case-021 | PASS | PASS | PASS |
| case-022 | PASS | PASS | PASS |
| case-023 | PASS | PASS | PASS |
| case-024 | PASS | PASS | PASS |
| case-025 | PASS | PASS | PASS |
| case-026 | PASS | PASS | PASS |
| case-027 | PASS | PASS | PASS |
| case-028 | PASS | PASS | PASS |
| case-029 | PASS | PASS | PASS |
| case-030 | PASS | PASS | PASS |
| case-031 | PASS | PASS | PASS |
| case-032 | PASS | PASS | PASS |
| case-033 | PASS | PASS | PASS |
| case-034 | PASS | PASS | PASS |
| case-035 | PASS | PASS | PASS |
| case-036 | PASS | PASS | PASS |
| case-037 | PASS | PASS | PASS |
| case-038 | PASS | PASS | PASS |
| case-039 | PASS | PASS | PASS |
| case-040 | PASS | PASS | PASS |
| case-041 | PASS | PASS | PASS |
| case-042 | PASS | PASS | PASS |
| case-043 | PASS | PASS | PASS |
| case-044 | PASS | PASS | PASS |
| case-045 | PASS | PASS | PASS |
| case-046 | PASS | PASS | PASS |
| case-047 | PASS | PASS | PASS |
| case-048 | PASS | PASS | PASS |
| case-049 | PASS | PASS | PASS |
| case-050 | PASS | PASS | PASS |
| case-051 | PASS | PASS | PASS |
| case-052 | PASS | PASS | PASS |
| case-053 | PASS | PASS | PASS |
| case-054 | PASS | PASS | PASS |
| case-055 | PASS | PASS | PASS |
| case-056 | FAIL | Stopped | Stopped |

## Link folders

The link fixture was not reached. No link differences were measured.
The D4 link exception remains open.

## Pass lines

- B1 PASS. The Chrome prove-first result stands.
- B2 FAIL. Case 056 differs outside A1 to A6. The matrix is incomplete.
- B3 FAIL. Case 056 changes the licence total from Allowed with
  conditions to Unclear. No better answer was seen before the stop.
- B4 FAIL. The earlier self probe was under 60 seconds. The final
  build was not timed before the stop.
- B5 PASS. The clean suite and frozen Node comparisons passed.
  Both live audits retain their baseline intent verdicts.
- B6 FAIL. The pin had Unclear, 106 parts, decided by
  docs/LICENCE-BUILD-PROOF.md. The branch has Unclear, 135 parts,
  decided by the same file. The new development tooling adds
  29 parts. The 102 non-development parts are unchanged.
- B7 FAIL. The D8 texts were applied. The self audit NFR-01 is FAIL
  with the new fingerprint. The parity harness imports node:http
  outside the two named exceptions.
- B8 PASS for the implemented records and the completed input runs.
  Full matrix coverage remains unproven.
- B9 PASS. Tool 0.38.0, rules 8 and licence schema 1.2.

The owner's three real hand picks remain at the merge gate. This
branch is not ready for that gate. No merge was made.

## Changed files

- AGENTS.md
- DESIGN.md
- SRS.md
- docs/LINE3-STAGE3-PROOF.md
- esbuild.web.mjs
- package-lock.json
- package.json
- src/browser-file-layer.ts
- src/checkers/intent.ts
- src/cli.ts
- src/collectors/licence-score.checks.ts
- src/collectors/licence.checks.ts
- src/collectors/licence.ts
- src/play/families.json
- src/web/browser.checks.ts
- src/web/capture-fixtures.mjs
- src/web/crypto.ts
- src/web/host.ts
- src/web/limit-fixtures.mjs
- src/web/node-parity.mjs
- src/web/parity.mjs
- src/web/posix.ts
- src/web/probe-worker.ts
- src/web/sha256.ts
- src/web/start-test.ts
- src/web/start.ts
