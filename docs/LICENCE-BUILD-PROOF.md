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

## Remedy C fix

The K6 stop concerned the installed self case. fast-uri has a term difference in the third BSD-3-Clause condition. It names contributors and omits the copyright holder. The answer stays Unclear. json-schema-typed has separate source and documentation copyright statements. Its BSD-2-Clause variant was accepted in commit 1. The self total stays Unclear.

The partial remedy added the json-schema-typed text and the accepted-variant and narrowed-condition fixtures. It also corrected the error result rules version. Commit 1 is a9bd84c19a9fe65d4610e220d78021b9b285d535. Its suite ran 207 tests, with 206 passed, 0 failed and 1 skipped. The saved remedy audits show plain 40 / 11 / 48 and sample 43 / 11 / 45 (PASS / FAIL / INDETERMINATE). Both show 105 parts, 4 development parts and an Unclear licence total. All 85 previous verdicts stayed the same in each mode. The full-collector exit check and the owner's screen read remain open.

G1 to G4 and G6: the saved files do not identify these check labels. The suite and audit figures above are from the branch suite and the saved remedy runs. The mapping of the figures to the labels is INDETERMINATE.

The K3 stop reported a minimum of 15 wrong parts on the first run only. The saved files did not establish the exact first-run rate. The re-run figures below supersede that minimum for the rate question. The rate is reported without a gate.

### Re-run

Repo: isaacs/path-scurry, https://github.com/isaacs/path-scurry.git
Commit: db9a5860f8635adbe9e8b307e5e0bcc57e812a97
Install: npm ci, with development packages and the lock file.
Tool branch tip: a9bd84c19a9fe65d4610e220d78021b9b285d535
Rules version: "2". Own code: no.
The fresh build ran with npm run build. The licence command used --json.
The complete output is hand-check-licence.json in the lane folder, 85,916 bytes. The marked record is hand-check-record.md in the same folder. It has one row per part.

Parts = 148. Wrong = 19. Right = 129.
Wrong rate = 19 / 148 × 100 = 12.84%.
Wrong Allowed = 0.
Closure = 129 + 19 = 148.
Right by answer = Allowed with conditions: 32, Unclear: 97.

The marks use the actual grants and notices as evidence. A missing installed package remains Unclear. An unknown licence ID remains Unclear under the current rules. The wrong cases below have grants with conditions. Keep all applicable notices. A case can appear in more than one difference class.

## Wrong cases

The evidence supports Allowed with conditions for each case below. Keep all applicable notices. Copyright and presentation differences do not remove the grant.

| Part | Supported answer | Part file quote | Shipped publisher quote | Difference |
| --- | --- | --- | --- | --- |
| @isaacs/typedoc | Allowed with conditions | node_modules/@isaacs/typedoc/LICENSE 189: Copyright {yyyy} {name of copyright owner} | Apache-2.0.txt 190: Copyright [yyyy] [name of copyright owner] | a |
| @rolldown/binding-darwin-arm64 | Allowed with conditions | node_modules/@rolldown/binding-darwin-arm64/LICENSE 25: The licenses of externally maintained libraries from which parts of the Software is derived are listed [here](https://github.com/rolldown/rolldown/blob/main/THIRD-PARTY-LICENSE). | MIT.txt 5: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. | c |
| @types/hast | Allowed with conditions | node_modules/@types/hast/LICENSE OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE     SOFTWARE | MIT.txt 7: THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYR | c |
| @types/node | Allowed with conditions | node_modules/@types/node/LICENSE OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE     SOFTWARE | MIT.txt 7: THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYR | c |
| @types/unist | Allowed with conditions | node_modules/@types/unist/LICENSE OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE     SOFTWARE | MIT.txt 7: THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYR | c |
| @typescript/typescript-darwin-arm64 | Allowed with conditions | node_modules/@typescript/typescript-darwin-arm64/LICENSE 37: You must give any other recipients of the Work or Derivative Works a copy of this License; and | Apache-2.0.txt 95: (a) You must give any other recipients of the Work or | c |
| balanced-match | Allowed with conditions | node_modules/balanced-match/LICENSE.md 3: Original code Copyright Julian Gruber <julian@juliangruber.com> | MIT.txt 1: Copyright <YEAR> <COPYRIGHT HOLDER> | b+c |
| brace-expansion | Allowed with conditions | node_modules/brace-expansion/LICENSE 3: Copyright Julian Gruber <julian@juliangruber.com> | MIT.txt 1: Copyright <YEAR> <COPYRIGHT HOLDER> | b+c |
| entities | Allowed with conditions | node_modules/entities/LICENSE 10: THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EV | BSD-2-Clause.txt 9: THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS “AS IS” AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. | d |
| mdurl | Allowed with conditions | node_modules/mdurl/LICENSE 26: .parse() is based on Joyent's node.js `url` code: | MIT.txt 5: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. | c+b |
| mkdirp | Allowed with conditions | node_modules/mkdirp/LICENSE 3: This project is free software released under the MIT license: | MIT.txt 3: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use,  | c |
| polite-json | Allowed with conditions | node_modules/polite-json/LICENSE.md 25: 'polite-json' is a fork of 'json-parse-even-better-errors', | MIT.txt 5: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. | c+b |
| punycode.js | Allowed with conditions | node_modules/punycode.js/LICENSE-MIT.txt 1: Copyright Mathias Bynens <https://mathiasbynens.be/> | MIT.txt 1: Copyright <YEAR> <COPYRIGHT HOLDER> | b |
| rolldown | Allowed with conditions | node_modules/rolldown/LICENSE 25: The licenses of externally maintained libraries from which parts of the Software is derived are listed [here](https://github.com/rolldown/rolldown/blob/main/THIRD-PARTY-LICENSE). | MIT.txt 5: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. | c |
| tinypool | Allowed with conditions | node_modules/tinypool/LICENSE 5: Piscina contributors listed at https://github.com/jasnell/piscina#the-team and | MIT.txt 1: Copyright <YEAR> <COPYRIGHT HOLDER> | b+c |
| typescript | Allowed with conditions | node_modules/typescript/LICENSE 37: You must give any other recipients of the Work or Derivative Works a copy of this License; and | Apache-2.0.txt 95: (a) You must give any other recipients of the Work or | c |
| typescript-7 | Allowed with conditions | node_modules/typescript-7/LICENSE 37: You must give any other recipients of the Work or Derivative Works a copy of this License; and | Apache-2.0.txt 95: (a) You must give any other recipients of the Work or | c |
| uc.micro | Allowed with conditions | node_modules/uc.micro/LICENSE.txt 1: Copyright Mathias Bynens <https://mathiasbynens.be/> | MIT.txt 1: Copyright <YEAR> <COPYRIGHT HOLDER> | b |
| yaml | Allowed with conditions | node_modules/yaml/LICENSE 1: Copyright Eemeli Aro <eemeli@gmail.com> | ISC.txt 1: Copyright <YEAR> <OWNER> | b |

## Difference classes

(a) Name slot. (b) Copyright statement. (c) Non-term addition or presentation difference. (d) Term difference.

- (a) 1 cases. Example: @isaacs/typedoc, file “189: Copyright {yyyy} {name of copyright owner}”, publisher “190: Copyright [yyyy] [name of copyright owner]”.
- (b) 8 cases. Example: balanced-match, file “3: Original code Copyright Julian Gruber <julian@juliangruber.com>”, publisher “1: Copyright <YEAR> <COPYRIGHT HOLDER>”.
- (c) 14 cases. Example: @rolldown/binding-darwin-arm64, file “25: The licenses of externally maintained libraries from which parts of the Software is derived are listed [here](https://github.com/rolldown/rolldown/blob/main/THIRD-PARTY-LICENSE).”, publisher “5: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.”.
- (d) 1 cases. Example: entities, file “10: THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EV”, publisher “9: THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS “AS IS” AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.”.

The exit check and the owner's screen read are still open.

## Package 1 fix

The first diagnosis found 19 wrong parts and no wrong Allowed answers. The cleanup and whole-text variants reduced the count. The second diagnosis found a removed Apache definition, an escape-html copyright line, two MIT headings and missing final periods. The first correction kept the definition and accepted the named headings. The third diagnosis found a tinypool attribution after the copyright paragraph and three identical TypeScript texts without the appendix. The second correction removes only qualifying statement continuations and accepts the whole no-appendix text. The entities disclaimer still differs.

The suite ran 229 tests, with 228 passed, 0 failed and 1 skipped. All 41 licence fixtures passed. The three new fixtures cover attribution, the shall guard and TypeScript. The previous suite had 226 tests, with 225 passed, 0 failed and 1 skipped.

| Audit | Previous branch | Twice-corrected branch | Statements |
| --- | --- | --- | --- |
| Plain | 40 / 11 / 48 | 40 / 11 / 48 | 99 |
| Sample | 43 / 11 / 45 | 43 / 11 / 45 | 99 |

Counts are PASS / FAIL / INDETERMINATE. Both self totals are Unclear with own code yes and no. fast-uri decides both. escape-html reads Allowed with conditions. The audit exit codes were 2 and 2.

The fix hand check used npm ci at db9a5860f8635adbe9e8b307e5e0bcc57e812a97 and a fresh tool build. The lane files fix-hand-check-licence.json and fix-hand-check-record.md hold the output and marks. Right = 147. Wrong = 1, entities. Wrong rate = 1 / 148 × 100 = 0.68%. Wrong Allowed = 0. Closure = 147 + 1 = 148.

The paired exit audits used the same project shape with different licence fields. Allowed and Not allowed both exited 2. The audit files are in exit-audit-allowed and exit-audit-not-allowed in the lane.

### TypeScript comparison

The three installed LICENSE files for typescript, typescript-7 and @typescript/typescript-darwin-arm64 have SHA-256 a5e9f9b1575301c7a7a03508fdaa2e05a918cc17fd21c6e898096a96d6a34f61. The copied text is from typescript 7.1.2. The table maps each nonblank publisher line to the copied text lines. Whitespace and the four list markers are removed for comparison. Every remaining word matches in order. The publisher appendix has no corresponding lines in the copied text.

| Publisher line | TypeScript line |
| --- | --- |
| 2 | 1 |
| 3 | 3 |
| 4 | 5 |
| 6 | 7 |
| 8 | 9 |
| 10 | 11 |
| 11 | 11 |
| 13 | 13 |
| 14 | 13 |
| 16 | 15 |
| 17 | 15 |
| 18 | 15 |
| 19 | 15 |
| 20 | 15 |
| 21 | 15 |
| 22 | 15 |
| 24 | 17 |
| 25 | 17 |
| 27 | 19 |
| 28 | 19 |
| 29 | 19 |
| 31 | 21 |
| 32 | 21 |
| 33 | 21 |
| 34 | 21 |
| 36 | 23 |
| 37 | 23 |
| 38 | 23 |
| 39 | 23 |
| 41 | 25 |
| 42 | 25 |
| 43 | 25 |
| 44 | 25 |
| 45 | 25 |
| 46 | 25 |
| 47 | 25 |
| 49 | 27 |
| 50 | 27 |
| 51 | 27 |
| 52 | 27 |
| 53 | 27 |
| 54 | 27 |
| 55 | 27 |
| 56 | 27 |
| 57 | 27 |
| 58 | 27 |
| 59 | 27 |
| 60 | 27 |
| 61 | 27 |
| 63 | 29 |
| 64 | 29 |
| 65 | 29 |
| 67 | 31 |
| 68 | 31 |
| 69 | 31 |
| 70 | 31 |
| 71 | 31 |
| 72 | 31 |
| 74 | 33 |
| 75 | 33 |
| 76 | 33 |
| 77 | 33 |
| 78 | 33 |
| 79 | 33 |
| 80 | 33 |
| 81 | 33 |
| 82 | 33 |
| 83 | 33 |
| 84 | 33 |
| 85 | 33 |
| 86 | 33 |
| 87 | 33 |
| 88 | 33 |
| 90 | 35 |
| 91 | 35 |
| 92 | 35 |
| 93 | 35 |
| 95 | 37 |
| 96 | 37 |
| 98 | 39 |
| 99 | 39 |
| 101 | 41 |
| 102 | 41 |
| 103 | 41 |
| 104 | 41 |
| 105 | 41 |
| 107 | 43 |
| 108 | 43 |
| 109 | 43 |
| 110 | 43 |
| 111 | 43 |
| 112 | 43 |
| 113 | 43 |
| 114 | 43 |
| 115 | 43 |
| 116 | 43 |
| 117 | 43 |
| 118 | 43 |
| 119 | 43 |
| 120 | 43 |
| 121 | 43 |
| 122 | 43 |
| 124 | 43 |
| 125 | 43 |
| 126 | 43 |
| 127 | 43 |
| 128 | 43 |
| 129 | 43 |
| 131 | 45 |
| 132 | 45 |
| 133 | 45 |
| 134 | 45 |
| 135 | 45 |
| 136 | 45 |
| 137 | 45 |
| 139 | 47 |
| 140 | 47 |
| 141 | 47 |
| 142 | 47 |
| 144 | 49 |
| 145 | 49 |
| 146 | 49 |
| 147 | 49 |
| 148 | 49 |
| 149 | 49 |
| 150 | 49 |
| 151 | 49 |
| 152 | 49 |
| 154 | 51 |
| 155 | 51 |
| 156 | 51 |
| 157 | 51 |
| 158 | 51 |
| 159 | 51 |
| 160 | 51 |
| 161 | 51 |
| 162 | 51 |
| 163 | 51 |
| 164 | 51 |
| 166 | 53 |
| 167 | 53 |
| 168 | 53 |
| 169 | 53 |
| 170 | 53 |
| 171 | 53 |
| 172 | 53 |
| 173 | 53 |
| 174 | 53 |
| 175 | 53 |
| 177 | 55 |

## Pass lines

- B1 PASS. All 41 licence fixtures passed, including the accepted variants and guards.
- B2 PASS. The fix hand check found 0 wrong Allowed answers in 148 parts. See Package 1 fix.
- B3 PASS. The audited subject hash listing did not change in the saved build proof.
- B4 PASS. The two licence JSON files matched byte for byte in the saved build proof.
- B5 PASS. All 85 prior verdicts stayed the same in both modes.
- B6 PASS for the screen command and report block. The development line and build-tool limit are present. JSON mode emits only the specified data.
- B7 PASS. The notice lists each shipped text and records the field-only decision.
- The installed self total is Unclear. The full-collector exit check remains open.
- The owner screen read in design section 11 remains open.

- N1 PASS. All 41 licence fixtures passed. Both standing guards and the shall guard read Unclear.
- N2 PASS. fast-uri decides both Unclear self totals.
- N3 PASS. The hand check found 1 wrong part and 0 wrong Allowed answers.
- N4 PASS. Both audits match and the paired exit codes are 2 and 2.
- N5 PASS. The fix and proof commits contain the named files.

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
