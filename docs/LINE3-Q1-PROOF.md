# Line 3 Q1 SRS amendment proof

## Gate 0

PASS. The fresh clone is at
/Users/Fornesus/Code/slop-resurrector-line3-q1-srs.
HEAD and origin/main both matched
965be36a26b4329e83069732b9d30b5c130b2f9e.
The branch codex/line3-q1-srs-amendment started at that pin.

Node 24.15.0 ran the build. The clean build removed dist and ran
npm run build. The suite selected all *checks.js files under dist except
dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and
dist/checkers/intent-checks.js. It gave 318 tests, 317 pass, 0 fail and
1 skipped. The self licence gave tool 0.36.0, rules 8 and schema 1.2.

## Before the edit

The audit used this clone as the repo and SRS.md as the intent file.
The licence command used --own-code no and --json.

| Run | PASS | FAIL | INDETERMINATE | Total |
| --- | ---: | ---: | ---: | ---: |
| Before | 38 | 12 | 49 | 99 |

The self licence read Unclear, 106 parts. The decider was
docs/LICENCE-BUILD-PROOF.md:1.
The audit and licence outputs are retained locally under
runs/line3-q1/before and runs/line3-q1/licence-before.json.

## Section 2 after the edits

The added line follows the local licence inspection line.

> one static web page that runs the same engine in the visitor's browser, on the visitor's own machine, with no server holding the visitor's code.

The replaced line now reads as follows.

> Out of scope: any hosted service that receives or runs the user's code, any billing, any name claim, any orchestration of other agent tools (Decision D5, deferred), any language beyond JS, TS, and Python.

## After the edit

| Run | PASS | FAIL | INDETERMINATE | Total |
| --- | ---: | ---: | ---: | ---: |
| After | 38 | 12 | 50 | 100 |

The new line is INT-009. It has no executable check and adds one
INDETERMINATE verdict. Its words are
"one static web page that runs the same engine in the visitor's browser, on the visitor's own machine, with no server holding the visitor's code."
INT-007 has the new out-of-scope words and stays INDETERMINATE.
All existing IDs kept their verdicts. The registry evidence for
FR-INT-02 and FR-INT-03 changed from 99 to 100 records. FR-INT-05
changed from 7 to 8 UNCHECKABLE statements. These counts follow from
the added line. The fixture evidence for FR-IF-02 contains a different
temporary run path. Its verdict stayed PASS.

The self licence again read Unclear, 106 parts, with
docs/LICENCE-BUILD-PROOF.md:1 as the decider.
The outputs are retained locally under runs/line3-q1/after and
runs/line3-q1/licence-after.json.

The second clean build removed dist and ran npm run build. The same
test file selection gave 318 tests, 317 pass, 0 fail and 1 skipped.

## Pass lines

- B1 PASS. The diff against the pin contains only the two ruled edits in section 2.
- B2 PASS. PASS and FAIL stayed at 38 and 12. The added scope line accounts for the one new INDETERMINATE verdict.
- B3 PASS. The self licence reads Unclear, 106 parts, decided by docs/LICENCE-BUILD-PROOF.md:1.
- B4 PASS. The clean suite gave 318 tests, 317 pass, 0 fail and 1 skipped.
- B5 PASS. Only SRS.md and this proof changed. Tool 0.36.0, rules 8 and schema 1.2 stayed fixed. No merge or issue close was made.
