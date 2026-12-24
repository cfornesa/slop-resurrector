# Gamified layer design (codename: Slop Resurrector)

Status: design only. No code exists for this layer. Owner ruling, Dec 24, 2026: the CLI surface (section 5) and the draft SRS amendment (appendix) are accepted. This ruling is not a build go. Date: Dec 24, 2026. Read at main tip `6dca0758970df2e182a150520b3ec1cfb18c1bed`.

Owner direction, in substance: stay true to the first intent of the tool. Work with real codebases made by vibe coding. Help the user understand them and improve them in a more game-like way, so the user learns AI and coding skills. A game with planted faults is not the ask. The engine is the foundation.

## Assumptions and checks before the design

- The layer reads the files of a finished run. It does not change how the engine runs.
- "Pareto concept" has no list in the repo. This design defines a short list in section 2.
- The November assisted hand check proposal (Proposal F) was not found in the repo or in its GitHub issues. This design uses its wording from the owner's direction: the engine makes a pre-check call first, and the user judges only disputes and INDETERMINATE items.
- The S8 numbers are on GitHub issue #31. `VERDICT.md` holds only the first verdict.
- One audit of this repo was run at the pin to check the output fields. Facts marked "observed" come from that run: 34 of 34 files parsed, 242 findings, `jscpd`, `opengrep` and `scip-typescript` absent.

## 1. Purpose and profiles

The layer turns one long report into a short list of work, one judgment at a time, and proves each change with a new run.

**A person with no coding knowledge.** On the first run you see a short list of work, not a long report. Each item says what the tool saw, why it matters, and what you can do next, in plain words. You can copy a text file and give it to your AI builder. Some code lines have no plain English form yet. The tool shows the code line and says so. The tool does not promise that you can judge every item. "Not sure" is a correct answer.

**A person who directs AI builders but cannot yet judge production code.** On the first run you see which findings the tool gets right most of the time and which it does not. You decide with the evidence in front of you. You send a repair prompt to your agent. Then you run the tool again and see if the problem pattern is gone. You learn what to ask for next time.

**An expert.** On the first run you get a ranked queue with rule IDs, anchors, evidence and known accuracy. You can dispute a wrong call in one step and it stays disputed. You skip the lessons. You use the run delta to check a refactor.

## 2. The core loop

1. **Run.** The user runs `slopres audit --repo <repo> --intent <files> --out <folder outside the repo>`, then imports the folder. Consumes: `run.json`.
2. **Campaign.** The layer groups the findings into work, ordered by value and confidence. Consumes: `findings.sarif`, `suggestions.json`, `gap-table.json`.
3. **Triage.** The user confirms, disputes or defers each item. Consumes: `findings.sarif` (evidence, quoted lines), `pseudocode.json`, `symbols.json`.
4. **Learn.** The layer shows one lesson for the finding's rule, using the user's own code. Consumes: `pseudocode.json`, `properties.sourceLine`, the anchor.
5. **Act.** The user fixes the code, or copies a repair prompt for an agent, or defers with a reason. Consumes: `suggestions.json`, `prompts/<tool>/<findingId>.txt`, `templates/prompts/`.
6. **Prove.** The user runs the engine again and imports the new folder. The layer says what is resolved, what is open, what changed and what is new. Consumes: the new `run.json`, `findings.sarif`, `gap-table.json`.

### Engine fields the layer uses

| Field | File in the run folder | Produced by | Note |
|---|---|---|---|
| `ruleId`, `level`, `message.text` | `findings.sarif` | `src/checkers/findings.ts`, `src/checkers/spaghetti.ts`, `src/checkers/intent.ts` | `level` is warning, error or note. It is not a severity scale. |
| `locations[].physicalLocation` (`uri`, `startLine`, `endLine`) | `findings.sarif` | same three files | Coverage items can have no location. |
| `properties.class` | `findings.sarif` | same three files | QUALITY, POTENTIAL BUG, INTENT GAP, SPAGHETTI CODE, and one stray value (gap G6). |
| `properties.verdict` | `findings.sarif` | same three files | FAIL, POTENTIAL, INDETERMINATE, or absent. |
| `properties.likelihood` | `findings.sarif` | `src/checkers/findings.ts` | LIKELY, on some dead code items only. |
| `properties.evidence` | `findings.sarif` | same three files | |
| `properties.symbol` | `findings.sarif` | `spaghetti.ts`, `findings.ts` | Present on some rules only. |
| `properties.intentId` | `findings.sarif` | `src/checkers/intent.ts` | |
| `properties.sourceLine[]` (`file`, `line`, `text`, `reason`) | `findings.sarif` | `src/evidence/source-lines.ts` | The quoted code line, or the reason there is none. |
| `properties.findingId` | `findings.sarif` | `src/cli.ts` | Valid inside one run only (gap G1). |
| `properties.suggestion`, `suggestionId`, `effect` | `findings.sarif` | `src/suggest/suggestions.ts` | Decided SPAGHETTI CODE items only. |
| `suggestions[]` (`id`, `findingId`, `ruleId`, `template`, `text`, `evidence`, `anchors`, `effect`) | `suggestions.json` | `src/suggest/suggestions.ts`, written by `src/cli.ts` | |
| `functions[]` (`id`, `name`, `file`, `startLine`, `endLine`, `lines[]` with `text`, `file`, `line`, `anchor`) | `pseudocode.json` | `src/render/pseudocode.ts` | An unmapped line reads NOT RESOLVED. |
| `symbols[]` (`id`, `kind`, `name`, `file`, `startLine`, `endLine`) | `symbols.json` | `src/collectors/tree-sitter.ts` | Used to find the function around an anchor. |
| `statements[]` (`id`, `sourceFile`, `sourceLine`, `text`, `class`, `verdict`, `evidence`) | `gap-table.json` | `src/intent/registry.ts`, `src/checkers/intent.ts` | A PASS has no SARIF result. It shows only here. |
| `repoPath`, `runDate`, `toolVersion`, `filesRead`, `intentFiles`, `collectors[]`, `dependencyState` | `run.json` | `src/cli.ts`, `src/collectors/dependency-state.ts` | Parse failures are the error strings of the tree-sitter collector. |
| `prompts/<tool>/<findingId>.txt` | run folder | `src/adapters/meta-prompts.ts` | FAIL and POTENTIAL items only. |

### Campaign order

The order is fixed and uses no judgment from a model.

1. **Untangle:** decided SPAGHETTI CODE items. Cycles first, then shared state, duplicate share, long or deep functions, parameter count.
2. **Check for breakage:** POTENTIAL BUG items with verdict POTENTIAL, then INTENT GAP items with verdict FAIL.
3. **Verify first:** QUALITY dead code and unused variable items, and duplicate pairs when `jscpd` ran. The record says many of these are wrong.
4. **For information:** hotspots. No points. The spaghetti rules measure the same concern with a better counter.
5. **Open questions:** all INDETERMINATE items. No points. Coverage items come last.

Inside a group, the file with the most items comes first, then path order, then line order. Paths the user excludes (for example test fixtures) are hidden and listed as excluded.

### Triage and the assisted check rule

The engine's call stands first. The user does not review code line by line and does not need to judge all items.

- **Confirm:** the user agrees that this is real work.
- **Dispute:** the user says the engine is wrong. A reason is required.
- **Defer:** not now. A reason is required.
- **INDETERMINATE items:** the user can note "problem", "not a problem" or "not sure". The note does not enter the scored set.
- **QUALITY items:** before Confirm is offered, the layer shows every text match of the name in the files the run read. This is a display, not a new check. It is how the verifier found wrong calls in S8.

### Learn moment

One card for each rule. The card has: what the tool saw, the anchor, the quoted line, the pseudocode of the function around it, why the pattern matters, and one question the user can ask their agent next time. The layer owns the card text (gap G4).

The quoted source line comes first. The pseudocode comes second, because most lines are NOT RESOLVED today (gap G3). The card states the count: "The tool can put 3 of 40 lines into plain English."

| Pareto concept | Rules |
|---|---|
| Coupling and cycles | SPG-CYCLE-IMPORT, SPG-CYCLE-CALL |
| Shared mutable state | SPG-SHARED-STATE |
| Small functions | SPG-VERBOSE-LENGTH, SPG-VERBOSE-BRANCHES, SPG-VERBOSE-NESTING |
| One source of truth | SPG-VERBOSE-DUPLICATE, QUAL-DUPLICATES |
| Clear function inputs | SPG-PARAMS, BUG-CALL-SIGNATURE-MISMATCH |
| Failure handling | BUG-THROW-WITHOUT-HANDLER, BUG-RESOURCE-NOT-CLOSED |
| Empty values | BUG-NULL-USE |
| Unused code | QUAL-DEAD-CODE, QUAL-UNUSED-VARIABLE |
| Code matches intent | INTENT-FAIL |

### Act step

- **Fix it yourself.** Edit the code. The layer does not edit any file in the audited repo.
- **Copy a repair prompt.** For POTENTIAL BUG and INTENT FAIL items, the layer copies the engine's `prompts/<tool>/<findingId>.txt` from the same run. The engine writes no prompt for SPAGHETTI CODE or QUALITY items (gap G5). For these, the layer fills the engine's template in `templates/prompts/<tool>.md` with the suggestion (if one exists), the anchors, the evidence and the numbers. For QUALITY items the first line asks the agent to prove that no use exists before it removes code. The output is a text file in the layer's state folder. The layer never runs an agent (Decision D5).
- **Defer** with a reason.

### Prove step and the result words

The layer matches the items of two runs (algorithm in section 4) and gives each earlier item one state:

- **Resolved:** "The tool no longer sees this pattern." All the conditions below are true.
- **Open:** "The tool still sees this pattern."
- **Changed:** the same rule in the same place now reports different facts. It counts as open.
- **Moved:** the same pattern is now in another file or under another name. It counts as open.
- **Unknown:** "This run cannot tell." It never counts as resolved.

Conditions for Resolved:

1. No item in the new run matches it.
2. Both runs have the same tool version, the same intent file list, the same collector states and the same dependency state.
3. Each anchor file was parsed in the new run, or the user deleted the file.
4. The new run has no INDETERMINATE item with the same rule, file and function. An INDETERMINATE message differs from a decided one, so the match key cannot show this.
5. For an intent item, the new `gap-table.json` shows PASS for that statement.
6. For a cycle item, the count of unresolved relations of that kind did not rise.

Then it shows the delta: "Since the last run: 1 resolved, 6 open, 0 new, 2 unknown."

"Resolved" is not "fixed" and not "proven safe". For example, any `try` in a function stops the throw check.

## 3. Progress rules

Points come from three events: a judgment, a resolved finding, a cleared concept.

| Class | Judgment points | Resolved points | Basis in the record |
|---|---:|---:|---|
| SPAGHETTI CODE, decided | 1 | 10 | 10 of 10 correct in S8 |
| POTENTIAL BUG, verdict POTENTIAL | 1 | 6 | 9 of 10 in S8, 5 of 10 in the first proof |
| INTENT GAP, verdict FAIL | 1 | 4 | 2 of 3 in S8, and the ID fault in gap G8 |
| QUALITY dead code, unused variable, duplicate pair | 0 | 2 | 4 of 20 in S8 |
| Hotspot | 0 | 0 | wrong counts in S8 |
| Any INDETERMINATE item | 0 | 0 | not a result |

Rules. Each one is a test.

- R1. A first Confirm or first Dispute of a SPAGHETTI CODE, POTENTIAL or INTENT FAIL item adds 1 point.
- R2. Confirm and Dispute add the same points, so the score does not push the user to agree.
- R3. Defer adds 0 points.
- R4. A later change of a judgment adds 0 points.
- R5. No judgment on a QUALITY item adds points.
- R6. A finding adds resolved points only if the user confirmed it before the run that resolved it.
- R7. A finding adds resolved points at most one time.
- R8. An INDETERMINATE item adds 0 points in all cases.
- R9. A disputed item adds 0 resolved points and leaves the health line and concept clearing.
- R10. A concept is cleared, and adds 20 points, when at least one of its findings earned resolved points and the newest run has no open, changed, moved or unjudged item of that concept in campaign groups 1 to 3. Disputed items do not count.
- R11. A concept adds its clear points at most one time for each repo.
- R12. Level is 1 plus the whole part of total points divided by 50.
- R13. Two achievements exist: "First proof" (first resolved finding) and "Concept cleared" (one for each concept).
- R14. The health line changes only when a new run is imported.
- R15. Each health point holds the resolved count and the new count for decided SPAGHETTI CODE and POTENTIAL items between two comparable runs.
- R16. If two runs are not comparable, the health line shows a gap and the reason, not a number.
- R17. To open the tool, to read a card or to import a run adds 0 points.

There are no streaks, no timers, no daily goals and no public ranking.

## 4. Data structures

### Location and limits

State lives in `~/.slopres/play/<repo name>-<first 12 hex of SHA-256 of the absolute repo path>/`. The environment variable `SLOPRES_PLAY_HOME` can replace `~/.slopres/play`. The layer refuses a state folder inside the audited repo. It reads the audited repo (for text matches) and writes nothing there.

`events.jsonl` is the only source of truth. It is append only. All other records are computed from it, so the same events give the same points.

### Records

| Record | Fields |
|---|---|
| Run record (event `run-imported`) | `seq`, `importedAt`, `repoPath`, `toolVersion`, `runDate`, `runFolder`, `intentFiles[]`, `collectors[]` (`name`, `status`), `dependencyState`, `filesRead[]`, `failedFiles[]`, `unresolvedCounts` (`imports`, `calls`), `intentVerdicts[]` (`key`, `verdict`), `items[]` |
| Finding item (inside a run) | `matchKey`, `ordinal`, `ruleId`, `class`, `verdict`, `likelihood`, `file`, `scope`, `message`, `quote`, `evidence`, `anchors[]`, `runFindingId`, `suggestion`, `effect` |
| Triage decision (event `judged`) | `seq`, `decidedAt`, `matchKey`, `ordinal`, `runSeq`, `call` (confirm, dispute, defer, note), `reason`, `actTool` |
| Points ledger entry (computed) | `eventSeq`, `matchKey`, `kind` (judgment, resolved, concept), `points`, `ruleRef` (R1 to R13), `weightsVersion` |
| Health point (computed) | `fromRunSeq`, `toRunSeq`, `resolved`, `new`, `comparable`, `reason` |

Run records copy what they need, so a deleted run folder does not break history.

### Finding identity

The engine has stable symbol IDs but no stable finding IDs. `findingId` is the position of a result in one SARIF file. Observed: one added file with one function changed the meaning of 230 of 242 IDs. Symbol IDs hold line and column, so they are not stable under edits. The layer makes its own key from existing fields:

- `scope` = `properties.symbol`, or the name of the smallest function in `symbols.json` that holds the anchor line. A name that starts with `anonymous-` becomes `anonymous`.
- `matchKey` for most rules = hash of `ruleId`, anchor file, `scope`, message with each digit run replaced by `#`, and the trimmed quoted line.
- Cycle rules: hash of `ruleId` and the sorted set of anchor files (import) or anchor file and function names (call).
- Intent items: hash of `ruleId`, `sourceFile` and statement text.
- Coverage items with no real anchor, and the "jscpd is absent" item: `ruleId` only. Observed: the engine anchors that item to the first file, so it moves when a file is added.
- Items with the same key get `ordinal` 1, 2, 3 in line order. Observed: 6 groups with 29 items share a key, 20 of them INDETERMINATE null checks. A group is counted by size, so a fixed twin reduces the count by one.

Matching runs in three passes: exact `matchKey` and `ordinal`; then `ruleId`, file and `scope` (Changed); then `ruleId`, message form and quote in another file or scope (Moved). Each new item matches at most one earlier item. A judgment follows an exact match only. A Changed or Moved item asks again. A second pass match with an INDETERMINATE item gives Unknown, not Changed.

This key was tried on real runs at the pin. Same code twice: 0 earlier items unmatched, 0 new. One file added: 0 unmatched, 1 new (the added function). Two lines added above the code in one file: 0 unmatched, 0 new.

### Engine gaps

None of these stops the loop. Each has a layer answer that uses fields that exist now.

| Gap | What is missing | Cost in the layer | Cost if fixed in the engine (separate ruling) |
|---|---|---|---|
| G1 | Stable finding ID | Matching module above, about 100 lines plus tests | Small: write SARIF `partialFingerprints` |
| G2 | Severity and confidence fields | Fixed table for group and weight | None needed |
| G3 | Full pseudocode. Observed: 2,421 of 2,774 lines are NOT RESOLVED | Quote first, state the count. Profile 1 stays weak here. | Large: a renderer batch on the syntax tree |
| G4 | Plain explanations in a data file. They exist only in `report.html` | About 17 lesson cards written for the layer | Small: write `explanations.json` |
| G5 | Repair prompts for SPAGHETTI CODE and QUALITY | Fill the engine templates, about 40 lines | Small: widen the adapter filter |
| G6 | INDETERMINATE null use items carry class `INDETERMINATE`, so `report.html` does not list them. Observed: 23 items | Take the class from the `ruleId` prefix | One line in `findings.ts` |
| G7 | Commit ID and run time in `run.json` | Import order and import time | Small |
| G8 | Intent checks are tied to this repo's own requirement IDs. S8 item F-0852 applied the wrong check to another repo | Intent items need a user Confirm to earn resolved points; the card warns | Medium: scope the checks to the intent file they belong to |
| G9 | Coverage for each rule as a field | Resolved conditions 2 to 6 | Medium |
| G10 | Full parse of large repos. Limits are 128 KiB a file and 100 files a run. AugmentrART: 523 of 622 files not parsed | Show coverage first. Unparsed files are never Resolved | Medium |

## 5. Surface

**Context.** The engine writes files. Triage needs to write decisions. The tool is local, runs with no network, and its CLI already runs in zsh and bash.

**Choices.**

- A. A CLI companion, `slopres-play`, that reads a run folder.
- B. A local web dashboard that reads the same run folder.

**Recommendation.** A, the CLI companion. Commands: `import <runFolder>`, `next`, `show <n>`, `judge <n> confirm|dispute|defer|note --reason <text>`, `prompt <n> --tool <name>`, `status`. Each screen holds one item and one question. `status --md` writes a plain markdown summary.

**Why not B.** A web page cannot save a decision without a local server or a manual file export. A server adds a port, a process and more code to secure, and it needs an owner reading of the no network rule. It also delays the proof of the loop, which is the unknown part.

**Changes if.** The owner or a profile 1 reader cannot finish one item in the CLI without help. Then build B on the same event log and matching module.

**Ruling.** The owner accepted choice A, the CLI companion, on Dec 24, 2026.

**Ramifications.** The terminal is not friendly for profile 1, so the first slice serves profiles 2 and 3 best. `report.html` stays the reading surface and does not change. The logic lives apart from the screen code, so B can reuse it. An MCP tool set can be added later; it is not in this design.

## 6. Honesty rules

### The accuracy record

| Proof | Overall | QUALITY | POTENTIAL BUG | INTENT GAP | SPAGHETTI CODE |
|---|---|---|---|---|---|
| First prototype (`VERDICT.md`) | 14 of 30, 47 percent, kill line triggered | 3 of 10 | 5 of 10 | 6 of 10 | not built |
| Repair batch (issue #17) | 26 of 30 | 6 of 10 | 10 of 10 | 10 of 10 | not built |
| Quality batch (issue #23) | 36 of 40 | 16 of 20 | 10 of 10 | 10 of 10 | not built |
| S8 (issue #31) | 25 of 43, line of 35 not met | 4 of 20 | 9 of 10 | 2 of 3 | 10 of 10 |

S8 also marked 8 of 10 suggestions correct and 7 of 10 INDETERMINATE reasons true. The QUALITY result moved from 16 of 20 to 4 of 20 between samples. One good sample does not make a class reliable. All samples are small.

### Wording for each class

| Class | What the user reads |
|---|---|
| SPAGHETTI CODE | "The tool measured this. In the last check, 10 of 10 items like this were correct." |
| Suggestion | "This is a suggestion. It is not proven. In the last check, 8 of 10 were correct." |
| POTENTIAL BUG | "This is a POTENTIAL bug. It is not proven." |
| Dead code | "This is LIKELY unused. Check before you remove it. This group is often wrong." |
| Unused variable, duplicate | "Check before you change it. This group is often wrong." |
| Hotspot | "For information. The branch count can be too high." |
| INTENT GAP | "Your intent file says one thing. The check says another. Read both. This check can use the wrong rule for your file." |
| INDETERMINATE | "The tool could not decide. This is not a pass." |

The layer never shows the words confirmed bug, safe, clean or passed for an item without that result. It shows the run's coverage (files read, parsed, failed, absent collectors) before the campaign.

### A wrong engine call

- Each lesson card says: "This is the pattern the tool saw. Your code can have a good reason for it."
- A dispute is recorded with its reason. The item leaves the scored set, the health line and concept clearing.
- The dispute stays on later runs while the exact match holds. The user can open it again.
- What the layer learns from disputes is a local record only: a count for each rule in this repo, shown on the card ("You disputed 3 of 5 items of this rule"). It changes no weight and no engine check. No model is called. The user can export the list as markdown to use as a fix record.
- If the user confirms a wrong call and changes code, the card has already shown the evidence and the accuracy words above. The layer cannot prove that a change is correct. It says: "Run your own tests."

## 7. Scope lines

This design is not:

- a hosted service, an account system or a billing system;
- a user of network calls or model calls;
- a public release or a public name (both are out of scope in SRS section 2);
- a change to any engine check, limit or pattern;
- an apply step that edits code (FR-APL-01 stays future work);
- a runner of any agent tool (Decision D5);
- a game with planted faults, scenes, characters or quizzes.

The SRS does not describe a companion that keeps state. It must be added before a build. The owner accepted the draft text in the appendix on Dec 24, 2026. It is not applied.

## 8. First build slice

Subject: this repo (slop-resurrector). It is the owner's own vibe-coded repo, and the observed run parsed all 34 files, so a delta is clean. Next subjects, not in this slice: founder-problem-discovery and AugmentrART.

### Deliverables

- `slopres-play` command in `src/play/`, TypeScript, no new packages.
- One weights and concepts table, and lesson cards for the rules the subject's run contains.
- Tests with `node --test`.
- A proof record: the two run folders' facts, the decision, the fix commit and the delta text. Run folders and state stay out of git.

### Functionalities

`import`, `next`, `show`, `judge`, `prompt`, `status`. Points R1 to R9, R12, R14 to R17. Concept clearing and achievements (R10, R11, R13) come after the slice.

### Data structures and algorithms

The records and the three pass match of section 4. Only `events.jsonl` is stored. Points and health are computed from it on each command.

### Testing

- The same run imported twice gives the same keys, 0 resolved and 0 new.
- Add one unrelated file: every earlier key still matches exactly.
- Insert lines above a finding: the key still matches.
- Unparsed anchor file, changed tool version or a new INDETERMINATE item: state is Unknown, not Resolved.
- One test for each of R1 to R9, R12 and R14 to R17.
- A search of `src/play/` finds no network API and no model client.
- `git status` in the audited repo is the same before and after each command.
- All commands run in zsh and bash.

### Criteria and pass test

Pass lines. All must hold.

- P1. One real audit of the subject is imported and the campaign shows its groups and coverage.
- P2. At least one finding is judged.
- P3. At least one confirmed finding outside `fixtures/` is fixed on a branch. A good candidate is SPG-PARAMS at `src/graph/store.ts:8` (`createGraphStore`).
- P4. A second real audit is imported and the delta shows that finding as Resolved, with every new item listed.
- P5. The build passes and all tests above pass.
- P6. The owner reads the screens and states the six loop steps in the owner's own words.

Kill lines. Any one stops the slice and returns it to design.

- K1. A field the loop needs does not exist and cannot be read or computed from current output.
- K2. Any part needs a network call or a model call.
- K3. Two imports of runs on unchanged code show any resolved or new item.
- K4. The fix in P3 cannot be shown as Resolved although the pattern is gone.

### Ramifications

- The first proof shows that the loop works. It does not show that the findings are right.
- Matching depends on message text. A later engine wording change breaks matches, and the tool version condition then gives Unknown. The version string is `0.1.0` today and must change when checks change.
- A fix in this repo changes the engine's own code and can add new findings. They are listed as new.
- Large repos get partial coverage (G10). The layer must say so before any score.

## Appendix: SRS amendment, DRAFT, not applied

The owner accepted this text on Dec 24, 2026. `SRS.md` is not edited. Applying it is separate work.

> **Section 2, add to scope:** one local companion command that reads run folders and keeps user decisions on the user's machine.
>
> ### Guided improvement (play layer)
> - FR-PLY-01: The companion shall read the output files of completed runs and shall not change how an audit runs.
> - FR-PLY-02: The companion shall write only to its own state folder, outside the audited repo.
> - FR-PLY-03: The companion shall let the user confirm, dispute or defer each decided finding.
> - FR-PLY-04: The companion shall report a finding as resolved only when a later comparable run parsed its files and no longer reports it.
> - FR-PLY-05: The companion shall give no points for an INDETERMINATE item or for an unconfirmed quality finding.
> - FR-PLY-06: The companion shall record a disputed finding and shall remove it from the scored set.
> - FR-PLY-07: The companion shall make no network call and no model call, and shall not run any agent tool.
>
> **Section 7, add:** date of ruling, FR-PLY-01 to FR-PLY-07 added. Source: owner ruling.
