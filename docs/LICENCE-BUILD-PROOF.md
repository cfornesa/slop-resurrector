# Licence inspection build proof

## Lane and scope

Pin: e90c021d2f56e579e1c58fb69e4abb417cd8da4a. The fresh remote clone and origin/main matched the pin.
Branch: codex/licence-inspection-build. No merge or issue change was made.

The design requires strict text equality. The installed self case differs from its expected total. The reader keeps the strict result. See the real-case record below.

## Suite and audits

The suite used npm run build and node --test on every dist/**/*checks.js file.
The actual pin suite had 187 tests, 186 passed, 0 failed and 1 skipped. The brief stated 184, 183, 0 and 1. The full file search includes all check files.
The branch suite had 205 tests, 204 passed, 0 failed and 1 skipped. The 18 additions are 17 licence fixtures and one version comparison test.

| Audit | Pin PASS / FAIL / INDETERMINATE | Branch PASS / FAIL / INDETERMINATE | Statements |
| --- | --- | --- | --- |
| Plain | 40 / 11 / 34 | 40 / 11 / 48 | 85 to 99 |
| Sample | 43 / 11 / 31 | 43 / 11 / 45 | 85 to 99 |

Both modes retained all 85 previous verdicts. FR-LIC-01 through FR-LIC-13 added 13 INDETERMINATE results. No named local intent check decides them.
The scope line added one INDETERMINATE result, INT-008. It has no named check. PASS and FAIL counts did not move.
The sample used two copies of the plain output and the current output as the third run.
All four audit commands exited 2. The local subprocess collectors were absent. The dependency state was identical at the pin and on the branch.
The version test uses 0.25.0 and 0.26.0 runs. It checks one health gap, no Resolved state, no resolved or concept points, no first proof and no clear. The next pair compares normally.

## Fixtures

All 17 tests passed. Each fixture builds its files at run time. Each nonempty evidence location is checked against the file.

| Fixture | Result | Evidence |
| --- | --- | --- |
| Allowed | Allowed | node_modules/a/package.json, line 3 |
| Conditions | Allowed with conditions | node_modules/a/package.json, line 3 |
| Not allowed | Not allowed | vendor/LICENSE, line 1 |
| Unclear | Unclear | package-lock.json, line 3 |
| OR | Allowed with conditions, chosen MIT | node_modules/a/package.json, line 3 |
| AND | Not allowed | node_modules/a/package.json, line 3 |
| No licence | Unclear | Root folder, no file. Screen gives the missing-licence reason. |
| Own code | Allowed | node_modules/a/package.json, line 3. Root excluded. |
| Changed text | Unclear | node_modules/a/LICENSE, line 1 |
| Added after end | Unclear | node_modules/a/LICENSE, line 1 |
| Source block | Allowed with conditions | src/a.ts, line 1 |
| Missing node_modules | Unclear | package-lock.json, line 3. The screen shows the missing count. |
| No licence field | Unclear | package-lock.json, line 3 |
| Other lock | Unclear | package.json, line 3. The screen states that indirect packages are not listed. |
| Python | alpha and beta allowed with conditions; gamma unclear | .venv/lib/python3/site-packages/*/METADATA. Fields at line 2, or line 1 when absent. |
| Development | Allowed with conditions from MIT | node_modules/runtime/package.json, line 3. The screen shows GPL-3.0, the development count and the copying limit. |
| Subfolder | Unclear | client/package-lock.json, line 3 |

## Installed self case

The reader found 105 parts and no unread entries. It found one bundled notice in src/dashboard/pages.ts at line 12. That notice matches MIT.
With own code no, the root reads Apache-2.0 from LICENSE at line 1.
Both totals were Unclear. The expected Allowed with conditions total did not pass.

| Runtime part | Evidence | Reason |
| --- | --- | --- |
| fast-uri | node_modules/fast-uri/LICENSE, line 1 | The text adds a contributor link after the disclaimer. Its third condition also differs from the publisher text. |
| json-schema-typed | node_modules/json-schema-typed/LICENSE.md, line 1 | The file begins with separate source and documentation copyright statements. The whole file does not equal the publisher text after the specified cleanup. |

The field names BSD-3-Clause and BSD-2-Clause respectively. The file mismatch rule makes both parts Unclear. The reader does not discard extra clauses or use a similarity score.

## Foreign hand check

Repo: https://github.com/sindresorhus/escape-string-regexp
Commit: a7f7dabaf336bda98d2166848af15d9168b10bcf.
The clone was installed with npm install --ignore-scripts --omit=dev --package-lock=false. Development packages were not installed. The tool reports that indirect packages are not listed.
The check covers all four listed parts. The omitted development tree was not verified.

| Part | Answer | Mark | Opened evidence and quote |
| --- | --- | --- | --- |
| Root | Allowed with conditions | Right | package.json line 5 says "license": "MIT". The root license includes the copyright notice and permission terms. |
| ava | Unclear | Right | package.json line 38 says "ava": "^3.15.0". No installed package was found. |
| tsd | Unclear | Right | package.json line 39 says "tsd": "^0.14.0". No installed package was found. |
| xo | Unclear | Right | package.json line 40 says "xo": "^0.38.2". No installed package was found. |

Wrong: 0 of 4 listed parts. Wrong Allowed: 0. The missing indirect tree remains outside the hand check. This does not serve the AugmentrART test.

## Other checks

Two self runs produced identical licence JSON bytes. The foreign command left the 41-file hash listing unchanged.
A separate audit subject contained index.js and package.json. Both file hashes were unchanged after each audit.
The subject stated Elastic-2.0. The own-code no audit reported Not allowed and exited 2. The own-code yes audit reported Unclear and exited 2.
Both exits came from existing absent collectors. A full run with all external collectors present was not demonstrated.
A source search of the new reader and its checks found no network imports. The runtime reads shipped data only.

## Text copying

The publisher addresses, retrieval dates and copying terms are in src/collectors/licence-texts/NOTICE.md.
Elastic-2.0 is field-only. Its publisher page did not state permission to copy the licence document independently.
No SPDX License List data is shipped. The rules use short IDs as names.

## Pass lines

- B1 PASS. All 17 fixture tests passed.
- B2 PASS for the four listed foreign parts. The development tree was omitted from installation.
- B3 PASS. The audited subject hash listing did not change.
- B4 PASS. The two licence JSON files matched byte for byte.
- B5 PASS. All 85 prior verdicts stayed the same in both modes.
- B6 PASS for the screen command and report block. The development line and build-tool limit are present. JSON mode emits only the specified data.
- B7 PASS. The notice lists each shipped text and records the field-only decision.
- The installed self total did not meet the design expectation. The full-collector exit check remains open.
- The owner screen read in design section 11 remains open.

## Changed files


- SRS.md
- docs/LICENCE-BUILD-PROOF.md
- src/cli.ts
- src/collectors/dependency-state.ts
- src/collectors/licence-rules.json
- src/collectors/licence-texts/0BSD.txt
- src/collectors/licence-texts/AGPL-3.0.txt
- src/collectors/licence-texts/Apache-2.0.txt
- src/collectors/licence-texts/BSD-2-Clause.txt
- src/collectors/licence-texts/BSD-3-Clause.txt
- src/collectors/licence-texts/GPL-2.0.txt
- src/collectors/licence-texts/GPL-3.0.txt
- src/collectors/licence-texts/ISC.txt
- src/collectors/licence-texts/LGPL-3.0.txt
- src/collectors/licence-texts/MIT.txt
- src/collectors/licence-texts/MPL-2.0.txt
- src/collectors/licence-texts/NOTICE.md
- src/collectors/licence-texts/PolyForm-Noncommercial-1.0.0.txt
- src/collectors/licence-texts/text-Unlicense.txt
- src/collectors/licence.checks.ts
- src/collectors/licence.ts
- src/play/campaign.ts
- src/play/checks.ts
- src/play/import.ts
- src/play/types.ts
- src/render/report.ts
