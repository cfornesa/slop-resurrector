# Repair #57 proof

Build lane. Remedy 1.

## Gate 0

The fresh clone of https://github.com/cfornesa/slop-resurrector.git had HEAD
`22992c83d46db386b32b15434725fe793b151685`. The pin matched. The branch
`codex/repair-57-changed-step` was created from the pin. The remote branch
was absent.

This is a rebuild. The first build passed with 178 tests, 177 passed, 0 failed
and 1 skipped. Its only copy was lost when /private/tmp was cleared before
any commit or push. This clone is in the durable lane folder.

The build passed. The suite at the pin had 174 tests, 173 passed, 0 failed
and 1 skipped. T11 needs optional proof inputs.

## Change and assumption

A call can still trigger the same rule in the same file and scope after a
line edit. The imported item does not always identify the call. The Changed
step can take the only new item before the tool checks the next old item.

Before Resolved, compare() now checks all new findings for the same rule,
file and scope. It leaves the old item Unknown if it finds one. The check
includes items already taken. The intent comparison keeps its existing rules.
The Changed pairing rule and the existing guards are unchanged.

A true removal can now read Unknown when another finding stays in the same
rule, file and scope. Points and clears from Resolved readings can fall on
these histories. No command, screen or file format changed.

The tool version changed from 0.24.0 to 0.25.0 in both CLI version fields.
Earlier repair builds use this version pattern.

## Case results

The new tests read the source pairs from the probe and audit both versions
in a temporary repo. The baseline results came from the probe at the pin.

| Case | Before | After |
| --- | --- | --- |
| P1 removeEdit | Changed, Resolved | Changed, Unknown |
| P2 remove, same line | Changed, Resolved | Changed, Unknown |
| P3 removeControl | Resolved | Resolved |
| P4 failed file, changed tool version, indeterminate finding | Unknown in T4 | Unknown in T4 and the new test |

P1 and P2 list old bug items in order. The staying call does not read
Resolved. The same-line items do not identify separate calls by column.

T53.2's expectation changed from Resolved to Unknown for the same-scope
removal. Remedy 1 retains uncertainty when another finding stays in that
scope. The survivor still keeps its judgment.

The full suite had 178 tests, 177 passed, 0 failed and 1 skipped. The change
from this lane's baseline was 4 tests and 4 passes, with no change to failures
or skips. This matches the first build. The symbol case was outside this
build and was not run or changed.

## Self audits

The CLI audited the clone with SRS.md. Plain A and B ran first. The sample
used A, B and A as verification runs. All audit commands exited 2 for reduced
coverage. Counts below are from gap-table.json in PASS / FAIL /
INDETERMINATE order.

| Run | Pin | Build | Delta |
| --- | --- | --- | --- |
| Plain A | 40 / 11 / 34 | 40 / 11 / 34 | 0 / 0 / 0 |
| Plain B | 40 / 11 / 34 | 40 / 11 / 34 | 0 / 0 / 0 |
| Sample | 43 / 11 / 31 | 43 / 11 / 31 | 0 / 0 / 0 |

Each run had 85 statements. Comparison by source file, ID and text found
0 added statements, 0 removed statements and 0 changed verdicts in each run.
