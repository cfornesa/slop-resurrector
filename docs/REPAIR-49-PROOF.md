# Repair proof for #49

Pin `5fbf315afd4c1dca7607f6acefb95861ce3e1af5`. Final branch tip is `refs/heads/codex/repair-49-coverage`. The push verification reports the full object ID.

## Deliverables
The build changes the four scoped source files, adds the coverage checks and updates the FR-EXT-03 fixture in src/checkers/evidence-checks.ts. This record is the only new document.

## Functionalities
The parser accepts 262,144 bytes and 1,000 files. Size checks precede the count cut. Exported dead-code candidates remain indeterminate when files are missing. The CLI marks the five dependent rules and prints skipped names. Play displays those names in all modes. The tool version is 0.16.0.

## Data structures and algorithms
The checker receives the parsed-file count through the existing parsedFileCount argument to createFindings. It subtracts that count from the source-file count. The CLI stores the same difference in reducedCoverage.filesNotParsed. It appends the evidence sentence without changing message.text. The collector counts selected files after the size check. printSkippedFiles prints names in filesRead order.

## Testing
Gate 0 passed. The pin self audits gave 40/11/33 plain and 43/11/30 sample, with 9 lines excluded. npm ci reported 2 low and 2 critical vulnerabilities. No dependency changed.

Revision 1 replaced P7 with P7-R. The original comparison used different coverage conditions. The guard changes dead-code text under reduced coverage.

Revision 2 split R1 into R1a and R1b and amended R2. The raised size limit changes the size figure in skip reasons. The comparison allows only that figure change and the ruled guard change.

Revision 3 diagnosed the B1 failures. Generated files stood in OS temporary directories. The existing FR-EXT-03 fixture still used 131,073 bytes, so the new collector parsed it and the expected count failed. The diagnostic made no changes.

Revision 4 updates that fixture to 262,145 bytes at src/checkers/evidence-checks.ts:314. The fixture again tests a file one byte over the limit. The sweep found no other stale boundary. src/collectors/coverage-49.checks.ts:126 compares the old error text intentionally. Line 53 uses 100 files below both limits.

Revision 5 moves skipped-file printing into printSkippedFiles in src/cli.ts. The inline block made main a hotspot. The helper has 6 lines including its signature and closing brace. It has no concrete finding. main has no hotspot.

P1 size boundary, P2 count boundary, P3 size before count, P4 evidence sizes, P5 guard fires, P6 guard control, P7-R mark comparison, P8 full coverage, P9 CLI naming and P10 play naming and import passed in src/collectors/coverage-49.checks.ts. The check builds the pin from git archive and compares the same reduced-coverage fixture. R1a, R1b, R2 and R3 passed. FR-EXT-03 and bounded fingerprints passed.

R1b message pairs for concrete cycles are identical because the skip reason is absent.
- Pin and branch: Import cycle spans 2 files.
- Pin and branch: Call cycle spans 2 functions in 2 files.

SPG-CYCLE-IMPORT coverage message pair
Pin INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 8; files parsed: 6; files failed: 2; unresolved import edges: 0. Dependency state: JavaScript NO-PACKAGE-FILE; Python NO-PACKAGE-FILE. skipped.js: This source file is larger than 128 KiB. It was not parsed. skipped2.js: This source file is larger than 128 KiB. It was not parsed.
Branch INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 8; files parsed: 6; files failed: 2; unresolved import edges: 0. Dependency state: JavaScript NO-PACKAGE-FILE; Python NO-PACKAGE-FILE. skipped.js: This source file is larger than 256 KiB. It was not parsed. skipped2.js: This source file is larger than 256 KiB. It was not parsed.

SPG-CYCLE-CALL coverage message pair
Pin INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 8; files parsed: 6; files failed: 2; unresolved call relations: 0. Dependency state: JavaScript NO-PACKAGE-FILE; Python NO-PACKAGE-FILE. skipped.js: This source file is larger than 128 KiB. It was not parsed. skipped2.js: This source file is larger than 128 KiB. It was not parsed.
Branch INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 8; files parsed: 6; files failed: 2; unresolved call relations: 0. Dependency state: JavaScript NO-PACKAGE-FILE; Python NO-PACKAGE-FILE. skipped.js: This source file is larger than 256 KiB. It was not parsed. skipped2.js: This source file is larger than 256 KiB. It was not parsed.

B1 passed. The four documented test files plus the new check ran 89 tests, 88 passed, 0 failed and 1 skipped. T11 requires optional proof inputs. B2 npm run build passed. B3 all named proofs passed.

## Criteria and pass test
B4 contains only the four scoped source files, the named fixture widening, the new check and this record. No generated fixture or dependency file is included.

B5 R1. No new or removed concrete finding on a pin file. Existing hotspots retain their functions. Anonymous names move with source lines. The new main hotspot from the stopped build is absent. The helper has no finding.

B5 R2. Findings on the new check file follow in full. The same findings occur in both audits.
```json
{"ruleId":"QUAL-HOTSPOT","level":"warning","message":{"text":"Hotspot: anonymous-81-77 has 82 lines and 38 branch markers."},"locations":[{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":81,"endLine":162}}}],"properties":{"class":"QUALITY","lines":82,"lineThreshold":50,"branches":38,"branchThreshold":10,"evidence":"The stated thresholds are more than 50 lines or more than 10 branch markers. Measured 82 lines and 38 markers.","sourceLine":[{"file":"src/collectors/coverage-49.checks.ts","line":81,"text":"test(\"P7 marks, P8 full coverage, P9 CLI names, P10 play import and modes\", async () => {"}],"findingId":"F-0160"}}
```
```json
{"ruleId":"BUG-THROW-WITHOUT-HANDLER","level":"warning","message":{"text":"POTENTIAL: JSON.parse can throw and no handler is visible in this function."},"locations":[{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":97}}},{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":81,"endLine":162}}}],"properties":{"class":"POTENTIAL BUG","verdict":"POTENTIAL","evidence":"The local pattern set defines JSON.parse as throwing. No try/catch appears in src/collectors/coverage-49.checks.ts:81-162. Pattern: patterns/BUG-THROW-WITHOUT-HANDLER.md.","sourceLine":[{"file":"src/collectors/coverage-49.checks.ts","line":97,"text":"  const results = async (folder: string) => JSON.parse(await readFile(join(folder, \"findings.sarif\"), \"utf8\")).runs[0].results as Array<{ruleId:string; message:{text:string}; properties:Record<string,[cut]","cut":true},{"file":"src/collectors/coverage-49.checks.ts","line":81,"text":"test(\"P7 marks, P8 full coverage, P9 CLI names, P10 play import and modes\", async () => {"}],"findingId":"F-0161"}}
```
```json
{"ruleId":"BUG-THROW-WITHOUT-HANDLER","level":"warning","message":{"text":"POTENTIAL: JSON.parse can throw and no handler is visible in this function."},"locations":[{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":97}}},{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":97,"endLine":97}}}],"properties":{"class":"POTENTIAL BUG","verdict":"POTENTIAL","evidence":"The local pattern set defines JSON.parse as throwing. No try/catch appears in src/collectors/coverage-49.checks.ts:97-97. Pattern: patterns/BUG-THROW-WITHOUT-HANDLER.md.","sourceLine":[{"file":"src/collectors/coverage-49.checks.ts","line":97,"text":"  const results = async (folder: string) => JSON.parse(await readFile(join(folder, \"findings.sarif\"), \"utf8\")).runs[0].results as Array<{ruleId:string; message:{text:string}; properties:Record<string,[cut]","cut":true},{"file":"src/collectors/coverage-49.checks.ts","line":97,"text":"  const results = async (folder: string) => JSON.parse(await readFile(join(folder, \"findings.sarif\"), \"utf8\")).runs[0].results as Array<{ruleId:string; message:{text:string}; properties:Record<string,[cut]","cut":true}],"findingId":"F-0162"}}
```
```json
{"ruleId":"QUAL-HOTSPOT","level":"warning","message":{"text":"Hotspot: key has 4 lines and 12 branch markers."},"locations":[{"physicalLocation":{"artifactLocation":{"uri":"src/collectors/coverage-49.checks.ts"},"region":{"startLine":110,"endLine":113}}}],"properties":{"class":"QUALITY","lines":4,"lineThreshold":50,"branches":12,"branchThreshold":10,"evidence":"The stated thresholds are more than 50 lines or more than 10 branch markers. Measured 4 lines and 12 markers.","sourceLine":[{"file":"src/collectors/coverage-49.checks.ts","line":110,"text":"  const key = (f: typeof b[number]) => {"}],"findingId":"F-0163"}}
```

B5 R3. Metric changes follow. The new coverage check adds imports, functions and calls. The four source changes add parser selection, export recognition, marking and naming. The fixture widening changes one numeric expression.

plain audit metrics, pin to branch
- filesReadCount 52 to 53. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- metaPromptFileCount 256 to 264. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- verdictCounts {"FAIL": 11, "INDETERMINATE": 108, "PASS": 40} to {"FAIL": 11, "INDETERMINATE": 108, "PASS": 40}. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- spaghettiCoverage {"callRelationsResolved": 1230, "callRelationsUnresolved": 2827, "duplicateFilesMeasured": 51, "duplicateFunctionsMeasured": 1092, "filesFailed": 0, "filesInScope": 52, "filesParsed": 52, "importEdgesResolved": 165, "importEdgesUnresolved": 91, "parameterFunctionsMeasured": 1092, "parameterFunctionsWithoutCount": 0, "sharedStateVariablesMeasured": 48, "sharedStateVariablesWithoutWriterCoverage": 0, "writeRelationsUnresolved": 0} to {"callRelationsResolved": 1277, "callRelationsUnresolved": 2952, "duplicateFilesMeasured": 52, "duplicateFunctionsMeasured": 1125, "filesFailed": 0, "filesInScope": 53, "filesParsed": 53, "importEdgesResolved": 173, "importEdgesUnresolved": 97, "parameterFunctionsMeasured": 1125, "parameterFunctionsWithoutCount": 0, "sharedStateVariablesMeasured": 48, "sharedStateVariablesWithoutWriterCoverage": 0, "writeRelationsUnresolved": 0}. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- SARIF results 370 to 374. Cause: new check findings and changed metrics in the scoped source files.

sample audit metrics, pin to branch
- filesReadCount 52 to 53. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- metaPromptFileCount 256 to 264. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- verdictCounts {"FAIL": 11, "INDETERMINATE": 105, "PASS": 43} to {"FAIL": 11, "INDETERMINATE": 105, "PASS": 43}. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- spaghettiCoverage {"callRelationsResolved": 1230, "callRelationsUnresolved": 2827, "duplicateFilesMeasured": 51, "duplicateFunctionsMeasured": 1092, "filesFailed": 0, "filesInScope": 52, "filesParsed": 52, "importEdgesResolved": 165, "importEdgesUnresolved": 91, "parameterFunctionsMeasured": 1092, "parameterFunctionsWithoutCount": 0, "sharedStateVariablesMeasured": 48, "sharedStateVariablesWithoutWriterCoverage": 0, "writeRelationsUnresolved": 0} to {"callRelationsResolved": 1277, "callRelationsUnresolved": 2952, "duplicateFilesMeasured": 52, "duplicateFunctionsMeasured": 1125, "filesFailed": 0, "filesInScope": 53, "filesParsed": 53, "importEdgesResolved": 173, "importEdgesUnresolved": 97, "parameterFunctionsMeasured": 1125, "parameterFunctionsWithoutCount": 0, "sharedStateVariablesMeasured": 48, "sharedStateVariablesWithoutWriterCoverage": 0, "writeRelationsUnresolved": 0}. Cause: src/collectors/coverage-49.checks.ts and scoped source changes in src/collectors/tree-sitter.ts, src/checkers/findings.ts, src/cli.ts and src/play/campaign.ts.
- SARIF results 367 to 371. Cause: new check findings and changed metrics in the scoped source files.

Other changed metric messages on existing files are listed below. Each pair reflects the named file, except global counts, which include the new check.

Pin changed messages
- BUG-CALL-SIGNATURE-MISMATCH src/checkers/intent.checks.ts (1) INDETERMINATE: 556 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none). Cause: src/checkers/intent.checks.ts and the scoped source changes.
- QUAL-HOTSPOT src/checkers/findings.ts (1) Hotspot: createFindings has 160 lines and 208 branch markers. Cause: src/checkers/findings.ts and the scoped source changes.
- QUAL-DEAD-CODE src/checkers/intent.checks.ts (1) INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 173 relations name filter. Cause: src/checkers/intent.checks.ts and the scoped source changes.
- QUAL-HOTSPOT src/cli.ts (1) Hotspot: runAudit has 134 lines and 79 branch markers. Cause: src/cli.ts and the scoped source changes.
- QUAL-HOTSPOT src/cli.ts (1) Hotspot: anonymous-403-42 has 9 lines and 15 branch markers. Cause: src/cli.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: collectTreeSitter has 168 lines and 483 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-1466 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-1800 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-1835 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-565 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-899 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-184-934 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-239-219 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-260-115 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-260-224 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-260-46 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-293-18 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- INTENT-FAIL SRS.md (1) FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 5236 pseudocode lines were checked for source-only construct words. Cause: SRS.md and the scoped source changes.
- SPG-CYCLE-IMPORT  (1) INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 52; files parsed: 52; files failed: 0; unresolved import edges: 91. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Bare specifier node:fs/promises is a library. Bare specifier node:path is a library. Bare specifier node:url is a library. Cause: src/collectors/coverage-49.checks.ts and the scoped source changes.
- SPG-CYCLE-CALL  (1) INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 52; files parsed: 52; files failed: 0; unresolved call relations: 2827. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. receiver type is not known The imported call target test is not resolved. The imported call target pathToFileURL is not resolved. Cause: src/collectors/coverage-49.checks.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/checkers/findings.ts (1) createFindings has 160 lines; the limit is 100. Cause: src/checkers/findings.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/cli.ts (1) runAudit has 134 lines; the limit is 100. Cause: src/cli.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/collectors/tree-sitter.ts (1) collectTreeSitter has 168 lines; the limit is 100. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- INTENT-FAIL SRS.md (1) FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 52, parsed 52, failed 0; import edges resolved 165, unresolved 91; call relations resolved 1230, unresolved 2827; functions measured for parameter counts 1092, functions measured for duplicates 1092, files scanned for duplicates 51" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched. Cause: SRS.md and the scoped source changes.

Branch changed messages
- BUG-CALL-SIGNATURE-MISMATCH src/checkers/intent.checks.ts (1) INDETERMINATE: 590 calls target library code and were not checked. Dependency state: JavaScript INSTALLED (8/8; package package.json; lock package-lock.json); Python NO-PACKAGE-FILE (0/0; package none; lock none). Cause: src/checkers/intent.checks.ts and the scoped source changes.
- QUAL-HOTSPOT src/checkers/findings.ts (1) Hotspot: createFindings has 161 lines and 210 branch markers. Cause: src/checkers/findings.ts and the scoped source changes.
- QUAL-DEAD-CODE src/checkers/intent.checks.ts (1) INDETERMINATE: closure-stored anonymous-107-73 is stored in filter. Code that reads it by name is not typed. 177 relations name filter. Cause: src/checkers/intent.checks.ts and the scoped source changes.
- QUAL-HOTSPOT src/cli.ts (1) Hotspot: runAudit has 145 lines and 87 branch markers. Cause: src/cli.ts and the scoped source changes.
- QUAL-HOTSPOT src/cli.ts (1) Hotspot: anonymous-414-42 has 9 lines and 15 branch markers. Cause: src/cli.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: collectTreeSitter has 170 lines and 483 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-1466 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-1800 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-1835 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-565 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-899 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-186-934 has 1 lines and 23 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-241-219 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-262-115 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-262-224 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-262-46 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- QUAL-HOTSPOT src/collectors/tree-sitter.ts (1) Hotspot: anonymous-295-18 has 1 lines and 12 branch markers. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- INTENT-FAIL SRS.md (1) FAIL: FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.) Evidence: 5410 pseudocode lines were checked for source-only construct words. Cause: SRS.md and the scoped source changes.
- SPG-CYCLE-IMPORT  (1) INDETERMINATE: SPG-CYCLE-IMPORT has reduced coverage. Files in scope: 53; files parsed: 53; files failed: 0; unresolved import edges: 97. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. Bare specifier node:fs/promises is a library. Bare specifier node:path is a library. Bare specifier node:url is a library. Cause: src/collectors/coverage-49.checks.ts and the scoped source changes.
- SPG-CYCLE-CALL  (1) INDETERMINATE: SPG-CYCLE-CALL has reduced coverage. Files in scope: 53; files parsed: 53; files failed: 0; unresolved call relations: 2952. Dependency state: JavaScript INSTALLED; Python NO-PACKAGE-FILE. receiver type is not known The imported call target test is not resolved. The imported call target pathToFileURL is not resolved. Cause: src/collectors/coverage-49.checks.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/checkers/findings.ts (1) createFindings has 161 lines; the limit is 100. Cause: src/checkers/findings.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/cli.ts (1) runAudit has 145 lines; the limit is 100. Cause: src/cli.ts and the scoped source changes.
- SPG-VERBOSE-LENGTH src/collectors/tree-sitter.ts (1) collectTreeSitter has 170 lines; the limit is 100. Cause: src/collectors/tree-sitter.ts and the scoped source changes.
- INTENT-FAIL SRS.md (1) FAIL: NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark. Evidence: The sentence "Spaghetti coverage: files in scope 53, parsed 53, failed 0; import edges resolved 173, unresolved 97; call relations resolved 1277, unresolved 2952; functions measured for parameter counts 1125, functions measured for duplicates 1125, files scanned for duplicates 52" has 38 words. This check searches report.html only. Command line text, prompt files, and the verification file are not searched. Cause: SRS.md and the scoped source changes.

B5 R4. All 84 intent verdicts match by ID in each audit. Plain 40 PASS, 11 FAIL, 33 INDETERMINATE. Sample 43 PASS, 11 FAIL, 30 INDETERMINATE. Both exclude 9 lines.

B6 contains the five parts, the parsedFileCount channel, the audit comparisons and the final branch reference. The verified commit object ID is reported with the push result.
