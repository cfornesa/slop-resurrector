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

## Continuation rulings and stop

On Dec 30, 2026, the owner ruled A7. The row is in the D4 table in
docs/LINE3-DESIGN.md. It covers folders that hold no files and the
dependency and licence records that depend on their existence.

The owner also ruled the NFR-01 harness exception. SRS.md names
src/web/capture-fixtures.mjs, src/web/limit-fixtures.mjs,
src/web/node-parity.mjs and src/web/parity.mjs. It limits network use
to loopback tests and says the web build shall not pack the files and
the tool shall not ship them. The new fingerprint is
a2272cf900f34b2e47047d54e5724dcc8cf2d32207c12250a18cfb480bc70f2b.
The final self audit with all four files present returned PASS for
NFR-01 on 84 source files. Its evidence names the harness exception.
The prior self audit failed because the harness imported node:http.

The npm pack dry run included all four source harness files.
The web build does not pack them, but the tool package includes them.
Excluding them requires a packaging configuration change outside the
continuation file list. The lane stopped without changing that file.
The dry run listed 399 files. The browser run also encountered a closed
page on Firefox at case 074. The matrix is incomplete.

## Node and suite evidence

The clean build and suite passed with 327 tests, 326 pass, 0 fail and
1 skip. The six checks above the 321 baseline are
Browser SHA-256 matches Node for text and bytes,
Browser paths follow POSIX rules without a working folder,
Browser writes stay in run memory, Browser assets retain the byte order
mark, Browser folder entries use the supplied paths, and
Browser family rules have one known primary family. The frozen Node comparison matched 488 plain and 492 sample files,
with zero differences after the established normalizations.
The final sample audit retained NFR-01 FAIL because the sample text
does not grant the SRS exceptions. Its evidence remains
“A network request API appears in an audited source file.”

## B6 differential

The pin had 106 parts. The branch had 135, with the same Unclear
answer and the same deciding file, docs/LICENCE-BUILD-PROOF.md.
All 106 common parts were identical. No part was removed. The 29
additions are development parts in the lockfile trees listed below.
The 102 non-development parts were unchanged.

- @esbuild/aix-ppc64 0.28.2 via esbuild
- @esbuild/android-arm 0.28.2 via esbuild
- @esbuild/android-arm64 0.28.2 via esbuild
- @esbuild/android-x64 0.28.2 via esbuild
- @esbuild/darwin-arm64 0.28.2 via esbuild
- @esbuild/darwin-x64 0.28.2 via esbuild
- @esbuild/freebsd-arm64 0.28.2 via esbuild
- @esbuild/freebsd-x64 0.28.2 via esbuild
- @esbuild/linux-arm 0.28.2 via esbuild
- @esbuild/linux-arm64 0.28.2 via esbuild
- @esbuild/linux-ia32 0.28.2 via esbuild
- @esbuild/linux-loong64 0.28.2 via esbuild
- @esbuild/linux-mips64el 0.28.2 via esbuild
- @esbuild/linux-ppc64 0.28.2 via esbuild
- @esbuild/linux-riscv64 0.28.2 via esbuild
- @esbuild/linux-s390x 0.28.2 via esbuild
- @esbuild/linux-x64 0.28.2 via esbuild
- @esbuild/netbsd-arm64 0.28.2 via esbuild
- @esbuild/netbsd-x64 0.28.2 via esbuild
- @esbuild/openbsd-arm64 0.28.2 via esbuild
- @esbuild/openbsd-x64 0.28.2 via esbuild
- @esbuild/openharmony-arm64 0.28.2 via esbuild
- @esbuild/sunos-x64 0.28.2 via esbuild
- @esbuild/win32-arm64 0.28.2 via esbuild
- @esbuild/win32-ia32 0.28.2 via esbuild
- @esbuild/win32-x64 0.28.2 via esbuild
- esbuild 0.28.2 via esbuild
- playwright 1.66.1 via Playwright
- playwright-core 1.66.1 via Playwright

## Matrix by input

| Input | Chrome | Firefox engine | WebKit engine |
| --- | --- | --- | --- |
| licence/case-001 | PASS | PASS | PASS |
| licence/case-002 | PASS | PASS | PASS |
| licence/case-003 | PASS | PASS | PASS |
| licence/case-004 | PASS | PASS | PASS |
| licence/case-005 | PASS | PASS | PASS |
| licence/case-006 | PASS | PASS | PASS |
| licence/case-007 | PASS | PASS | PASS |
| licence/case-008 | PASS | PASS | PASS |
| licence/case-009 | PASS | PASS | PASS |
| licence/case-010 | PASS | PASS | PASS |
| licence/case-011 | PASS | PASS | PASS |
| licence/case-012 | PASS | PASS | PASS |
| licence/case-013 | PASS | PASS | PASS |
| licence/case-014 | PASS | PASS | PASS |
| licence/case-015 | PASS | PASS | PASS |
| licence/case-016 | PASS | PASS | PASS |
| licence/case-017 | PASS | PASS | PASS |
| licence/case-018 | PASS | PASS | PASS |
| licence/case-019 | PASS | PASS | PASS |
| licence/case-020 | PASS | PASS | PASS |
| licence/case-021 | PASS | PASS | PASS |
| licence/case-022 | PASS | PASS | PASS |
| licence/case-023 | PASS | PASS | PASS |
| licence/case-024 | PASS | PASS | PASS |
| licence/case-025 | PASS | PASS | PASS |
| licence/case-026 | PASS | PASS | PASS |
| licence/case-027 | PASS | PASS | PASS |
| licence/case-028 | PASS | PASS | PASS |
| licence/case-029 | PASS | PASS | PASS |
| licence/case-030 | PASS | PASS | PASS |
| licence/case-031 | PASS | PASS | PASS |
| licence/case-032 | PASS | PASS | PASS |
| licence/case-033 | PASS | PASS | PASS |
| licence/case-034 | PASS | PASS | PASS |
| licence/case-035 | PASS | PASS | PASS |
| licence/case-036 | PASS | PASS | PASS |
| licence/case-037 | PASS | PASS | PASS |
| licence/case-038 | PASS | PASS | PASS |
| licence/case-039 | PASS | PASS | PASS |
| licence/case-040 | PASS | PASS | PASS |
| licence/case-041 | PASS | PASS | PASS |
| licence/case-042 | PASS | PASS | PASS |
| licence/case-043 | PASS | PASS | PASS |
| licence/case-044 | PASS | PASS | PASS |
| licence/case-045 | PASS | PASS | PASS |
| licence/case-046 | PASS | PASS | PASS |
| licence/case-047 | PASS | PASS | PASS |
| licence/case-048 | PASS | PASS | PASS |
| licence/case-049 | PASS | PASS | PASS |
| licence/case-050 | PASS | PASS | PASS |
| licence/case-051 | PASS | PASS | PASS |
| licence/case-052 | PASS | PASS | PASS |
| licence/case-053 | PASS | PASS | PASS |
| licence/case-054 | PASS | PASS | PASS |
| licence/case-055 | PASS | PASS | PASS |
| licence/case-056 | A7 | A7 | A7 |
| licence/case-057 | PASS | PASS | PASS |
| licence/case-058 | PASS | PASS | PASS |
| licence/case-059 | PASS | PASS | PASS |
| licence/case-060 | PASS | PASS | PASS |
| licence/case-061 | PASS | PASS | PASS |
| licence/case-062 | PASS | PASS | PASS |
| licence/case-063 | PASS | PASS | PASS |
| licence/case-064 | PASS | PASS | PASS |
| licence/case-065 | PASS | PASS | PASS |
| licence/case-066 | PASS | PASS | PASS |
| licence/case-067 | PASS | PASS | PASS |
| licence/case-068 | PASS | PASS | PASS |
| licence/case-069 | PASS | PASS | PASS |
| licence/case-070 | PASS | PASS | PASS |
| licence/case-071 | PASS | PASS | PASS |
| licence/case-072 | PASS | PASS | PASS |
| licence/case-073 | PASS | PASS | PASS |
| licence/case-074 | PASS | Not run | Not run |
| licence/case-075 | Not run | Not run | Not run |
| licence/case-076 | Not run | Not run | Not run |
| licence/case-077 | Not run | Not run | Not run |
| licence/case-078 | Not run | Not run | Not run |
| licence/case-079 | Not run | Not run | Not run |
| licence/case-080 | Not run | Not run | Not run |
| licence/case-081 | Not run | Not run | Not run |
| licence/case-082 | Not run | Not run | Not run |
| licence/case-083 | Not run | Not run | Not run |
| licence/case-084 | Not run | Not run | Not run |
| licence/case-085 | Not run | Not run | Not run |
| licence/case-086 | Not run | Not run | Not run |
| licence/case-087 | Not run | Not run | Not run |
| licence/case-088 | Not run | Not run | Not run |
| licence/case-089 | Not run | Not run | Not run |
| licence/case-090 | Not run | Not run | Not run |
| licence/case-091 | Not run | Not run | Not run |
| licence/case-092 | Not run | Not run | Not run |
| licence/case-093 | Not run | Not run | Not run |
| licence/case-094 | Not run | Not run | Not run |
| licence/case-095 | Not run | Not run | Not run |
| licence/case-096 | Not run | Not run | Not run |
| licence/case-097 | Not run | Not run | Not run |
| licence/case-098 | Not run | Not run | Not run |
| licence/case-099 | Not run | Not run | Not run |
| licence/case-100 | Not run | Not run | Not run |
| licence/case-101 | Not run | Not run | Not run |
| licence/case-102 | Not run | Not run | Not run |
| licence/case-103 | Not run | Not run | Not run |
| licence/case-104 | Not run | Not run | Not run |
| licence/case-105 | Not run | Not run | Not run |
| licence/case-106 | Not run | Not run | Not run |
| licence/case-107 | Not run | Not run | Not run |
| licence/case-108 | Not run | Not run | Not run |
| licence/case-109 | Not run | Not run | Not run |
| licence/case-110 | Not run | Not run | Not run |
| licence/case-111 | Not run | Not run | Not run |
| fixtures | Not run | Not run | Not run |
| fixtures/changed-step-57 | Not run | Not run | Not run |
| fixtures/signature-arrow | Not run | Not run | Not run |
| fixtures/spaghetti | Not run | Not run | Not run |
| fixtures/spaghetti/call-two | Not run | Not run | Not run |
| fixtures/spaghetti/controls | Not run | Not run | Not run |
| fixtures/spaghetti/import-three | Not run | Not run | Not run |
| fixtures/spaghetti/import-two | Not run | Not run | Not run |
| limits/size | Not run | Not run | Not run |
| limits/count | Not run | Not run | Not run |
| limits/encoding | Not run | Not run | Not run |
| limits/html | Not run | Not run | Not run |
| limits/links | Not run | Not run | Not run |
| eval/chardet | Not run | Not run | Not run |
| eval/escape-string-regexp | Not run | Not run | Not run |
| eval/hasown | Not run | Not run | Not run |
| eval/httpie | Not run | Not run | Not run |
| eval/idna | Not run | Not run | Not run |
| eval/node-tutorial | Not run | Not run | Not run |
| eval/packaging | Not run | Not run | Not run |
| eval/requests | Not run | Not run | Not run |
| eval/six | Not run | Not run | Not run |
| eval/underscore | Not run | Not run | Not run |
| slop-resurrector | Not run | Not run | Not run |

## Matrix notes and timings

The first 55 inputs stand from the prior build. The continuation ran
case 056 on all three engines and traced its differences to A7. Node
reported Allowed with conditions and the browser reported Unclear.
The empty .venv/lib/python3/site-packages folder explains the change.
The files that differ are licence.json, licence-summary.md, run.json
and report.html. The file-only Node snapshot matched each browser.
Cases 057 through 073 matched on all three engines. Chrome matched
074. Firefox closed its page before 074 returned a result.

Totals are 74 Chrome inputs and 73 each for the Firefox and WebKit
engine builds, including the prior 55. No better licence answer or
unexpected request was recorded in these results. The remaining
inputs, including the link fixture and ten evaluation repos, were not
completed. Link differences remain unmeasured. The shared import
event remains untested as recorded in the previous proof.

The final self timing was not measured. The prior build measured
8.84 s on Chrome, 11.17 s on the Firefox engine and 10.69 s on the
WebKit engine. These times do not prove B4 for this build.

## Pass lines

- B1 PASS. Chrome prove-first stands.
- B2 FAIL. The matrix is incomplete. A7 explains case 056.
- B3 FAIL. No better answer was observed. The full set remains untested.
- B4 FAIL. Final self timing remains unproved.
- B5 PASS. The frozen comparison matched 488 plain and 492 sample
  files after the established date, version and path normalization.
  The clean suite passed with the same six added checks.
- B6 PASS. All 29 additions come from the named development trees.
- B7 FAIL. NFR-01 passes with the harness present, but the package
  includes the harness files. The no-shipping requirement is unmet.
- B8 FAIL for the full matrix. The tested records passed. The remaining
  inputs have no browser evidence.
- B9 PASS. Tool 0.38.0, rules 8, licence schema 1.2.

The owner's three real hand picks remain at the merge gate. The branch
is not ready for that gate. No merge was made.

## Files changed in this continuation

- docs/LINE3-DESIGN.md
- SRS.md
- src/checkers/intent.ts
- src/web/parity.mjs
- docs/LINE3-STAGE3-PROOF.md
