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

The layer serves the No-Code Beginner first (owner ruling E1, Dec 24, 2026). The other two profiles still get value.

**No-Code Beginner (served first).** This is a person with no coding knowledge. On the first run you see a short list of work, not a long report. Each item says what the tool saw, why it matters, and what you can do next, in plain words. You can copy a text file and give it to your AI builder. The tool cannot yet put most code lines into plain English. Most lines read NOT RESOLVED. For now, the standing answer is the source-line-first rule in section 2: the tool shows your code line first and says what it cannot translate. The tool does not promise that you can judge every item. "Not sure" is a correct answer.

**AI-Assisted Builder.** This is a person who directs AI builders but cannot yet judge production code. You get the accuracy record of each class, the evidence for each call, and a repair prompt for your agent. You run the tool again and see if the problem pattern is gone. You learn what to ask for next time.

**Experienced Reviewer.** This is a person who can judge code. You get a ranked queue with rule IDs, anchors, evidence and known accuracy. You can dispute a wrong call in one step and it stays disputed. You skip the lessons. You use the run delta to check a refactor.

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

**Impact first (owner ruling E4).** The campaign leads with a small set: about one fifth of the decided findings. It is the set whose fix changes the metrics of section 3 the most. Lessons and action items come from this set first.

- A decided finding here is an open item that a metric counts: a decided SPAGHETTI CODE item, a POTENTIAL item, an INTENT FAIL item, or a QUALITY item that the user confirmed. Disputed items, hotspots and INDETERMINATE items are never in the set.
- The size of the set is one fifth of these items, rounded up.
- First come the INTENT FAIL items. One fix moves intent alignment by 1 divided by (PASS + FAIL).
- Then come work units. A work unit is all the other decided findings in one anchor file with the same `scope` (section 4). The impact of a unit is the sum of the class values of its items: SPAGHETTI CODE 1.0, POTENTIAL 0.9, confirmed QUALITY 0.2. These values are the share of correct items in S8 (section 6).
- The layer adds whole units, highest impact first, until the set reaches its size. So the set can be a little larger than one fifth. Equal units follow the group order below, then path order, then line order. If the INTENT FAIL items alone exceed the size, the set holds the first of them by file and line order.
- The rest of the campaign follows the groups below. The leading set changes the order only. An item stays in its group, so R10 does not change.
- The impact value is an estimate. One fix can remove fewer items than its unit holds.

**The layer says:** "This is the part of the topic with the most effect on your code. It is not the whole topic."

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

**Outside resources (owner ruling E5).** Each card has a resource field. It holds a small set of links to real outside learning material for the card's concept and the user's mode. The links are data that ships with the tool. The tool never opens or fetches a link (FR-PLY-07). It prints the link. The user opens it in their own browser. A resource never changes a finding, a verdict, a point or a metric.

The table has one row for each link. The columns include the rule list when an entry has one. Status is VERIFIED only when a person or an agent opened the URL and it showed the named material. All other rows are UNVERIFIED, and the card says so. An outside page can change after it is checked. The seed covers the concepts in this table. An empty rule list cell means the entry serves all rules of the concept.

| Concept | Mode | Title | Provider | URL | What it teaches | Status | Rules |
|---|---|---|---|---|---|---|---|
| Coupling and cycles | easy | Circular dependency | Wikipedia | https://en.wikipedia.org/wiki/Circular_dependency | What it means when modules depend on each other. | VERIFIED |  |
| Coupling and cycles | medium | JavaScript modules | MDN | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules | How one file exports code and another imports it. | VERIFIED | SPG-CYCLE-IMPORT |
| Coupling and cycles | hard | Dependency inversion principle | Wikipedia | https://en.wikipedia.org/wiki/Dependency_inversion_principle | How to turn a dependency around so modules are less tied. | VERIFIED |  |
| Shared mutable state | easy | Global variable | MDN Glossary | https://developer.mozilla.org/en-US/docs/Glossary/Global_variable | What a variable is that all code can see. | VERIFIED |  |
| Shared mutable state | medium | Variable scope, closure | javascript.info | https://javascript.info/closure | Where a variable is visible and how to keep it local. | VERIFIED |  |
| Shared mutable state | hard | Reading 8: Mutability & Immutability | MIT 6.031 | https://web.mit.edu/6.031/www/sp22/classes/08-immutability/ | The risks when more than one part can change the same value. | VERIFIED |  |
| Small functions | easy | Long Method | Refactoring.Guru | https://refactoring.guru/smells/long-method | Why a long function is hard to work with. | VERIFIED |  |
| Small functions | medium | Extract Method | Refactoring.Guru | https://refactoring.guru/extract-method | How to move a part of a function into its own function. | VERIFIED |  |
| Small functions | hard | Replace Nested Conditional with Guard Clauses | Refactoring.Guru | https://refactoring.guru/replace-nested-conditional-with-guard-clauses | How to make deep conditions flat. | VERIFIED |  |
| One source of truth | easy | Duplicate Code | Refactoring.Guru | https://refactoring.guru/smells/duplicate-code | Why two copies of the same code cause work. | VERIFIED |  |
| One source of truth | medium | Reading 4: Code Review | MIT 6.031 | https://web.mit.edu/6.031/www/sp22/classes/04-code-review/ | The "Don't repeat yourself" rule, with other review rules. | VERIFIED |  |
| One source of truth | hard | Beck Design Rules | Martin Fowler | https://martinfowler.com/bliki/BeckDesignRules.html | How "no duplication" fits with clear design. | VERIFIED |  |
| Clear function inputs | easy | Long Parameter List | Refactoring.Guru | https://refactoring.guru/smells/long-parameter-list | Why a function with many inputs is hard to use. | VERIFIED | SPG-PARAMS |
| Clear function inputs | medium | Introduce Parameter Object | Refactoring.Guru | https://refactoring.guru/introduce-parameter-object | How to group inputs that belong together. | VERIFIED | SPG-PARAMS |
| Clear function inputs | hard | More on Functions | TypeScript Handbook | https://www.typescriptlang.org/docs/handbook/2/functions.html | How types describe the ways to call a function. | VERIFIED | SPG-PARAMS, BUG-CALL-SIGNATURE-MISMATCH |
| Clear function inputs | easy | Functions | javascript.info | https://javascript.info/function-basics | What happens when a call gives fewer values than the function lists. | UNVERIFIED | BUG-CALL-SIGNATURE-MISMATCH |
| Clear function inputs | medium | Functions | MDN | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions | How a call's values fill a function's inputs, with default and rest inputs. | UNVERIFIED | BUG-CALL-SIGNATURE-MISMATCH |
| Failure handling | easy | Error handling, "try...catch" | javascript.info | https://javascript.info/try-catch | How code catches a failure. | VERIFIED | BUG-THROW-WITHOUT-HANDLER |
| Failure handling | medium | Control flow and error handling | MDN | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling | How to throw and catch errors in JavaScript. | VERIFIED | BUG-THROW-WITHOUT-HANDLER |
| Failure handling | hard | Errors | Node.js documentation | https://nodejs.org/api/errors.html | The error types in Node.js and how errors move to the caller. | VERIFIED | BUG-THROW-WITHOUT-HANDLER |
| Empty values | easy | Null | MDN Glossary | https://developer.mozilla.org/en-US/docs/Glossary/Null | What an empty value is. | VERIFIED |  |
| Empty values | medium | Optional chaining '?.' | javascript.info | https://javascript.info/optional-chaining | How to read a property when the object can be empty. | VERIFIED |  |
| Empty values | hard | Narrowing | TypeScript Handbook | https://www.typescriptlang.org/docs/handbook/2/narrowing.html | How checks in code tell the type system that a value is present. | VERIFIED |  |
| Unused code | easy | Dead Code | Refactoring.Guru | https://refactoring.guru/smells/dead-code | What unused code is and why to remove it. | VERIFIED |  |
| Unused code | medium | no-unused-vars | ESLint documentation | https://eslint.org/docs/latest/rules/no-unused-vars | What a linter counts as an unused variable. | VERIFIED |  |
| Unused code | hard | Knip | Knip documentation | https://knip.dev/ | How an outside tool finds unused files, exports and packages. | VERIFIED |  |
| Code matches intent | easy | Automated testing with Mocha | javascript.info | https://javascript.info/testing-mocha | How to write down what code must do and check it. | VERIFIED |  |
| Code matches intent | medium | Reading 6: Specifications | MIT 6.031 | https://web.mit.edu/6.031/www/sp22/classes/06-specifications/ | How to state what a function promises. | VERIFIED |  |
| Code matches intent | hard | 6.005 Software Construction | MIT OpenCourseWare (MOOC) | https://ocw.mit.edu/courses/6-005-software-construction-spring-2016/ | A full course on specifications, tests and code that is safe to change. | VERIFIED |  |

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

The main progress display is two metric families (owner ruling E2). Each metric shows its formula next to the number. The metrics are the reward. Points stay as a small second tally.

The values come from engine fields in the table of section 2. Two filters come from the layer's own records and are not engine fields (gap G11): the user's call (`judged` event) and the Resolved state (section 2, Prove step).

### Metric 1: intent alignment

"How much of what you said the code should do passed a check."

- Source: `statements[].verdict` in `gap-table.json`. Disputed intent items are left out.
- Formula, as shown: **Intent alignment = statements with PASS ÷ (statements with PASS + statements with FAIL).**
- Beside the number, as counts that are not part of the formula: "The tool could not decide N of M statements." and "You disputed D items."
- If PASS + FAIL is 0, the layer shows no number and says why.
- A PASS means that one named local check passed. It is not proof. Gap G8 applies: a check can use the wrong rule for your file.
- Example, audit of this repo at `96bdb25` with `SRS.md`: 15 ÷ (15 + 2) = 88 percent. The tool could not decide 74 of 91 statements. So 88 percent describes 17 statements only.

### Metric 2: code quality

"What the tool decided is wrong, and what is gone." It is a set of counts, one line for each class. It is not one score.

| Class line | Which items count | Record shown beside the line |
|---|---|---|
| SPAGHETTI CODE | `properties.class` is SPAGHETTI CODE and `properties.verdict` is not INDETERMINATE | 10 of 10 correct in S8 |
| POTENTIAL BUG | `properties.class` is POTENTIAL BUG and `properties.verdict` is POTENTIAL | 9 of 10 in S8, 5 of 10 in the first proof |
| QUALITY, confirmed by you | `properties.class` is QUALITY, `properties.verdict` is not INDETERMINATE, `ruleId` is not QUAL-HOTSPOT, and you confirmed the item | 4 of 20 in S8 |

- Formula, as shown: **Open = items of this class in the newest run that you did not dispute.**
- Formula, as shown: **Resolved = items of this class that an earlier run held, that a comparable later run made Resolved (section 2), that no newer run reports again, and that you did not dispute.**
- A third count stands beside them: "Unknown: U. The tool cannot tell." Unknown is never added to Resolved.
- A QUALITY item that you did not confirm is in no count.
- INTENT GAP items are in Metric 1, not here.
- Example, the same audit: SPAGHETTI CODE 44 open, POTENTIAL BUG 7 open, 0 resolved because there is one run.

### Modes (owner ruling E3)

The user chooses easy, medium or hard. Each rule is a test.

- M1. The mode is the user's choice. The layer stores it as the event `mode-set` (`seq`, `decidedAt`, `mode`). The newest event applies. With no event the mode is easy.
- M2. Lesson depth. Easy (surface): the card of section 2. Medium (intermediate): the card, the name of the pattern, and the suggestion text if one exists, with its suggestion wording (section 6). Hard (deep): the medium card, the check's evidence and numbers, the accuracy record of the class, and when the pattern can be acceptable.
- M3. Session size. A session is 3 items in easy, 5 in medium and 10 in hard. It takes items in campaign order. Each screen still holds one item. The event `session-started` (`seq`, `decidedAt`, `mode`) starts a session. The user can start another at once.
- M4. Resource set. The card shows rows for the current mode and the rule in its concept list. If a row has a rule list, that list must also contain the rule. An unmapped rule has no resource. An item that the tool could not decide has no resource. The Pattern line can still show the default concept name.
- M5. A mode never changes a finding, a verdict, a points value or a metric value.
- M6. The honesty wording of section 6 and the coverage facts show in all modes.

### Points (secondary, quiet tally)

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
- R17. To open the tool or import a run adds 0 points. The first item open and first prompt for each kind per repo add 1 point each. (Amended Dec 31, 2026. Source: owner ruling 7 in docs/LINE3-LICENCE-PURPOSE-DESIGN.md.)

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
| Mode set (event `mode-set`) | `seq`, `decidedAt`, `mode` |
| Session started (event `session-started`) | `seq`, `decidedAt`, `mode` |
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
| G11 | No engine field holds the user's call or the Resolved state, and the metrics need both | Compute them from `events.jsonl` with the section 4 match. No new data | None needed |
| G12 | No field says how much one fix changes the metrics | Impact-first order uses the class values from S8 (section 2). It is an estimate | Medium: a measured effect for each rule |

### Future question, recorded, not built (owner ruling E6)

Could a later version judge how well a user works with their own agentic coding tool and prompts?

- Owner's safety shape: safety and security come first.
- Current answer of this design: the layer runs no agent and makes no network call (FR-PLY-07, FR-META-03). So any such judging could only read local files that the user chooses to hand to it, with no stored credentials.
- This note is not a requirement and not a build step.

## 5. Surface

**Context.** The engine writes files. Triage needs to write decisions. The tool is local, runs with no network, and its CLI already runs in zsh and bash.

**Choices.**

- A. A CLI companion, `slopres-play`, that reads a run folder.
- B. A local web dashboard that reads the same run folder.

**Recommendation.** A, the CLI companion. Commands: `import <runFolder>`, `next`, `show <n>`, `judge <n> confirm|dispute|defer|note --reason <text>`, `prompt <n> --tool <name>`, `status`, `mode <easy|medium|hard>` sets the mode (section 3, rule M1). Each screen holds one item and one question. `status --md` writes a plain markdown summary.

**Why not B.** A web page cannot save a decision without a local server or a manual file export. A server adds a port, a process and more code to secure, and it needs an owner reading of the no network rule. It also delays the proof of the loop, which is the unknown part.

**Changes if.** The owner or a profile 1 reader cannot finish one item in the CLI without help. Then build B on the same event log and matching module.

**Ruling.** The owner accepted choice A, the CLI companion, on Dec 24, 2026.

Owner direction, Dec 24, 2026: CLI first. Desktop, mobile and web surfaces may be added later, in tandem with the companion; screen formatting for those surfaces is a later design pass. The logic stays apart from the screen code so the surfaces can reuse it.

**Ramifications.** The first slice serves profile 1 (the No-Code Beginner) first, within the limits of the terminal surface. `report.html` stays the reading surface and does not change. The logic lives apart from the screen code, so B can reuse it. An MCP tool set can be added later; it is not in this design.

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

The owner accepted the text in the appendix on Dec 24, 2026. The design merge applied it to `SRS.md` on Dec 24, 2026.

## 8. First build slice

Subject: this repo (slop-resurrector). It is the owner's own vibe-coded repo, and the observed run parsed all 34 files, so a delta is clean. Next subjects, not in this slice: founder-problem-discovery and AugmentrART.

### Deliverables

- `slopres-play` command in `src/play/`, TypeScript, no new packages.
- Screens written for the No-Code Beginner first: plain words, the quoted line before the pseudocode, one item on each screen.
- One weights and concepts table, and lesson cards for the rules the subject's run contains.
- The resource table of section 2 as a data file, with its VERIFIED or UNVERIFIED mark on each row.
- A `status` screen that leads with the two metrics and shows each formula next to its number. Points come after.
- The three modes (M1 to M6).
- The impact-first campaign order of section 2.
- Tests with `node --test`.
- A proof record: the two run folders' facts, the decision, the fix commit and the delta text. Run folders and state stay out of git.

### Functionalities

`import`, `next`, `show`, `judge`, `prompt`, `status`, `mode easy|medium|hard`. `next --new` starts a new session. Points R1 to R9, R12, R14 to R17. Concept clearing and achievements (R10, R11, R13) come after the slice.

### Data structures and algorithms

The records and the three pass match of section 4, plus the events `mode-set` and `session-started`. Only `events.jsonl` is stored. Metrics, the leading set, points and health are computed from it on each command.

### Testing

- The same run imported twice gives the same keys, 0 resolved and 0 new.
- Add one unrelated file: every earlier key still matches exactly.
- Insert lines above a finding: the key still matches.
- Unparsed anchor file, changed tool version or a new INDETERMINATE item: state is Unknown, not Resolved.
- One test for each of R1 to R9, R12 and R14 to R17.
- A search of `src/play/` finds no network API and no model client.
- `git status` in the audited repo is the same before and after each command.
- All commands run in zsh and bash.
- Change the mode: every finding, verdict, points value and metric value is the same as before.
- Resource links are data. A test shows that no command opens or fetches a link.
- On the proof runs, each metric that `status` shows equals a hand calculation from the run files and `events.jsonl`.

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

## Appendix: SRS amendment, applied Dec 24, 2026

The owner accepted this text on Dec 24, 2026. The design merge applied it to `SRS.md` on Dec 24, 2026. This text is the source of FR-PLY-01 to FR-PLY-07.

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
