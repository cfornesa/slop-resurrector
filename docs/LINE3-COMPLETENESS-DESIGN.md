# Line 3 design extension: completeness on all three surfaces

Status: DESIGN ONLY. No code changes. Nothing here is a build go. Date: Dec 30, 2026. Read at `main` `b0542618b4c991538b274df009efad349f94a441`.

## How to read this document

- "Source:" names the file, record or ruling behind a point.
- "ASSUMPTION" marks a point with no source. A build must prove it or report it.
- "Stage 1" means `docs/LINE3-DESIGN.md`.
- "Starter" means the owner's brief for this design lane.
- "O1" to "O13" point to the open questions at the end.
- "CLI" is the play command. "Dashboard" is the local web dashboard. "Web" is the static browser page of Stage 1, which does not exist yet.
- "A family" is one of the four skill families.
- Quoted screen text is proposed text.

## Gate 0

| Check | Result |
| --- | --- |
| Fresh clone from the remote, in a durable folder | Done |
| HEAD and `origin/main` equal the pin | Yes, both `b0542618b4c991538b274df009efad349f94a441` |
| Branch | `claude/line3-completeness-design`, made from the pin |
| Clean build (remove `dist`, then build) | Passed |
| Suite, all `*checks.js` except the three named helpers | 318 tests, 317 pass, 0 fail, 1 skipped |
| Tool version, licence schema, rules | 0.36.0, 1.2, 8 (`src/collectors/licence.ts`; `src/cli.ts`) |
| Machine | macOS arm64, Node 24.15.0 |

### Where the Starter, the record and the code differ

The code governs (Starter; AGENTS.md).

1. **The family rulings are not in the repo.** The Starter dates them: direction on Dec 24, names on Dec 26, Choice B on Dec 30, 2026. Stage 1 D6 dates the family ruling Dec 29. No other file at the pin records any of them. This design takes the Starter as standing. See O1.
2. **Gap G8 is wider than the record says.** The record says intent checks are tied to this repo's IDs (`docs/GAMIFIED-DESIGN.md` G8). The code does more. In `src/checkers/intent.ts`, the branches for `FR-IF-01`, `NFR-01`, `NFR-04` and others run for any repo. A probe at the pin used a new project named `other-app`. Its intent file held three unrelated sentences with those three IDs. All three read **FAIL**. A user can get a false FAIL today. X4 fixes this first.
3. **"Hard" mode.** The Starter gives lessons a span from surface to intermediate. `docs/GAMIFIED-DESIGN.md` rule M2 names hard mode "deep". X3 keeps the lesson content at surface to intermediate. Hard mode adds the check's evidence, not a longer course. See O2.
4. **One history.** The Starter asks for counts computed from the same history. The CLI and dashboard share one event log. The web has its own, and the two cannot join (Stage 1 D5). X1 says what this means. See O3.

---

## X1. Family lines on all three surfaces

**Answer to Stage 1 Q7: yes.** The CLI and the dashboard show family lines. This overrules the Stage 1 proposal (Source: ruling Q8 Choice B, Starter). Node output changes on purpose.

### One builder, three hosts

One new function, `familyLines`, builds the text. It lives in `src/play/families.ts`. It reads the computed progress and `src/play/families.json` (Source for the data file: Stage 1 D6). No surface writes its own family text.

The CLI and dashboard already share builders. `statusPage` shows `status()`. `itemPage` shows `card()`. The import page shows the output of the CLI `import` command (Source: `src/dashboard/pages.ts`). So a change in `src/play/` reaches both. `pages.ts` needs no family code.

### The names

In this order, everywhere (Source: Starter; Stage 1 D6):

1. Programming literacy
2. AI literacy
3. Artificial Intelligence concepts
4. Critical thinking and problem solving

### The mapping

The Stage 1 D6 table stands. These rows are added. X2 defines the rules.

| Family | Concept | Rule |
| --- | --- | --- |
| AI literacy | Keys and secrets | BUG-AI-KEY-IN-SOURCE |
| AI literacy | Checking model output | BUG-AI-OUTPUT-UNCHECKED |
| AI literacy | Code matches intent | INTENT-FAIL (in D6 today) |
| Artificial Intelligence concepts | Output limits | BUG-AI-NO-OUTPUT-LIMIT |
| Artificial Intelligence concepts | Instructions and data | BUG-AI-INPUT-IN-INSTRUCTIONS |
| Artificial Intelligence concepts | Cut-off replies | BUG-AI-STOP-NOT-CHECKED |

The whole table is a design choice (ASSUMPTION). Each rule has one family.

Each new concept also goes in `conceptRules`. That map is written twice, in `src/play/groups.ts` and `src/play/import.ts`. `concept()` names an unlisted rule "Code matches intent", so a missing row is a silent fault. A test fails when the engine can emit a rule that the family file does not list (Source: Stage 1 D6).

### What counts

Two kinds of verified event count (Source: Stage 1 D6):

1. **Proven fix.** The user confirmed a finding, and a later comparable run made it Resolved. This is the test that sets "First proof" in `src/play/progress.ts`.
2. **Cleared concept.** Rule R10. It counts for the family of the concept.

A judgment, a mode change, a read card and an import count for nothing. An INDETERMINATE item never counts. One fix can also clear its concept. It then counts twice, once of each kind.

"Comparable" means the whole pair of runs. `compare()` calls a pair not comparable for any of these: a new tool version, a new intent file list, new collector states, a new dependency state, a new project path, or one decided item it cannot tell about. A fix in such a pair earns points but no family event. This follows the "First proof" test as written. See O4.

`compute()` today does not keep the list of proven fixes by comparable pair. It keeps only the first. The build adds that list. It adds no new event type.

A count is never stored. It is computed from the history each time. A proven fix stays counted if the item later returns, as points do (rules R7 and R11).

### The level rule

Level is 1 plus the whole part of the count divided by 5 (Source: Stage 1 D6 proposal; not yet ruled, see O5).

### The exact forms

| State | Line |
| --- | --- |
| Count above 0 | "AI literacy: level 2. 5 proven fixes and 1 cleared concept." |
| Count 0, the family is live | "AI literacy: level 1. 0 proven fixes and 0 cleared concepts." |
| Count 0, the family is not live | "AI literacy: No check in this version can prove this skill yet." |

- Singular words are used for 1: "1 proven fix", "1 cleared concept".
- Stage 1 proposed "6 proven changes". A cleared concept is not a change. So the line names both kinds.
- "Live" is a mark for each family in `families.json`. It is true when a rule of that family works for a user's own project. Programming literacy and critical thinking are live today (Source: Stage 1, split test). AI literacy and Artificial Intelligence concepts become live only when their Stage 4b gate passes. INTENT-FAIL alone does not make AI literacy live, because it works for this repo only.
- A live family with no item in the newest run gets a second line: "The newest run has no item of this skill. This is not a pass."
- Before any import, the block reads "Skill families" and then "No run has been imported."

The block, as printed:

```text
Skill families
Levels count this project only.
Programming literacy: level 2. 5 proven fixes and 1 cleared concept.
AI literacy: No check in this version can prove this skill yet.
Artificial Intelligence concepts: No check in this version can prove this skill yet.
Critical thinking and problem solving: level 1. 0 proven fixes and 0 cleared concepts.
The newest run has no item of this skill. This is not a pass.
```

### Where the lines stand

| Place | CLI | Dashboard | Web (Stage 1 D2) |
| --- | --- | --- | --- |
| One item | `next` and `show`: "Skill: AI literacy." under the "Item N" line | Item and Show screens, the same card | Item and Show screens, the same card |
| Status | `status`: the block after the cleared concept lines. With `--md`, the heading is `# Skill families` | Status page, the same text | Status screen, the same text |
| After an import | `import`: one line for each new verified event and each new level | Import page result | Import screen |
| Report | None. See below. | None. See below. | Report screen: the block below the report frame |
| Judge, mode, prompt | None | None | None |

Lines after an import:

- "Skill AI literacy: 1 new proven fix."
- "Skill AI literacy: 1 new cleared concept."
- "Skill AI literacy: level 2."

A hotspot has no family, so its card has no Skill line. An INDETERMINATE item shows the line, but it can never count.

### Where a family line cannot stand

- **`report.html`, on every host.** The engine writes it from one run. It does not read play history. FR-PLY-01 says the companion does not change how an audit runs. The web block sits outside the report frame, so D4 parity holds (Source: Stage 1 D6).
- **Prompt files.** They are text for an agent tool, not a progress view.
- **The MCP server.** It is not one of the three surfaces. It has no play history.

### One history, two stores

The rule, the names and the text are the same on all three. The counts are the same for the same events.

The CLI and dashboard read one `events.jsonl`, so their counts always agree. The web keeps history in browser storage, under a different project path (Source: Stage 1 D5). A user who uses the CLI and the web on one project will see two counts. This design does not hide that. The web status screen adds: "This count is from the history in this browser." See O3.

---

## X2. The AI rules

### What the engine can see today

The parser records each call with its line, its method name and its argument count. It does not record argument names or values. It does not record which library a client object came from, when the call is a method on that object ("receiver type is not known") (Source: `src/collectors/tree-sitter.ts`). The repo has no rule about AI (Source: `patterns/`; `src/play/campaign.ts`).

**So the current engine supports none of the five new rules.** All are future work.

### Engine changes they need

| No. | Change | What it does |
| --- | --- | --- |
| E1 | Model call finder | A new pass over the syntax tree. It reads import lines, finds client objects made from a listed SDK, and records each model call with its option names and literal values. |
| E2 | Value steps inside one function | It follows a value from one name to another inside one function only. |
| E3 | Secret removal | One step that removes a found secret from every output text before it is written. |

E1 also has these limits and duties:

- The listed SDKs ship as data, in `src/checkers/ai-sdks.json`. The first release lists the Anthropic and OpenAI SDKs for JavaScript, TypeScript and Python (ASSUMPTION: these cover most user projects). See O6.
- Each SDK method name and option name in that file is checked against the provider's own documentation by the build. This design states none of them as proven (ASSUMPTION).
- E1 follows a client that one file exports and another file imports, one step only.
- A call on a listed client that E1 cannot read is recorded. It gives INDETERMINATE, not silence.
- Direct web requests to a model service are not found. Other SDKs are not found. The report says so.
- `run.json` records the SDK list version and the number of model calls found. Zero calls found is never shown as a pass.
- E1 reads code. It makes no model call and no network call (AGENTS.md).

### What all five rules share

- **Class:** POTENTIAL BUG. **Verdicts:** POTENTIAL or INDETERMINATE. No rule gives PASS or FAIL (Source: SRS FR-BUG-05; AGENTS.md). Using this class means no new class, report section or point table (design choice, ASSUMPTION).
- **Pattern file:** each rule has a named file in `patterns/` (Source: DESIGN.md section 4).
- **Evidence:** file, line, quoted line, the SDK, the method, and the fact that fired the rule.
- **No item:** a project with no model call gets no AI item.
- **Proven fix:** the user confirmed the item. A later comparable run no longer has it, under every Resolved condition in `compare()`. That includes: the file was parsed or deleted, and no INDETERMINATE item of the same rule stands in the same file and function.
- **Accuracy:** no AI rule has a hand check yet. The card must not borrow the class record. Today hard mode prints "Class check: 9 of 10" for every POTENTIAL BUG (`src/play/campaign.ts`). For an AI rule it must print "No record." until its own check exists.

### The rules

**R-AI-1. BUG-AI-KEY-IN-SOURCE** (AI literacy; needs E1 and E3)

- Teaches: a secret key does not belong in code.
- Reads: the key option of a listed SDK client.
- POTENTIAL: the value is a literal string that is not empty. Message: "POTENTIAL: a secret key is written in the code."
- INDETERMINATE: the value is joined or built from parts.
- Evidence: the line, with the key replaced by "[secret removed]". The key itself is never written.
- Proven fix: the literal is gone, and the key comes from outside the code. The tool cannot see whether the old key was replaced or is still in Git history. The card says so.
- E3 is required, not optional. Today quoted lines and pseudocode copy source text into the run folder, the report, the history and the prompts (Source: SRS FR-REP-06, FR-PSE-03). This rule must not ship without E3.

**R-AI-2. BUG-AI-OUTPUT-UNCHECKED** (AI literacy; needs E1 and E2)

- Teaches: what a model sends back is input you must check.
- Reads: the value returned by a model call, inside the same function.
- POTENTIAL: the value reaches a JSON read with no handler, or reaches `eval`, `exec`, a new function from text, or `innerHTML`.
- INDETERMINATE: the value is passed to another function before any of these.
- Evidence: the call line, each step of the value, and the use line.
- Proven fix: the use is inside a handler, or is gone. A handler shows that failure is caught. It does not show the output is right. The card says so.

**R-AI-3. BUG-AI-NO-OUTPUT-LIMIT** (Artificial Intelligence concepts; needs E1)

- Teaches: a model reads and writes in tokens, and a limit bounds the reply.
- Reads: the option names of a model call.
- POTENTIAL: the options are written at the call, and none is an output limit.
- INDETERMINATE: the options come from a variable or a spread.
- Evidence: the call line and the option names found.
- Proven fix: a limit option is present at the call.
- Where a provider already requires the limit, the rule adds little (ASSUMPTION: at least one listed SDK does).

**R-AI-4. BUG-AI-INPUT-IN-INSTRUCTIONS** (Artificial Intelligence concepts; needs E1 and E2)

- Teaches: instructions and data are different. Text from a user can change what a model does.
- Reads: the instruction part of a model call.
- POTENTIAL: an input of the enclosing function is joined into the instruction text.
- INDETERMINATE: the instruction text comes from another function or file.
- Evidence: the input name, the join line and the call line.
- Proven fix: the input is no longer in the instruction text. The tool cannot tell whether the input is safe elsewhere. It cannot tell where the input came from. A fixed, trusted input gives a wrong call, and the user disputes it.

**R-AI-5. BUG-AI-STOP-NOT-CHECKED** (Artificial Intelligence concepts; needs E1 and E2)

- Teaches: a reply can stop before it is complete.
- Reads: the use of a reply and of its stop reason, inside the same function.
- POTENTIAL: the reply text is used, and no line reads the stop reason.
- INDETERMINATE: the whole reply object leaves the function.
- Evidence: the call line, the use line, and the field names searched.
- Proven fix: the function reads the stop reason. The tool does not judge what the code then does.

### A fix that the tool can read wrongly

A user can move a call behind their own wrapper. E1 may then lose the call, and the item can read Resolved. E1 lowers this risk with INDETERMINATE for calls it cannot read. It does not remove the risk. "Resolved" already means "the tool no longer sees this pattern", not "fixed" (`docs/GAMIFIED-DESIGN.md` section 2).

### Accuracy gate

A rule makes its family live only after a hand check of its findings on real projects with model calls, outside this repo. Pass line: at least 80 percent correct (Source for the figure: SRS ACC-02; its use here is a design choice). This repo has no model call, so it cannot be that project. See O7.

### Rules considered and not designed

- "The prompt is good" or "the user reviewed the AI code". No record can show this.
- "The user understands". A lesson read is not an event.
- A floating model name, such as one ending in "-latest". It fits E1, but the first release does not need it.

---

## X3. The lessons

### The form

A lesson keeps the three-part form in `lessons` in `src/play/campaign.ts`: what the tool saw, why it matters, and one question for your agent. The honesty line, mode lines and resources are added by `card()` as today.

| Mode | What the card adds | Depth |
| --- | --- | --- |
| Easy | The three parts and the quoted line | Surface |
| Medium | The concept name | Surface to intermediate |
| Hard | The evidence, the class check line, and when the pattern can be fine | Intermediate, with the check's own facts |

Source: `docs/GAMIFIED-DESIGN.md` rule M2; `card()`. A mode never changes a finding or a number (M5). The word "model" needs one plain definition at its first use on a card (Source: SRS FR-REP-07): "A model is the AI service your code sends text to."

### Minimum for a first release

Five new lessons, one for each new rule. INTENT-FAIL already has one. So each AI family has three lessons.

| Rule | What the tool saw | Why it matters | Question |
| --- | --- | --- | --- |
| BUG-AI-KEY-IN-SOURCE | A secret key is written in this code. | Anyone who reads the code can use the key. | Can we read this key from outside the code? |
| BUG-AI-OUTPUT-UNCHECKED | The code uses a model reply with no check. | A reply can be wrong or badly formed. | How do we check this reply before we use it? |
| BUG-AI-NO-OUTPUT-LIMIT | This model call sets no limit on the reply length. | A long reply can cost more and take longer. | What limit fits this task? |
| BUG-AI-INPUT-IN-INSTRUCTIONS | Input text is part of the model instructions. | That text can change what the model does. | Can we send this input apart from the instructions? |
| BUG-AI-STOP-NOT-CHECKED | The code does not read why the reply stopped. | A reply can be cut off before its end. | How will the code know the reply is complete? |

The INTENT-FAIL lesson says "A local check disagrees with an intent statement. The check can use the wrong rule for your file." After X4, the second sentence changes for a form match to: "Read the statement and the evidence together."

`report.html` needs its own layered explanation for each new rule (Source: SRS FR-REP-07; `src/render/report.ts`).

### Outside resources

They are shipped data in `src/play/resources.json`, in the form it uses now:

```json
{ "concept": "Keys and secrets", "mode": "easy", "title": "...", "provider": "...",
  "url": "...", "teaches": "...", "status": "UNVERIFIED", "rules": ["BUG-AI-KEY-IN-SOURCE"] }
```

- The first release needs 15 rows: one for each new concept and mode.
- A row is VERIFIED only when a person or an agent opened the address and saw the named material (Source: `docs/GAMIFIED-DESIGN.md` section 2).
- A first release ships no UNVERIFIED row for an AI concept (ASSUMPTION).
- A provider page is a fair source for how that provider's service works. The row names the provider.
- This design names no addresses. It has opened none.
- The tool never opens or fetches a link (SRS FR-PLY-07).

### What a lesson may never claim

- That the code is safe, secure or private after a fix.
- That a key is no longer exposed.
- That a check of a reply makes the reply true.
- That moving input out of instructions stops every injection.
- That a limit fixes cost.
- That the user has learned a skill. A count shows proven fixes and cleared concepts only.
- That a finding is a proven bug (AGENTS.md).
- That a fact about one provider is true for all of them.
- Any price, token size or model name that can go out of date.

---

## X4. Intent checks for a user's own intent file (gap G8)

### How statements are read

No change to reading. `parseIntentFiles` takes each line that is not a heading, a table rule, a comment or code. It gives an ID and a class by key words (Source: `src/intent/registry.ts`). It reads only files the user names (SRS FR-INT-01).

A free sentence cannot be checked without a model. No model is allowed (AGENTS.md). So the engine checks a **closed set of sentence forms**. A statement matches a form only as a whole sentence. Names go in backticks. Letter case and the final full stop do not matter. Nothing else is guessed. A near match stays INDETERMINATE.

### Step 1: stop the false FAIL

The checks that decide by requirement ID run only for this repo, by the same `self` test the registered checks use (`package.json` name). For every other project those statements go to the forms, then to INDETERMINATE. `samples/first-run-intent.md` uses `NFR-01` and `NFR-04`; the build must check that the sample run still shows what the README says.

### The forms

| No. | Form | PASS | FAIL | INDETERMINATE |
| --- | --- | --- | --- | --- |
| F1 | "No function shall have more than N lines." | All files parsed, none over N | A function over N, named | None over N, but a file failed |
| F2 | "No function shall have more than N parameters." | As F1 | As F1 | As F1, or a count is missing |
| F3 | "The code shall not import `X`." | All files parsed, no import of X, no import built at run time. Bounded. | An import line of X | A failed file or a built import |
| F4 | "Only `path` shall import `X`." | As F3, outside `path` | An import elsewhere | As F3 |
| F5 | "The project shall declare `X` as a dependency." | The manifest lists X. This does not show X is used. | A readable manifest does not list X | No readable manifest |
| F6 | "The project shall not declare `X` as a dependency." | A readable manifest does not list X. Bounded. | The manifest lists X | No readable manifest |
| F7 | "The file `path` shall exist." | The file is there | It is not | The path leaves the project |
| F8 | "The code shall not call `X`." | **Never** | A call written as X | No such call is seen |

- F8 cannot PASS, because a call can hide behind another name. This follows the fail-only method (Source: `docs/INTENT-FAILONLY-DESIGN.md`).
- A bounded PASS carries the words "Bounded search.", with what was and was not searched. `readRun` already counts those words.
- F1 and F2 need the function sizes the parser already records. F3 to F8 need import and call text that the parser reads. No model is needed.
- "Shall" and "must" both match. "Should" does not match. A wish is not a rule (ASSUMPTION).

### What stays INDETERMINATE

- Any sentence that matches no form. This is most of a normal intent file.
- What a screen looks like, how code behaves when run, speed, cost, and ease of use.
- Statements about tests passing. No stored result exists (Source: `src/checkers/intent.ts`).
- A METRIC statement with no stored data (SRS FR-INT-06).

The evidence for an unmatched statement reads: "No check form matches this statement. See the list of check forms." The list ships with the tool and shows in the report.

### What this means for progress

- Only a form that can PASS can become a proven fix. `compare()` needs a PASS for the statement (`src/play/progress.ts`). An F8 failure can be confirmed and fixed, but it reads Open or Unknown, never Resolved.
- A fix for F5 or F6 changes the manifest. That changes the dependency state. It earns points, but no family event (see X1).
- Editing the statement gives Changed, not Resolved. So a user cannot prove a fix by weakening the rule.
- The card prints the accuracy "2 of 3" for intent items. That figure is from the old ID checks. A form item prints "No record."
- The mission line holds: the tool still cannot decide most statements. The screen keeps a sentence that says so.

### It serves every family

The forms let a user state their own rule about code size, parameters, imports or calls. INTENT-FAIL then fires for real users. The event counts for AI literacy only, because a rule has one family (Stage 1 D6). See O8.

### Build estimate

**About 4 to 8 runner hours and 2 to 3 owner gate hours (ASSUMPTION).**

Basis: today `intent.ts` is 155 lines and `registry.ts` is 87 lines. This needs one new module of about 200 to 250 lines, tests of about 250 lines, a gate of about 20 lines in `intent.ts`, and three fixtures for each of eight forms. For scale, `docs/SCOPING-DEC28.md` section 5.1 put the whole web line at 30 to 55 runner hours. No record gives a measured rate for this kind of work.

---

## X5. The stage split

### Stage 4a: the family surfaces

Builds: `families.json` for all four families, `families.ts`, the proven fix list in `progress.ts`, the card line, the status block, the import lines, and the web screens of X1.

Order:

1. **4a-1** data file and builder.
2. **4a-2** CLI and dashboard. Needs no web code. It can be built before Stage 3.
3. **4a-3** web screens. Needs Stage 3 and the Stage 4 screens.

The AI concept rows may go in the data file early. The two AI families stay not live.

| Proof | Fixtures | Pass line |
| --- | --- | --- |
| Every rule the engine can emit is in the file | The rule list from the engine and patterns | A missing rule fails the test |
| Counts are right | Event logs: none; one proven fix; one cleared concept; a disputed item; a pair that is not comparable; a fix that returns | Each count and level equals a hand count |
| Only the new text changed | The same log, run at the parent commit and the build | `status`, `next` and `import` differ only by the added family lines. Points, metrics and campaign order are equal |
| Surfaces agree | One log, read by CLI and dashboard | The family lines are byte equal |
| Web agrees with Node | One log, given to both | The family lines are byte equal |
| Nothing else moved | The suite | All pass by the clean-build method |

### Stage 4b: the AI content

In dependency order:

| Step | Builds | Fixtures and comparison | Pass line |
| --- | --- | --- | --- |
| 4b-1 | The ID gate (X4 step 1) | The `other-app` probe; the self audit before and after | The probe gives 0 FAIL. Self audit verdicts do not change |
| 4b-2 | Forms F1 to F8 | For each form: a PASS, FAIL and INDETERMINATE case (F8 has no PASS) | Each verdict as the table says. A near match gives INDETERMINATE. F8 never gives PASS |
| 4b-3 | E1 and the SDK list | Calls in JavaScript, TypeScript and Python; a shared client; a wrapper; no model call | Each call found or recorded as unread. Method names checked against provider documents |
| 4b-4 | E3, then R-AI-1 and R-AI-3 | A fake key; a joined key; options at the call and from a variable | The fake key appears in no output file. Verdicts as X2 says |
| 4b-5 | E2, then R-AI-2, R-AI-4, R-AI-5 | One firing, one fixed and one unclear case for each | Verdicts as X2 says |
| 4b-6 | Lessons, report text, resources, concept rows | Each new rule | Each rule has a lesson and three checked links. No sentence over 25 words |
| 4b-7 | Fix loop | For each rule: import, confirm, fix, import | The item reads Resolved and adds one family event. The unclear case reads Unknown |
| 4b-8 | Accuracy check, then mark families live | Real projects with model calls | At least 80 percent correct for each rule |

Rules for 4b:

- A rule ships with its lesson, never before it.
- A new rule needs a new tool version. The first run after it does not compare with the run before it. No fix is proven across that step.
- A new tool version also makes the licence test old (Stage 1 Q9).
- "Concepts cleared: N of 9" becomes "N of 14".
- Forms and AI rules do not depend on each other. 4b-1 and 4b-2 can be built first and alone.

---

## X6. Proposed amendment texts

These are proposals for the owner. None is applied.

### `docs/LINE3-DESIGN.md`, D6

Add to the mapping table the five AI rows of X1. Replace the "Artificial Intelligence concepts | none | no rule" row with the three concept rows.

Replace the "Surfaces" section and its closing paragraph with:

> ### Surfaces
>
> One builder writes the family lines for the command line tool, the local dashboard and the web page. The places and the exact forms are in docs/LINE3-COMPLETENESS-DESIGN.md, section X1. `report.html` does not change. A family that is not live, with no verified event, reads: "No check in this version can prove this skill yet." It shows no level.

### `docs/LINE3-DESIGN.md`, split test and open questions

Add under "Split test result":

> Owner ruling, Dec 30, 2026 (Q8, Choice B): the AI content stays in this line. Stage 4 splits into 4a, surfaces, and 4b, AI content. See docs/LINE3-COMPLETENESS-DESIGN.md.

Change the Q7 row to "Answered: yes. See the completeness design, X1." Change the Q8 row to "Answered: Choice B."

In D2, screen 8 "Status" keeps its text. In D2, screen 9 "Import", add to **Shows**: "and the new family lines."

In D1, the sentence "For your own intent file, this version can decide very few statements." changes after 4b-2 to:

> For your own intent file, this version checks only a fixed list of sentence forms.

### SRS.md

Add to section 3:

> ### Skill families
> - FR-PLY-09: The companion shall place each rule in one of four skill families, and shall count only proven fixes and cleared concepts.
> - FR-PLY-10: Each surface of the companion shall show the same family lines for the same history.
>
> ### AI use findings
> - FR-AI-01: The tool shall report potential faults at model calls made through a listed SDK, each labelled POTENTIAL, with its evidence.
> - FR-AI-02: Where the tool cannot read a model call, it shall record INDETERMINATE. It shall not guess.
> - FR-AI-03: The tool shall not write a found secret to any output.
>
> ### Intent check forms
> - FR-INT-09: The tool shall check a user's statement only when the whole sentence matches a listed form. Every other statement shall be INDETERMINATE, unless a check named for this repo decides it.

Add to FR-REP-06 and FR-PSE-03:

> Where a line holds a secret that FR-AI-03 covers, the secret is replaced by "[secret removed]".

Add a dated line to section 7. New SRS lines also appear in this repo's own gap table. Each reads INDETERMINATE until it has a check.

### DESIGN.md

Add to section 1, part 3:

> Checkers also read model calls, found by a syntax tree pass with a shipped SDK list. No model is called.

Add to section 4:

> - Intent statements are checked by a closed list of sentence forms. Checks named by requirement ID run only on this repo.
> - A found secret is removed from every output before it is written.

### AGENTS.md

Add to "Hard rules":

> - No output holds a secret that the tool found. It shows "[secret removed]".

The rule "No model calls anywhere" does not change. The AI rules read code that calls models. They call none.

---

## Stage 3 notes

Stage 3 is not re-designed here. It should carry these.

1. `families.json` and `ai-sdks.json` are data files, loaded through `files.asset`, and packed into the page (Stage 1 D3).
2. The new lessons, resource rows and pattern files are packed the same way.
3. Family lines need no new event type and no new browser storage.
4. D4 parity adds the family lines for one shared event log.
5. After 4b, D4 parity also covers AI items, form verdicts and secret removal. The ten evaluation repos run again.
6. E1 and E2 use the parser and grammars the engine has. They add no program and no network use.
7. The worker and the screen import the same `familyLines`. The web page writes no family text of its own.
8. Stage 3 does not wait for 4a or 4b.

---

## Open questions

| No. | Question | Choice it blocks |
| --- | --- | --- |
| O1 | Where are the Dec 24, Dec 26 and Dec 30 family rulings to be recorded in the repo? | The source line for the D6 and SRS amendments. |
| O2 | Is hard mode "deep", or does it stop at intermediate, with check facts added? Proposed: the second. | Hard mode resource rows and lesson text in 4b-6. |
| O3 | May the web page load a command line history file? Stage 1 D5 says no. Without it, one project can show two counts. Proposed: keep no, and say so on screen. | Whether "one history" is true across all three surfaces. |
| O4 | A fix counts only when the whole run pair is comparable. One unrelated unknown item stops it. Keep this, or count a fix whose own item is Resolved? Proposed: keep it. | The count rule in 4a-1. |
| O5 | What count raises a level? Proposed: 5 (Stage 1 Q6). | The level text in 4a. |
| O6 | Which SDKs does the first release list? Proposed: Anthropic and OpenAI. | The E1 data and fixtures in 4b-3. |
| O7 | Which real projects with model calls serve the accuracy check, and who marks it? | When either AI family becomes live. |
| O8 | A form failure about code size counts for AI literacy. Should it count for the family of the code topic? Proposed: no, one rule has one family. | The family of INTENT-FAIL in 4a-1. |
| O9 | Are family levels for one project, or for one person across projects? Proposed: one project, as history is today. | Whether 4a adds any store across projects. |
| O10 | May the AI findings use the POTENTIAL BUG class and its points (1 and 6)? Those values come from checks of other rules. | The class and weights in 4b-4. |
| O11 | A fix that adds a package changes the dependency state, so it never counts. Is that acceptable for AI fixes that add a checking library? Proposed: yes for the first release, with a screen sentence. | The comparison rule in 4b-7. |
| O12 | May secret removal amend FR-REP-06 and FR-PSE-03? | R-AI-1. It cannot ship without this. |
| O13 | Should the ID gate (4b-1) be repaired now, ahead of Line 3, since users can get a false FAIL today? Proposed: yes. | The order of 4b-1. |
