# Probe: lesson fit for findings (issue #48)

Pin: `1adb722f98af07fd227d33789ed959b4aadb4feb`. Slice R, lane 5 of 5. This probe changes no code, data or test. The owner rules on the remedy after this report (owner ruling on issue #48, Dec 25, 2026).

Assumptions and limits:

- A fit verdict compares the rule's own text with the resource's `title` and `teaches` line in the shipped data. No page was opened. A page can hold more, or less, than its line says.
- Verdicts are judgments by the probe author. FIT: the line is about the thing the rule reports. NEAR: a related topic. MISS: a different topic.
- Change sizes in section 5 are estimates from reading the source. No remedy was built. The claim that the current 102 tests stay green under a shape is an ASSUMPTION.
- The recon facts were checked at the pin and match: 28 entries in `src/play/resources.json`, 9 concepts, `conceptRules` at `src/play/import.ts:10-20`, the filter at `src/play/campaign.ts:96-97`.

## 1. The mechanism

1. Import. `readRun` copies each SARIF result's rule ID into an item (`src/play/import.ts:74`). No concept is stored.
2. Screen. `show` and `next` call `card(item, mode, ...)` (`src/play/cli.ts:45-55`).
3. Lesson text. `card` takes three lines by rule ID from `lessons` (`src/play/campaign.ts:9-27`, `:72`). An unknown rule gets "The tool could not map this rule."
4. Concept. `concept(rule)` returns the first concept whose list holds the rule, else "Code matches intent" (`src/play/import.ts:21`).
5. Pattern name. In medium and hard, the card prints `Pattern: <concept>.` (`src/play/campaign.ts:87-88`).
6. Resources. The card prints every entry with the same concept and the session mode (`src/play/campaign.ts:96-97`). The rule ID and the verdict are not inputs.

### What a player sees

Source: a session run for this probe. The subject was a new scratch repo with the files of `fixtures/signature-arrow/` and one added function with six parameters. Commands: `node dist/cli.js audit --repo <subject> --out <run>`, then `node dist/play/cli.js import <run>`, `mode <mode>`, `show 1` (a mismatch item) and `show 3` (the SPG-PARAMS item).

| Mode | BUG-CALL-SIGNATURE-MISMATCH | SPG-PARAMS |
|---|---|---|
| easy | Long Parameter List | Long Parameter List |
| medium | Introduce Parameter Object | Introduce Parameter Object |
| hard | More on Functions | More on Functions |

The two rules get the same resource in every mode. Their lesson lines differ: "Can you compare the call with the function inputs?" (`campaign.ts:18`) and "Which inputs belong together in one object?" (`campaign.ts:17`). So the mismatch card asks one question and links a lesson about another.

The mismatch rule also makes INDETERMINATE items, for example the coverage item "N calls target library code and were not checked" (`src/checkers/findings.ts:113`). The self audit of this repo at the pin holds one (623 calls). Its easy card says "The tool could not decide. This is not a pass." and still links Long Parameter List (rendered with `card()` from the Gate 0 run).

## 2. The mapping table

50 rule-resource pairs, for 16 rules. Generated from `src/play/resources.json` and `conceptRules`.

| Concept | Rule | Mode | Title (provider) | Teaches line |
|---|---|---|---|---|
| Coupling and cycles | SPG-CYCLE-IMPORT | easy | Circular dependency (Wikipedia) | What it means when modules depend on each other. |
| Coupling and cycles | SPG-CYCLE-IMPORT | medium | JavaScript modules (MDN) | How one file exports code and another imports it. |
| Coupling and cycles | SPG-CYCLE-IMPORT | hard | Dependency inversion principle (Wikipedia) | How to turn a dependency around so modules are less tied. |
| Coupling and cycles | SPG-CYCLE-CALL | easy | Circular dependency (Wikipedia) | What it means when modules depend on each other. |
| Coupling and cycles | SPG-CYCLE-CALL | medium | JavaScript modules (MDN) | How one file exports code and another imports it. |
| Coupling and cycles | SPG-CYCLE-CALL | hard | Dependency inversion principle (Wikipedia) | How to turn a dependency around so modules are less tied. |
| Shared mutable state | SPG-SHARED-STATE | easy | Global variable (MDN Glossary) | What a variable is that all code can see. |
| Shared mutable state | SPG-SHARED-STATE | medium | Variable scope, closure (javascript.info) | Where a variable is visible and how to keep it local. |
| Shared mutable state | SPG-SHARED-STATE | hard | Reading 8: Mutability & Immutability (MIT 6.031) | The risks when more than one part can change the same value. |
| Small functions | SPG-VERBOSE-LENGTH | easy | Long Method (Refactoring.Guru) | Why a long function is hard to work with. |
| Small functions | SPG-VERBOSE-LENGTH | medium | Extract Method (Refactoring.Guru) | How to move a part of a function into its own function. |
| Small functions | SPG-VERBOSE-LENGTH | hard | Replace Nested Conditional with Guard Clauses (Refactoring.Guru) | How to make deep conditions flat. |
| Small functions | SPG-VERBOSE-BRANCHES | easy | Long Method (Refactoring.Guru) | Why a long function is hard to work with. |
| Small functions | SPG-VERBOSE-BRANCHES | medium | Extract Method (Refactoring.Guru) | How to move a part of a function into its own function. |
| Small functions | SPG-VERBOSE-BRANCHES | hard | Replace Nested Conditional with Guard Clauses (Refactoring.Guru) | How to make deep conditions flat. |
| Small functions | SPG-VERBOSE-NESTING | easy | Long Method (Refactoring.Guru) | Why a long function is hard to work with. |
| Small functions | SPG-VERBOSE-NESTING | medium | Extract Method (Refactoring.Guru) | How to move a part of a function into its own function. |
| Small functions | SPG-VERBOSE-NESTING | hard | Replace Nested Conditional with Guard Clauses (Refactoring.Guru) | How to make deep conditions flat. |
| One source of truth | SPG-VERBOSE-DUPLICATE | easy | Duplicate Code (Refactoring.Guru) | Why two copies of the same code cause work. |
| One source of truth | SPG-VERBOSE-DUPLICATE | medium | Reading 4: Code Review (MIT 6.031) | The "Don't repeat yourself" rule, with other review rules. |
| One source of truth | SPG-VERBOSE-DUPLICATE | hard | Beck Design Rules (Martin Fowler) | How "no duplication" fits with clear design. |
| One source of truth | QUAL-DUPLICATES | easy | Duplicate Code (Refactoring.Guru) | Why two copies of the same code cause work. |
| One source of truth | QUAL-DUPLICATES | medium | Reading 4: Code Review (MIT 6.031) | The "Don't repeat yourself" rule, with other review rules. |
| One source of truth | QUAL-DUPLICATES | hard | Beck Design Rules (Martin Fowler) | How "no duplication" fits with clear design. |
| Clear function inputs | SPG-PARAMS | easy | Long Parameter List (Refactoring.Guru) | Why a function with many inputs is hard to use. |
| Clear function inputs | SPG-PARAMS | medium | Introduce Parameter Object (Refactoring.Guru) | How to group inputs that belong together. |
| Clear function inputs | SPG-PARAMS | hard | More on Functions (TypeScript Handbook) | How types describe the ways to call a function. |
| Clear function inputs | BUG-CALL-SIGNATURE-MISMATCH | easy | Long Parameter List (Refactoring.Guru) | Why a function with many inputs is hard to use. |
| Clear function inputs | BUG-CALL-SIGNATURE-MISMATCH | medium | Introduce Parameter Object (Refactoring.Guru) | How to group inputs that belong together. |
| Clear function inputs | BUG-CALL-SIGNATURE-MISMATCH | hard | More on Functions (TypeScript Handbook) | How types describe the ways to call a function. |
| Failure handling | BUG-THROW-WITHOUT-HANDLER | easy | Error handling, "try...catch" (javascript.info) | How code catches a failure. |
| Failure handling | BUG-THROW-WITHOUT-HANDLER | medium | Control flow and error handling (MDN) | How to throw and catch errors in JavaScript. |
| Failure handling | BUG-THROW-WITHOUT-HANDLER | hard | Errors (Node.js documentation) | The error types in Node.js and how errors move to the caller. |
| Failure handling | BUG-RESOURCE-NOT-CLOSED | easy | Error handling, "try...catch" (javascript.info) | How code catches a failure. |
| Failure handling | BUG-RESOURCE-NOT-CLOSED | medium | Control flow and error handling (MDN) | How to throw and catch errors in JavaScript. |
| Failure handling | BUG-RESOURCE-NOT-CLOSED | hard | Errors (Node.js documentation) | The error types in Node.js and how errors move to the caller. |
| Empty values | BUG-NULL-USE | easy | Null (MDN Glossary) | What an empty value is. |
| Empty values | BUG-NULL-USE | medium | Optional chaining '?.' (javascript.info) | How to read a property when the object can be empty. |
| Empty values | BUG-NULL-USE | hard | Narrowing (TypeScript Handbook) | How checks in code tell the type system that a value is present. |
| Unused code | QUAL-DEAD-CODE | easy | Dead Code (Refactoring.Guru) | What unused code is and why to remove it. |
| Unused code | QUAL-DEAD-CODE | medium | no-unused-vars (ESLint documentation) | What a linter counts as an unused variable. |
| Unused code | QUAL-DEAD-CODE | medium | Validation and ESLint (Full Stack Open (University of Helsinki, MOOC)) | How to set up a linter in a Node.js project. |
| Unused code | QUAL-DEAD-CODE | hard | Knip (Knip documentation) | How an outside tool finds unused files, exports and packages. |
| Unused code | QUAL-UNUSED-VARIABLE | easy | Dead Code (Refactoring.Guru) | What unused code is and why to remove it. |
| Unused code | QUAL-UNUSED-VARIABLE | medium | no-unused-vars (ESLint documentation) | What a linter counts as an unused variable. |
| Unused code | QUAL-UNUSED-VARIABLE | medium | Validation and ESLint (Full Stack Open (University of Helsinki, MOOC)) | How to set up a linter in a Node.js project. |
| Unused code | QUAL-UNUSED-VARIABLE | hard | Knip (Knip documentation) | How an outside tool finds unused files, exports and packages. |
| Code matches intent | INTENT-FAIL | easy | Automated testing with Mocha (javascript.info) | How to write down what code must do and check it. |
| Code matches intent | INTENT-FAIL | medium | Reading 6: Specifications (MIT 6.031) | How to state what a function promises. |
| Code matches intent | INTENT-FAIL | hard | 6.005 Software Construction (MIT OpenCourseWare (MOOC)) | A full course on specifications, tests and code that is safe to change. |

## 3. The fit audit

Where the pattern text lives: 12 rules have a file in `patterns/`. Four have none: `QUAL-DUPLICATES`, `QUAL-DEAD-CODE`, `QUAL-UNUSED-VARIABLE`, `INTENT-FAIL`. For these the audit quotes checker text, named per rule. No pattern file has a topic field. All pattern text is free prose.

Totals: 23 FIT, 21 NEAR, 6 MISS, of 50 pairs.

### Coupling and cycles

**SPG-CYCLE-IMPORT**: "each file reachable from every other file in the group" (`patterns/SPG-CYCLE-IMPORT.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Circular dependency: "What it means when modules depend on each other." | FIT |
| medium | JavaScript modules: "How one file exports code and another imports it." | NEAR |
| hard | Dependency inversion principle: "How to turn a dependency around so modules are less tied." | NEAR |

Easy names the cycle. Medium is about export and import, hard about turning one dependency around. Neither line names a cycle.

**SPG-CYCLE-CALL**: "when resolved call relations link the functions in a cycle" (`patterns/SPG-CYCLE-CALL.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Circular dependency: "What it means when modules depend on each other." | NEAR |
| medium | JavaScript modules: "How one file exports code and another imports it." | MISS |
| hard | Dependency inversion principle: "How to turn a dependency around so modules are less tied." | NEAR |

All three lines are about modules. The rule is about function calls. Medium is about how code is shared, not about cycles.

### Shared mutable state

**SPG-SHARED-STATE**: "A module-level variable has resolved `writes` relations from 3 or more distinct function symbols." (`patterns/SPG-SHARED-STATE.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Global variable: "What a variable is that all code can see." | NEAR |
| medium | Variable scope, closure: "Where a variable is visible and how to keep it local." | NEAR |
| hard | Reading 8: Mutability & Immutability: "The risks when more than one part can change the same value." | FIT |

Hard names many parts changing one value. Easy and medium are about where a variable is visible.

### Small functions

**SPG-VERBOSE-LENGTH**: "its symbol line range is more than 100 lines" (`patterns/SPG-VERBOSE-LENGTH.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Long Method: "Why a long function is hard to work with." | FIT |
| medium | Extract Method: "How to move a part of a function into its own function." | FIT |
| hard | Replace Nested Conditional with Guard Clauses: "How to make deep conditions flat." | NEAR |

Hard is about deep conditions, not length.

**SPG-VERBOSE-BRANCHES**: "more than 20 branch nodes" (`patterns/SPG-VERBOSE-BRANCHES.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Long Method: "Why a long function is hard to work with." | NEAR |
| medium | Extract Method: "How to move a part of a function into its own function." | NEAR |
| hard | Replace Nested Conditional with Guard Clauses: "How to make deep conditions flat." | NEAR |

No line names branches or paths. Easy and medium are about length, hard about depth.

**SPG-VERBOSE-NESTING**: "greatest nesting depth is more than 4 levels" (`patterns/SPG-VERBOSE-NESTING.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Long Method: "Why a long function is hard to work with." | NEAR |
| medium | Extract Method: "How to move a part of a function into its own function." | NEAR |
| hard | Replace Nested Conditional with Guard Clauses: "How to make deep conditions flat." | FIT |

Hard names deep conditions. Easy and medium are about length.

### One source of truth

**SPG-VERBOSE-DUPLICATE**: "more than 50 percent of those lines sit in repeated blocks" (`patterns/SPG-VERBOSE-DUPLICATE.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Duplicate Code: "Why two copies of the same code cause work." | FIT |
| medium | Reading 4: Code Review: "The "Don't repeat yourself" rule, with other review rules." | FIT |
| hard | Beck Design Rules: "How "no duplication" fits with clear design." | FIT |

All three lines name duplication or "Don't repeat yourself".

**QUAL-DUPLICATES**: "Duplicate code appears in both locations." (no pattern file; finding text at `src/checkers/findings.ts:79`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Duplicate Code: "Why two copies of the same code cause work." | FIT |
| medium | Reading 4: Code Review: "The "Don't repeat yourself" rule, with other review rules." | FIT |
| hard | Beck Design Rules: "How "no duplication" fits with clear design." | FIT |

Same topic as the row above.

### Clear function inputs

**SPG-PARAMS**: "A function has more than 5 parameters." (`patterns/SPG-PARAMS.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Long Parameter List: "Why a function with many inputs is hard to use." | FIT |
| medium | Introduce Parameter Object: "How to group inputs that belong together." | FIT |
| hard | More on Functions: "How types describe the ways to call a function." | NEAR |

Hard is about typing the ways to call a function, not about the number of inputs.

**BUG-CALL-SIGNATURE-MISMATCH**: "Report POTENTIAL when the argument count is below required or above maximum." (`patterns/BUG-CALL-SIGNATURE-MISMATCH.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Long Parameter List: "Why a function with many inputs is hard to use." | NEAR |
| medium | Introduce Parameter Object: "How to group inputs that belong together." | NEAR |
| hard | More on Functions: "How types describe the ways to call a function." | NEAR |

Easy and medium are about long parameter lists. Hard is the closest: it is about how a function declares the ways to call it. Its line does not say how to check one call against that declaration (borderline; see question 2).

### Failure handling

**BUG-THROW-WITHOUT-HANDLER**: "Report a potential finding when one appears in a function without a visible try/catch in that function." (`patterns/BUG-THROW-WITHOUT-HANDLER.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Error handling, "try...catch": "How code catches a failure." | FIT |
| medium | Control flow and error handling: "How to throw and catch errors in JavaScript." | FIT |
| hard | Errors: "The error types in Node.js and how errors move to the caller." | FIT |

All three lines are about failures and catching them.

**BUG-RESOURCE-NOT-CLOSED**: "opens a file, handle, or connection and no close call is visible in that function" (`patterns/BUG-RESOURCE-NOT-CLOSED.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Error handling, "try...catch": "How code catches a failure." | MISS |
| medium | Control flow and error handling: "How to throw and catch errors in JavaScript." | MISS |
| hard | Errors: "The error types in Node.js and how errors move to the caller." | MISS |

All three lines are about errors. None names closing or releasing anything.

### Empty values

**BUG-NULL-USE**: "When no guard in this set dominates a placed use, report a POTENTIAL finding." (`patterns/BUG-NULL-USE.md`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Null: "What an empty value is." | NEAR |
| medium | Optional chaining '?.': "How to read a property when the object can be empty." | FIT |
| hard | Narrowing: "How checks in code tell the type system that a value is present." | FIT |

Easy says what an empty value is, not how to guard its use.

### Unused code

**QUAL-DEAD-CODE**: "LIKELY dead code candidate: exported function ${symbol.name} has no incoming call or reference." (no pattern file; finding text at `src/checkers/findings.ts:176` (also SRS.md:29))

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Dead Code: "What unused code is and why to remove it." | FIT |
| medium | no-unused-vars: "What a linter counts as an unused variable." | NEAR |
| medium | Validation and ESLint: "How to set up a linter in a Node.js project." | MISS |
| hard | Knip: "How an outside tool finds unused files, exports and packages." | FIT |

`no-unused-vars` is about variables. The second medium line is about setting up a linter.

**QUAL-UNUSED-VARIABLE**: "Variable ${symbol.name} has no read relation." (no pattern file; finding text at `src/checkers/findings.ts:189` (also SRS.md:30))

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Dead Code: "What unused code is and why to remove it." | FIT |
| medium | no-unused-vars: "What a linter counts as an unused variable." | FIT |
| medium | Validation and ESLint: "How to set up a linter in a Node.js project." | MISS |
| hard | Knip: "How an outside tool finds unused files, exports and packages." | NEAR |

Knip's line names files, exports and packages, not variables.

### Code matches intent

**INTENT-FAIL**: "Intent statement failed a local check" (no pattern file; rule description at `src/cli.ts:362`)

| Mode | Teaches line | Verdict |
|---|---|---|
| easy | Automated testing with Mocha: "How to write down what code must do and check it." | FIT |
| medium | Reading 6: Specifications: "How to state what a function promises." | NEAR |
| hard | 6.005 Software Construction: "A full course on specifications, tests and code that is safe to change." | NEAR |

Easy names writing down what code must do and checking it. Medium and hard are about writing specifications in general.

## 4. The default concept

Rule IDs the checkers emit: the 16 mapped rules (`src/checkers/findings.ts`, `spaghetti-limits.ts:1-8`, `spaghetti.ts:8`, `intent.ts:13`) and two that no list holds:

| Rule | Emitted at | In the Gate 0 self audit | Resources served (easy / medium / hard) |
|---|---|---|---|
| QUAL-HOTSPOT | `src/checkers/findings.ts:197` | 107 | Automated testing with Mocha / Reading 6: Specifications / 6.005 Software Construction |
| INTENT-INDETERMINATE | `src/checkers/intent.ts:13` | 33 | the same three |

`IntentVerdict` is PASS, FAIL or INDETERMINATE (`src/intent/registry.ts:5`), and PASS makes no result, so there is no other `INTENT-` ID. The opengrep collector writes raw output only; its rule IDs do not become findings.

Judgment: yes, this is a fit risk of the same kind.

- QUAL-HOTSPOT: "Hotspot: N lines and M branch markers." The three lines are about tests and specifications. MISS in all modes. `next` leaves hotspots out of a session (`src/play/cli.ts:51`), but `show <n>` displays them.
- INTENT-INDETERMINATE: "Intent statement could not be checked". NEAR in all modes. Its card also says "The tool could not map this rule.", because `lessons` has no entry, yet it prints "Pattern: Code matches intent." in medium and hard. `next` serves these items (rendered with `card()` from the Gate 0 run).
- A future rule with no list entry would get the testing lessons with no warning.

## 5. Remedy shapes and prices

One resource entry is 9 lines of `resources.json`.

| Shape | Change | Files and lines (estimate) | Meets "fit or nothing" for the mismatch rule? |
|---|---|---|---|
| (a1) Own concept, no resources | New concept, for example "Calls match inputs", holds the mismatch rule | `import.ts`: 2 lines | Yes (nothing) |
| (a2) Own concept, with resources | (a1) and three entries | `import.ts`: 2; `resources.json`: +27 | Yes, if the owner accepts the entries |
| (b1) Restrict entries by rule | Optional `rules` list on an entry; the filter reads it. Restrict the three "Clear function inputs" entries to SPG-PARAMS | `campaign.ts`: 2 lines (`:7`, `:96`); `resources.json`: +3 | Yes (nothing) |
| (b2) Every entry lists its rules | All 28 entries carry `rules`; the filter uses only that | `campaign.ts`: 2; `resources.json`: +28 | Yes, if the lists exclude the mismatch rule |
| (c) Drop for the mismatch rule | One condition in the filter | `campaign.ts`: 1 line (`:96`) | Yes (nothing) |
| (d) New entries only | Add mismatch entries under the current concept | `resources.json`: +27 | **No.** SPG-PARAMS players would get them too, and the mismatch item would still get Long Parameter List |
| (e1) Pinned pair list | A test holds the allowed (rule, mode, title) pairs and compares them with what the filter serves | `checks.ts`: about +60 | Guards any ruling; fixes nothing alone |
| (e2) Topic tags | Each rule declares a topic; each entry lists topics; a test checks that every served pair shares one | `resources.json`: +28; topic table: about +20; `checks.ts`: about +15 | Guards any ruling; fixes nothing alone |

Variant of (b1) and (c): keep More on Functions for the mismatch rule at hard mode, if the owner accepts it (question 2). (b1) then restricts two entries (+2). (c) becomes one condition on rule and mode.

### Candidates for (d) and (a2)

These names and URLs come from the probe author's own knowledge, except the hard one. They are ASSUMPTION and not verified. A new entry must be UNVERIFIED until a person opens it (`docs/GAMIFIED-DESIGN.md:100`). The proposed lines must be checked against the page.

| Mode | Title | Provider | URL | Proposed teaches line | State |
|---|---|---|---|---|---|
| easy | Functions | javascript.info | https://javascript.info/function-basics | What happens when a call gives fewer values than the function lists. | ASSUMPTION |
| medium | Functions (JavaScript Guide) | MDN | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions | How a call's values fill a function's inputs, with default and rest inputs. | ASSUMPTION |
| hard | More on Functions | TypeScript Handbook | https://www.typescriptlang.org/docs/handbook/2/functions.html | How types describe the ways to call a function. | Shipped, VERIFIED |

### What a fit check can read (e)

The pattern files give free prose only, and 6 emitted rules have no pattern file. A local check with no model call cannot judge from prose whether a `teaches` line fits. It can only check something a person declared: a pinned pair list (e1) or topic tags (e2). Both prove that the data agrees with the declaration. Neither proves that the declaration is right, or that a page teaches what its line says. (e1) is one file and makes a reviewer look at each changed pair. (e2) is shorter to keep, but a broad tag can pass a NEAR pair.

### Pairs that go together

| Pair | Lines (estimate) | Result |
|---|---|---|
| (c) + (e1) | about 61 | Smallest fix, guarded. No lesson link on mismatch cards |
| (b1) + (d) | about 35 (`campaign.ts` 2; `resources.json` 3 + three new entries of 10 lines). About 24 if More on Functions stays at hard | Keeps the concept name; each rule gets its own entries. New entries need `rules` too, or SPG-PARAMS players get them |
| (a2) + (e1) | about 89 | Own concept, own entries, guarded |
| (b2) + (e2) | about 93 | Per-rule data for all rules, with a topic guard; the base for fixing other rows |

## 6. Effect on current behaviour

| Shape | SPG-PARAMS lessons | Easy, medium, hard | Concept name on the mismatch card |
|---|---|---|---|
| (a1) | Unchanged | Mismatch: no link in any mode | Changes |
| (a2) | Unchanged | Mismatch: one new link per mode | Changes |
| (b1), (b2) | Unchanged if the lists name it | Mismatch: no link unless an entry names it | Unchanged |
| (c) | Unchanged | Mismatch: no link in any mode | Unchanged |
| (d) alone | **Changes**: two links per mode | Mismatch: two links per mode | Unchanged |
| (b1) + (d) | Unchanged | Mismatch: one new link per mode | Unchanged |
| (e1), (e2) | Unchanged | Unchanged | Unchanged |

Readers of concept names and resources:

- In `src/`, only `campaign.ts:88` (prints the name) and `:96` (filters) call `concept()`. `progress.ts` does not read concepts.
- `src/play/checks.ts` T10 (`:151-162`) needs an `https://` link on the screen of `show 1`. Its fixture item is SPG-PARAMS (`:34`), so no shape that keeps SPG-PARAMS links breaks it. No test names a concept or a title (search of `checks.ts`).
- Items in saved play state hold the rule ID, not the concept, so no shape needs a state change.
- `docs/GAMIFIED-DESIGN.md` holds a copy of the resource table and the rule table (section 2), and rule M4: "The card shows the resource rows of its concept for the current mode." (`:215`). (a) changes the tables. (b) and (c) change M4. The document rulings (E3, E5) need a note with any of these.
- The suite gets one more test under (e).
- The report's own explanations (`src/render/report.ts:79-272`) use a separate `concept` field and no resources. No shape touches them.

## 7. Questions for the owner

1. **What must a mismatch item show?** (i) no link: (c), 1 line, or (b1), 5 lines; (ii) fitting links in all modes: (b1) + (d), about 35 lines, or (a2), about 29 lines; (iii) More on Functions at hard only, nothing at easy and medium: (b1) variant, 4 lines. (Ruled: see section 8.)
2. **Does More on Functions count as fit for the mismatch rule?** (i) yes: it stays at hard; (ii) no: hard follows question 1. The probe rates it NEAR, borderline. (Ruled: see section 8.)
3. **Which other rows are in scope?** (i) the mismatch rule only; (ii) also the MISS rows: BUG-RESOURCE-NOT-CLOSED (all modes), SPG-CYCLE-CALL medium, the "Validation and ESLint" entry, QUAL-HOTSPOT; (iii) also the NEAR rows. (ii) and (iii) need per-rule data: (b2), then +10 lines per new entry. (Ruled: see section 8.)
4. **What does an unmapped rule get?** (i) today's fallback; (ii) no link: filter on list membership, `campaign.ts` 1 line (the "Pattern:" line still prints the fallback name); (iii) map QUAL-HOTSPOT to "Small functions": `import.ts` 1 line. Its lessons are about length, and hotspots also count branches. (Ruled: see section 8.)
5. **Does an INDETERMINATE item get a lesson link?** (i) yes, as today; (ii) no: `campaign.ts` 1 line with `uncertain(i)`, which the file already imports. (Ruled: see section 8.)
6. **Which standing check?** (i) (e1) pinned list, about 60 lines; (ii) (e2) topic tags, about 65 lines; (iii) none. (Ruled: see section 8.)
7. **If new links are chosen, who opens them and sets VERIFIED?** (i) the owner before the build; (ii) they ship as UNVERIFIED, and the card shows that word. (Ruled: see section 8.)

## 8. Ruling record

The owner ruled the #48 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #48 by Muse as comment 8062276589. One build, version 0.19.0.

- Question 1: fitting links in all modes, by shapes (b1) and (d). Resource entries gain an optional `rules` list; the item filter reads it. The three "Clear function inputs" entries are restricted to `SPG-PARAMS`. Three new entries name `BUG-CALL-SIGNATURE-MISMATCH` only, from the candidates in section 5.
- Question 2: yes. "More on Functions" counts as fit for the mismatch rule and stays for it at hard mode. Its topic is how types describe the ways to call a function, which is the mismatch rule's own topic in type terms.
- Question 3: option (ii). The MISS rows are in scope: `BUG-RESOURCE-NOT-CLOSED` (all modes), `SPG-CYCLE-CALL` (medium), the "Validation and ESLint" entry, and `QUAL-HOTSPOT`. Each gets fitting entries under the same per-rule mechanism, or no link where no fitting entry is named. `QUAL-HOTSPOT`'s disposition is settled by question 4. The NEAR rows are out of scope for this build.
- Question 4: option (ii). An unmapped rule gets no lesson link; the filter checks concept-list membership. The "Pattern:" line may still print the fallback concept name.
- Question 5: option (ii). An `INDETERMINATE` item gets no lesson link.
- Question 6: shape (e1). A pinned list of allowed (rule, mode, title) pairs stands in the play checks; a changed pair requires a changed list.
- Question 7: option (ii). New entries ship with status `UNVERIFIED`; the card prints that word. Lifting a status is a later small change, after a person opens the page.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #48 and closes it after verifying the build merge.
