# Coverage probe for issue #49

Issue: #49. Parse limits skip the audited repo's main file and files past the first 100, and findings do not carry that gap.
Probe pin: main at `3cbd7b4764dd260acb9df81aed05e893ea987d2b`. Tool version 0.15.0. Probe date: 2026-12-24.
This lane builds nothing and repairs nothing. It recommends no remedy.

Units: 1 MB is 1,000,000 bytes. 1 KiB is 1,024 bytes. Each size gives its exact byte count.

A statement marked **Measured** names an observed result. A statement marked **Code reading** comes from the source and was not run. A statement marked **Prediction** was neither run nor proved.

## 0. State at the pin

**Measured.** A plain self audit (`node dist/cli.js audit --repo <clone> --intent SRS.md --out <scratch>`) reads 40 PASS, 11 FAIL and 33 INDETERMINATE of 84 statements, with 9 lines excluded and 51 decided. `npm run build` passes. `npm ci` reported 2 vulnerabilities (1 low, 1 critical). No dependency changed. `src/collectors/tree-sitter.ts:14-15` holds `MAX_SOURCE_BYTES = 128 * 1024` (131,072 bytes, 0.131 MB) and `MAX_FILES_PER_RUN = 100`.

The collectors `jscpd`, `opengrep` and `scip-typescript` are not installed on this machine. Each probe audit records them as absent.

### Where the brief and the code differ

| # | Difference | Section |
|---|---|---|
| 1 | A cross-file read of a variable makes no `reads` relation. | 4, R3 section |
| 2 | The link from #49 to the `improvementSystemPrompt` finding does not hold. | R3 section |
| 3 | A name declared in a skipped file cannot draw a finding. The false positive needs the opposite direction. | 1 |
| 4 | The header of `report.html` already names every skipped file. | 3 |
| 5 | The CLI prints no collector status line. | 3 |
| 6 | The evidence clone's folder is `my-own-making`, not the repo name. | 5 |

## 1. The two limits, re-probed

Both limits behave as recorded. Each fixture ran through the full audit.

| Limit | Function and lines (`src/collectors/tree-sitter.ts`) | Condition | Error text |
|---|---|---|---|
| Size | `collectTreeSitter`, line 138 | size `>` 131,072 bytes | `<file>: This source file is larger than 128 KiB. It was not parsed.` |
| Count | `collectTreeSitter`, lines 132 and 135 | position after 100 in parse order | `<file>: This file is beyond the 100-file parser limit. It was not parsed.` |

A file of exactly 131,072 bytes is parsed. A file skipped for size still uses one of the 100 places, because line 135 takes the first 100 before line 138 checks the size.

### Fixtures

The large file holds its declarations and then comment lines. Direction one declares `bigFn` and `bigVar` in the large or late file, and a small file imports and reads them. Direction two declares these names in a small file, `lib.js`, and only the large or late file reads them:

```js
export function libFn() { return 1; }
function laterDefault() { return 2; }
export default laterDefault;
export class Box { open() { return 3; } }
export const libVar = 4;
```

### Size limit (Measured)

| Fixture | Large file, bytes (MB) | Parsed of read | Error |
|---|---|---|---|
| `size-d1-under` | 131,071 (0.131) | 2 of 2 | none |
| `size-d1-exact` | 131,072 (0.131) | 2 of 2 | none |
| `size-d1-over` | 131,073 (0.131) | 1 of 2 | `big.js: ... larger than 128 KiB ...` |
| `size-d2-under` | 131,071 (0.131) | 2 of 2 | none |
| `size-d2-exact` | 131,072 (0.131) | 2 of 2 | none |
| `size-d2-over` | 131,073 (0.131) | 1 of 2 | `user.js: ... larger than 128 KiB ...` |

The small files are 96 bytes (`reader.js`) and 172 bytes (`lib.js`).

### File limit (Measured)

The fixtures hold filler files `src/a000.js` and up, then `src/lib.js` or `src/reader.js`, then `src/z.js`. `z.js` is last in parse order.

| Fixture | Files read | `z.js` position | Parsed | Error |
|---|---|---|---|---|
| `count-d1-in` | 100 | 100 | 100 | none |
| `count-d1-past` | 101 | 101 | 100 | `src/z.js: ... beyond the 100-file parser limit ...` |
| `count-d2-in` | 100 | 100 | 100 | none |
| `count-d2-past` | 101 | 101 | 100 | `src/z.js: ... beyond the 100-file parser limit ...` |

### Outcomes (Measured, the same for both limits)

Direction one, name declared in the skipped file:

- No finding names `bigFn` or `bigVar`. The names have no symbol.
- When the file is parsed, `bigVar` draws `QUAL-UNUSED-VARIABLE`, although the second file reads it. The skip removes that finding.
- The reader's own finding changes from LIKELY dead code to INDETERMINATE (`1 files were not parsed`).

Direction two, name declared in a parsed file and read only in the skipped file:

| Name | All files parsed | Reader skipped |
|---|---|---|
| `libFn` (exported on its declaration line) | no finding | INDETERMINATE dead code. Text says `1 files were not parsed`. |
| `laterDefault` (exported by a later `export default`) | no finding | **LIKELY dead code. This is false.** |
| `Box.open` (method) | INDETERMINATE (receiver not known) | INDETERMINATE (receiver not known and file not parsed) |
| `libVar` (variable) | `QUAL-UNUSED-VARIABLE` | `QUAL-UNUSED-VARIABLE`, no change |

## 2. Parse order and other caps

**Code reading.** `listSourceFiles` (`src/cli.ts:268-281`) lists `.js .jsx .mjs .cjs .ts .tsx .mts .cts .py` files. It does not enter `.git`, `node_modules`, `dist`, `runs`, `.venv` or `venv`. `collectTreeSitter` (`src/collectors/tree-sitter.ts:130-131`) sorts the list by class, then by `localeCompare` on the relative path:

| Class | Rule |
|---|---|
| 0 | The first path segment is `src`, `apps` or `packages`. |
| 1 | All other files. |
| 2 | Any segment is `migration-data`, `vendor`, `dist`, `build`, `coverage` or `.next`, or starts with `.phase`. |

Class 2 is tested first. The segments include the file name. A `dist` directory never reaches the sort, because `listSourceFiles` does not enter it.

The order is the same for the same file list and the same locale. **Measured:** `localeCompare` follows the locale of the process. `LC_ALL=sv_SE.UTF-8` sorts `ä.js` after `z.js`. `LC_ALL=en_US.UTF-8` and `C` sort it before `B.js`. A repo with non-ASCII paths can thus parse a different set on a different machine.

Past position 100 are the last files of the lowest priority. Class 2 files come last. Then come the late names of class 1. In the evidence clone there is no class 2 file, and the file past position 100 is in `tests/`. When `src`, `apps` and `packages` hold 100 files or more, every other file is skipped.

### Other limits in the source

A search of `src/` found these. Only the first two skip source files from parsing.

| Limit | Where | Effect |
|---|---|---|
| 131,072 bytes per file | `collectors/tree-sitter.ts:14,138` | File not parsed |
| 100 files per run | `collectors/tree-sitter.ts:15,132,135` | File not parsed |
| 120,000 ms and 20 MiB of output per tool | `collectors/subprocess.ts:11` | Subprocess collector fails |
| First 3 parse errors and first 3 reasons | `checkers/spaghetti.ts:164,168` | Skipped names cut from cycle coverage findings |
| First 4 test file names | `checkers/intent.ts:125` | Display only |
| First 5 places of a repeated run | `checkers/duplicate-share.ts:81` | Display only |
| 200 characters per quoted line | `evidence/source-lines.ts:11` | Display only |

The other readers of source files hold no size or count limit: `checkers/findings.ts:91-94`, `checkers/intent.ts` (`evaluateIntent`) and `play/import.ts:62-72` read every listed file, skipped files included. `jscpd` runs with no size option (`collectors/subprocess.ts:27`). Its own default limits were not checked, because it is not installed.

## 3. Where the skip facts land

The collector returns `errors` (`collectors/tree-sitter.ts:132,138,294`). `runAudit` (`src/cli.ts`) sends it to these places:

- `run.collectors` at line 316, written to `run.json` at lines 337, 397 and 401.
- `reportData.failedFiles = errors.length` at line 339, then `writeReport` at lines 340, 373 and 398. The count is the number of errors, so a duplicate-symbol error also counts.
- `checkSpaghetti(..., extracted.errors, ...)` at line 344.

`createFindings` does not receive the errors. It receives `filesParsed` (line 295) and computes `unparsedFiles` (`checkers/findings.ts:105-106`).

Verdict key: **NAMES** (skipped file names appear), **COUNT** (only a count or status), **NOTHING**.

All rows are **Measured** on a fixture of 150 files with 51 skipped (50 past the count limit, 1 over the size limit), except where marked.

| Surface | Function and file | Verdict | Exact text or field |
|---|---|---|---|
| CLI output | `main`, `cli.ts:424-428` | NOTHING | `Audit run written to <folder>.` and exit code 2 |
| `run.json` | `runAudit`, `cli.ts:314-316` | NAMES, all | `collectors[name="tree-sitter"].errors`, `status: "failed"`, `filesParsed` |
| `report.html` header | `writeReport`, `render/report.ts:365,372` | NAMES, all | see below |
| `report.html` findings | `render/report.ts:331-350` | COUNT on some findings; NAMES, 3 only, on two cycle findings | finding message and evidence |
| `findings.sarif` | `createFindings`, `checkSpaghetti` | COUNT on some results; NAMES, 3 only, on `SPG-CYCLE-IMPORT` and `SPG-CYCLE-CALL` coverage results | `message.text`, `properties.evidence`, `properties.N` or `unparsedFiles`. No run-level field. |
| `graph.db` | `createGraphStore`, `graph/store.ts` | COUNT; NAMES, 3 only | `findings.evidence`; `relations.reason` (import specifier, see below) |
| `relations.json` | `cli.ts:298` | NOTHING, unless a parsed file imports a skipped file | `Relative target ./big.js was not parsed.` (fixture `size-d1-over`) |
| `symbols.json`, `pseudocode.json`, `intent.json`, `gap-table.json`, `suggestions.json` | `cli.ts:297-300,386-388` | NOTHING | none |
| `prompts/<tool>/<id>.txt` | `writeMetaPrompts`, `adapters/meta-prompts.ts` | NOTHING | none. A prompt is written only for FAIL or POTENTIAL. |
| Verification sample files | `adapters/verification-file.ts` | COUNT at most (**Code reading**; not generated, needs 3 run folders) | finding text only; `errors` is not read |
| MCP tools | `mcp.ts`, `interfaces/run-data.ts` | same as the file each tool reads (**Code reading**) | `run_audit` returns the folder only |
| Play state `events.jsonl` | `readRun`, `play/import.ts:32-33,96` | NAMES, all | `failedFiles` |
| Play screens (`import`, `next`, `show`, `status`) | `coverage`, `play/campaign.ts:63-69` | COUNT | `Files read: 150. Files parsed: 99. Files failed: 51.` and `Collector tree-sitter: failed. Coverage is reduced.` |

### The first screen of the report

**Measured**, from the generated `report.html` of `size-d2-over`:

> `Coverage` / `Files in scope: 2. Files parsed: 1. Files failed: 1. Relative imports to unparsed files: 0.`
>
> `tree-sitter: failed — user.js: This source file is larger than 128 KiB. It was not parsed.`

From `count-d2-past`: `tree-sitter: failed — src/z.js: This file is beyond the 100-file parser limit. It was not parsed.`

**Every skipped file is named.** Line 365 joins the whole error list with a space. It does not cut, count or drop names. In the 150-file fixture the one list item holds all 51 names in 4,048 characters. It is one long paragraph, under the verdict counts.

### The CLI and the words "coverage is reduced"

The CLI output has no collector status line. Exit code 2 does not signal a skip: every fixture on this machine exited 2, also with no skip, because three collectors are absent (`cli.ts:428`). `DESIGN.md:96` gives exit code 2 this meaning: a collector failed and coverage is reduced.

The words live here:

- `play/campaign.ts:68`: `Coverage is reduced.` This is the only literal form on a reader screen.
- `checkers/spaghetti.ts:142,165,192,213`: `INDETERMINATE: <rule> has reduced coverage.` These are findings, not a run-level line.
- `SRS.md:124` (NFR-06) requires it: the run record states the failure and scope, and the report shows reduced coverage.

The audit's run-level outputs do not use the words. `report.html` shows `Files failed: N` and `tree-sitter: failed`. The issue text says the run-level output stated reduced coverage. That is true in substance for `report.html` and `run.json`, and not true as words or for the CLI.

### Findings and the gap

The issue text says individual findings did not carry the gap. That is partly true. **Measured and code reading** (`checkers/findings.ts:115-183`):

- These INDETERMINATE dead-code findings carry `N files were not parsed` in their text: closures, constructors, methods, exported functions.
- A LIKELY dead-code finding carries `N: <count>` and `across <count> parsed files` in evidence only. The message does not.
- `QUAL-UNUSED-VARIABLE` carries only `across <count> parsed files`.
- No finding names a skipped file, except the two cycle coverage findings (3 names).

## 4. Rules that depend on coverage

| Rule | Lines that read the whole-repo set | False positive from a skip | Missed finding from a skip |
|---|---|---|---|
| `QUAL-DEAD-CODE` | `checkers/findings.ts:98-106,115-182` | **Yes (Measured):** LIKELY for a function not exported on its declaration line and called only from a skipped file (`laterDefault`) | Yes: no symbols in the skipped file |
| `BUG-CALL-SIGNATURE-MISMATCH` | `checkers/findings.ts:107-114,227-243` | No (**Code reading**) | Yes (**Measured**, fixture `miss-over`: the POTENTIAL finding of `miss-under` is gone). The library call count is also low. |
| `SPG-CYCLE-IMPORT`, `SPG-CYCLE-CALL` | `checkers/spaghetti.ts:97-111,147-157` | No | Yes (**Measured**, `miss-over`: both cycles become INDETERMINATE coverage findings) |
| `SPG-VERBOSE-DUPLICATE` | `checkers/spaghetti.ts:98,114` | No (**Code reading**) | Yes: a copy in a skipped file does not raise the share |

`QUAL-UNUSED-VARIABLE` reads the whole relation set (`findings.ts:104,183`), but a skipped file cannot give it a false positive. The collector records a variable read only inside the file that declares the variable (`collectors/tree-sitter.ts:279-281`: an imported name gives no symbol, so no relation). A skip only removes the findings of the skipped file.

`QUAL-HOTSPOT`, `BUG-NULL-USE`, `BUG-RESOURCE-NOT-CLOSED`, `BUG-THROW-WITHOUT-HANDLER`, `SPG-VERBOSE-LENGTH`, `SPG-VERBOSE-BRANCHES`, `SPG-VERBOSE-NESTING`, `SPG-PARAMS` and `SPG-SHARED-STATE` read one file at a time for each finding: a skip only misses findings in the skipped file. `QUAL-DUPLICATES` comes from `jscpd`, not from the tree-sitter parse. Intent checks read every listed file.

`play/import.ts:62-72` searches every listed file, skipped files too, for each QUALITY item's name. **Measured:** the play item for `laterDefault` lists `user.js:2` under `Text matches before you confirm`.

## Fact for #46: `improvementSystemPrompt`

This section does not change the scope of #49 and rules nothing in #46.

**Measured.** `src/lib.js` holds `export const improvementSystemPrompt = ...`. `src/z.js` imports it and passes it to a call.

| Fixture | Files | `z.js` | Finding on `improvementSystemPrompt` |
|---|---|---|---|
| `prompt-both` | 2 | parsed | `QUAL-UNUSED-VARIABLE` |
| `prompt-past` | 101 | position 101, skipped | `QUAL-UNUSED-VARIABLE` |

**Parsing the second file does not clear the finding.** The link from #49 to this false finding, which the issue states as LIKELY, does not hold. The cause is that an imported variable's use is not recorded (`collectors/tree-sitter.ts:279-281`).

In the evidence clone the name is declared in `src/project-improvement.js:30`, and `src/server.js` and three test files import it (**Measured** by text search).

What remains of #49 without that link: the two limits, and the question of carrying the gap to findings and screens. The `laterDefault` case shows that a skip can cause a false finding. No false finding in the #49 evidence audit is proved to come from a skip.

## 5. The evidence clone

**Measured**, read only. Folder `~/slop-resurrector-test/my-own-making`, origin `cfornesa/founder-problem-discovery`, at `8b0660aa7b864df9e8f65310be0b29465ef5f2d9`. No audit and no subprocess tool ran on it. A scratch script listed the files with the rules of section 2 and read their sizes.

| Fact | Value |
|---|---|
| Parseable files | 101 (class 0: 20; class 1: 81; class 2: 0) |
| By folder | `src` 20, `public` 6, `scripts` 4, `tests` 71 |
| `src/server.js` | 160,952 bytes (0.161 MB), position 16, over the size limit |
| Past position 100 | `tests/x3-photo-metadata.mjs`, position 101. The issue's name is correct. |
| Next largest | `public/app.js`, 125,504 bytes (0.126 MB), 5,568 bytes under the limit |

The stored records of two earlier 0.14.0 audits (`run1`, `run2`) show 101 read, 99 parsed, and these two errors.

## 6. Price: raise the limits

Every figure in this section is a **measurement on this machine**, except where marked. The change lives in a scratch copy of `dist/`, not in the branch.

Machine: Apple M1, 8 cores, 17,179,869,184 bytes of memory, macOS 27.2.1, Node v24.15.0.

### Method and commands

In the scratch copy, the two constants read environment variables:

```js
const MAX_SOURCE_BYTES = Number(process.env.PROBE_MAX_BYTES ?? 131072);
const MAX_FILES_PER_RUN = Number(process.env.PROBE_MAX_FILES ?? 100);
```

- Collector only: `PROBE_MAX_BYTES=<b> PROBE_MAX_FILES=<n> node collect.mjs <folder>`. `collect.mjs` calls `collectTreeSitter` on every `.js` file and reports the elapsed time.
- Full audit: `node dist/cli.js audit --repo <folder> --out <out>` with the same variables.
- A driver ran one command at a time, took peak resident memory from `wait4`, and stopped a run at 600 s.

Size fixtures hold `function f<i>(a) { return a + <i>; }` lines and one final comment line. Each is one file. The count fixture holds 1,000 files under `src/`, 124,957 bytes in total (0.125 MB). Each file has two functions and imports the file before it.

### Size limit

"Collector time" includes the parse and the symbol and relation passes.

| File, bytes (MB) | Functions | Limit, bytes | Collector time | Peak memory | Full audit time |
|---|---|---|---|---|---|
| 131,071 (0.131) | 3,417 | 131,072 (pin) | 31.4 s | 812 MB | 27.2 s |
| 262,143 (0.262) | 6,778 | 262,144 | 137.2 s | 864 MB | 108.2 s |
| 524,287 (0.524) | 13,329 | 524,288 | 464.5 s | 806 MB | not run |
| 1,048,575 (1.049) | 26,116 | 1,048,576 | **NOT FINISHED at 600 s** | 1,020 MB at stop | not run |

A 1,048,576-byte (1.049 MB) file under limits of 131,072, 262,144 and 524,288 bytes is skipped: 0 files parsed, 1 error, about 5 ms, 53 MB.

Each size figure is one run.

**The parse is not the cost.** `parser.parse` alone, on the same files:

| File size, bytes | 131,071 | 262,143 | 524,287 | 1,048,575 | 1,048,576 |
|---|---|---|---|---|---|
| Parse time | 66 ms | 51 ms | 101 ms | 168 ms | 164 ms |

The cost is in the collector's lookups. A CPU profile of the 131,071-byte run shows 47% of time under `descendants` and 22% under `resolveName`. Two causes:

- `collectors/tree-sitter.ts:214` walks the whole syntax tree once for each symbol. **Measured:** a scratch copy that walks once reads the 131,071-byte file in 10.9 s, the 262,143-byte file in 43.6 s and the 524,287-byte file in 195.6 s. It is still more than linear.
- `resolveName` filters every declaration of a name. Each generated function has a parameter `a`, which is a hard case. **Measured:** with a different parameter name in each function (2,883 functions, 131,071 bytes), the pin code takes 13.1 s, and the scratch copy 3.0 s.

These generated files are denser in functions than ordinary source. The figures are a hard case, not a typical one.

### File limit

Size limit 131,072 bytes for each run. The count fixture has 1,000 files.

| File limit | Files parsed | Collector time, 3 runs | Peak memory, collector | Full audit time | Peak memory, audit |
|---|---|---|---|---|---|
| 100 (pin) | 100 | 240, 97, 100 ms | 656 to 670 MB | 1.43 s | 742 MB |
| 250 | 250 | 204, 212, 163 ms | 679 to 682 MB | 1.25 s | 824 MB |
| 500 | 500 | 402, 248, 289 ms | 675 to 684 MB | 1.36 s | 932 MB |
| 1000 | 1000 | 476, 401, 524 ms | 653 to 697 MB | 1.99 s | 815 MB |

The full audit ran without `jscpd`, `opengrep` and `scip-typescript`. Their cost is not measured.

### The evidence files

The smallest pair that parses both is **160,952 bytes (0.161 MB) and 101 files**. The nearest measured tiers are 262,144 bytes (0.262 MB) and 250 files.

**Measured** on a scratch copy of the clone's 101 source files (read from the clone, collector only, no audit, no subprocess):

| Limits | Parsed | Collector time | Peak memory |
|---|---|---|---|
| 131,072 B, 100 files (pin) | 99 of 101 | 6.7 s | 743 MB |
| 160,952 B, 101 files | 101 of 101 | 10.7 s | 747 MB |
| 262,144 B, 250 files | 101 of 101 | 10.9 s | 749 MB |
| 262,144 B, 250 files, one-walk scratch copy | 101 of 101 | 3.7 s | not recorded |

The one-walk copy gave the same symbol count (6,357) and relation count (28,892). Its output was not compared record by record.

### Risk a raised limit leaves open

- A file above the new size limit, or past the new count, is still skipped, with the same gap in findings.
- Time grows faster than file size. A dense file near a 262,144-byte limit took more than 2 minutes.
- `public/app.js` in the evidence clone is 5,568 bytes under the current size limit. A limit set just above `src/server.js` leaves little room for it to grow.
- The pin already takes 31 s on a dense file just under its own limit.

### What a build touches

`collectors/tree-sitter.ts` lines 14, 15 and 138 (the text `128 KiB` is written out in line 138), and the two assumption sentences in `cli.ts:328-329`. Changing line 214 is a separate change. This repo's self audit parses all 52 of its files at the pin, so a raise changes no file in its parsed set.

## 7. Price: carry the gap

Sizes in this section are **predictions**.

**(a) Name each skipped file on the reader's first screen.**

| Surface | State now | File and function a build touches |
|---|---|---|
| `report.html` header | Already names every file | none needed; `render/report.ts:365` if a list is wanted |
| CLI output | Nothing | `cli.ts`, `main`, lines 424-428 |
| Play screens | Count only | `play/campaign.ts`, `coverage`, lines 63-69. `failedFiles` is already in the state. |

**(b) Mark each finding of a coverage-dependent rule.** The smallest form that keeps the output shapes:

- Add one property, `reducedCoverage: { filesNotParsed: N }`, to each result of the section 4 rules.
- Add one sentence to `properties.evidence`: `N files were not parsed.`
- Do this in one pass in `runAudit` (`cli.ts`), after line 353 and before the writes at lines 372-373.

Do not change `message.text`. **Code reading:** play builds each item's match key from the message (`play/import.ts:46`), so a changed message would show old findings as resolved and new ones as added. Do not use the name `coverage`: `play/import.ts:47` and the reports treat it as a run-level coverage result.

Where the evidence sentence then appears with no other change: `findings.sarif`, `report.html` (line 335), `graph.db` (`cli.ts:410`), prompt files (`adapters/meta-prompts.ts:25`), and the play card in hard mode (`play/campaign.ts`, `card`, line with `Evidence:`).

**Does play read the marked output with no change of its own?** It reads it without error: `play/import.ts:34-80` copies only named fields, so it ignores the new property. It does **not** show the mark in easy or medium mode. To show it there, a build also touches `play/import.ts` (lines 73-80), `play/types.ts` (`Item`) and `play/campaign.ts` (`card`).

Intent results are not in the section 4 list and get no mark.

Rough size: 4 to 7 source files, about 40 to 80 changed lines, plus checks. It does not remove any false finding. `laterDefault` stays LIKELY, with a mark.

## 8. Price: parse in parts

**The parser does not need parts.** **Measured:** `parser.parse` reads a 1,048,576-byte file in 164 ms with no syntax error. The 131,072-byte limit is a constant in this tool, not a limit of the parser.

**Code reading.** `web-tree-sitter` 0.20.8 is loaded in `collectors/tree-sitter.ts:129,139`. The whole file is passed as one string (line 140). The library also accepts an input callback and `includedRanges`. The collector uses neither.

**Measured** at a part boundary: a small file with one function was cut inside that function. Both halves have syntax errors, and neither half has a `function_declaration` node. The whole file has no error.

The collector does not check for syntax errors (no `hasError` in the source), so a bad cut would lose symbols with no error text.

**Code reading.** A build of parts would also need to join these, each of which now assumes one tree for one file:

- symbol ids and line numbers (line 177), which need an offset for each part;
- the file table `byFile` (line 189), keyed by file name;
- declarations and scopes, found by walking parents in one tree (lines 212-239);
- export and import tables for each unit (lines 183-185).

**Prediction.** Cuts would need to fall between top-level statements, which needs a first parse of the whole file. That parse removes the reason for parts. The work is large: a few hundred changed lines in the collector, with new fixtures for each boundary case. Parts would lower the cost of the per-symbol walk for each part, but a change to the lookups does that without cuts. Parts do not change the file count limit.

## 9. Remedy facts

Sizes and risks are **predictions**, unless a section above gives the measurement.

| Remedy | Files it touches | Rough size | Risk it leaves open | Fixtures a build needs |
|---|---|---|---|---|
| Raise | `collectors/tree-sitter.ts`, `cli.ts` | Under 10 lines. The lookup change is about 5 more. | Skips above the new limits; long run time on dense files; no mark on findings | Section 1 boundary pairs at the new values; a time bound on a dense file; the evidence sizes |
| Carry | `cli.ts`, `play/campaign.ts`; for all play modes also `play/import.ts`, `play/types.ts` | About 40 to 80 lines | `src/server.js` is still unread; the false LIKELY finding stays, with a mark | Section 1 direction-two fixtures; each surface of section 3; a play import of two runs that shows the match keys do not change |
| Parts | `collectors/tree-sitter.ts`, mostly the two passes | A few hundred lines | Boundary errors with no error text; the file count limit stays | A cut through each construct, compared with the whole-file result |
| Raise plus carry | both rows above | About 50 to 90 lines | Skips above the new limits, now marked; long run time on dense files | both rows above |

## Open questions

1. Should a LIKELY dead-code finding become INDETERMINATE when a file is not parsed? `checkers/findings.ts:171-177` does this for exported functions only, and only when the export is on the declaration line. No remedy above includes this change. (Ruled: see section 10.)
2. Should `QUAL-UNUSED-VARIABLE` carry the mark? A skip gives it no false positive (section 4). (Ruled: see section 10.)
3. Imported variable reads are not recorded. #46 or another issue must hold this fact. (Ruled: see section 10.)
4. Should the per-symbol walk at `collectors/tree-sitter.ts:214` be changed before or with a raise? (Ruled: see section 10.)
5. What limit values? Should a run be able to set them? (Ruled: see section 10.)
6. Must the mark show in play easy and medium modes? (Ruled: see section 10.)
7. Should the CLI print the skipped files? Should a skip have its own exit signal, apart from an absent collector? (Ruled: see section 10.)
8. The two cycle coverage findings name at most 3 skipped files. Is that enough? (Ruled: see section 10.)
9. Should a file skipped for size still use one of the file places? (Ruled: see section 10.)
10. Parse order depends on the process locale. Is that acceptable under NFR-02?
11. A file with syntax errors is counted as parsed, with no record. Is that in scope?
12. The issue text states the `improvementSystemPrompt` link as LIKELY, and says findings did not carry the gap. Sections 3 and "Fact for #46" differ. A correction is Muse's work.

## 10. Ruling record

Ruled by the owner on Dec 24, 2026, in the Slice R chat, on this probe's record. The remedy is raise + carry + guard, in one build. The build raises the tool version to 0.16.0.

Raise. The size limit goes to 262,144 bytes (256 KiB, 0.262 MB). The file limit goes to 1,000. Both are fixed values in the code, not run settings (question 5). The size check runs before the count cut, so a file skipped for size no longer uses one of the file places (question 9).

Carry. Findings of the coverage-dependent rules in section 4 carry the mark priced in section 7: one reducedCoverage property holding the count of files not parsed, and one sentence added to properties.evidence, 'N files were not parsed.' The message text does not change, and the property is not named coverage. The play screens name the skipped files in all modes, easy and medium included (question 6). The CLI names the skipped files at the end of a run (question 7, first part). No new exit signal is added for a skip (question 7, second part). The unused-variable rule QUAL-UNUSED-VARIABLE gets no mark, because a skip gives it no false positive (question 2). The two cycle findings keep their at-most-3-names form; the report header names all skipped files (question 8).

Guard. An exported symbol reads INDETERMINATE, not LIKELY, for dead code when any file in the audited repo was not parsed, in every export form, including a later export default (question 1). This extends the guard that checkers/findings.ts already holds for the declaration-line export form, and it removes the false finding form proven in section 1.

Not in this build. The one-walk lookup change at collectors/tree-sitter.ts:214 becomes its own issue after Slice R, with a record-by-record comparison as its proof (question 4). The imported-variable-reads fact is carried into #46 (question 3). The locale-dependent parse order (question 10) and the syntax-error record (question 11) stay parked as later issues. Question 12 is settled outside this document: Muse posted the correction on issue #49 as comment 8057754284.

Order of work. This ruling record merges with the probe document first. The build starter is then written, re-pinned to the probe merge. Issue #49 stays open until the build merges and the record checks out.
