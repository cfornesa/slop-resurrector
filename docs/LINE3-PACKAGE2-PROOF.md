# Line 3, Package 2 proof

## Gate 0 — PASS

Fresh clone at `/Users/Fornesus/Code/slop-resurrector-line3-package2`.
HEAD and origin/main both equalled `10a0e4241db5a3d3457efe38bf38fdd5f20599f2`.
The parents were `0ab1b461596ea661d145a3145c905faf7dd46a07` and
`ec3b8377cde188adaf859748bbbff1d0ab738ee6`, in that order.
The branch `codex/line3-package2-build` was created from the pin.
Node 24.15.0 ran npm ci, a clean build and the CI test command.
The baseline was 255 tests, 254 pass, 0 fail and 1 skipped.
The tool was 0.30.0, schema 1.2 and rules 5.

## Audit baseline

Both audits used the installed clone and `--own-code no`. The plain audit
had no intent file. The sample used `samples/first-run-intent.md`.

| Audit | PASS | FAIL | INDETERMINATE | Licence |
| --- | ---: | ---: | ---: | --- |
| Plain | 0 | 0 | 106 | Unclear |
| Sample | 1 | 1 | 106 | Unclear |

Both had 105 licence parts, 4 development parts and 0 notRead entries.
fast-uri decided the licence answer. Intent and tree-sitter were ok.
jscpd, opengrep and scip-typescript were absent. Both audits exited 2.
The plain audit included the known BUG-NULL-USE INDETERMINATE finding
in `src/collectors/licence.ts` from Package 1.

## Work and fixture results

The assumptions were the ruled Choice B texts and the fixture trees in
the diagnosis. The evaluation clones supplied the new package texts.
No package code was run to identify a licence. A5 remains declined.

- W1 — PASS. Case 1: `mit` gives MIT and Allowed with conditions at the package field.
- W2 — PASS. Case 3: ESLint gives MIT at the field. The other title stays Unclear at LICENSE:1.
- W3 — PASS. Case 5: BSD and the uglify-js text give BSD-2-Clause at LICENSE:1. The changed disclaimer stays Unclear.
- W4 — PASS. Case 10: cut Apache text gives Apache-2.0 at LICENSE:1. An added clause stays Unclear. Case 13 gives Apache-2.0 at the METADATA expression.
- W5 — PASS. Case 11 gives MPL-2.0 at the METADATA field. The MIT field stays Unclear at the notice. G2 gives Apache-2.0 at the classifier. Notice matches require the same stated ID.
- W6 — PASS. Case 12a gives BSD-3-Clause at LICENSE.rst. Unknown text stays Unclear. Case 12b removes the reStructuredText list markers and gives BSD-3-Clause at LICENSE:1.
- W7 — PASS. Case 14b gives Apache-2.0 OR BSD-2-Clause, with Apache-2.0 chosen, at LICENSE:1. An extra pointer sentence stays Unclear. Case 16b gives the same choice at the METADATA expression.
- W8 — PASS. Case 15 gives MIT at src/x.py:1. The sale restriction stays Unclear at the same line.
- W9 — PASS. G1 gives BSD-2-Clause at the METADATA field. G3 stays Unclear at LICENSE:1.

The new texts have entries in NOTICE.md. The pysocks text is a negative
fixture only. It is absent from the accepted texts.

## Versions and suite

The tool rose from 0.30.0 to 0.31.0. Rules rose from 5 to 6.
The schema remains 1.2. Version pins in tests and the audit failure path
were updated. The Package 1 proof retains its historical version.

The clean build gave 274 tests, 273 pass, 0 fail and 1 skipped.
The 19 added tests were the following names after the prefix “Licence L3”.

- case 1, case 3, case 5, case 10, case 10 negative, case 13
- case 11, case 11 negative, G2, case 12a, case 12a negative, case 12b
- case 14b, case 14b negative, case 16b, case 15, case 15 negative, G1, G3

## Spot re-checks

All four repos were present. The three foreign clones matched their pins.
Each run used the built tool with installed packages.

- Self, own-code no and yes — 105 parts in both runs, as at baseline.
  Both totals were Unclear, decided by fast-uri at node_modules/fast-uri/LICENSE:1.
  No part-count change occurred.
- httpie, 42af2f786f4e3bf005636aca02e4442128f0115e — 13 parts.
  certifi, idna, pygments, requests and requests-toolbelt read Allowed with
  conditions. chardet, defusedxml and pysocks remained Unclear. The total
  remained Unclear, decided by chardet.
- underscore, e4743ab712b8ab42ad4ccb48b155034d02394e4d — 10 parts.
  eslint and uglify-js read Allowed with conditions. docco and qunit-cli
  remained Unclear. The total remained Unclear. The docco label was wrong.
  A5 was declined, so the qunit-cli result is expected.
- requests, c2b307dbefe21177af03f9feb37181a89a799fcc — 18 parts.
  The root, certifi, idna and the requests distribution read Allowed with
  conditions. The total remained Unclear, decided by docs/_themes.

No named part differed from the expected answer. No unread licence
received an Allowed answer in the spot checks. The foreign Git status
lists were unchanged by the runs.

## Audit differential

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain after | 0 | 0 | 106 | Unclear | 105 |
| Sample after | 1 | 1 | 106 | Unclear | 105 |

Both audits retained the baseline statement verdicts and licence answers.
There were 4 development parts and 0 notRead entries in both. Both exited
2 for absent optional collectors. The rules version changed to 6.
No licence part answer changed in the self audits.

The finding verdict counts for BUG-NULL-USE stayed at 53 INDETERMINATE
and 3 POTENTIAL. The known installed-use finding remains in licence.ts.
BUG-THROW-WITHOUT-HANDLER stayed at 105 POTENTIAL. Reference reads
now have an explicit error handler. Both audits also showed these changes.

- W1 to W8 increased the clean and decide hotspot measures. The new sourceMatch function also has a hotspot finding.
- W8 increased inspectParts from 264 to 267 lines and from 58 to 59 branches. walk rose from 28 to 29 branches.
- The new partCheck test helper has 6 parameters and received SPG-PARAMS.
- Added code raised unchecked library calls from 985 to 993 and unresolved call relations from 4614 to 4686. Both coverage findings stayed INDETERMINATE.

For the repeat self licence run, the tree hash excluding .git was
`271a369aeade19f49634a5036e37e3f26dec14a2c580883c4cadeb45052ac5f5`
before and after. The two JSON outputs were byte identical. The tool
wrote its output to a file outside the audited clone.

## Pass lines

- B1 — PASS. All named fixtures and negative cases passed with evidence.
- B2 — PASS. All spot checks matched the named expectations.
- B3 — PASS. Both self answers stayed Unclear, decided by fast-uri.
- B4 — PASS. The negative fixtures and pysocks stayed Unclear. The spot checks showed no wrong Allowed.
- B5 — PASS. The clean suite added the 19 named tests and had 0 failures.
- B6 — PASS. Neither audit changed a statement verdict or licence answer.
- B7 — PASS. The repeat output and tree hash matched. Foreign Git status lists did not change.
- B8 — PASS. The tool and rules versions rose. The design contains the ruled A3, A4, A7, A8, A9, A10 and A11 texts. A5 was not applied.
- B9 — PASS. No Package 3 work or A5 work was added. A1, A2 and A6 were retained. G3 stayed Unclear.
