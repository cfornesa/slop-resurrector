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

## Packaging and E1

The files field in package.json preserves the previous package roots
and excludes the four harness files. The package-lock file did not
change. The npm pack dry run listed 399 files before and 395 after.
The ordered lists match line by line after removing these four paths.
No other file entered or left the package.

- src/web/capture-fixtures.mjs
- src/web/limit-fixtures.mjs
- src/web/node-parity.mjs
- src/web/parity.mjs

## Matrix evidence

The first 55 inputs stand from the prior build. The continuation
reran case 074 on all three engines and completed the remaining
licence fixtures, repo fixtures, limit fixtures and ten evaluation
repos. The Firefox page had closed at 074 in the prior run. Its fresh
page retry passed. The harness now retries a closed page once.
The encoding fixture also passed with fr-FR on all three engines.

Chrome completed 135 inputs. The Firefox and WebKit Playwright engine
builds each completed 135. No input remains unrun. No unexpected
network request or better browser licence answer was recorded.
The final self comparison required a correction to the A5 reversal
for a command string in pseudocode. The exact command string was
restored by the harness, and all three self comparisons passed.

## A7 and link differences

Case 056 is A7 on all three engines. Node sees the empty
.venv/lib/python3/site-packages folder. Node reports Allowed with
conditions and the browser reports Unclear. The differences are
licence.json, licence-summary.md, run.json and report.html.
A file-only Node snapshot matched each browser.

The links fixture differs on all three engines in the same four files.
Node records outside.ts as a link that leaves the repo. The browser
cannot see link metadata and has no such notRead entry. Both totals
remain Unclear. The source file list contains only a.ts on both hosts.
A file-only Node snapshot matched each browser. The link paths are
inside.ts and outside.ts. The link gap remains outside the pass line.

## Final timings

The self snapshot contains the final source and installed packages.
The browser wall time runs from the Run click to the result. It
excludes the folder pick and start test. The worker audit time is
also shown.

| Engine | Wall time | Worker audit |
| --- | --- | --- |
| Chrome desktop | 9.67 s | 9.31 s |
| Firefox engine build | 11.10 s | 11.04 s |
| WebKit engine build | 10.89 s | 10.81 s |

## E5 and pass lines

The clean build and suite returned 327 tests, 326 pass, 0 fail and
1 skip. The six added checks are the browser SHA-256, POSIX paths,
memory writes, byte order mark, folder entries and family mapping
checks. The self audit returned NFR-01 PASS with the harness present.
The sample NFR-01 remains FAIL for its own text. The self licence
remains Unclear with 135 parts, as shown in the differential below.
The frozen Node comparison matched 488 plain and 492 sample files.

- B1 PASS. Chrome prove-first stands.
- B2 PASS. All 135 inputs matched within A1 to A7 or the link gap.
- B3 PASS. No better licence answer. The changed total is A7 on 056.
- B4 PASS. All three final self runs took less than 60 seconds.
- B5 PASS. The clean suite and frozen Node comparison passed.
- B6 PASS. The development tree differential is recorded below.
- B7 PASS. The NFR-01 exception passes the self audit. The ordered
  package comparison removed only the four harness files.
- B8 PASS. The completed matrix retained the absent-feature records.
- B9 PASS. Tool 0.38.0, rules 8, licence schema 1.2.

The owner's three real hand picks remain at the merge gate.
No merge was made.

## Files changed in this continuation

- package.json
- src/web/parity.mjs
- docs/LINE3-STAGE3-PROOF.md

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
| eval/chardet | PASS | PASS | PASS |
| eval/escape-string-regexp | PASS | PASS | PASS |
| eval/hasown | PASS | PASS | PASS |
| eval/httpie | PASS | PASS | PASS |
| eval/idna | PASS | PASS | PASS |
| eval/node-tutorial | PASS | PASS | PASS |
| eval/packaging | PASS | PASS | PASS |
| eval/requests | PASS | PASS | PASS |
| eval/six | PASS | PASS | PASS |
| eval/underscore | PASS | PASS | PASS |
| fixtures | PASS | PASS | PASS |
| fixtures/changed-step-57 | PASS | PASS | PASS |
| fixtures/signature-arrow | PASS | PASS | PASS |
| fixtures/spaghetti | PASS | PASS | PASS |
| fixtures/spaghetti/call-two | PASS | PASS | PASS |
| fixtures/spaghetti/controls | PASS | PASS | PASS |
| fixtures/spaghetti/import-three | PASS | PASS | PASS |
| fixtures/spaghetti/import-two | PASS | PASS | PASS |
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
| licence/case-074 | PASS | PASS | PASS |
| licence/case-075 | PASS | PASS | PASS |
| licence/case-076 | PASS | PASS | PASS |
| licence/case-077 | PASS | PASS | PASS |
| licence/case-078 | PASS | PASS | PASS |
| licence/case-079 | PASS | PASS | PASS |
| licence/case-080 | PASS | PASS | PASS |
| licence/case-081 | PASS | PASS | PASS |
| licence/case-082 | PASS | PASS | PASS |
| licence/case-083 | PASS | PASS | PASS |
| licence/case-084 | PASS | PASS | PASS |
| licence/case-085 | PASS | PASS | PASS |
| licence/case-086 | PASS | PASS | PASS |
| licence/case-087 | PASS | PASS | PASS |
| licence/case-088 | PASS | PASS | PASS |
| licence/case-089 | PASS | PASS | PASS |
| licence/case-090 | PASS | PASS | PASS |
| licence/case-091 | PASS | PASS | PASS |
| licence/case-092 | PASS | PASS | PASS |
| licence/case-093 | PASS | PASS | PASS |
| licence/case-094 | PASS | PASS | PASS |
| licence/case-095 | PASS | PASS | PASS |
| licence/case-096 | PASS | PASS | PASS |
| licence/case-097 | PASS | PASS | PASS |
| licence/case-098 | PASS | PASS | PASS |
| licence/case-099 | PASS | PASS | PASS |
| licence/case-100 | PASS | PASS | PASS |
| licence/case-101 | PASS | PASS | PASS |
| licence/case-102 | PASS | PASS | PASS |
| licence/case-103 | PASS | PASS | PASS |
| licence/case-104 | PASS | PASS | PASS |
| licence/case-105 | PASS | PASS | PASS |
| licence/case-106 | PASS | PASS | PASS |
| licence/case-107 | PASS | PASS | PASS |
| licence/case-108 | PASS | PASS | PASS |
| licence/case-109 | PASS | PASS | PASS |
| licence/case-110 | PASS | PASS | PASS |
| licence/case-111 | PASS | PASS | PASS |
| limits/count | PASS | PASS | PASS |
| limits/encoding | PASS | PASS | PASS |
| limits/html | PASS | PASS | PASS |
| limits/links | Link | Link | Link |
| limits/size | PASS | PASS | PASS |
| self/slop-resurrector | PASS | PASS | PASS |
