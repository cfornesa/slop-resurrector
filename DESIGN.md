# Design Note — Interpretability Engine Prototype (codename: Slop Resurrector)

Version 0.1, 2026-11-24. Companion to SRS.md in this folder. Authority: decisions D1 to D7 in a local research report (not in this repo).

## 1. Shape

Six parts, one direction of data flow, one contract between each pair of parts.

1. **Collectors** (subprocess wrappers): run tree-sitter parsing, SCIP indexers, jscpd, and Opengrep against the target repo. Each collector writes raw output files into the run folder. Collectors never write to the graph directly.
2. **Graph store** (SQLite): one database per run. Holds symbols, relations, and provenance (which collector produced each fact).
3. **Checkers**: read the graph and the intent registry. Write findings. Three classes, kept separate at every layer: QUALITY, POTENTIAL BUG, INTENT GAP.
4. **Intent registry**: parses the user-named markdown files into statements with IDs, classes (STATIC, TEST, METRIC, UNCHECKABLE), and verdicts.
5. **Renderer**: writes the static HTML report and the per-function pseudocode views from findings and the graph.
6. **Adapters** (output only): write meta prompt text files per agent tool from templates. No adapter runs another tool.

The engine has two hosts. The Node host runs all six parts. The browser host runs the engine in a background worker of a static page. Both hosts reach files, engine data, hashes and history through one file layer. The browser host runs no subprocess collector and builds no graph database. It records each as not run.

## 2. Contracts (all versioned JSON, schema version field in every file)

### symbols.json (schema 1.3)
Array of symbol records:
- `id`: stable string, `file:startLine:column:name`
- `kind`: function | class | variable | structure
- `name`, `file`, `startLine`, `endLine`
- `signature`: string or null
- `source`: collector name that produced the record
- `shape` (schema 1.2): nullable function shape: `function`, `method`, `constructor`, `closure-argument`, `closure-returned`, `closure-stored`, `closure-invoked`, or `closure-other`
- `property` (schema 1.2): nullable key or member name for a closure shape
- `host` (schema 1.2): nullable enclosing function symbol id for a returned closure
- `metrics` (schema 1.3): `{ branches, maxNesting }` for a function, null for other symbols

### relations.json (schema 1.3)
Array of relation records:
- `from`, `to`: symbol ids, or the literal `UNRESOLVED` with a `reason` field
- `kind`: calls | reads | writes | imports
- `source`: collector name
- `via` (schema 1.1): optional use path: call | argument | callback | reference | import. A top-level relation uses `module:<file>` as its `from` owner.
- `reasonClass` (schema 1.1): required when `to` is `UNRESOLVED`; one of `LIBRARY`, `NOT-PARSED`, `NOT-FOUND`, `AMBIGUOUS`, or `UNRESOLVED`. The reason text explains the class.
- `member` (schema 1.2): nullable member name when a member call or read does not resolve
- `callLine` (schema 1.3): line of the import statement on every `imports` relation

Owner ruling, Nov 25, 2026: schema 1.2 records the shape, property, host, via, reasonClass, and member facts in `symbols.json`, `relations.json`, and `graph.db`. No side file is used. Readers that ignore unknown fields remain compatible with the additive JSON fields.
Owner ruling, Nov 25, 2026: schema 1.3 adds function `metrics` and import `callLine` in `symbols.json`, `relations.json`, and `graph.db`. Readers that ignore unknown fields remain compatible with the additive JSON fields.

### findings.sarif
SARIF 2.1.0. One result per finding. `ruleId` carries the class and check, for example `BUG-NULL-USE`. `level` is `warning` for POTENTIAL BUG and QUALITY, `error` for an intent FAIL, `note` for INDETERMINATE. Every result carries `locations` with file and line, and a `properties.evidence` string that states the graph facts used.

### Intent exclusion parsing

An opening line has the form `<!-- intent-excluded: <reason> -->`.
A closing line has the form `<!-- intent-included -->`.
The parser applies these rules to every named intent file:

1. The run record and report list each excluded line with its file, line number, and reason. The report summary shows the count.
2. A bullet that starts with a requirement ID stays in the set. The report states that the marker was ignored for it.
3. A block without a closing marker excludes no lines. The run record and report state that the block is open.
4. The parser gives INT numbers before it removes statements. The remaining statements keep their numbers.

### intent.json
Array of statement records:
- `id`, `sourceFile`, `text`
- `class`: STATIC | TEST | METRIC | UNCHECKABLE
- `verdict`: PASS | FAIL | INDETERMINATE
- `evidence`: string; for METRIC, the measured value, the threshold, and the data date range

### run.json
One record per run: repo path, run date, tool version, files read count, intent files used, collector results (ok or failed, with error text), model steps used (normally none), verdict counts, and `dependencyState` with package and lock file names, declared and installed counts, and a state for JavaScript and Python.

## 3. Graph schema (SQLite)

The graph database exists in the Node host only.

Tables: `symbols(id, kind, name, file, start_line, end_line, signature, source, shape, property, host, metrics)`, `relations(from_id, to_id, kind, source, via, reason, reason_class, member, call_line)` (schema 1.3), `findings(id, class, check_id, file, start_line, end_line, evidence)`, `intent(id, source_file, text, class, verdict, evidence)`, `runs(id, started_at, repo_path, tool_version)`.
`schema_info(schema_version)` stores `1.3` for this graph database.
Indexes: symbols by file; relations by from_id and by to_id.
The database is a run artifact. It is never edited by hand and never carried between runs.

## 4. Check rules

Verdict discipline applies to every class:
- A check returns PASS, FAIL, or INDETERMINATE. No fourth state exists.
- INDETERMINATE is terminal for that item in that run. It is reported, counted, and never rounded to PASS.
- A checker that cannot resolve its inputs returns INDETERMINATE with the reason, per FR-EXT-03 and FR-INT-05.

Class rules:
- QUALITY checks read the graph and collector outputs only (duplicates from jscpd, dead code from zero in-degree plus entry point marks, unused variables from zero reads, hotspots from line and branch counts).
- POTENTIAL BUG checks read the graph plus a small stated pattern set. Each pattern is a named file in the repo, so a finding can cite the pattern it came from. Findings are always POTENTIAL (FR-BUG-05).
- INTENT GAP checks read the intent registry. STATIC checks are graph queries or patterns. TEST checks point at a named test or contract and record its last run result if present in the repo, else INDETERMINATE. METRIC checks read stored data files the user names; absent data means INDETERMINATE (FR-INT-06).

## 5. Pseudocode rendering (Level 1)

Template-driven, no model. One template per construct: sequence, if, loop, call, return, assignment, try and catch. Rules:
- One action per sentence. Short sentences. Simple words. No idioms. (ASD-STE100.)
- Names, numbers, and conditions copied from the code exactly (FR-PSE-03).
- Each sentence carries a hidden anchor comment with file and line, shown in the report as a line reference (FR-PSE-02).
- An unmapped construct renders as one line: NOT RESOLVED, with the anchor (FR-PSE-04).

## 6. Interfaces

CLI: `slopres audit --repo <path> --intent <file[,file]> --out <folder>`. One command, one run folder, exit code 0 on a completed run even when findings exist; exit code 2 when a collector fails and coverage is reduced (NFR-06), with the failure stated in run.json and in the report.
MCP server: tools `run_audit`, `list_findings`, `get_pseudocode`, `get_gap_table`, each a thin read over the same run functions the CLI uses. No separate logic.

Browser: a static page. The user picks a folder. The page runs the same checks and shows the report and the play screens. docs/LINE3-DESIGN.md holds its claims, parity rule and history rules.

## 7. Build and distribution

TypeScript on Node 20 or later. Grammars via web-tree-sitter WASM files bundled in the package (no native build on the user machine). Distribution is a repo clone and `npm install`, or the static web page. The web build packs the compiled engine, the grammar files and the data files into static files. It keeps the licence notice of each packed part. A compiled single binary (Bun compile) is a product-stage step, on the Claude Code precedent, and is not part of the prototype acceptance.
Rust rule (D6): no Rust in the prototype. A part may be replaced by a Rust component only behind these contracts, and only after a measured bottleneck in the tool's own code is shown with numbers.

## 8. Test subjects and the hand check

Test subjects, in run order: (1) this project's own repo, with SRS.md as its intent file, so the first gap table is the tool judging its own build; (2) the AugmentrART repo, intent from its AGENTS.md; (3) the My Own Making repo, intent from its AGENTS.md and SRS if present.
Hand check protocol: draw at least 30 findings spread across the three reports and all three classes. Each item is marked correct or not correct against the code and the intent text, by a person or by a verifying agent under FR-REP-09 and FR-REP-10, with quoted evidence for each mark. The share correct is the ACC-02 number. The sample and its marks are saved in the run folder as `handcheck.md`. The sample is also written as `handcheck-verify.md` under FR-REP-09, in the same run folder, with the repo name on each item and the copy rule in its instructions.
