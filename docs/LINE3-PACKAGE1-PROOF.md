# Line 3, Package 1 proof

## Gate 0 — PASS

Fresh clone: `/Users/Fornesus/Code/slop-resurrector-line3-package1`.
HEAD and origin/main both matched `0ab1b461596ea661d145a3145c905faf7dd46a07`.
Parents, in order, were `677fb64f711957bfd363f0459657c52451804b48` and `4d086dc6bf535fedade3aec2e6063a442a6b1824`.
The branch `codex/line3-package1-build` was created from the pin.

Node 24.15.0. After removing dist, npm ci and npm run build passed.
The CI node:test command gave 243 tests, 242 pass, 0 fail and 1 skipped.
Tool 0.29.0, licence schema 1.2, rules 4.

## Audit baseline

Both audits used the installed clone and `--own-code no`. The plain audit had no intent file.
The sample audit used `samples/first-run-intent.md`. Both exited 2 with absent optional collectors.

| Audit | PASS | FAIL | INDETERMINATE | Licence |
| --- | ---: | ---: | ---: | --- |
| Plain | 0 | 0 | 105 | Unclear |
| Sample | 1 | 1 | 105 | Unclear |

Both had 105 licence parts, 4 development parts and 0 notRead entries.
Intent and tree-sitter were ok. jscpd, opengrep and scip-typescript were absent.

## Work and fixture results

- W1 F1 — PASS. Read installed distributions for Python project folders with no name list. Record missing indirect coverage when required. The installed fixture lists dep as Allowed with conditions and copyleft as Unclear. The total is Unclear. Both use METADATA line 2.
- W2 A1 — PASS. Read literal requirements from setup.py and setup.cfg without running either file. Extra names count as runtime. The declared fixture lists dep once with METADATA line 2. The not-installed fixture reads Unclear at setup.py line 1 and gives reason "not installed". The changed-list fixture records "indirect packages are not listed".
- W3 A2 — PASS. Read the project name and omit its installed self copy. The demo fixture lists other from METADATA line 2. The total is Allowed with conditions without the GPL self copy.
- W4 A6 — PASS. Released and Available notices read Allowed with conditions at test/vendor/q.js line 1. The restricted and non-commercial shapes read Unclear at the same line.
- W5 14a and 16a — PASS. Both fixtures read Unclear at LICENSE.COMMERCIAL line 1. The second file is under dist-info/licenses. No pointer OR rule was added.
- W6 O2 — PASS. An empty dependencies list with an empty site folder gives no indirect-packages entry. The MIT root reads Allowed with conditions.

The A1, A2 and A6 texts are marked as ruled on 2026-12-29, Choice B, in the design.

## Version and suite

Tool 0.29.0 → 0.30.0. Rules 4 → 5. Schema stays 1.2.
The existing version rule makes the first upgraded run not comparable with an older run.
No comparison rule changed.

The clean build and CI suite gave 255 tests, 254 pass, 0 fail and 1 skipped.
The 12 new tests are F1 installed without name list, A1 declared and installed,
A1 not installed, A1 changed list, A2 installed self, A6 Released,
A6 Available, A6 Released restricted, A6 Available restricted,
LICENSE suffix package, LICENSE suffix dist-info and O2 empty dependencies.

## Spot checks

Self, own-code no and yes — Unclear in both cases. fast-uri decides at
node_modules/fast-uri/LICENSE line 1. Both runs list 105 parts, the same as the pin.
The new discovery rules did not add a part in this repository.

httpie at `42af2f786f4e3bf005636aca02e4442128f0115e`, own-code no — Unclear.
All 11 missed dependencies are listed. urllib3, charset-normalizer and setuptools
read Allowed with conditions. certifi, chardet, defusedxml, idna, pygments,
pysocks, requests and requests-toolbelt read Unclear.
The text and notice changes for Package 2 remain open. pysocks stays Unclear.
The dynamic setup.py list records indirect packages as not listed.

## Audit differential

| Audit | PASS | FAIL | INDETERMINATE | Licence |
| --- | ---: | ---: | ---: | --- |
| Plain | 0 | 0 | 106 | Unclear |
| Sample | 1 | 1 | 106 | Unclear |

No existing verdict changed. One new BUG-NULL-USE INDETERMINATE finding occurs in
src/collectors/licence.ts in the installed-distribution loop added for A2.
The guard set does not read the for-in construct. Both audits still exit 2.
Licence part count stays 105, with 4 development parts and no notRead entries.

## Pass lines

- B1 PASS — All named fixtures passed with the expected answers and evidence.
- B2 PASS — The existing httpie clone lists all 11 dependencies and reads Unclear.
- B3 PASS — Both self answers remain Unclear, decided by fast-uri. Part count is unchanged.
- B4 PASS — Fixture and spot-check licence answers have readable evidence. No wrong Allowed answer was found.
- B5 PASS — 255 tests, 254 pass, 0 fail, 1 skipped. The 12 new tests are named above.
- B6 PASS — The only new verdict is the A2 INDETERMINATE finding described above.
- B7 PASS — Repeated JSON output was byte identical for both self answers and httpie. SHA-256 snapshots of both trees, excluding .git, were unchanged.
- B8 PASS — Tool 0.30.0, rules 5, schema 1.2. The three ruled texts are in the design.
- B9 PASS — Only Package 1 discovery and matching rules changed. A5, Packages 2 and 3, and O3 were left unchanged. pysocks stays Unclear.
