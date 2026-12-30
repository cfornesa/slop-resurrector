# Line 3 SPDX statement citation fix

## Gate 0 — PASS

Fresh clone at `/Users/Fornesus/Code/slop-resurrector-line3-spdx-citation-fix`.
HEAD and origin/main both matched `9489a53ad346a6fc3fd5d62a2258593f39d184a2`.
The branch is `codex/line3-spdx-citation-fix`.

The clean build removed dist, then ran npm run build. The suite selected all
`*checks.js` files except the three helpers in dist/checkers named
absence-checks.js, evidence-checks.js and intent-checks.js.
The baseline was 306 tests, 305 pass, 0 fail and 1 skipped.
The tool version was 0.35.0. The licence schema was 1.2 and the rules were 8.
Node was v24.15.0.

## Audit baseline

Both audits used the installed clone and `--own-code no`.
The plain audit used SRS.md. The sample audit had no intent file.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts | Dev parts | Not read |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| Plain | 40 | 11 | 154 | Unclear | 106 | 4 | 0 |
| Sample | 0 | 0 | 106 | Unclear | 106 | 4 | 0 |

Both licence results had status ok. Both were decided by
`docs/LICENCE-BUILD-PROOF.md:1`. Intent and tree-sitter were ok in both
audits. jscpd, opengrep and scip-typescript were absent in both audits.
Each audit read 67 source files. The absent collectors reduced coverage.

## Work and fixtures

The source scan retains the same block and the same licence decision.
For an SPDX statement, the citation uses the line of the SPDX marker.
For a Released under or Available under notice, it uses the line of the
statement match. If the statement does not match the full form, it uses the
line of the trigger. Whole-text matches retain their existing evidence.
Field and classifier paths are unchanged.

Section 5.1 of LICENCE-DESIGN.md says “A part decided by a statement keeps
the statement as evidence.” No design text changed.

| Fixture | Result | Citation | Status |
| --- | --- | --- | --- |
| F1 SPDX statement | Allowed with conditions, Apache-2.0 OR MIT | vendor/a.py:4 | PASS |
| F2 trigger statement | Allowed with conditions, MIT | vendor/b.py:2 | PASS |
| F3 first statement | Allowed with conditions, MIT | vendor/c.py:3 | PASS |
| F4 metadata statement | Allowed with conditions, MIT | alpha METADATA:2 | PASS |

F1 and F2 failed before the fix with line 1. F3 and F4 passed before the fix.
The fixtures create their files in temporary folders and remove them after use.

The existing A6 fixtures now expect line 3. These are the complete moves in
the existing fixture results.

| Fixture | File | Old line | New line |
| --- | --- | ---: | ---: |
| A6 Released | test/vendor/q.js | 1 | 3 |
| A6 Available | test/vendor/q.js | 1 | 3 |
| A6 Released restricted | test/vendor/q.js | 1 | 3 |
| A6 Available restricted | test/vendor/q.js | 1 | 3 |

## Version

The tool version is 0.36.0 in licence.ts and both version-pinned test files.
The schema remains 1.2. The rules remain 8. Historical evaluation records
retain the versions used for those evaluations.

## Spot re-checks

The re-run 3 clones for httpie and requests were present. Their HEAD values
matched the requested pins. The tool ran against installed copies. Each
result was compared with the same clone at the pin before the change.
The comparison included every part field except the citation line, which
was compared separately.

| Case | Total | Parts | Result |
| --- | --- | ---: | --- |
| httpie, 42af2f786f4e3bf005636aca02e4442128f0115e, own-code no | Unclear | 13 | PASS |
| Self, own-code no | Unclear | 106 | PASS |
| Self, own-code yes | Unclear | 106 | PASS |
| requests, c2b307dbefe21177af03f9feb37181a89a799fcc, own-code no | Unclear | 18 | PASS |

The httpie Spack recipe now cites the SPDX statement at
`docs/packaging/spack/package.py:4`. Its answer remains Allowed with
conditions and its ID remains Apache-2.0 OR MIT. All other citations
match the re-run 3 record. The only move was
`docs/packaging/spack/package.py:1 → 4`.

Both self results were decided by `docs/LICENCE-BUILD-PROOF.md:1`.
No citation moved under either own-code answer.

The requests root still cites `LICENSE:3`. All citations match the
re-run 3 record. No citation moved.

No answer, licence ID, part list or other part field changed in the four
spot comparisons. No wrong Allowed result was found. The source notice
in the self case still cites `src/dashboard/pages.ts:12`.

## Suite and audit differential

The clean suite gave 310 tests, 309 pass, 0 fail and 1 skipped.
The only count change was four new tests, F1, F2, F3 and F4.
The four A6 assertions changed their expected lines only.

| Audit | Before PASS / FAIL / INDETERMINATE | After PASS / FAIL / INDETERMINATE |
| --- | --- | --- |
| Plain | 40 / 11 / 154 | 40 / 11 / 154 |
| Sample | 0 / 0 / 106 | 0 / 0 / 106 |

The plain gap table retained all 99 statement verdicts. Both audits had
the same finding counts by rule, file and verdict. The sample had no
intent statements. Both licence summaries remained Unclear with 106
parts and 4 dev parts. The collector states were unchanged.

The source edits changed the measured function counts. In the plain audit,
resolved call relations rose from 2601 to 2613 and unresolved call
relations rose from 4853 to 4866. Measured functions rose from 1849 to
1862. The sample retained its baseline measurements.

## Read-only and repeat checks

Two licence reads gave identical JSON for self, httpie and requests.
SHA-256 hashes of the tracked file names and bytes were unchanged by
these reads in all three repositories. The self results also matched
on repeat under both own-code answers.

## Pass lines

| Line | Status | Evidence |
| --- | --- | --- |
| B1 | PASS | Four named fixtures passed. |
| B2 | PASS | All named clones were present. All citation moves are listed above. |
| B3 | PASS | Both self totals remained Unclear, 106 parts, decided by the named proof. |
| B4 | PASS | Part answers, IDs and lists remained unchanged. |
| B5 | PASS | 310 tests, 309 pass, 0 fail, 1 skipped. Four new fixtures. |
| B6 | PASS | Both audit verdicts and finding totals matched. |
| B7 | PASS | Tracked bytes stayed unchanged on reads. Repeat output matched. |
| B8 | PASS | Tool 0.36.0, rules 8. No design text changed. |
