# Line 3, round 2, Package 2 proof

## Gate 0 — PASS

The fresh clone and origin/main both matched de151eed513ff0a20f1908c7e309a7beb16ff31d.
The parents were 48c93f8782638cb0e6d92cfe70899a3efcb3d8b6 and
85564bac2a32b7bda6c3f5b5854befc8878f098d, in that order.
The branch is codex/line3-r2-package2-build.
The clean build gave 295 tests, 294 pass, 0 fail and 1 skipped.
The tool was 0.33.0, schema 1.2 and rules 7.

## Audit baseline and differential

Both audits used installed packages and --own-code no. Plain had no intent file.
Sample used samples/first-run-intent.md. Outputs were outside the repo.
The optional collectors were absent. Both commands exited 2.

| Audit | Stage | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| Plain | Pin | 0 | 0 | 106 | Unclear | 106 |
| Plain | Build | 0 | 0 | 106 | Unclear | 106 |
| Sample | Pin | 1 | 1 | 106 | Unclear | 106 |
| Sample | Build | 1 | 1 | 106 | Unclear | 106 |

The decider was docs/LICENCE-BUILD-PROOF.md:1 in all four runs.
Each run had 4 development parts and 0 notRead entries.

## Work and fixtures

- W1 — F1 PASS. The changed text gave Unclear, null ID and declared MIT.
  The evidence was node_modules/a/LICENSE:1. The reason named MIT.
- W2 — F2 and F3 PASS. The metadata-only fixtures gave Unclear and null IDs.
  Each declaration retained the full classifier. Each cited METADATA:3.
  The four mappings are limited to the B2 table.
- W3 — F10 PASS. The source line gave Allowed with conditions and
  Apache-2.0 OR MIT. The outer brackets were removed.
- W4 — F9 PASS. The part cited setup.py:2 in the fixture.
  The requests clone cited setup.py:105.
- W5 — F17 PASS. The root declaration matched the source SPDX line.
  The root remained the only part.

The tool rose from 0.33.0 to 0.34.0 and rules from 7 to 8.
Schema 1.2 did not change. A saved licence baseline can show ID changes once.
The changed text fixture in licence.checks.ts now expects a null ID.
No licence rule or text was added. B2 is recorded as ruled on Dec 29, 2026,
Choice A. B1 remains unchanged.

## Spot re-checks

The pinned collector and the built collector read the same local trees.
The comparison includes the answer, both IDs, file and line for every part.
No part answer changed. All totals remained Unclear.
The self case had 106 parts under both own-code answers. Requests had 18,
httpie had 13 and underscore had 10. The clones were present.
The following rows list every changed ID and evidence location. An unchanged
ID is shown in both columns. The declaration is the statement as written.

### self

- fast-uri — ID `BSD-3-Clause` to `None`. Declaration `BSD-3-Clause` to `BSD-3-Clause`. Evidence `node_modules/fast-uri/LICENSE:1` to `node_modules/fast-uri/LICENSE:1`. Answer Unclear.

### self-yes

- fast-uri — ID `BSD-3-Clause` to `None`. Declaration `BSD-3-Clause` to `BSD-3-Clause`. Evidence `node_modules/fast-uri/LICENSE:1` to `node_modules/fast-uri/LICENSE:1`. Answer Unclear.

### requests

- pysocks — ID `None` to `None`. Declaration `None` to `None`. Evidence `setup.py:56` to `setup.py:105`. Answer Unclear.
- chardet — ID `GNU Library or Lesser General Public License (LGPL)` to `None`. Declaration `GNU Library or Lesser General Public License (LGPL)` to `GNU Library or Lesser General Public License (LGPL)`. Evidence `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15` to `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15`. Answer Unclear.
- requests — ID `Apache-2.0` to `Apache-2.0`. Declaration `Apache-2.0` to `Apache Software License`. Evidence `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/METADATA:14` to `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/METADATA:14`. Answer Allowed with conditions.

### httpie

- docs/packaging/spack/package.py notice — ID `(Apache-2.0 OR MIT)` to `Apache-2.0 OR MIT`. Declaration `(Apache-2.0 OR MIT)` to `(Apache-2.0 OR MIT)`. Evidence `docs/packaging/spack/package.py:1` to `docs/packaging/spack/package.py:1`. Answer Allowed with conditions.
- chardet — ID `GNU Library or Lesser General Public License (LGPL)` to `None`. Declaration `GNU Library or Lesser General Public License (LGPL)` to `GNU Library or Lesser General Public License (LGPL)`. Evidence `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15` to `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15`. Answer Unclear.
- defusedxml — ID `Python Software Foundation License` to `None`. Declaration `Python Software Foundation License` to `Python Software Foundation License`. Evidence `.venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/METADATA:16` to `.venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/METADATA:16`. Answer Unclear.
- requests-toolbelt — ID `Apache-2.0` to `Apache-2.0`. Declaration `Apache-2.0` to `Apache Software License`. Evidence `.venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/METADATA:12` to `.venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/METADATA:12`. Answer Allowed with conditions.
- requests — ID `Apache-2.0` to `Apache-2.0`. Declaration `Apache-2.0` to `Apache Software License`. Evidence `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/METADATA:15` to `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/METADATA:15`. Answer Allowed with conditions.

### underscore

- docco — ID `MIT` to `None`. Declaration `MIT` to `MIT`. Evidence `node_modules/docco/LICENSE:1` to `node_modules/docco/LICENSE:1`. Answer Unclear.

## Suite and repeatability

The clean build gave 301 tests, 300 pass, 0 fail and 1 skipped.
The six additions were F1, F2, F3, F9, F10 and F17.
The audited tree hash and Git status matched before and after the audits.
The self licence output matched on repeat.

## Pass lines

- B1 — PASS. All six fixtures passed.
- B2 — PASS. All local clones were present. The spot changes are listed above.
- B3 — PASS. Both self totals were Unclear with 106 parts. The decider was
  docs/LICENCE-BUILD-PROOF.md.
- B4 — PASS. No spot part answer or total changed.
- B5 — PASS. Only the six named fixtures increased the test count.
- B6 — PASS. Both audit verdict counts matched the pin. The ID changes are
  tied to W1 through W3 above.
- B7 — PASS. The audits left the tree unchanged. Repeated self output matched.
- B8 — PASS. Tool 0.34.0, rules 8, schema 1.2. The design records B2.
- B9 — PASS. No labels or file selection rules changed. The second QUnit
  notice remained Unclear at line 1991.
