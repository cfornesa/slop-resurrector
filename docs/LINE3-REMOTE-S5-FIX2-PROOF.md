# Line 3 remote S5 fix 2 proof

## Gate 0

The remote base tip and clone HEAD both matched `20d72c84927478117abe2544e5c95d3d26cb9ee3`. The full S5 rerun proof was read before implementation. The clean build removed dist, ran npm run build, and ran all *checks.js files except dist/checkers/absence-checks.js, evidence-checks.js and intent-checks.js.

The base suite gave 343 tests, 342 pass, 0 fail and 1 skipped. The self command `node dist/cli.js licence --repo . --own-code no --json` gave Unclear, 135 parts, tool 0.38.0, schema 1.2 and rules 8.

Fresh clones outside the tool root were named requests and underscore. No packages were installed in them. Their pins were `c2b307dbefe21177af03f9feb37181a89a799fcc` and `e4743ab712b8ab42ad4ccb48b155034d02394e4d`. Both stayed clean.

The base requests run had 17 parts and no pytest-xdist part. The string is at setup.py:55. The call at setup.py:102 uses tests_require. The base underscore run had 10 parts. The notice at test/vendor/qunit.js:6 was Allowed with conditions (MIT). The notice at line 1996 was Unclear.

## Fix and assumptions

The collector reads literal lists and names that resolve to literal lists without running setup.py. It now reads tests_require as a development list. It keeps the existing source for a dependency already listed in another file. It prefers an existing setup.py entry from install_requires or extras_require over a duplicate test entry.

The source notice regular expression required the end of the line, a closing comment, or a URL after the word license. The deep statement ends in a period. The header statement has no period. The expression now accepts one optional period. The existing guard for restriction words remains. The collector already reads the whole source file, so no read bound changed.

The source changes are in src/collectors/licence.ts. The four checks are in src/collectors/licence.checks.ts.

## New checks

| Check | Base | Fix |
|---|---|---|
| tests_require variable list | FAIL, missing parts | PASS, development parts and string lines |
| tests_require literal list | FAIL, missing parts | PASS, development parts and string lines |
| Deep bundled notice | FAIL, Unclear | PASS, MIT and line 2201 |
| Deep bundled file with no notice | PASS, no Allowed part | PASS, no Allowed part |

The deep fixture places the statement at line 2201 of 3001, beyond the relative position of line 1996 in the 2874-line source file.

## Regression

| Measure | Base | Fix |
|---|---:|---:|
| Tests | 343 | 347 |
| Pass | 342 | 346 |
| Fail | 0 | 0 |
| Skipped | 1 | 1 |
| Self parts | 135 | 135 |

Self answer was Unclear in both runs. The complete self JSON was equal. Parts added 0, removed 0, changed 0. Recorded remote parity gave 119 cases and 0 differences.

## Spot runs

Both totals remain Unclear. Requests grew from 17 to 18 parts. pytest-xdist is a development part, Unclear, at setup.py:55. Existing part answers, kinds and sources did not change. The four pytest entries already listed in requirements-dev.txt now have the development flag from tests_require. Underscore stayed at 10 parts. Only the line 1996 notice changed to Allowed with conditions (MIT). No full S5 re-run was performed.

The lists below show the fixed parts. The base lists are the same except for the changes stated above.

### requests

| Part | Kind | Use | Answer | Licence | Source |
|---|---|---|---|---|---|
| . | root | runtime | Allowed with conditions | Apache-2.0 | LICENSE:3 |
| docs/_themes | bundled | runtime | Unclear | — | docs/_themes/LICENSE:1 |
| ext | bundled | runtime | Unclear | — | ext/LICENSE:1 |
| certifi | dependency | runtime | Unclear | — | setup.py:48 |
| chardet | dependency | runtime | Unclear | — | setup.py:45 |
| cryptography | dependency | development | Unclear | — | setup.py:104 |
| httpbin | dependency | runtime | Unclear | — | requirements-dev.txt:5 |
| idna | dependency | runtime | Unclear | — | setup.py:46 |
| pyopenssl | dependency | development | Unclear | — | setup.py:104 |
| pysocks | dependency | development | Unclear | — | setup.py:105 |
| pytest | dependency | development | Unclear | — | requirements-dev.txt:1 |
| pytest-cov | dependency | development | Unclear | — | requirements-dev.txt:2 |
| pytest-httpbin | dependency | development | Unclear | — | requirements-dev.txt:3 |
| pytest-mock | dependency | development | Unclear | — | requirements-dev.txt:4 |
| pytest-xdist | dependency | development | Unclear | — | setup.py:55 |
| urllib3 | dependency | runtime | Unclear | — | setup.py:47 |
| wheel | dependency | runtime | Unclear | — | requirements-dev.txt:6 |
| win-inet-pton | dependency | development | Unclear | — | setup.py:106 |

### underscore

| Part | Kind | Use | Answer | Licence | Source |
|---|---|---|---|---|---|
| . | root | runtime | Allowed with conditions | MIT | package.json:35 |
| test/vendor/qunit-extras.js notice | bundled | runtime | Allowed with conditions | MIT | test/vendor/qunit-extras.js:5 |
| test/vendor/qunit.js notice | bundled | runtime | Allowed with conditions | MIT | test/vendor/qunit.js:6 |
| test/vendor/qunit.js notice | bundled | runtime | Allowed with conditions | MIT | test/vendor/qunit.js:1996 |
| docco | dependency | development | Unclear | — | package.json:20 |
| eslint | dependency | development | Unclear | — | package.json:21 |
| karma | dependency | development | Unclear | — | package.json:22 |
| karma-qunit | dependency | development | Unclear | — | package.json:23 |
| qunit-cli | dependency | development | Unclear | — | package.json:24 |
| uglify-js | dependency | development | Unclear | — | package.json:25 |

## Diff files

- src/collectors/licence.ts
- src/collectors/licence.checks.ts
- docs/LINE3-REMOTE-S5-FIX2-PROOF.md

No merge or issue closure was performed.
