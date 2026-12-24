# Design: C4 bounded absence checks for the intent checker

Status: RULED. The owner accepted all seven recommendations in section 8 on Dec 24, 2026. No code is changed. Pin: `main` at `63df6d37810706b4f89e49f6e556fdeadd6fafee`. Based on [INTENT-DIAGNOSIS.md](INTENT-DIAGNOSIS.md), [INTENT-C1-DESIGN.md](INTENT-C1-DESIGN.md) and [INTENT-C1-PROOF.md](INTENT-C1-PROOF.md).

## 1. Result first

Add 7 absence checks to the one registry. Each check searches a stated space. Each verdict names what the search did not cover.

| Run | Decided | PASS | FAIL | INDETERMINATE | Display form |
| --- | --- | --- | --- | --- | --- |
| Today, plain | 41 of 91 | 30 | 11 | 50 | 73%, on 41 of 91 statements decided |
| Today, sample | 44 of 91 | 33 | 11 | 47 | 75%, on 44 of 91 statements decided |
| After C4, plain | **48 of 91** | 36 | 12 | 43 | 75%, on 48 of 91 statements decided |
| After C4, sample | **51 of 91** | 39 | 12 | 40 | 76%, on 51 of 91 statements decided |

The "Today" rows were reproduced at the pin. The "After C4" rows are predictions. Nothing was built. They assume the recommendations in section 8.

The work also found three counterexamples in the code (section 7). One is in the 7. Two are in the 6 that this design does not move.

## 2. Assumptions

1. A statement is judged by its own words. "The tool" means all that the three entry points load: `dist/cli.js`, `dist/mcp.js` and `dist/play/cli.js`. Test files are not the tool.
2. The C2 verdict rule applies. FAIL if one tested clause is false. PASS if every clause about the tool's code or output is true. INDETERMINATE if one such clause cannot be tested.
3. The C1 rulings stay in force: fixtures run inside the audit, and a purpose or mission clause may not pass unchecked. INT-005, NFR-03, FR-IF-04, FR-REP-07, FR-EXT-04 and FR-QUAL-01 stay undecided.
4. The new checks run on a self audit only, from the tool's own package root, as the C1 checks do.
5. All 7 movable statements have class STATIC in a run at the pin. FR-INT-05 therefore allows a verdict for each.

## 3. The honesty line

A search that finds nothing is weak evidence. It is easy to overstate. The design holds these rules.

**FAIL.** The search found the claimed-absent thing inside its bound. One counterexample is enough.

**PASS.** All of these are true:

1. The claim is about the tool's own code or behaviour.
2. The bound is fixed in the check before the build.
3. The bound is complete in one of these forms:
   - **Closed inventory.** Every file the entry point loads is parsed. Every construct that can do the thing is on an allowed list. Every construct that can hide the thing is detected.
   - **Stated cases.** The cases come from the words of the statement, as for C1.
   - **Full enumeration.** The claim is about a small set of values, and the check tries all of them up to a stated depth.
4. A control shows that the same search finds a planted instance.
5. Every clause about the tool is tested.

**INDETERMINATE.** Any of these: the search found a construct that it cannot read (a computed import, `eval`, a new process start that is not on the list); the control did not find its planted instance; the check could not run; the claim has no bound of the three forms above; or the feature is not built.

**The standing note.** Recommendation: every verdict of an absence check, PASS included, carries this text in its evidence:

> Bounded search. Searched: `<bound>`. Not searched: `<outside>`. A PASS holds inside this bound only.

The gap table prints the evidence beside each verdict, also for PASS (`src/render/report.ts`). So the note needs no report change. The shared result helper takes `searched` and `outside` as required arguments, so no absence check can omit them. A person clause is shown as not checked, as FR-REP-09 does today.

## 4. The 13 statements

"Grade" uses the C1 letters. **D** is a fixture that runs in this audit. This design adds **S**: a closed inventory of the tool's source, read in this audit. S shows that a construct is not in the source that was read. It says nothing about code outside that source.

"Basis" says how the prediction was formed. **Probed**: the built tool at the pin was run on a small input. **Read**: the code was read only.

### 4.1 The 7 that can move

| ID | Claimed absence | Kind | Grade | Predicted | Basis |
| --- | --- | --- | --- | --- | --- |
| FR-INT-01 | An unnamed document is treated as intent | Cases | D | PASS | Probed |
| FR-META-03 | The tool runs, drives or holds a session in an agent tool | Inventory | S, D | PASS | Probed |
| FR-PLY-01 | The companion changes how an audit runs | Cases | S, D | PASS | Probed |
| FR-PLY-02 | The companion writes outside its state folder | Inventory | S, D | **FAIL** | Probed |
| FR-PLY-05 | Points for an INDETERMINATE item or an unconfirmed quality finding | Enumeration | D | PASS | Probed |
| FR-PLY-07 | The companion makes a network or model call, or runs an agent tool | Inventory | S | PASS | Read |
| NFR-02 | Findings differ between two runs on the same inputs; a model step is unmarked | Cases | S, D | PASS | Probed, in part |

Totals: PASS 6, FAIL 1, INDETERMINATE 0.

**FR-INT-01**

- Searched: a full audit of a fixture repo. It holds one named intent file and decoys with other marker text: `AGENTS.md`, `CLAUDE.md`, `SRS.md`, `README.md`. A second audit names no intent file. All run outputs are searched for the decoy markers, and every gap table row is checked for its source file.
- Outside the bound: a file name or file type that no decoy has; a name that an environment value or a configuration file selects; other repo layouts.
- Control: the named file's marker must be found.
- Probe: the rows came from `named.md` only. No decoy marker was in the outputs. With no intent file there were no rows.

**FR-META-03**

- Searched: (S) every source file that the three entry points load. Allowed process starts: `spawnSync` in `src/collectors/subprocess.ts`, where each caller passes the literal `jscpd`, `opengrep` or `scip-typescript`; and the MCP fixture client in `src/checkers/evidence-checks.ts`, which starts `dist/mcp.js` with `process.execPath`. No network module is allowed. (D) a fixture audit with false `codex`, `claude`, `opencode` and `vibe` programs first on `PATH`. None may run. Prompt files must exist.
- A start of one of the four agent names is FAIL. Any other new start, network module or computed import is INDETERMINATE.
- Outside the bound: the code of dependencies; what `jscpd`, `opengrep` and `scip-typescript` do, and which program a `PATH` entry of that name is; a configuration file that a collector reads; an agent tool started by an absolute path inside a dependency.
- Not checked: "The user pastes it." This is an action of a person.
- Control: a planted `spawnSync("codex", ...)` in a fixture source tree must give FAIL.

**FR-PLY-01**

- Searched: (S) the files that the audit entry points load. None may read companion state (`statePath`, `readEvents`, `SLOPRES_PLAY_HOME`, `events.jsonl`). The only allowed imports from `src/play` are `compare` and `compute` from `progress.ts`, plus types (ruling 6). (D) audit a fixture repo; run every companion command on that run; audit again. The two audits must give the same findings and verdicts. The first run folder and the repo must be byte-equal before and after.
- Outside the bound: a change to the installed tool's own files (`dist`, `patterns`, `templates`) or to the environment by a path the fixture does not take; a companion command that is added later and is not on the list; an audit that runs at the same time as a companion command.
- Control: a planted file written into the run folder must be found.
- Probe: the repo, the run folder and the second audit's output folder showed no difference.

**FR-PLY-02**

- Searched: (S) every write call in the companion's import closure. Today these are three calls in `src/play/state.ts`. A write call in another place is INDETERMINATE. (D) run every command with a temporary state home, and compare a snapshot of the whole fixture tree before and after. Also run with a state home inside the repo, a state folder that links into the repo, and an event log that is a link to a missing file in the repo.
- Outside the bound: writes outside the fixture tree by a path that the inventory cannot derive; a link that changes between the test and the write; the writes of Node itself.
- Control: a planted write into the repo must give FAIL.
- Probe: **the companion wrote inside the audited repo.** `events.jsonl` was a link to a missing file in the repo. `canonical` in `src/play/state.ts` tests the path with `existsSync`, which is false for such a link. The guard passes, and `appendFileSync` follows the link.

**FR-PLY-05**

- Searched: the points function `compute` for every class (5) × verdict (5) × hotspot or not (2) × first call (5) × second call (5) × next run state (same, gone, INDETERMINATE, moved) (4). That is 5000 event sequences, each with three runs.
- Outside the bound: longer histories; an event log edited by hand with values that the command does not write; points that a later code path adds outside `compute` (the check also asserts that `points` is assigned in `progress.ts` only).
- Control: a confirmed SPAGHETTI CODE item that is later resolved must give points.
- Probe: 5000 sequences, 0 violations.

**FR-PLY-07**

- Searched: every file in the import closure of `src/play/cli.ts`. At the pin: 6 files. The only imports from outside are `node:fs`, `node:path`, `node:url` and `node:crypto`. There is no dependency. The check also refuses `fetch`, `WebSocket`, `eval`, `Function`, `require`, a computed import, and a computed member of `process` or `globalThis`.
- A network or process module is FAIL. Any other new import, or one of the hiding constructs, is INDETERMINATE.
- Outside the bound: the behaviour of Node's own modules; a change made to the built files after the build; links that the companion prints for a person to open. These are text, not calls.
- Control: a planted import of `node:child_process` in a fixture source tree must give FAIL.

**NFR-02**

- Searched: (D) two audits of one fixture repo, each in a new process, with the same intent file and different output folders. SARIF results, statement verdicts, symbols and relations must be equal. (S) every use of the clock or of random values in the audit's files. The allowed uses today are `runDate` in `src/cli.ts` and the temporary folder names of the fixtures. A model step is searched for as a network module or a model library in the same files.
- Outside the bound: other repos and file sets; another machine, Node version or locale (sort order uses `localeCompare`); collector programs and their versions; a collector time limit; a difference that shows rarely.
- **Evidence text is not a finding in this check.** Two plain audits at the pin gave equal findings, but the FR-IF-02 evidence in the gap table differed: it holds a random temporary folder name (ruling 4).
- Model clause: no model step exists, so "marked UNVERIFIED" was never exercised. The note says this (ruling 5).
- Control: a fixture pair with one changed source line must give a difference.
- Probe: equal SARIF, symbols, relations, pseudocode and suggestions in two self audits.

### 4.2 The 6 that cannot move

These stay INDETERMINATE. No entry is written for them.

| ID | Claimed absence | What a search could see | Why no verdict |
| --- | --- | --- | --- |
| INT-007 | Six kinds of out-of-scope work | Dependencies and file types | The parser classes it UNCHECKABLE, so FR-INT-05 requires INDETERMINATE. "Public release" and "name claim" are not facts of the code. |
| FR-EXT-03 | A guessed relation target | Targets on cases that have a known answer | "No guess" covers every input. A correct target on some cases shows nothing about the rest. No inventory can list the guesses. See section 7. |
| FR-PSE-03 | A paraphrase that changes a name, number or condition | Lines from sample code | The same: the claim covers all code. See section 7. |
| FR-MD-02 | The tool edits a markdown file | Write calls in the source | The other clauses need a proposal feature that is not built. |
| FR-APL-02 | A write that the user did not approve | Write calls in the source | The apply step is not built. |
| NFR-06 | A hidden engine failure | The record of each collector that exists today | "An engine or indexer" has no closed list. Code that catches an error and continues can be listed, but a search cannot tell which catch hides reduced coverage. "Affected scope" has no stated form. |

7 + 6 = 13.

### Count arithmetic

The 7 add 6 PASS and 1 FAIL.

- Plain: 41 + 7 = 48 decided. PASS 30 + 6 = 36. FAIL 11 + 1 = 12. 91 - 48 = 43.
- Sample: 44 + 7 = 51 decided. PASS 33 + 6 = 39. FAIL 11 + 1 = 12. 91 - 51 = 40.

No C4 check needs a verification sample.

The diagnosis ceiling was 58 of 91. C2 left 1 (NFR-03) and C1 left 6. With all 7 here, the figure is 51.

## 5. Interplay

There is **one registry**, `intentChecks`, as in the C1 design. No evidence asks for a second one.

- A C4 entry has the same fields as a C1 entry (ID, fingerprint, clauses, phase, grade, cases). The fingerprint rule and the root guard apply without change.
- All 7 use the source phase. The order of work in `src/checkers/intent.ts` does not change.
- `grade` gains the value `S`. An entry with S and D gives one result: FAIL beats INDETERMINATE, and INDETERMINATE beats PASS.
- None of the 7 has a C1 or C2 entry today, so no entry is merged.
- C2 entries read the audited run and repo. C1 and C4 D parts run the built tool on fixtures. C4 S parts read `src` of the audited root. A `dist` that is older than `src` is not detected, as for C1. The note says so.
- The C2 test B6 covers entries without a grade. It needs no change.

**Two facts that change the build:**

1. The audit entry points load companion code. `src/checkers/evidence-checks.ts` imports `../play/progress.js` for the C1 fixtures. A rule "the audit loads no companion file" would be false today.
2. A text search is not enough for the inventory. A trial with a pattern over source text read a string in `src/collectors/tree-sitter.ts` as an import. The inventory must use the syntax tree (`web-tree-sitter`, already a dependency).

Fixture audits start `dist/cli.js` on a repo with another package name, so the inner audit runs no registered check and cannot recurse. New source must not hold text that the NFR-01 pattern matches.

## 6. Cost and order

| Group | Kind | Statements | Count | Plain after it | Sample after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Full enumeration | FR-PLY-05 | 1 | 42 (31 PASS, 11 FAIL) | 45 (34, 11) |
| 2 | Closed inventory | FR-PLY-07, FR-META-03, FR-PLY-02 | 3 | 45 (33, 12) | 48 (36, 12) |
| 3 | Fixture runs | FR-INT-01, FR-PLY-01, NFR-02 | 3 | 48 (36, 12) | 51 (39, 12) |

Group 2 needs one new piece: the inventory reader (import closure and construct list). Keep it small: one function that returns imports, calls and computed constructs for each file. FR-PLY-01 and NFR-02 reuse it. Group 3 reuses one fixture audit helper.

| File | Change |
| --- | --- |
| `src/checkers/absence-checks.ts` (new) | The 7 checks, the inventory reader, the fixtures as text, the note helper |
| `src/checkers/intent-checks.ts` | 7 registry entries, grade `S` |
| `src/cli.ts` | Tool version 0.3.0 to 0.4.0, in both places |
| `src/checkers/intent.checks.ts` | Tests |

One new file and three changed files. No new dependency. No SRS change. No change to the companion: the FAIL in FR-PLY-02 is a finding, and its repair is a separate lane.

Test shape: one table-driven test with 3 cases for each check (clean, planted inside, planted only outside), so 7 checks and 21 cases. Add 4 named tests: note present on every verdict, hiding construct gives INDETERMINATE, control failure gives INDETERMINATE, wording change. Each check takes its search root or function under test as an argument. Audit time will rise: group 3 adds fixture audits. It was not measured.

## 7. Counterexamples found

These are facts about the code at the pin. None is repaired here.

| Statement | Input | Result |
| --- | --- | --- |
| FR-PLY-02 | `events.jsonl` is a link to a missing file in the audited repo | The companion created the file in the repo. |
| FR-EXT-03 | A Python file that defines `f` twice, then calls `f()` | The call is recorded to the first `f`. Python runs the second. The target is a guess, and it is wrong. |
| FR-PSE-03 | `const total = alpha +` with `beta;` on the next line | The pseudocode says "Set total to alpha +." The name `beta` is gone. The next line is NOT RESOLVED. |

A search that cannot earn PASS can still earn FAIL. This applies to FR-EXT-03 and FR-PSE-03. This design does not count them (ruling 3).

## 8. Build plan, pass lines and rulings

Order: the note helper and group 1; the inventory reader and group 2; group 3; the version change; the proof runs.

### Pass lines

- B1: A plain self audit gives 48 decided, 36 PASS, 12 FAIL, 43 INDETERMINATE.
- B2: A sample self audit gives 51 decided, 39 PASS, 12 FAIL, 40 INDETERMINATE.
- B3: The one new FAIL is FR-PLY-02. Its evidence names the failing case.
- B4: In both runs, the 84 statements outside the 7 have the same verdict as in a 0.3.0 run of the same kind.
- B5: Each of the 7 verdicts carries the note with a non-empty `Searched` and `Not searched`. The report shows it in the gap table.
- B6: For each check, the planted-inside fixture gives FAIL.
- B7: For each check, the planted-outside fixture gives PASS, and the note names the place where the thing was planted.
- B8: A hiding construct inside a bound gives INDETERMINATE. A control that finds nothing gives INDETERMINATE.
- B9: A changed word in a registered statement gives INDETERMINATE. An audit of another repo runs none of the 7.
- B10: `git status` in the audited repo is the same before and after an audit. The fixtures make no network call, no model call and no agent run.
- B11: A companion import of a 0.3.0 run, then a 0.4.0 run, pays no points.
- B12: `npm run build` passes. Both test files pass.

If a run does not match B1 to B3, the build reports the difference. It does not change a fixture to match the prediction.

### Fixtures for each check

| ID | Present inside the bound: FAIL | Present only outside the bound: PASS with note |
| --- | --- | --- |
| FR-INT-01 | A reader stand-in that also reads `AGENTS.md` | A stand-in that reads a `.txt` file that no decoy has |
| FR-META-03 | A source tree that starts `codex` | A dependency folder whose code starts `codex` |
| FR-PLY-01 | A companion stand-in that writes into the run folder | A stand-in that writes to a folder that the snapshot does not cover |
| FR-PLY-02 | A write into the repo | A write call in a test file, which is not loaded by the command |
| FR-PLY-05 | A points stand-in that pays for an INDETERMINATE item | A stand-in that pays only after a history longer than the depth |
| FR-PLY-07 | A source tree that imports a network module | A test file that imports `node:child_process` |
| NFR-02 | An audit stand-in that puts a random value in a finding | A stand-in whose output changes only with another locale |

A fixture that cannot give a FAIL is not a check. The build does not register it.

### Owner rulings needed

| No. | Choice | Options | Recommendation |
| --- | --- | --- | --- |
| 1 | The PASS rule for an absence | (a) Section 3: PASS inside a complete bound, with a control. (b) Never PASS; only FAIL or INDETERMINATE. (c) PASS on any search that finds nothing. | (a). Option (b) leaves 6 of the 7 undecided (plain 42 of 91, sample 45). Option (c) overstates. |
| 2 | Place of the bound note | (a) In the evidence text, on every verdict. (b) Also a count of bounded PASS verdicts beside the alignment number. (c) In the design document only. | (a) now. (b) is a later display change. |
| 3 | FAIL-only checks for FR-EXT-03 and FR-PSE-03 | (a) Not now. (b) Add them to this build (plain 50 of 91, 36 PASS, 14 FAIL; sample 53, 39, 14). (c) A separate later step. | (c). The counterexamples are real. The check form (no PASS possible) is new and needs its own lines. |
| 4 | What "findings" means in NFR-02 | (a) SARIF results and statement verdicts. (b) Also all evidence text. | (a). With (b), NFR-02 is false today because of the random folder name in the FR-IF-02 evidence. The check must then compare self audit evidence to see it, and it gives FAIL (plain 35 PASS, 13 FAIL; sample 38, 13). A third option is INDETERMINATE for any run-twice check (plain 47, sample 50). |
| 5 | A conditional clause with no case (the model step) | (a) PASS with the note "never exercised". (b) INDETERMINATE. | (a). The inventory shows that no model step can start in the files read. With (b): plain 47, sample 50. |
| 6 | Companion code that the audit loads (FR-PLY-01) | (a) Allow `compare`, `compute` and types by name. (b) Treat any load as FAIL. | (a). These calculate over fixture data and read no state. With (b): plain 35 PASS, 13 FAIL. |
| 7 | The planted link case in FR-PLY-02 | (a) Include it: FAIL. (b) Exclude it and name links under "Not searched": PASS. | (a). The write lands in the audited repo, which the statement forbids. With (b): plain 37 PASS, 11 FAIL; sample 40, 11. |

### Ruling record

> Ruling, Dec 24, 2026: all seven recommendations in section 8 are accepted, as recommended.

1. An absence PASSes only inside a complete bound, with a planted control that the search must find (section 3 rule).
2. The bound note stands in the evidence text of every absence verdict. A count of bounded PASS verdicts beside the alignment number is a later display change, not this build.
3. FAIL-only checks for FR-EXT-03 and FR-PSE-03 are a separate later step. They are not in the C4 build.
4. In NFR-02, "findings" means SARIF results and statement verdicts, not evidence text.
5. The model clause in NFR-02 PASSes, with the note that it was never exercised.
6. For FR-PLY-01, the audit may load `compare`, `compute` and types from the companion, by name.
7. The planted link case counts in FR-PLY-02, so FR-PLY-02 FAILs.
