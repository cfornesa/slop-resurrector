# Line 3, round 2, Package 1 proof

## Gate 0 — PASS

Fresh clone: /Users/Fornesus/Code/slop-resurrector-line3-r2-package1.
HEAD and origin/main both equalled 48c93f8782638cb0e6d92cfe70899a3efcb3d8b6.
The parents were 31b2d596271b6ef4843c37c61fb66d21183add60 and
3ba2939bd1fa2591099d97509660d5ce7a81ea3d, in that order.
The branch codex/line3-r2-package1-build started at the pin.
Node 24.15.0 ran npm ci, removed dist, and ran npm run build and the CI test command.
The baseline was 278 tests, 277 pass, 0 fail and 1 skipped.
Tool 0.32.0, schema 1.2, rules 6.

## Audit baseline

Both audits used installed packages and --own-code no. Plain had no intent file.
Sample used samples/first-run-intent.md.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain | 0 | 0 | 106 | Unclear | 105 |
| Sample | 1 | 1 | 106 | Unclear | 105 |

Both totals were decided by fast-uri. Both had 4 development parts and 0 notRead entries.
The sample output folder was reused after an initial SRS audit. The run reported
"table schema_info already exists". The sample report and JSON were written.
The optional collectors were absent.

## Work and fixtures

Assumption: B1 applies to every file with a named prefix, including files with
an extension outside the source and plural documentation lists. No additional
exception was assumed.

- W1 — F7 PASS. LICENCE.COMMERCIAL, LICENCE-THIRD-PARTY, COPYING.LESSER and
  UNLICENSE.extra each gave Unclear with the added file at line 1.
- W2 — F11 and F12 PASS. COMMERCIAL.txt gave Unclear at line 1.
  AUTHORS gave Allowed with conditions at the METADATA expression on line 2.
- W3 — F5 and both F8 trees PASS. No source folder part or notRead entry.
  LICENSES/MIT.txt gave Allowed with conditions at line 1.
  vendor/x/licenses/GPL.txt gave Unclear at line 1.
- W4 — F4 PASS. The documentation page gave no docs part.
  vendor/LICENSES.rst gave Allowed with conditions at line 1.
- W5 — F6 and F6b PASS. No tasks part. Package a used the MIT field
  in package.json. The source file did not become a licence file.

Tool rose to 0.33.0 and rules to 7 because the set of files read changed.
Schema remains 1.2. The design records Choice A and B1. B2 was not applied.

## Spot re-checks

- Self, own-code no and yes — Unclear, 107 parts. Both totals were decided
  by docs/LICENCE-BUILD-PROOF.md:1. The prefix rule also reads
  src/collectors/licence-rules.json:1. Both files contain no matching whole
  licence text. These two new bundled parts explain the increase from 105.
  fast-uri remains Unclear. B3 fails because docs now decides the total.
- packaging at 914ad35fce39be11e4c997aea03cfb57537f60aa — Allowed with
  conditions, 2 parts, 0 notRead entries. Root and the hatch licence parser
  retain their answers. The parser is a source notice at
  src/packaging/licenses/__init__.py:1. No docs, src/packaging or tasks part.
- httpie at 42af2f786f4e3bf005636aca02e4442128f0115e — Unclear, 13 parts,
  decided by chardet. All part answers and IDs match the re-run record.
  The Spack expression and unknown IDs retain their prior forms.

## Suite and audit differential

The clean-build CI suite gave 291 tests, 289 pass, 1 fail and 1 skipped.
The 13 new tests are F7 (four names), F11, F12, F5, F8 (two trees),
F4 (two cases), F6 and F6b. The existing Summary worked case matches
the design for own code yes test failed. It reads this repo and expects
the old summary. The two new parts changed that summary.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain after | 0 | 0 | 106 | Unclear | 107 |
| Sample after | 1 | 1 | 106 | Unclear | 107 |

Statement counts and verdicts matched. All 105 prior part answers and IDs
matched. The two new Unclear parts changed the licence detail and decider.
Both audits had 4 development parts and 0 notRead entries.

The self licence JSON was byte identical on repeat. The hash of tracked
and nonignored untracked files before and after was
460139be309b764294e416aab5b7cfc0cb4b4f91c9fa9eae37064c8eec4ec37e.
Outputs were outside the audited repo.

## Pass lines

- B1 — PASS. All named fixture answers and evidence passed.
- B2 — PASS. The three spot subjects were present and matched their part
  expectations. The self decider is covered by B3.
- B3 — FAIL. The self total is Unclear but docs decides it.
- B4 — PASS. No part without a readable licence read Allowed in these checks.
- B5 — FAIL. One existing summary test failed.
- B6 — FAIL. Statement verdicts matched. The licence decider and part list
  changed as described above.
- B7 — PASS. The file hash and repeated JSON matched.
- B8 — PASS. Tool 0.33.0, rules 7, schema 1.2. B1 is recorded. B2 was not applied.
- B9 — PASS. No Package 2 change or label change was made. QUnit handling is unchanged.

## Ruling needed

B1 includes all text after LICENCE. It therefore includes the design and
proof documents and the rules JSON. Excluding those names requires a
further ruling. The lane stopped at this conflict. No exception was built.

## First continuation, stopped at the kill line

The owner ruled Choice A for document and data files on Dec 29, 2026.
The collector excluded prefix files with document extensions unless they
held a §1.3 trigger or matched known text. F13 to F16 passed. The clean
suite gave 295 tests, 292 pass, 2 fail and 1 skipped. The Summary worked
case and Licence L3 case 12a negative failed. The self result had 106 parts
and docs decided it. The lane stopped without a commit or push.

## Second continuation

The owner ruled Choice A on both questions on Dec 29, 2026. A trigger
counts anywhere in a file, including inside quoted evidence. The tool does
not test for quotation. An unrecognized LICENSE.rst without a trigger is
excluded. Its part takes its evidence from METADATA.

- W1 PASS. The B1 text records the trigger ruling. The collector already
  checks the whole file. F16 and the self case show this behaviour.
- W2 PASS. Licence L3 case 12a negative now expects METADATA:2.
  The part remains idna, Unclear, with no licence ID.
- W3 PASS. The Summary worked case now checks 106 parts and the docs
  decider. Both docs and fast-uri read Unclear. The summary checks the
  two open parts and the next step for all three depths.
- W4 PASS. Tool 0.33.0, rules 7, schema 1.2.

F13 passed with no vendor part and a total of Allowed with conditions.
F14 passed with vendor/LICENCE.md:1 and Allowed with conditions.
F15 passed with METADATA:2, no JSON part and no notRead entry.
F16 passed with LICENSE.rst:1 and Unclear.

The clean build gave 295 tests, 294 pass, 0 fail and 1 skipped.
The four fixtures account for the increase from 291. The two existing
tests now pass with the ruled expectations.

Self, own-code no and yes, read Unclear with 106 parts. The deciding
file was docs/LICENCE-BUILD-PROOF.md:1. It quotes a trigger phrase.
The rules JSON made no part. fast-uri remained Unclear. The build proof
recorded matching answers and IDs for the 105 prior parts.

Packaging at 914ad35fce39be11e4c997aea03cfb57537f60aa read Allowed
with conditions, 2 parts and 0 notRead entries. The root and hatch
parser retained their answers. httpie at
42af2f786f4e3bf005636aca02e4442128f0115e read Unclear with 13 parts.
All 13 answers and IDs matched the rerun record. chardet decided the total.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain | 0 | 0 | 106 | Unclear | 106 |
| Sample | 1 | 1 | 106 | Unclear | 106 |

The counts and statement verdicts match the original Gate 0 record.
Both audits had 4 development parts and 0 notRead entries. The one
extra part is docs under W1. The rules JSON is excluded. Repeated self
JSON matched for both own-code answers. The tracked and nonignored
file snapshot before and after the repeat was
ade68f0ce0a74211f429aa6362d38dc699c8c872984f0b9aff70b63b37c30d6a.

### Pass lines after the second continuation

- B1 — PASS. All fixture answers and evidence passed in the clean suite.
- B2 — PASS. Self, packaging and httpie matched the settled expectations.
- B3 — PASS. Self reads Unclear with 106 parts. Docs decides it.
  Both docs and fast-uri read Unclear.
- B4 — PASS. The fixture and spot results showed no wrong Allowed.
- B5 — PASS. The clean suite ran 295 tests with no failures.
- B6 — PASS. Both audit verdict counts matched the original baseline.
  W1 leaves the triggered docs part and excludes the rules JSON.
- B7 — PASS. Both repeated self outputs matched byte for byte.
  The file snapshot did not change.
- B8 — PASS. Tool 0.33.0, rules 7, schema 1.2. The design records
  both rulings inside B1. B2 was not applied.
- B9 — PASS. No Package 2 item or label change was made. QUnit handling
  is unchanged.
