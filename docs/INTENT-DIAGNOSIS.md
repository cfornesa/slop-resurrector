# Intent determinability diagnosis

Diagnosis only. No fix is designed or applied. Pin: `main` at `0eea342ca16c9e2af3ab2961a3079226acdd60f4`.

## 1. Run facts

One audit, in a fresh clone at the pin:

```
node dist/cli.js audit --repo . --intent SRS.md --out <folder outside the repo>
```

| Fact | Value |
| --- | --- |
| Tool version | 0.1.0 |
| Intent file | SRS.md |
| Files read / parsed / failed | 41 / 41 / 0 |
| Absent collectors | jscpd, opengrep, scip-typescript (exit code 2, reduced coverage) |
| Intent statements | 91 |
| Decided | 17 (15 PASS, 2 FAIL) |
| Undecided | 74 |

Difference from the play slice proof: the intent counts are the same (91, 17, 74). The proof ran at `a71a776` and parsed 34 files. This run is at the pin and parsed 41.

### Facts that change how to read the numbers

1. **The checker has no form-based patterns.** `src/checkers/intent.ts` picks a check by hard-coded requirement ID (17 IDs). All other statements fall to a class branch that never returns PASS or FAIL.
2. **`run.json` and the report's first screen say 107 INDETERMINATE, not 74.** `src/cli.ts:371-376` adds INDETERMINATE quality, bug and spaghetti findings to the intent counts. The spaghetti ones are added twice: they are already in `checkerResults`. The gap table (74) is the intent number.
3. **The FAIL on FR-BUG-05 is a checker error.** `src/checkers/intent.ts:110` takes every result whose rule starts with `BUG-`. That includes 24 INDETERMINATE coverage items, which are correctly not labelled POTENTIAL. The 30 decided bug results are all POTENTIAL.
4. **The PASS on FR-PSE-04 is thin.** 3069 of 3508 pseudocode lines are NOT RESOLVED. The check only asks that each such line has an anchor.
5. **The parser drops a line whose ID it has already seen** (`src/intent/registry.ts:41`). Such lines are not in the 91.

## 2. The decided 17

| Statement | Verdict |
| --- | --- |
| FR-BUG-05 | FAIL |
| FR-INT-02 | PASS |
| FR-INT-03 | PASS |
| FR-INT-05 | PASS |
| FR-PSE-01 | PASS |
| FR-PSE-02 | PASS |
| FR-PSE-04 | PASS |
| FR-PSE-05 | FAIL |
| FR-REP-01 | PASS |
| FR-REP-02 | PASS |
| FR-REP-03 | PASS |
| FR-REP-04 | PASS |
| FR-REP-05 | PASS |
| FR-IF-01 | PASS |
| FR-IF-03 | PASS |
| NFR-01 | PASS |
| NFR-04 | PASS |

## 3. Cause classes

| Class | Definition used here |
| --- | --- |
| C1 Form | No matcher in the checker holds this statement's form. There is nothing to miss. |
| C2 Wording | Evidence exists, and an existing matcher (an ID branch, the classifier, the TEST or METRIC route) should reach it but does not. |
| C3 No testable claim | No claim that code evidence could decide: vague, metadata, history, timing or process. |
| C4 Unprovable negative | The truth needs proof of absence, and the checker cannot prove it on this evidence. |
| C5 Foreign frame | The deciding frame ties to IDs or structures of another context (design gap G8). |

No class was added.

**How C1 and C2 are split.** Many C1 statements have implementing code. Under a looser reading of C2 ("any code evidence the checker does not see") they would all be C2. That reading leaves C1 almost empty, because the checker has no form patterns. So each C1 entry says whether code was sighted. "Sighted" means the code was found, not that it was shown to satisfy the statement.

**C5 is empty in this run.** This repo's IDs are the ones the checker is wired to. Gap G8 bites on other repos, or if an ID here changes its meaning. It appears only as a second class.

### The code each class claim rests on

Dispatch by ID, then fallback (`src/checkers/intent.ts`):

```ts
if (record.id === "FR-INT-02") { ... } else if (record.id === "FR-INT-03") { ... }
// ... 17 IDs in total ...
} else if (record.class === "UNCHECKABLE") {
  evidence = "The intent class is UNCHECKABLE. No executable check exists for this statement.";
} else if (record.class === "TEST") {
  const testFiles = files.filter((file) => /(?:^|\/)(?:test|tests|__tests__)(?:\/|$)|\.(?:test|spec)\.[^.]+$/.test(file));
  ...
} else {
  evidence = "The statement is STATIC, but no exact local graph query or named pattern matches it. The verdict is INDETERMINATE.";
}
```

Classifier (`src/intent/registry.ts`), first match wins:

```ts
if (/\b(metric|measured|at least\s+\d|under\s+\d|within\s+\d|\d+(?:\.\d+)?\s*(?:%|seconds?|ms|minutes?))\b/i.test(text)) return "METRIC";
if (/\b(test|acceptance|hand[- ]check|test run|last run|fixture)\b/i.test(text)) return "TEST";
if (/\b(shall|must|never|only|no network|no model|CLI|tool shall)\b/i.test(text)) return "STATIC";
return "UNCHECKABLE";
```

The TEST route does not match `src/play/checks.ts`, which is the repo's test file. Even when a test file matches, the branch never returns PASS, because no last-run result is stored.

## 4. The 74 undecided statements

Each statement is quoted in full from the run output, with its ID, source line, main class and second class.

### C1 Form (37)

- **FR-EXT-01** (SRS.md:20)
  - Statement: The tool shall extract every function, class, variable, and data structure definition from each in-scope source file, with file path and line range for each item.
  - Implementing code sighted: src/collectors/tree-sitter.ts. Universal claim ("every").
- **FR-EXT-02** (SRS.md:21)
  - Statement: The tool shall record call, read, write, and import relations between extracted items where the extractor can resolve them.
  - Implementing code sighted: src/collectors/tree-sitter.ts (`RelationRecord`).
- **FR-EXT-04** (SRS.md:23)
  - Statement: At the start of a run, the tool shall detect the subject repo's dependency state (its package file and lock file, and whether its libraries are installed), record that state in run.json and on the report's first screen, and mark each check that rests on unresolved library code as INDETERMINATE for that run, with the dependency state as the stated reason. (Owner addition, Nov 24, 2026; timing: with the checker repair batch.)
  - Implementing code sighted: src/collectors/dependency-state.ts. Note: the run assumptions say some checks are not marked, so a real check could FAIL it.
- **FR-QUAL-01** (SRS.md:26)
  - Statement: The tool shall report duplicate code blocks across files, with both locations for each pair.
  - Implementing code sighted: src/checkers/findings.ts (`duplicateResults`). It depends on jscpd, which was absent in this run.
- **FR-QUAL-02** (SRS.md:27, second C4)
  - Statement: The tool shall report functions with no incoming call relation and no entry point mark as dead code candidates, labelled LIKELY, never CONFIRMED.
  - Implementing code sighted: src/checkers/findings.ts (dead code candidates, `likelihood: "LIKELY"`).
- **FR-QUAL-03** (SRS.md:28)
  - Statement: The tool shall report unused variables where the graph shows a definition with no read relation.
  - Implementing code sighted: src/checkers/findings.ts (`QUAL-UNUSED-VARIABLE`).
- **FR-QUAL-04** (SRS.md:29)
  - Statement: The tool shall report complexity hotspots: functions above a stated length or branch count, with the numbers shown.
  - Implementing code sighted: src/checkers/findings.ts (`QUAL-HOTSPOT`).
- **FR-BUG-01** (SRS.md:32)
  - Statement: The tool shall report use of a variable that can be null or undefined on a path where it is not checked.
  - Implementing code sighted: src/checkers/findings.ts (`BUG-NULL-USE`), src/checkers/guards.ts.
- **FR-BUG-02** (SRS.md:33)
  - Statement: The tool shall report resources that are opened and not closed on all paths (files, handles, connections) where the graph can show it.
  - Implementing code sighted: src/checkers/findings.ts (`BUG-RESOURCE-NOT-CLOSED`).
- **FR-BUG-03** (SRS.md:34)
  - Statement: The tool shall report calls that do not match the target function's stated parameters (count or named argument mismatch) where types or signatures are available.
  - Implementing code sighted: src/checkers/findings.ts (`BUG-CALL-SIGNATURE-MISMATCH`).
- **FR-BUG-04** (SRS.md:35)
  - Statement: The tool shall report error handling gaps: operations that can throw, with no handler on the path, where the pattern set defines the operation as throwing.
  - Implementing code sighted: src/checkers/findings.ts (`BUG-THROW-WITHOUT-HANDLER`).
- **FR-INT-04** (SRS.md:42)
  - Statement: For each checkable statement, the tool shall record a verdict of PASS, FAIL, or INDETERMINATE, with the evidence for the verdict.
  - Implementing code sighted: src/checkers/intent.ts sets `verdict` and `evidence` on each record.
- **FR-REP-07** (SRS.md:61, second C3)
  - Statement: Each finding in the report, in every class (quality, potential bug, intent gap, and spaghetti code), shall carry a layered explanation, in this order. One: what was found, in plain English. Two: what the named concept means, in one or two plain sentences, with no assumed knowledge, and every technical term defined at its first use in the report. Three: why it matters, stated as the concrete harm or cost if the problem is left. Four: the smallest fix, or the smallest next step a reader can take. A reader who knows none of the code terms shall be able to state, after reading, what the problem is and what happens if it stays. (Owner addition, Nov 24, 2026; timing: post-prototype, with the Spaghetti code batch.)
  - Implementing code sighted: src/render/report.ts (`explain`, four layers). The last sentence (what a reader can state) is not a code fact.
- **FR-META-01** (SRS.md:67)
  - Statement: The tool shall write repair meta prompts as text files, tailored per agent tool (Codex, Claude Code, OpenCode Go, Mistral Vibe) from templates.
  - Implementing code sighted: src/adapters/meta-prompts.ts and the four files in templates/prompts/.
- **FR-META-02** (SRS.md:68)
  - Statement: Each repair prompt shall carry the finding IDs it addresses, the file and line anchors, and the numbers with their anchors.
  - Implementing code sighted: src/adapters/meta-prompts.ts (IDs, anchors, numbers).
- **FR-IF-02** (SRS.md:73)
  - Statement: The tool shall expose the same run through an MCP server with tools for: run audit, list findings, get pseudocode for one function, get the gap table.
  - Implementing code sighted: src/mcp.ts registers run_audit, list_findings, get_pseudocode, get_gap_table. This is the four tools the statement names.
- **FR-IF-04** (SRS.md:75, second C3)
  - Statement: The CLI runs in the standard macOS and Linux shells, zsh and bash, with no GUI dependency. At the close of each filed issue, the CLI still runs end to end. (Owner addition, Nov 24, 2026; wording clarified and ruled the same day. The owner's first wording named a "user-friendly shell" by the end of each "sprint"; the ruled wording names the shells and uses the issue close, because this project has issues and iterations, not sprints.)
  - Needs a run in zsh and bash, not a code pattern. The second sentence is about each filed issue (process).
- **FR-SPG-01** (SRS.md:79)
  - Statement: The tool shall report specific instances of logical workflow issues across files, each with its pattern from a stated pattern list (starting with call or import cycles across files), its files and lines, and the graph facts used.
  - Implementing code sighted: src/checkers/spaghetti.ts.
- **FR-SPG-02** (SRS.md:80)
  - Statement: The tool shall report specific instances of overly verbose code across files, judged by stated numbers only (function length, branch count, nesting depth, and duplicate share), with the number and the limit shown for each instance.
  - Implementing code sighted: src/checkers/spaghetti.ts.
- **FR-SPG-03** (SRS.md:81)
  - Statement: The tool shall report other specific instances of spaghetti-type code across files.
  - Implementing code sighted: src/checkers/spaghetti.ts.
- **FR-SPG-04** (SRS.md:82)
  - Statement: The tool shall provide specific, actionable change suggestions to improve and detangle logical workflow issues that are found, one template suggestion per finding, naming the smallest change that removes the named pattern.
  - Implementing code sighted: src/suggest/suggestions.ts (`templates`).
- **FR-SPG-05** (SRS.md:83, second C4)
  - Statement: The tool shall provide specific, actionable change suggestions to increase code efficiency and functionality to remedy overly verbose code that are found, stating the computed count the change reduces where one exists and stating no efficiency gain as fact.
  - Implementing code sighted: src/suggest/suggestions.ts (count effects, `forbidden` gain words).
- **FR-SPG-06** (SRS.md:84)
  - Statement: The tool shall provide specific, actionable change suggestions to detangle other instances of spaghetti-type code that are found, one template suggestion per finding, naming the smallest change that removes the named pattern.
  - Implementing code sighted: src/suggest/suggestions.ts (`templates`).
- **FR-SPG-07** (SRS.md:85, second C3)
  - Statement: The tool shall provide actionable suggestions to increase code efficiency and interpretability based on found logical workflow, verbose code, and other spaghetti-type code issues.
  - Implementing code sighted: src/suggest/suggestions.ts. The effect on efficiency is not decidable.
- **FR-SPG-08** (SRS.md:86, second C3)
  - Statement: All actionable change suggestions must be rooted in the mission of improving the codebase's quality, efficiency and architecture, and each suggestion shall link to a finding ID, its evidence, and one claimed effect (quality, a counted size or step reduction, or a relation change in the graph).
  - Implementing code sighted: src/suggest/suggestions.ts (`findingId`, `evidence`, `effect`). "Rooted in the mission" is not decidable.
- **FR-ARC-01** (SRS.md:90)
  - Statement: The tool shall assess the software design of the checked repo from the graph. It shall report structure facts as findings, including fan-in, fan-out, import cycles, and module size, each with its counts as evidence. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-ARC-02** (SRS.md:91)
  - Statement: Where the graph facts match a standard software pattern, the tool may name the pattern and shall give a recommendation that follows from the named facts. A pattern name shall be stated as a likely reading with its evidence, never as a fact. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-MD-01** (SRS.md:92)
  - Statement: The tool shall show where a markdown intent file may be stale against the current code, for one named file or for all intent files in the run. For each stale point, the tool shall propose replacement text and shall show the code fact the proposal rests on. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-DOC-01** (SRS.md:94)
  - Statement: The tool shall generate a draft SRS document for a whole codebase from the graph, the pseudocode, and the facts its checks record. The draft shall state what the code does, and it shall be marked as generated on its face. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-PSE-06** (SRS.md:95)
  - Statement: The tool shall render pseudocode at line level and at block level, side by side with the code lines it renders, under the pseudocode rules of this document. This line extends the Pseudocode family. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-INT-08** (SRS.md:96)
  - Statement: The user shall be able to select one requirement from an intent file, and the tool shall list every piece of code relevant to it, with the link evidence for each piece. This line extends the Intent gap family. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-REP-11** (SRS.md:97)
  - Statement: The tool shall suggest a plain English comment for a block of code where a comment would raise interpretability, and shall print the suggestion in the report at its anchor. A suggestion may be carried into the apply step (FR-APL-01) as a proposed comment insertion. The audit run itself never writes into the checked repo. This line extends the Report family. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-APL-01** (SRS.md:98)
  - Statement: The tool shall provide an apply step, separate from the audit run. The apply step shows each proposed change as a diff at its anchor in its file. The user approves or declines each change, one item at a time, one file at a time, or a group in bulk. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-APL-03** (SRS.md:100)
  - Statement: The tool shall export a diff context document in markdown. The document carries the total diffs of the proposed changes, for the user to hand to an agent tool (Claude Code, Codex, Antigravity, or another). The export always carries the total diffs; the user's accept or decline gates only what the tool applies itself under FR-APL-01, never what the export carries. The document states, change by change, which changes the user accepted and which the user did not, so the agent tool can see what the tool already applied and what stands open. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work.
- **FR-PLY-03** (SRS.md:105)
  - Statement: The companion shall let the user confirm, dispute or defer each decided finding.
  - Implementing code sighted: src/play/cli.ts (`judge`).
- **FR-PLY-04** (SRS.md:106, second C4)
  - Statement: The companion shall report a finding as resolved only when a later comparable run parsed its files and no longer reports it.
  - Implementing code sighted: src/play/progress.ts (`compare`). Tests T4 and T5 cover it.
- **FR-PLY-06** (SRS.md:108)
  - Statement: The companion shall record a disputed finding and shall remove it from the scored set.
  - Implementing code sighted: src/play/progress.ts (`dispute`). Test T5 R9 covers it.

### C2 Wording (8)

- **INT-003** (SRS.md:5)
  - Statement: This document is written in the product's own intent format. Each requirement has one ID and one statement. The prototype must be checkable against this document by its own gap table.
  - Evidence: src/intent/registry.ts gives each statement one unique ID. src/checkers/intent.ts already tests this, but only in the branch `record.id === "FR-INT-02"`. This statement has another ID.
- **INT-005** (SRS.md:13, second C3)
  - Statement: In scope: one local CLI, one local HTML report, JS, TS, and Python files, three test subjects (the AugmentrART repo, the My Own Making repo, and this project's own repo).
  - Evidence: src/collectors/tree-sitter.ts (`EXTENSIONS`: JS, TS, Python), src/cli.ts, src/render/report.ts. src/intent/registry.ts `classify` sends it to TEST because of the words "test subjects". The TEST branch in src/checkers/intent.ts looks only for test file paths.
- **INT-006** (SRS.md:14, second C4)
  - Statement: one local companion command that reads run folders and keeps user decisions on the user's machine.
  - Evidence: src/play/cli.ts, src/play/state.ts (`statePath`). src/intent/registry.ts `classify` finds no "shall" or "must", so it returns UNCHECKABLE. src/checkers/intent.ts then runs no check.
- **FR-INT-06** (SRS.md:44)
  - Statement: A METRIC statement shall be judged only against stored measured data with a stated date range. If no data exists, the verdict shall be INDETERMINATE. Example form: page load under 3 seconds on at least 95% of pages; the verdict compares the measured share against 0.95 and shows both numbers.
  - Evidence: the METRIC branch in src/checkers/intent.ts returns INDETERMINATE when no data file exists. The statement is classed METRIC because its *example* holds numbers (src/intent/registry.ts `classify`). The checker then looks for a data file that the statement does not name.
- **FR-REP-06** (SRS.md:60)
  - Statement: Each finding in the report, and each item in a hand check sample, shall show the source text it rests on: the exact line at each anchor, quoted in full when the line is 200 characters or fewer, and quoted in part with the cut marked when the line is longer. A finding that rests on no quotable line shall state why, in place of the quote. (Owner addition, Nov 24, 2026.)
  - Evidence: src/evidence/source-lines.ts (`attachSourceLines`, 200-character cut). src/intent/registry.ts `classify` sends it to TEST because of the words "hand check". The TEST branch in src/checkers/intent.ts looks only for test file paths.
- **FR-REP-08** (SRS.md:62)
  - Statement: Findings shall be presented as a nested list, one block per finding, in the report and in the hand check sample: the finding as the head line, and its class, anchors, evidence, quoted source text, layered explanation, and suggestion as nested items under it. Findings shall not be presented as rows of a wide table. The gap table stays a table. (Owner addition, Nov 24, 2026.)
  - Evidence: src/render/report.ts, src/adapters/verification-file.ts (`blockFor`). Sent to TEST by the words "hand check" (src/intent/registry.ts). The TEST branch in src/checkers/intent.ts looks only for test file paths.
- **FR-REP-09** (SRS.md:63)
  - Statement: The tool shall also write the hand check sample as an agent verification file: one markdown file that opens with instructions to the verifying agent (read the code at each anchor in the repo named in the item, mark each item correct or not correct, quote the code or fact that decides it, change no code, and write the marks into a copy of the file, leaving the original unchanged), followed by one nested block per item carrying the name of the subject repo the item was drawn from, the finding ID, the class, the anchors, the claim, the quoted source text, and an empty verdict and evidence field for the agent to fill. The instructions shall name the path of each subject repo on the machine that made the run, and shall state that an agent who cannot find that path shall locate the repo by its name or report the item INDETERMINATE. The returned marks, with their evidence, are the hand check record; the owner accepts the record or names the items in dispute. (Owner addition, Nov 24, 2026.)
  - Evidence: src/adapters/verification-file.ts (`writeVerificationFile` and its instruction lines). Sent to TEST by the words "hand check" (src/intent/registry.ts).
- **NFR-03** (SRS.md:115, second C3)
  - Statement: Open core. The engine and adapters are open source under the Apache License 2.0. (Decision D1, licence named Nov 24, 2026.)
  - Evidence: LICENSE holds Apache License 2.0. src/intent/registry.ts `classify` returns UNCHECKABLE because the line has no "shall" or "must". "Open source" (publication) is not a code fact.

### C3 No testable claim (16)

- **INT-001** (SRS.md:3)
  - Statement: Version 0.1, 2026-11-24. Status: prototype scope only.
  - Document metadata.
- **INT-002** (SRS.md:4, second C5)
  - Statement: Authority: decisions D1 to D7 in the exploration report at ~/workspace/research_notes/intent-gap-verifier-tam-sam-som-20261124/report.md.
  - Document metadata. It points at a report outside this repo.
- **INT-004** (SRS.md:9, second C1)
  - Statement: The tool reads a codebase and its explicitly identified markdown intent. It shows, in plain English, where the code and the intent differ, where the code can break, and what each function does. The mission is interpretability: the vibes work with the intent, and the intent is evaluated as code.
  - Purpose statement. It names a mission, not a pass line.
- **FR-INT-07** (SRS.md:45)
  - Statement: Intent gap findings must be human-readable, interpretable and directly actionable. (Owner addition, Nov 24, 2026.)
  - "Human-readable, interpretable and directly actionable" has no pass line.
- **FR-REP-10** (SRS.md:64, second C2)
  - Statement: The hand check sample may be marked by a person, or by a verifying agent under FR-REP-09. An agent mark is valid only when its evidence field quotes the code or fact that decides the item. The owner may accept the record or name items in dispute. A disputed item is re-marked by a person or by a second, different agent, and the re-mark stands. An agent mark of INDETERMINATE counts as not correct in the sample count. (Owner addition, Nov 24, 2026.)
  - A rule about who marks a sample and how the owner accepts it. It is about process.
- **INT-008** (SRS.md:78)
  - Statement: Timing: post-prototype. This section is not part of the prototype scope in section 2, the acceptance lines in section 5, or the kill line in section 6. It is implemented after the prototype verdict is read.
  - Timing note about scope.
- **INT-009** (SRS.md:89)
  - Statement: Timing: this set is future work. It was ruled into the requirement set by the owner on Nov 25, 2026, so that later work is read against it. It enters no Spaghetti issue (S1 to S8, issues #24 to #31). Each part is designed and filed as its own batch when its turn comes, and its open design values are settled at that design. No code editor is required for any part of this set; the local report is the reading surface (Decision D2).
  - Timing note about process.
- **NFR-05** (SRS.md:117)
  - Statement: Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms.
  - "Plain English", "one idea per sentence" and "simple words" have no pass line as written.
- **ACC-01** (SRS.md:122, second C5)
  - Statement: The tool runs end to end on all three test subjects and writes a complete report for each.
  - An acceptance or kill line. It judges runs and a hand check, not this repo's code.
- **ACC-02** (SRS.md:123, second C5)
  - Statement: A hand checked sample of findings, drawn from all three reports, is at least 80% correct. Correct means: the verdict or finding matches the code and the intent text when read by a person, or when verified by an agent under FR-REP-09 with quoted evidence.
  - An acceptance or kill line. It judges runs and a hand check, not this repo's code.
- **ACC-03** (SRS.md:124, second C5)
  - Statement: Every Level 1 pseudocode line in the sample carries a correct file and line anchor.
  - An acceptance or kill line. It judges runs and a hand check, not this repo's code.
- **ACC-04** (SRS.md:125, second C5)
  - Statement: Every unresolvable item in the sample is marked UNRESOLVED or INDETERMINATE. None is stated as fact.
  - An acceptance or kill line. It judges runs and a hand check, not this repo's code.
- **KILL-01** (SRS.md:129, second C5)
  - Statement: The prototype fails, and the idea returns to a report, if the hand checked sample is under 50% correct, or if any test subject needs manual repair per repo for its run to finish.
  - An acceptance or kill line. It judges runs and a hand check, not this repo's code.
- **INT-010** (SRS.md:141)
  - Statement: 2026-11-25 — Scope ruling corrected and recorded: CAND-01 is ruled into scope for implementation, and CAND-07 (apply step) and CAND-08 (diff context document) are added to the candidate set and ruled into scope with it, in the form the owner ruled on Nov 25, 2026. The three form a later batch after the Spaghetti set and enter no S1 to S8 scope. CAND-02 to CAND-06 stay unruled. This line corrects the candidate set line below, which held the whole set as unruled. Source: owner ruling, stated in the main chat on Nov 25, 2026 and confirmed in the side chat the same day after a record check.
  - Revision history line.
- **INT-011** (SRS.md:142)
  - Statement: 2026-11-25 — Candidate set CAND-01 to CAND-06 recorded as UNRULED under its own heading, with the editor note. No requirement text changed. Source: owner ideas of Nov 25, 2026; feasibility notes by Muse, accepted for recording only.
  - Revision history line.
- **INT-012** (SRS.md:146)
  - Statement: 2026-11-24 — Form change only: the narrative note in section 3 was removed. Its scope fact moved under the Spaghetti code findings heading, and its history moved to this section. No requirement text changed. Source: owner direction, for standard SRS form.
  - Revision history line.

### C4 Unprovable negative (13)

- **INT-007** (SRS.md:15, second C3)
  - Statement: Out of scope: any hosted service, any billing, any public release, any name claim, any orchestration of other agent tools (Decision D5, deferred), any language beyond JS, TS, and Python.
  - An out-of-scope list. Each item needs proof of absence. Some items (public release, name claim) are not code facts.
- **FR-EXT-03** (SRS.md:22, second C1)
  - Statement: Where a relation cannot be resolved, the tool shall record it as UNRESOLVED. It shall not guess a target.
  - "Shall not guess a target" is an absence. The positive half (UNRESOLVED) is in src/collectors/tree-sitter.ts.
- **FR-INT-01** (SRS.md:39, second C1)
  - Statement: The tool shall read intent statements only from files the user names (for example AGENTS.md, CLAUDE.md, an SRS file). It shall not treat unnamed documents as intent.
  - "Shall not treat unnamed documents as intent" is an absence. `parseIntentFiles` in src/intent/registry.ts reads only the names it gets.
- **FR-PSE-03** (SRS.md:50, second C1)
  - Statement: Names and numbers in pseudocode shall match the code exactly. No paraphrase may change a name, a number, or a condition.
  - "No paraphrase may change a name, a number, or a condition" is a universal absence.
- **FR-META-03** (SRS.md:69)
  - Statement: The tool shall not run, drive, or hold a session in any agent tool. It writes text. The user pastes it. (Decision D5.)
  - "Shall not run, drive, or hold a session" is an absence.
- **FR-MD-02** (SRS.md:93, second C1)
  - Statement: The user shall decide each proposed markdown change. The tool shall not edit any markdown file. A proposal the user has not decided stays open and is reported as open. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work. "Shall not edit any markdown file" is an absence.
- **FR-APL-02** (SRS.md:99, second C1)
  - Statement: The apply step shall write only the changes the user approved, and nothing else. The audit run stays read-only: a run never writes to the repo it audits. No code editor is built; the diff is the review surface. (Owner ruling, Nov 25, 2026.)
  - Not built. No code for this feature was sighted. The SRS marks it future work. "Only the changes the user approved" is an absence.
- **FR-PLY-01** (SRS.md:103)
  - Statement: The companion shall read the output files of completed runs and shall not change how an audit runs.
  - "Shall not change how an audit runs" is an absence.
- **FR-PLY-02** (SRS.md:104)
  - Statement: The companion shall write only to its own state folder, outside the audited repo.
  - "Only to its own state folder" is an absence. The guard is `statePath` in src/play/state.ts. Test T7 in src/play/checks.ts covers part of it.
- **FR-PLY-05** (SRS.md:107, second C1)
  - Statement: The companion shall give no points for an INDETERMINATE item or for an unconfirmed quality finding.
  - "No points" is an absence. `eligible` in src/play/progress.ts and test T5 R8 cover it.
- **FR-PLY-07** (SRS.md:109)
  - Statement: The companion shall make no network call and no model call, and shall not run any agent tool.
  - No network call, no model call, no agent tool: absences. Test T6 in src/play/checks.ts scans for the first two.
- **NFR-02** (SRS.md:114, second C1)
  - Statement: Deterministic. The same repo state and the same intent files shall produce the same findings. Any step that uses a model shall be marked in the run record, and its output shall be marked UNVERIFIED.
  - Determinism is the absence of any difference between runs. Code text cannot show it. A run-twice comparison can.
- **NFR-06** (SRS.md:118, second C1)
  - Statement: No silent fallback. If an engine or indexer fails, the run record shall state the failure and the affected scope. The report shall show reduced coverage, not hide it.
  - "No silent fallback" and "not hide it" are absences.

## 5. Counts

| Class | Statements |
| --- | --- |
| C1 Form | 37 |
| C2 Wording | 8 |
| C3 No testable claim | 16 |
| C4 Unprovable negative | 13 |
| C5 Foreign frame | 0 |
| **Undecided** | **74** |
| Decided | 17 |
| **Run total** | **91** |

37 + 8 + 16 + 13 + 0 = 74. 74 + 17 = 91.

## 6. Fix shape per class

"Could move" counts statements that could reach PASS or FAIL if the fix works. Sizes are rough and no fix is designed.

| Class | Fix shape | Size | Could move |
| --- | --- | --- | --- |
| C1 | A general evidence link: a local map from a requirement ID to named code and named tests. The checker reads the map and a stored test result. Each statement also needs its own link written. | Large | 28 of 37 (9 are not built) |
| C2 | Repair the classifier so example numbers and words such as "hand check" do not choose the route. Then add a check for each of the 8 statements. The routing repair alone moves none. | Small | 6 of 8 (see the correction below) |
| C3 | Stop parsing metadata, timing notes and history as statements. Rewrite vague lines with a pass line. | Small | 0 as written |
| C4 | Scoped absence checks, like the NFR-01 scan, with the scope stated. Use stored test results where a scan cannot work. | Medium | 7 of 13 (2 not built, 4 hard) |
| C5 | Scope each check to the intent file it belongs to (G8). | Medium | 0 on this repo |

**Correction, after the clause check in [INTENT-FIX-C2-DESIGN.md](INTENT-FIX-C2-DESIGN.md).** This section first said C2 could move 8 and gave a ceiling of 60. Six can move: INT-003, INT-006 and NFR-03 on any self audit, and FR-REP-06, FR-REP-08 and FR-REP-09 only when a verification sample is written. INT-005 and FR-INT-06 cannot. The class of each statement is unchanged.

C4 that could move: FR-INT-01, FR-META-03, FR-PLY-01, FR-PLY-02, FR-PLY-05, FR-PLY-07, NFR-02. INT-007 and the others held back (INT-007, FR-EXT-03, FR-PSE-03, NFR-06) are universal or mix in non-code facts.

A PASS from an evidence link or a scoped scan is weak. It says one named check passed. It is not proof. A link that only tests that a symbol exists would raise the decided count without raising trust. A link should name a test with a stored result.

## 7. Recommended order and ceiling

| Order | Work | Gain | Size | Why here |
| --- | --- | --- | --- | --- |
| 1 | C2 routing and checks | 6 | Small | Most gain for each unit of size. |
| 2 | C1 evidence link with stored test results | 28 | Large | Largest total gain. Step 3 reuses it. |
| 3 | C4 scoped absence checks | 7 | Medium | Smaller gain for its size. |
| 4 | C3 statement clean-up (SRS change, needs an owner ruling) | 0 | Small | Removes noise from the total. It decides nothing. |

Fix the FR-BUG-05 checker error first or with step 1. It gains no count, but it is a false FAIL in the headline number.

**Honest ceiling: 58 of 91 statements** could be decided on this repo as it is now (64%). 3 of the 58 need a run that writes a verification sample.

- 58 = 17 decided now + 28 C1 built + 6 C2 + 7 C4.
- It excludes 16 C3 lines, 11 future-work lines with no code, 4 hard C4 lines, and 2 C2 lines (INT-005, FR-INT-06).
- The theoretical upper bound is 75 (91 - 16 C3). It needs all 11 future features built, the 4 hard absences made checkable, and INT-005 and FR-INT-06 made decidable.
- **91 cannot be reached with the statements as written.** 16 lines hold no decidable claim.

Removing non-requirement lines from the total would raise the decided share without deciding more. Report it as a change of total, not as progress.

## 8. Display note for the play layer (DRAFT, not applied, for a later design amendment)

> Show the decided share beside the alignment number, on the same line.
> Proof run form: "Intent alignment: 88%, on 19% of statements decided (17 of 91)."
> When PASS + FAIL is 0, show no number, as now.

The same amendment should say which undecided count the report's first screen shows (see run fact 2).
