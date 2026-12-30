# Line 3 false FAIL fix proof

## Gate 0

PASS. The fresh clone is at
`/Users/Fornesus/Code/slop-resurrector-line3-false-fail-fix`.
HEAD and origin/main both matched
`c171c660b09a47b132bc95bb305253adb0fa56f3` before the branch was created.
The branch is `codex/line3-false-fail-fix`. No merge or issue close was made.

Node 24.15.0 ran the clean build. The pin suite had 318 tests, 317 pass,
0 fail and 1 skipped. The tool was 0.36.0, schema 1.2, rules 8.

## Baseline and live audits

Both audits used the installed clone and `--own-code no`. The plain audit
used SRS.md. The sample audit used samples/first-run-intent.md on the repo
root and two earlier plain runs for the verification sample. Both audits
returned exit 2. Counts are PASS / FAIL / INDETERMINATE.

| Audit | Pin | Branch |
| --- | --- | --- |
| Plain | 38 / 12 / 226 | 38 / 12 / 226 |
| Sample | 1 / 1 / 176 | 1 / 1 / 176 |

All statement verdicts matched by ID. The self licence was Unclear, 106 parts,
decided by docs/LICENCE-BUILD-PROOF.md at both versions.

## Gate and fixtures

The existing self test checks the package name for `slop-resurrector`.
Only the ID branches in intent.ts use the new gate. The full list is

- FR-INT-02, FR-INT-03, FR-INT-05
- FR-IF-01, FR-IF-03
- FR-PSE-01, FR-PSE-02, FR-PSE-04, FR-PSE-05
- FR-REP-01, FR-REP-02, FR-REP-03, FR-REP-04, FR-REP-05
- NFR-01, NFR-04, FR-BUG-05

The outer branches cover the inner ID dispatch. The phase ordering is
unchanged. No other checker or sentence form was changed.

F1 created a foreign package, three unrelated statements and a source file
with a network call. The pin gave NFR-01 FAIL, NFR-04 FAIL and FR-IF-01 FAIL.
The branch gave INDETERMINATE for all three. All three remained in the gap
results. F2 gave FAIL for NFR-04 on the self package with missing dependencies.
F3 gave INDETERMINATE for the unmatched foreign statement.

## Frozen and sample checks

Both builds ran from the same frozen package root. This is required by the
registered fixture checks. Plain and sample statement verdicts matched.
The run.json files differed only in toolVersion on this date. The plain
intent output also had different temporary paths in FR-IF-02 evidence.
The sample intent output matched. The sample on the self repo gave NFR-01
FAIL and NFR-04 PASS at both builds.

The README command targets fixtures/spaghetti. On that foreign project the
pin gave NFR-01 PASS and NFR-04 FAIL. The branch gave INDETERMINATE for
both, as required by the gate. The README describes a run with findings
and dashboard import. It makes no claim about these two verdicts.

### C1 pin self-variance

Two clean plain outputs from the pin used the same frozen repo and output
path. Both had 536 files. The file sets matched. The only varying value was
the temporary path in FR-IF-02 evidence.

- First suffix was `slop-c1-mcp-nTEKNg`.
- Second suffix was `slop-c1-mcp-wax9IK`.

The common prefix was
`/var/folders/27/hv6xxv915g7bd2pg98vnwdx40000gq/T/`.
The path appeared once in each of intent.json, gap-table.json, report.html
and graph.db. Replacing the path with the other run's path made each file
byte-identical. All other files matched. The run date did not vary.

### C2 normalized frozen comparison

The allowed fields were the run date and time, toolVersion, and the
FR-IF-02 temporary path shown by C1. The date and time values matched in
these runs, so no date replacement was needed. The toolVersion value was
0.36.0 at the pin and 0.37.0 on the branch. It also appears as
runs.tool_version in graph.db. The comparison masked those version values
and the C1 path suffix. It masked no other value.

The plain file sets matched at 536 files. The sample file sets matched at
494 files. Both full byte comparisons had zero differences after masking.
The pin and branch ran from the same frozen root.

### C3 normalized repeat

Two branch plain runs had the same 536 files. The full byte comparison
had zero differences with the C2 masks. The frozen repo had an empty
tracked diff and clean status after the runs.

## Repeatability and suite

The live audit did not change the tracked working diff. The frozen repo
remained clean. Repeated plain runs had identical run.json, SARIF and licence
JSON. Full intent and report output differed because FR-IF-02 evidence
includes a random temporary path. A repeat at the pin showed the same
limitation. No change to that registered check was made.

The final clean build had 321 tests, 320 pass, 0 fail and 1 skipped.
The three additions were F1, F2 and F3. P7-f now expects INDETERMINATE
for a foreign package.

The tool version is 0.37.0 in the version constant and the two pinned test
files. Rules remain 8 and schema remains 1.2. Historical proofs retain
their recorded versions.

## Pass lines

- B1 PASS. F1, F2 and F3 gave the expected verdicts.
- B2 PASS for normalized parity. C2 matched every file. C1 showed the
  temporary path varies at the pin itself. Exact parity on that field was
  therefore not the test. The date stayed fixed and the version changed
  only between builds.
- B3 PASS. Self licence was Unclear with 106 parts. Both live audits matched.
- B4 PASS. The list above covers all ID branches. No other checker changed.
- B5 PASS. The only test count change was the three named fixtures.
- B6 PASS. Both live audit verdict sets matched the baseline.
- B7 PASS for normalized repeatability. C3 matched every file and the
  audited repo stayed unchanged. The pin itself varied on the temporary
  path, so exact parity on that field was not the test.
- B8 PASS. Tool 0.37.0, rules 8, schema 1.2.

No self statement changed verdict. No licence rule or network or model call
was added.
