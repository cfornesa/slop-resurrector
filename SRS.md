# SRS — Interpretability Engine Prototype (codename: Slop Resurrector)

<!-- intent-excluded: document metadata -->
Version 0.1, 2026-11-24. Status: prototype scope only.
Authority: decisions D1 to D7 in a local research report (not in this repo).
<!-- intent-included -->
This document is written in the product's own intent format. Each requirement has one ID and one statement. The prototype must be checkable against this document by its own gap table.

## 1. Purpose

The tool reads a codebase and its explicitly identified markdown intent. It shows, in plain English, where the code and the intent differ, where the code can break, and what each function does. The mission is interpretability: the vibes work with the intent, and the intent is evaluated as code.

## 2. Scope of the prototype

In scope: one local CLI, one local HTML report, JS, TS, and Python files, three test subjects (the AugmentrART repo, the My Own Making repo, and this project's own repo).
one local companion command that reads run folders and keeps user decisions on the user's machine.
Out of scope: any hosted service that receives or runs the user's code, any billing, any name claim, any orchestration of other agent tools (Decision D5, deferred), any language beyond JS, TS, and Python.

one local licence inspection command, for JavaScript and Python projects.
one static web page that runs the same engine in the visitor's browser, on the visitor's own machine, with no server holding the visitor's code.

## 3. Functional requirements

### Extraction
- FR-EXT-01: The tool shall extract every function, class, variable, and data structure definition from each in-scope source file, with file path and line range for each item.
- FR-EXT-02: The tool shall record call, read, write, and import relations between extracted items where the extractor can resolve them.
- FR-EXT-03: Where a relation cannot be resolved, the tool shall record it as UNRESOLVED. It shall not guess a target.
- FR-EXT-04: At the start of a run, the tool shall detect the subject repo's dependency state (its package file and lock file, and whether its libraries are installed), record that state in run.json and on the report's first screen, and mark each check that rests on unresolved library code as INDETERMINATE for that run, with the dependency state as the stated reason. (Owner addition, Nov 24, 2026; timing: with the checker repair batch.)

### Quality findings
- FR-QUAL-01: The tool shall report duplicate code blocks across files, with both locations for each pair.
- FR-QUAL-02: The tool shall report functions with no incoming call relation and no entry point mark as dead code candidates, labelled LIKELY, never CONFIRMED.
- FR-QUAL-03: The tool shall report unused variables where the graph shows a definition with no read relation.
- FR-QUAL-04: The tool shall report complexity hotspots: functions above a stated length or branch count, with the numbers shown.

### Potential bug findings
- FR-BUG-01: The tool shall report use of a variable that can be null or undefined on a path where it is not checked.
- FR-BUG-02: The tool shall report resources that are opened and not closed on all paths (files, handles, connections) where the graph can show it.
- FR-BUG-03: The tool shall report calls that do not match the target function's stated parameters (count or named argument mismatch) where types or signatures are available.
- FR-BUG-04: The tool shall report error handling gaps: operations that can throw, with no handler on the path, where the pattern set defines the operation as throwing.
- FR-BUG-05: Every bug finding shall be labelled POTENTIAL and shall carry its evidence (file, lines, and the graph facts used). No finding shall be stated as a proven bug without a run that shows it.

### Intent gap findings
- FR-INT-01: The tool shall read intent statements only from files the user names (for example AGENTS.md, CLAUDE.md, an SRS file). It shall not treat unnamed documents as intent.
- FR-INT-02: Each intent statement shall receive one ID. A statement with an ID in the source file keeps that ID.
- FR-INT-03: Each intent statement shall be classified as one of: STATIC (checkable by a pattern or graph query), TEST (checkable by a test or contract), METRIC (checkable against stored runtime data), or UNCHECKABLE (no executable check exists).
- FR-INT-04: For each checkable statement, the tool shall record a verdict of PASS, FAIL, or INDETERMINATE, with the evidence for the verdict.
- FR-INT-05: For UNCHECKABLE statements, the verdict shall be INDETERMINATE, with the reason stated. The tool shall not invent a check.
- FR-INT-06: A METRIC statement shall be judged only against stored measured data with a stated date range. If no data exists, the verdict shall be INDETERMINATE. Example form: page load under 3 seconds on at least 95% of pages; the verdict compares the measured share against 0.95 and shows both numbers.
- FR-INT-07: Intent gap findings must be human-readable, interpretable and directly actionable. (Owner addition, Nov 24, 2026.)

### Pseudocode
- FR-PSE-01: The tool shall render each extracted function as Level 1 pseudocode in ASD-STE100 Simplified Technical English: short sentences, one action per sentence, simple words, no idioms.
- FR-PSE-02: Each Level 1 pseudocode line shall carry the file and line anchor of the code span it renders.
- FR-PSE-03: Names and numbers in pseudocode shall match the code exactly. No paraphrase may change a name, a number, or a condition.
- FR-PSE-04: Code constructs the renderer cannot translate shall be marked NOT RESOLVED in place. They shall not be smoothed over.
- FR-PSE-05: Pseudocode must be interpretable enough to be able to be easily translated into any language, rather than just the language specifically used for a line or block of code. (Owner addition, Nov 24, 2026.)

### Report
- FR-REP-01: The tool shall write one static HTML report per run, with no build step and no server required to read it.
- FR-REP-02: The report shall contain four sections in this order: the gap table (one row per intent statement), quality findings, potential bug findings, and pseudocode.
- FR-REP-03: The report shall state, on its first screen: the repo name, the run date, the files read, the intent files used, and the counts of PASS, FAIL, and INDETERMINATE verdicts.
- FR-REP-04: Coverage transparency must be properly and duly reported. Coverage figures are computed counts, shown with their raw numbers (files in scope, files parsed, files failed). Any figure that comes from a sample, such as the hand check, shows its sample size and its counts. (Owner addition, Nov 24, 2026; wording clarified and ruled the same day. The owner's first wording named at least 95% accuracy and a 2.5% margin of error; the ruled wording replaces the margin with raw counts, because coverage in this tool is a count, not a sample.)
- FR-REP-05: INDETERMINATE counts as not passed in every summary number, and counts as uncovered in coverage transparency. It is never passed as success and never discounted. It keeps its own category in every table. FAIL stays reserved for a proven violation. (Owner addition, Nov 24, 2026; wording clarified and ruled the same day.)
- FR-REP-06: Each finding in the report, and each item in a hand check sample, shall show the source text it rests on: the exact line at each anchor, quoted in full when the line is 200 characters or fewer, and quoted in part with the cut marked when the line is longer. A finding that rests on no quotable line shall state why, in place of the quote. (Owner addition, Nov 24, 2026.)
- FR-REP-07: Each finding in the report, in every class (quality, potential bug, intent gap, and spaghetti code), shall carry a layered explanation, in this order. One: what was found, in plain English. Two: what the named concept means, in one or two plain sentences, with no assumed knowledge, and every technical term defined at its first use in the report. Three: why it matters, stated as the concrete harm or cost if the problem is left. Four: the smallest fix, or the smallest next step a reader can take. A reader who knows none of the code terms shall be able to state, after reading, what the problem is and what happens if it stays. (Owner addition, Nov 24, 2026; timing: post-prototype, with the Spaghetti code batch.)
- FR-REP-08: Findings shall be presented as a nested list, one block per finding, in the report and in the hand check sample: the finding as the head line, and its class, anchors, evidence, quoted source text, layered explanation, and suggestion as nested items under it. Findings shall not be presented as rows of a wide table. The gap table stays a table. (Owner addition, Nov 24, 2026.)
- FR-REP-09: The tool shall also write the hand check sample as an agent verification file: one markdown file that opens with instructions to the verifying agent (read the code at each anchor in the repo named in the item, mark each item correct or not correct, quote the code or fact that decides it, change no code, and write the marks into a copy of the file, leaving the original unchanged), followed by one nested block per item carrying the name of the subject repo the item was drawn from, the finding ID, the class, the anchors, the claim, the quoted source text, and an empty verdict and evidence field for the agent to fill. The instructions shall name the path of each subject repo on the machine that made the run, and shall state that an agent who cannot find that path shall locate the repo by its name or report the item INDETERMINATE. The returned marks, with their evidence, are the hand check record; the owner accepts the record or names the items in dispute. (Owner addition, Nov 24, 2026.)
- FR-REP-10: The hand check sample may be marked by a person, or by a verifying agent under FR-REP-09. An agent mark is valid only when its evidence field quotes the code or fact that decides the item. The owner may accept the record or name items in dispute. A disputed item is re-marked by a person or by a second, different agent, and the re-mark stands. An agent mark of INDETERMINATE counts as not correct in the sample count. (Owner addition, Nov 24, 2026.)

### Meta prompts (output only)
- FR-META-01: The tool shall write repair meta prompts as text files, tailored per agent tool (Codex, Claude Code, OpenCode Go, Mistral Vibe) from templates.
- FR-META-02: Each repair prompt shall carry the finding IDs it addresses, the file and line anchors, and the numbers with their anchors.
- FR-META-03: The tool shall not run, drive, or hold a session in any agent tool. It writes text. The user pastes it. (Decision D5.)

### Interfaces
- FR-IF-01: The tool shall run as a CLI: one command takes a repo path and an intent file list and produces a run folder. The intent file list may be empty (owner decision, Nov 24, 2026): a run with no intent file is valid, records the empty list in run.json, and shows an empty gap table with a note that states no intent file was given.
- FR-IF-02: The tool shall expose the same run through an MCP server with tools for: run audit, list findings, get pseudocode for one function, get the gap table.
- FR-IF-03: Each run shall write its results as versioned JSON contracts (symbol graph, findings in SARIF, run results) in the run folder.
- FR-IF-04: The CLI runs in the standard macOS and Linux shells, zsh and bash, with no GUI dependency. At the close of each filed issue, the CLI still runs end to end. (Owner addition, Nov 24, 2026; wording clarified and ruled the same day. The owner's first wording named a "user-friendly shell" by the end of each "sprint"; the ruled wording names the shells and uses the issue close, because this project has issues and iterations, not sprints.)

### Spaghetti code findings
<!-- intent-excluded: timing and scope note -->
Timing: post-prototype. This section is not part of the prototype scope in section 2, the acceptance lines in section 5, or the kill line in section 6. It is implemented after the prototype verdict is read.
<!-- intent-included -->
- FR-SPG-01: The tool shall report specific instances of logical workflow issues across files, each with its pattern from a stated pattern list (starting with call or import cycles across files), its files and lines, and the graph facts used.
- FR-SPG-02: The tool shall report specific instances of overly verbose code across files, judged by stated numbers only (function length, branch count, nesting depth, and duplicate share), with the number and the limit shown for each instance.
- FR-SPG-03: The tool shall report other specific instances of spaghetti-type code across files.
- FR-SPG-04: The tool shall provide specific, actionable change suggestions to improve and detangle logical workflow issues that are found, one template suggestion per finding, naming the smallest change that removes the named pattern.
- FR-SPG-05: The tool shall provide specific, actionable change suggestions to increase code efficiency and functionality to remedy overly verbose code that are found, stating the computed count the change reduces where one exists and stating no efficiency gain as fact.
- FR-SPG-06: The tool shall provide specific, actionable change suggestions to detangle other instances of spaghetti-type code that are found, one template suggestion per finding, naming the smallest change that removes the named pattern.
- FR-SPG-07: The tool shall provide actionable suggestions to increase code efficiency and interpretability based on found logical workflow, verbose code, and other spaghetti-type code issues.
- FR-SPG-08: All actionable change suggestions must be rooted in the mission of improving the codebase's quality, efficiency and architecture, and each suggestion shall link to a finding ID, its evidence, and one claimed effect (quality, a counted size or step reduction, or a relation change in the graph).

### Expanded set — future work
<!-- intent-excluded: timing and scope note -->
Timing: this set is future work. It was ruled into the requirement set by the owner on Nov 25, 2026, so that later work is read against it. It enters no Spaghetti issue (S1 to S8, issues #24 to #31). Each part is designed and filed as its own batch when its turn comes, and its open design values are settled at that design. No code editor is required for any part of this set; the local report is the reading surface (Decision D2).
<!-- intent-included -->
- FR-ARC-01: The tool shall assess the software design of the checked repo from the graph. It shall report structure facts as findings, including fan-in, fan-out, import cycles, and module size, each with its counts as evidence. (Owner ruling, Nov 25, 2026.)
- FR-ARC-02: Where the graph facts match a standard software pattern, the tool may name the pattern and shall give a recommendation that follows from the named facts. A pattern name shall be stated as a likely reading with its evidence, never as a fact. (Owner ruling, Nov 25, 2026.)
- FR-MD-01: The tool shall show where a markdown intent file may be stale against the current code, for one named file or for all intent files in the run. For each stale point, the tool shall propose replacement text and shall show the code fact the proposal rests on. (Owner ruling, Nov 25, 2026.)
- FR-MD-02: The user shall decide each proposed markdown change. The tool shall not edit any markdown file. A proposal the user has not decided stays open and is reported as open. (Owner ruling, Nov 25, 2026.)
- FR-DOC-01: The tool shall generate a draft SRS document for a whole codebase from the graph, the pseudocode, and the facts its checks record. The draft shall state what the code does, and it shall be marked as generated on its face. (Owner ruling, Nov 25, 2026.)
- FR-PSE-06: The tool shall render pseudocode at line level and at block level, side by side with the code lines it renders, under the pseudocode rules of this document. This line extends the Pseudocode family. (Owner ruling, Nov 25, 2026.)
- FR-INT-08: The user shall be able to select one requirement from an intent file, and the tool shall list every piece of code relevant to it, with the link evidence for each piece. This line extends the Intent gap family. (Owner ruling, Nov 25, 2026.)
- FR-REP-11: The tool shall suggest a plain English comment for a block of code where a comment would raise interpretability, and shall print the suggestion in the report at its anchor. A suggestion may be carried into the apply step (FR-APL-01) as a proposed comment insertion. The audit run itself never writes into the checked repo. This line extends the Report family. (Owner ruling, Nov 25, 2026.)
- FR-APL-01: The tool shall provide an apply step, separate from the audit run. The apply step shows each proposed change as a diff at its anchor in its file. The user approves or declines each change, one item at a time, one file at a time, or a group in bulk. (Owner ruling, Nov 25, 2026.)
- FR-APL-02: The apply step shall write only the changes the user approved, and nothing else. The audit run stays read-only: a run never writes to the repo it audits. No code editor is built; the diff is the review surface. (Owner ruling, Nov 25, 2026.)
- FR-APL-03: The tool shall export a diff context document in markdown. The document carries the total diffs of the proposed changes, for the user to hand to an agent tool (Claude Code, Codex, Antigravity, or another). The export always carries the total diffs; the user's accept or decline gates only what the tool applies itself under FR-APL-01, never what the export carries. The document states, change by change, which changes the user accepted and which the user did not, so the agent tool can see what the tool already applied and what stands open. (Owner ruling, Nov 25, 2026.)

### Guided improvement (play layer)
- FR-PLY-01: The companion shall read the output files of completed runs and shall not change how an audit runs.
- FR-PLY-02: The companion shall write only to its own state folder, outside the audited repo.
- FR-PLY-03: The companion shall let the user confirm, dispute or defer each decided finding.
- FR-PLY-04: The companion shall report a finding as resolved only when a later comparable run parsed its files and no longer reports it, or when the user deleted the finding's anchor file before that run.
- FR-PLY-05: The companion shall give no points for an INDETERMINATE item or for an unconfirmed quality finding.
- FR-PLY-06: The companion shall record a disputed finding and shall remove it from the scored set.
- FR-PLY-07: The companion shall make no network call and no model call, and shall not run any agent tool.
- FR-PLY-08: The local web dashboard is a surface of the companion and is in scope. FR-PLY-01 to FR-PLY-07 shall apply to it. (Owner ruling on Q7, Dec 25, 2026.)

### Licence inspection
- FR-LIC-01: The tool shall report, for the purpose the user picks, one of four answers: Allowed, Allowed with conditions, Not allowed, or Unclear.
- FR-LIC-02: The tool shall read licence files, notice files, package fields, installed package metadata, and licence notices in JavaScript and Python source files.
- FR-LIC-03: The tool shall name the file and line behind each answer.
- FR-LIC-04: The tool shall report a part with no readable licence as Unclear. It shall never report such a part as Allowed.
- FR-LIC-05: The tool shall identify a licence from text only when the cleaned text equals a known text. A near match shall be Unclear.
- FR-LIC-06: The total answer shall be the worst part, in this order: Not allowed, Unclear, Allowed with conditions, Allowed.
- FR-LIC-07: The tool shall show development-only packages apart. They shall not change the total.
- FR-LIC-08: The tool shall ask whether the user wrote the code. The answer shall change only the reading of the root project.
- FR-LIC-09: Each licence answer shall say that it is information, not legal advice.
- FR-LIC-10: The tool shall state that it cannot find code copied with no notice, and that it does not prove provenance.
- FR-LIC-11: The command `slopres licence` shall need no intent file and shall write no file.
- FR-LIC-12: An audit shall write licence.json in the run folder and a summary in run.json. A licence answer shall not change the exit code.
- FR-LIC-13: The tool shall list each part that it could not read, with the reason.

## 4. Non-functional requirements

- NFR-01: Local first. A run shall need no network access and shall send no code or data to any server. One file, src/dashboard/server.ts, may import createServer and types from node:http, to listen on the loopback address 127.0.0.1 only. That listener shall open no connection. The browser form loads its own files from a web host before a run. After that load, it shall make no network request. The page shall set a rule that blocks outgoing requests from its scripts. Before it reads a file, it shall test that rule, and it shall stop if a request goes through. One file, src/web/start-test.ts, may call fetch for that test only. The parity harness files src/web/capture-fixtures.mjs, src/web/limit-fixtures.mjs, src/web/node-parity.mjs, and src/web/parity.mjs may use the network for tests only. They shall listen on the loopback address 127.0.0.1 only. The web build shall not pack them. The tool shall not ship them. The web page is the one other exception. It may request files from the named repo hosts only: api.github.com. It does so only after the user asks. It sends the user's token to that host only, and it keeps the token in memory only. It sends no code and no result to any server. One file, src/web/repo-host.ts, may call fetch for this. A second file, src/web/start-test.ts, may call fetch for the fence check only.
- NFR-02: Deterministic. The same repo state and the same intent files shall produce the same findings. Any step that uses a model shall be marked in the run record, and its output shall be marked UNVERIFIED.
- NFR-03: Open core. The engine and adapters are open source under the Apache License 2.0. (Decision D1, licence named Nov 24, 2026.)
- NFR-04: TypeScript on Node, with web-tree-sitter WASM grammars. No planned rewrite. A Rust component may replace one part only after a measured bottleneck in the tool's own code is shown with numbers. (Decision D6.)
- NFR-05: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark.
- NFR-06: No silent fallback. If an engine or indexer fails, the run record shall state the failure and the affected scope. The report shall show reduced coverage, not hide it.

## 5. Acceptance (Decision D4)

- ACC-01: The tool runs end to end on all three test subjects and writes a complete report for each.
- ACC-02: A hand checked sample of findings, drawn from all three reports, is at least 80% correct. Correct means: the verdict or finding matches the code and the intent text when read by a person, or when verified by an agent under FR-REP-09 with quoted evidence.
- ACC-03: Every Level 1 pseudocode line in the sample carries a correct file and line anchor.
- ACC-04: Every unresolvable item in the sample is marked UNRESOLVED or INDETERMINATE. None is stated as fact.

## 6. Kill line (Decision D4)

- KILL-01: The prototype fails, and the idea returns to a report, if the hand checked sample is under 50% correct, or if any test subject needs manual repair per repo for its run to finish.

## 7. Revision history

- 2026-12-28 — FR-LIC-01 to FR-LIC-13 added for licence inspection. Source: owner rulings on the build order, R-2 and R-3; design in docs/LICENCE-DESIGN.md.

- 2026-12-24: FR-PLY-01 to FR-PLY-07 added. Source: owner ruling.

- 2026-11-24 — Version 0.1 issued: prototype scope, functional and non-functional requirements, acceptance lines ACC-01 to ACC-04, kill line KILL-01. Source: owner, from decisions D1 to D7 in the Nov 24, 2026 exploration report.
- 2026-11-24 — FR-INT-07, FR-PSE-05, FR-REP-04, FR-REP-05, and FR-IF-04 added. Source: owner additions.
- 2026-11-24 — FR-REP-04, FR-REP-05, and FR-IF-04 clarified and ruled. The ruled wording replaces the first wording in the requirement lines. The additions were posted as record comments on the affected GitHub issues. Source: owner rulings.
- 2026-11-24 — FR-IF-01: the intent file list may be empty. A run with no intent file is valid. Source: owner decision.
- 2026-11-24 — FR-SPG-01 to FR-SPG-08 added. The implementation notes the owner accepted the same day are folded into the requirement text. Timing is recorded under the section heading. Source: owner additions; notes proposed by Muse and accepted by the owner.
- 2026-11-25 — The candidate set was removed and replaced by the Expanded set, a requirement section in standard form under section 3, timed as future work under its heading. The eleven lines are FR-ARC-01, FR-ARC-02, FR-MD-01, FR-MD-02, FR-DOC-01, FR-PSE-06, FR-INT-08, FR-REP-11, FR-APL-01, FR-APL-02, and FR-APL-03. The requirement count is now 61. This line supersedes the scope ruling line below and the candidate set line under it: no candidate section remains, and no item of the set is unruled. Source: owner ruling, Nov 25, 2026: the set is integrated into the SRS in full, labelled as future work, in accordance with SRS standards.
<!-- intent-excluded: revision history -->
- 2026-12-31 — FR-LIC-01 amended: the answer is for the purpose the user picks, not for one stated use. Source: owner rulings on docs/LINE3-LICENCE-PURPOSE-DESIGN.md.
- 2026-12-25 — NFR-01 amended to allow one loopback listener in src/dashboard/server.ts. FR-PLY-08 added for the local web dashboard. Source: owner rulings on Q3 and Q7 in docs/DASHBOARD-DESIGN.md.
- 2026-11-25 — Scope ruling corrected and recorded: CAND-01 is ruled into scope for implementation, and CAND-07 (apply step) and CAND-08 (diff context document) are added to the candidate set and ruled into scope with it, in the form the owner ruled on Nov 25, 2026. The three form a later batch after the Spaghetti set and enter no S1 to S8 scope. CAND-02 to CAND-06 stay unruled. This line corrects the candidate set line below, which held the whole set as unruled. Source: owner ruling, stated in the main chat on Nov 25, 2026 and confirmed in the side chat the same day after a record check.
- 2026-11-25 — Candidate set CAND-01 to CAND-06 recorded as UNRULED under its own heading, with the editor note. No requirement text changed. Source: owner ideas of Nov 25, 2026; feasibility notes by Muse, accepted for recording only.
- 2026-12-24 — Exclusion markers added. Seven lines are excluded from the counted set under rulings R1 and R2. NFR-05 rewritten under ruling R6. Source: docs/INTENT-C3-REWRITE-DESIGN.md.
- 2026-12-24 — FR-PLY-04 amended to count a deleted anchor file as resolved under C1 ruling 4. Source: docs/INTENT-C1-DESIGN.md and issue #39.
<!-- intent-included -->
- 2026-11-24 — FR-REP-06 added: each finding and each hand check item shows the source text at its anchors. Source: proposed by Muse; accepted by the owner.
- 2026-11-24 — FR-EXT-04 added: the subject repo dependency state is detected and recorded, and checks that rest on unresolved library code are INDETERMINATE. Timing: the checker repair batch. Source: proposed by Muse; approved by the owner.
- 2026-11-24 — FR-REP-07 added: a layered explanation on each finding in every class. First proposed as FR-INT-08; revised to cover every class on the owner's direction; FR-INT-08 was withdrawn and was never added. Timing: post-prototype, with the Spaghetti code batch. Source: proposed by Muse; accepted by the owner in revised form.
<!-- intent-excluded: revision history -->
- 2026-11-24 — Form change only: the narrative note in section 3 was removed. Its scope fact moved under the Spaghetti code findings heading, and its history moved to this section. No requirement text changed. Source: owner direction, for standard SRS form.
<!-- intent-included -->
- 2026-11-24 — FR-REP-07 implemented in a prototype continuation, ahead of its recorded timing, on the owner's direction (commit a5c48caf on codex/prototype-build).
- 2026-11-24 — FR-REP-08 and FR-REP-09 added: findings are presented as nested lists, not wide tables, and the hand check sample is also written as an agent verification file. Source: proposed by Muse from the owner's direction; accepted by the owner.
- 2026-11-24 — FR-REP-08 and FR-REP-09 implemented in a prototype continuation (commit b7c60559 on codex/prototype-build).
- 2026-11-24 — FR-REP-10 added, and ACC-02 reworded: a hand check sample may be marked by a person or by a verifying agent, with quoted evidence either way. The DESIGN section 8 protocol was amended to match. Source: owner direction; proposed by Muse and accepted by the owner.
- 2026-11-24 — FR-REP-09 amended: each item in the agent verification file names its subject repo, the instructions carry the repo paths and the copy rule, so any agent can be told to check a named repo against the list. Source: owner direction; proposed by Muse and accepted by the owner.
