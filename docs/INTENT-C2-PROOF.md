# C2 build proof

Base pin: 96791a6c8ce10c630c8a6cb7a3a6b1a8213eed8d

Tool version: 0.2.0. The baseline at the pin used 0.1.0.

## Runs

The baseline ran in the fresh clone before changes. It decided 17 of 91 statements. It had 15 PASS and 2 FAIL.

The built branch ran these commands from the clone. The run folders are outside the repo.

```sh
node dist/cli.js audit --repo . --intent SRS.md --out /private/tmp/c2-proof-plain
node dist/cli.js audit --repo . --intent SRS.md --out /private/tmp/c2-proof-sample --verification-runs /private/tmp/c2-baseline,/private/tmp/c2-proof-plain
```

Both earlier folders are self audits of the same repo. The sample uses those folders and the current run. The external collectors jscpd, opengrep, and scip-typescript were absent. The run records show reduced coverage.

### P1 Plain self audit

19 decided. 18 PASS, 1 FAIL, 72 INDETERMINATE. The remaining FAIL is FR-PSE-05.

### P2 Sample self audit

22 decided. 21 PASS, 1 FAIL, 69 INDETERMINATE. The remaining FAIL is FR-PSE-05.

### P3 Verdict stability

The gap table verdicts were compared by ID with the baseline.

| ID | Baseline | Plain | Sample |
| --- | --- | --- | --- |
| FR-BUG-05 | FAIL | PASS | PASS |
| INT-003 | INDETERMINATE | PASS | PASS |
| INT-006 | INDETERMINATE | PASS | PASS |
| FR-REP-06 | INDETERMINATE | INDETERMINATE | PASS |
| FR-REP-08 | INDETERMINATE | INDETERMINATE | PASS |
| FR-REP-09 | INDETERMINATE | INDETERMINATE | PASS |

No other verdict changed. NFR-03, INT-005, and FR-INT-06 remain INDETERMINATE in both runs.

### P4 Person clauses

The FR-REP-09 evidence in the sample run report reads as follows.

> The instructions, paths, and 54 item fields were checked. Person clauses were not checked. The actions of the verifying agent and the owner were not checked.

The checks did not verify publication, the three test subjects, measured data with a date range, or the actions of a person or verifying agent. A licence file does not establish publication. The output checks test file contents and structure. They do not establish that a person or agent completed a review.

## Pass lines

| Line | Result | Evidence |
| --- | --- | --- |
| B1 | PASS | FR-BUG-05 passed. It checked 30 findings and left out 24 INDETERMINATE items. The fixtures cover FAIL, INDETERMINATE, and PASS. |
| B2 | PASS | P1 gives 19 decided, 18 PASS, and 1 FAIL. |
| B3 | PASS | P2 gives 22 decided, 21 PASS, and 1 FAIL. |
| B4 | PASS | The changed-word fixture returned INDETERMINATE. |
| B5 | PASS | The foreign repo fixture ran no registered checks. |
| B6 | PASS | Each of the five registered checks returned FAIL on its broken input. |
| B7 | PASS | The version fixture found no comparable runs and paid zero resolution points. The first judgment paid one point. |
| B8 | PASS | P4 quotes the unchecked person clauses from the report. |
| B9 | PASS | NFR-03, INT-005, and FR-INT-06 stayed INDETERMINATE in both runs. |

## Tests

`npm run build` passed.

`node --test dist/checkers/intent.checks.js` passed all 5 tests.

`node --test dist/play/checks.js` passed 23 tests. T11 was skipped because its optional proof run and event inputs were not supplied.
