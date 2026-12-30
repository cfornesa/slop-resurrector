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
- B2 FAIL for exact full output parity. Self verdicts matched and run.json
  differed only in the required version. Temporary evidence paths differ.
  The self sample matched at the statement level.
- B3 PASS. Self licence was Unclear with 106 parts. Both live audits matched.
- B4 PASS. The list above covers all ID branches. No other checker changed.
- B5 PASS. The only test count change was the three named fixtures.
- B6 PASS. Both live audit verdict sets matched the baseline.
- B7 FAIL for full output determinism. The audit left the repo unchanged,
  but the existing temporary path in evidence changed on repeat.
- B8 PASS. Tool 0.37.0, rules 8, schema 1.2.

No self statement changed verdict. No licence rule or network or model call
was added.
