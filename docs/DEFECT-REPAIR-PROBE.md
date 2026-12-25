# Probe: repair of the FR-EXT-03 and FR-PSE-03 defects

Status: RULED. The owner accepted all six recommendations on Dec 24, 2026. The ruling record stands in section 8. This document authorises no repair by itself; each repair runs under its own build starter. The repairs stand as GitHub issues #40 and #41.

Pin: `main` at `ade3aa8b2fbeb33ace0ebeab61d04e9b41e0fa03`. Tool version 0.9.0. Probed Dec 24, 2026 with Node 24.15.0 and Python 3.13.3. No GitHub issue covers this probe.

## 0. Result first

| Question | Result |
| --- | --- |
| Do both defects reproduce at the pin? | Yes. |
| Defect 1 range | Wider than recorded. The call can go to a method in another scope. A real TypeScript overload set does not use the faulty branch. |
| Defect 2 range | Trailing and leading operators, leading `.` and `?`, `return (` and `\` give wrong text. Split conditions and split call arguments give NOT RESOLVED. |
| Smallest defect 1 repair | 1 line in 1 file. It keeps the dead code claim that exists and can add a second one. |
| Smallest defect 2 repair modelled | 1 file, 44 lines added and 2 removed. |
| Predicted plain audit, both repairs | 49 of 84 decided: 38 PASS, 11 FAIL, 35 INDETERMINATE. |

A PROBE line states what the built tool did at the pin. A MODEL line states what a changed copy of the tool did. The copies were in a scratch folder outside the repository. A PREDICTION states what a landed repair is expected to do.

### Assumptions

1. A statement is judged by its own words. It is FAIL if one tested clause is false.
2. "If the repair landed" means the self audit reads the changed source with the changed tool.
3. A model is one possible repair. A different repair can give different numbers.
4. Counts are gap table statement counts. `run.json` `verdictCounts` also counts other findings.
5. The sample run uses two copies of the pin plain run as prior input folders.

### Baseline at the pin (PROBE)

| Run | Counted | Decided | PASS | FAIL | INDETERMINATE | Excluded |
| --- | --- | --- | --- | --- | --- | --- |
| Plain | 84 | 51 | 38 | 13 | 33 | 9 |
| Sample | 84 | 54 | 41 | 13 | 30 | 9 |

FR-EXT-03 and FR-PSE-03 are FAIL in both runs. `npm ci` reported 2 vulnerabilities (1 low, 1 critical). No dependency was changed. jscpd, opengrep and scip-typescript were absent in the audits.

## 1. Both defects, probed again

### 1.1 Defect 1, FR-EXT-03: reproduced

Fixtures (the same as `definitionFixture` in `src/checkers/evidence-checks.ts`):

- `a.py`: `def f(): return 1`, then `def f(): return 2` at line 4, then `print(f())` at line 7.
- `b.js`: `function f() { return 1; }`, `function f() { return 2; }`, `function g() { return f(); }`, `g();`.

PROBE, `collectTreeSitter`:

| Fixture | `calls` relation for `f` | The language runs | `reads` relation for `f` |
| --- | --- | --- | --- |
| `a.py` | to `a.py:1:0:f`, line 7 | line 4 (prints 2) | UNRESOLVED, AMBIGUOUS |
| `b.js` | to `b.js:1:0:f`, line 3 | line 2 | UNRESOLVED, AMBIGUOUS |

Cause: `collectTreeSitter` in `src/collectors/tree-sitter.ts`, the identifier call branch at line 241. `resolveName` (line 238) returns `ambiguous`. The branch then collects `overloads`, sets `overloaded` on each, and takes `overloads[0]`.

### 1.2 Defect 2, FR-PSE-03: reproduced

Fixture `c.ts` (the same as `sumFixture`): one sum with `+` at the end of line 2, and one sum with `+` at the start of line 8.

PROBE, `collectTreeSitter` then `renderPseudocode`:

| Anchor | Text |
| --- | --- |
| `c.ts:2` | Set total to alpha +. |
| `c.ts:3` | NOT RESOLVED |
| `c.ts:7` | Set total to alpha. |
| `c.ts:8` | NOT RESOLVED |

Cause: `renderPseudocode` in `src/render/pseudocode.ts` gives one source line to `sentenceFor` (the loop near the end of the file). `sentenceFor` cannot see that the statement continues.

## 2. Defect 1: true range and smallest repair

### 2.1 Which files and constructs

The collector reads `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`, `.tsx` and `.py`. One branch serves all of them. The probe ran `.js`, `.mjs`, `.ts` and `.py`. It did not run the other five extensions.

The branch is reached only when the callee is a bare name, that name has 2 or more declarations in one scope, and the **file** has 2 or more functions of that name. The second count is not limited to the scope.

PROBE:

| Fixture | Recorded call target | Judgement |
| --- | --- | --- |
| Python `def f` twice at module level | first | Wrong. The second runs. |
| JavaScript script, `function f` twice | first | Wrong. The second runs. |
| ES module (`.mjs`), `function f` twice | first | No correct target exists. `node --check` gives SyntaxError. |
| TypeScript, `function f` twice with bodies | first | No correct target. TypeScript rejects duplicate bodies. |
| TypeScript, `const f` twice | first | No correct target. The source is rejected. |
| Python, `def f` twice inside `outer` | first | Wrong. The second runs. |
| Python, call between the two `def f` | first | Correct by chance. The tool does not read order. |
| Python, `run = 1`, `run = 2`, `run()` in `go`; the file also has method `A.run` and module `def run` | `A.run`, line 2 | Wrong. A method in another scope. |
| Python, `run = make()`, `run = wrap(run)`, `run()`; the file also has methods `A.run` and `B.run` | `A.run`, line 2 | Wrong. No module function `run` exists. |

The last two rows are not recorded in the earlier design. No definition needs to be repeated. A variable that is set twice is enough, if the file has 2 functions with that name.

Controls (PROBE):

| Fixture | Result |
| --- | --- |
| One definition | Correct target. |
| `def f`, then `f = lambda: 2`, then `f()` | UNRESOLVED, AMBIGUOUS. |
| `def f` in an `if` arm and in the `else` arm | UNRESOLVED, NOT-FOUND. |
| `function f` in two sibling functions | Each call to its own `f`. Correct. |
| TypeScript overload signatures and one body | One function symbol. Correct target. |
| TypeScript `declare function` signatures only | UNRESOLVED, NOT-FOUND. |
| TypeScript method overload, `this.f(1)` | Correct target. A different branch. |

### 2.2 Where first-definition binding is correct

The probe found no construct where the branch is needed for a correct answer. A TypeScript overload set was the known case. It does not reach the branch: signatures make no symbols, so the name has one declaration. The `overloaded` mark on a real overload set comes from `overloadKeys` (lines 144 and 176), not from this branch.

The branch is correct only where source order happens to agree (the call between two Python definitions).

### 2.3 Smallest repair

In the terms of FR-EXT-03: when the name is ambiguous, record the call as UNRESOLVED and do not guess a target.

- File: `src/collectors/tree-sitter.ts`. Function: `collectTreeSitter`, line 241.
- Change: remove the `overloads` path. Always build the `UNRESOLVED` relation with `reasonClass: "AMBIGUOUS"` and the reason that exists now: "The call name has more than one possible target."
- MODEL: every wrong row in 2.1 gives UNRESOLVED, AMBIGUOUS. Every control is unchanged.

### 2.4 A second guess path, outside the smallest repair

PROBE. `a.ts` has class `C` with method `run`, then module `function run`, then `export { run, C }`. `b.ts` imports `run` and calls it. The call and the import go to `C.run`, line 2. The correct target is the module function.

Cause: the export list loop (line 183) uses `symbols.find(s => s.name === local)`. It takes the first symbol with that name. The model in 2.3 does not change this result. It is a FR-EXT-03 failure that no current check tests.

The probe did not search all other paths. Other guesses can exist.

## 3. Defect 1: side effects of the repair

The repair also removes `overloads.forEach(s => s.overloaded = true)`. That changes two rules in `src/checkers/findings.ts`.

A second model adds a guard. The collector marks each same-name function as `sharedName`. The dead code rule then gives INDETERMINATE for a marked function with no recorded use. The message is: "INDETERMINATE: function f shares its name with another definition. The tool cannot tell which definition a call runs."

### 3.1 Separating fixtures

PROBE (pin) and MODEL. Each fixture is one Python file. `QUAL-DEAD-CODE` results are shown by definition line.

| Fixture | Pin | Smallest repair | Repair with guard |
| --- | --- | --- | --- |
| Duplicate name, then `f()` | line 4 LIKELY | lines 1 and 4 LIKELY | lines 1 and 4 INDETERMINATE |
| Duplicate name, no call | lines 1 and 4 LIKELY | same | same |
| One definition, called | none | none | none |
| One definition, not called | line 1 LIKELY | same | same |

- At the pin, the tool reports the line 4 definition as dead. Python runs that definition. The claim is wrong now.
- The smallest repair keeps that claim and adds one for line 1.
- The guard changes both to INDETERMINATE. It does nothing when no call exists, because no ambiguous call marks the name.

### 3.2 Other findings that change

| Fixture | Finding | Pin | MODEL |
| --- | --- | --- | --- |
| Duplicate name, called | `BUG-CALL-SIGNATURE-MISMATCH` | INDETERMINATE, "the target is overloaded" | No finding |
| Module `def f(a)`, called as `f(1, 2)`; `outer` has two nested `def f` | same rule, on `f(1, 2)` | INDETERMINATE | **POTENTIAL**, 2 arguments, range 1 to 1 |
| Each fixture with an ambiguous call | `SPG-CYCLE-CALL` | No finding | INDETERMINATE, reduced coverage |

The second row is a gain: at the pin, a nested duplicate hides a real mismatch on an unrelated function.

A dead code finding can also change where a method was the wrong target. The method loses its false call. The dead code rule then judges it. This follows from the rule code. The probe did not isolate a fixture for it.

### 3.3 Report text for the guard

The guard as modelled is not complete. `src/render/report.ts` picks the explanation by `shape`. A guard finding with shape `function` falls to the closure text: "A closure is a function value created inside other code." That is wrong for this finding. The guard also needs its own branch in `report.ts`.

### 3.4 This repository

MODEL. The pin collector and the changed collector gave the same relations for the pin source files. The pin source has no function that the branch marks. So the self audit findings do not move because of behaviour. Only the intent counts move.

## 4. Defect 2: range and smallest repair

### 4.1 Split forms (PROBE)

| Split form | Text at the pin | Class |
| --- | --- | --- |
| Operator at line end (`+`, `*`, `&&`) | Set total to alpha +. / Return alpha &&. | Wrong text |
| Operator at line start (`+`, `-`, `&&`) | Set total to alpha. / Return alpha. | False sentence |
| Ternary, `?` at line start | Set total to alpha > 1. | False sentence |
| Member chain, `.beta` at line start | Set total to alpha. | False sentence |
| Method chain with a callback | Set names to items. | False sentence |
| `return (` | Return (. | Wrong text |
| Python `\` | Set total to alpha + \. | Wrong text |
| Comment after the operator | Set total to alpha + // first. | Wrong text |
| Split call arguments | NOT RESOLVED | No false text |
| Split `if` or `while` condition | NOT RESOLVED | No false text |
| `total =` with the value on the next line | NOT RESOLVED | No false text |
| Python sum inside parentheses | NOT RESOLVED | No false text |
| Split `for ... of` header, split `throw` | NOT RESOLVED | No false text |

Handled correctly: a statement on one line, and lines with no semicolon that are full statements. `return` alone, with `alpha + 5` on the next line, gives "Return." That is correct: JavaScript returns `undefined` there. A repair that joins lines by their operators must keep this case.

The pin self audit holds real examples: "Set sentence to defect." (`src/checkers/evidence-checks.ts:321`) and "Set nodes to imports." (`src/suggest/suggestions.ts:79`). Both are the first line of a longer expression.

### 4.2 Smallest repair

Join by the syntax tree, not by a line rule. A line rule was not modelled.

- File: `src/render/pseudocode.ts`.
- New function `joinedStatements` (about 32 lines). It parses the file. It maps the first line of each split statement to one joined text.
- It covers declarations, expression statements, `return` statements, and `if`, `elif` and `while` headers. It removes comments and a final `\`.
- A statement that holds a block is not joined. Its first line becomes NOT RESOLVED.
- `renderPseudocode` gives the joined text to `sentenceFor` and skips the other lines. `sentenceFor` does not change.
- A grammar table is repeated from the collector. `getTopLevelBlocks` already parses files a second time in this way.

MODEL on the fixtures:

| Split form | Text |
| --- | --- |
| `c.ts` sums | Set total to alpha + beta. / Set total to alpha + 42. |
| `return` splits | Return alpha && beta. / Return (alpha + beta). |
| Split call | Call send with alpha, beta. |
| Split condition | Check condition alpha > 1 && beta > 2. |
| Ternary and member chain | Set total to alpha > 1 ? 3 : 4. / Set total to alpha.beta. |
| Chain with a callback | NOT RESOLVED |

Not repaired by this model: split `for` headers and split `throw` stay NOT RESOLVED. One wrong sentence stays in the self audit: "Check condition id === "FR-IF-02") return interfaces(." (`src/checkers/evidence-checks.ts:265`). There, an `if` with a one-line condition has a split body on the same line. A repair needs one more rule for that form.

## 5. Defect 2: side effects of the repair

### 5.1 Behaviour on the pin source (MODEL)

The changed renderer ran over the pin source and the pin symbols.

| Measure | Pin | MODEL |
| --- | --- | --- |
| Pseudocode lines | 5510 | 4900 |
| Lines that are gone | | 610 (607 NOT RESOLVED, 3 sentences) |
| Lines with a sentence that becomes NOT RESOLVED (a nested function counts its lines again) | | 17 |
| New or changed sentences | | 0 |
| Longest sentence, words | 16 | 16 |

On this repository, the repair resolves no new statement. It removes wrong sentences and it folds continuation lines.

One NOT RESOLVED line now stands for several source lines. It carries only the first line anchor. FR-PSE-02 stays PASS. FR-PSE-04 stays PASS.

### 5.2 FR-PSE-05

FR-PSE-05 is **FAIL** at the pin, and it stays FAIL (MODEL and PREDICTION).

The check in `src/checkers/intent.ts` finds source words or braces in 5 sentences. All 5 come from one-line code, not from split code. One example: "For each f in run.filesRead as string[], repeat the following actions." The model has the same 5.

On other code, a joined sentence can hold such a word, if the same code on one line would.

### 5.3 NFR-05

NFR-05 is **FAIL** at the pin, and it stays FAIL. The cause is the report's spaghetti coverage sentence, which has 38 words. The repair does not touch that sentence.

The pseudocode picture: the longest sentence on the self audit stays 16 words. But a joined sentence can be longer than 25 words. MODEL fixture: a sum of 19 one-letter terms split over 2 lines gives a sentence of 40 words. The limits in `sentenceFor` count characters (under 80), not words. The same code on one line gives the same sentence at the pin. So the repair does not add a new kind of long sentence, but it can add more of them. A repair of the 38-word sentence would make this visible in the NFR-05 search.

## 6. Predicted audit counts

PREDICTION, from self audits of the changed copies.

| Run | Case | Decided of 84 | PASS | FAIL | INDETERMINATE | PASS share of decided |
| --- | --- | --- | --- | --- | --- | --- |
| Plain | Pin (observed) | 51 | 38 | 13 | 33 | 75% |
| Plain | Defect 1 alone | 50 | 38 | 12 | 34 | 76% |
| Plain | Defect 2 alone | 50 | 38 | 12 | 34 | 76% |
| Plain | Both | 49 | 38 | 11 | 35 | 78% |
| Sample | Pin (observed) | 54 | 41 | 13 | 30 | 76% |
| Sample | Defect 1 alone | 53 | 41 | 12 | 31 | 77% |
| Sample | Defect 2 alone | 53 | 41 | 12 | 31 | 77% |
| Sample | Both | 52 | 41 | 11 | 32 | 79% |

Statements that move:

| Statement | Move | Reason |
| --- | --- | --- |
| FR-EXT-03 | FAIL to INDETERMINATE | Both fixtures give no call to a definition. The check cannot give PASS. |
| FR-PSE-03 | FAIL to INDETERMINATE | `beta` and `42` are in the pseudocode. The check cannot give PASS. |

No other statement moved in any model. The defect 1 model with the guard gave the same statement counts. FR-QUAL-02 stays FAIL for its own reason (a reference without a call gets no finding).

Findings other than statements: the defect 2 copy shows 2 more `QUAL-HOTSPOT` findings (91 to 93). They come from the new source code (`joinedStatements` and `renderPseudocode`), not from behaviour. The pin tool gives the same 2 on that source. A different repair shape can change this.

The counted set, the statement text and the checks do not change.

## 7. Price and PASS-capable check form

### 7.1 Price

Sizes for source are measured on the models. Sizes for tests are estimates.

| Item | Files and functions | Source size | Tests |
| --- | --- | --- | --- |
| Defect 1, smallest | `tree-sitter.ts` `collectTreeSitter` | 1 line | about 30 to 50 lines |
| Defect 1, guard added | also `findings.ts` `createFindings`, the `SymbolRecord` type, and a `report.ts` explanation branch (not modelled) | about 10 to 15 lines in all | about 20 lines more |
| Defect 2 | `pseudocode.ts` `joinedStatements` (new), `renderPseudocode` | +44 / -2 | about 50 to 80 lines |

Tests that fail now with the models (MODEL, `intent.checks.js` and `play/checks.js`, 58 tests, 57 pass and 0 fail at the pin):

| Model | Failing tests |
| --- | --- |
| Defect 1, with or without guard | "FAIL-only definition patterns and controls", "FAIL-only fingerprints, changed wording and repeat evidence" |
| Defect 2 | "FAIL-only sum patterns and controls", "FAIL-only fingerprints, changed wording and repeat evidence" |
| Both | All three above |

They fail because they expect the live fixtures to give FAIL. A repair build must change them. The stand-in cases in the same tests are not affected.

Tests a repair needs:

- Defect 1: the duplicate rows of 2.1 give UNRESOLVED, including the two method cases. The controls keep their targets. With the guard: the four fixtures of 3.1.
- Defect 2: one case for each row of 4.1, the `return` newline case, and lines with no semicolon.

The tool version is a related cost. `src/play/progress.ts` does not compare runs of different tool versions. Both repairs change what two runs of the same code report. This was read in the code. The effect on points was not tested.

### 7.2 A PASS-capable check for FR-EXT-03

The statement has two clauses: record an unresolved relation as UNRESOLVED, and do not guess a target.

A fixture set that could earn PASS:

1. Cases with no single correct target. Each must give a relation to UNRESOLVED. A missing relation is not enough. Cases: the duplicate rows of 2.1, the two method cases, `def` then `lambda`, `if`/`else` arms, an unknown receiver, a computed call, a library import, a missing module, a target that was not parsed.
2. Name collision cases for each way the tool finds a name: scope lookup, export list, export default, re-export, Python module export, `this` method, namespace import.
3. Controls with one correct target. Each must give that target. Without them, a tool that records nothing but UNRESOLVED would pass.
4. Each relation kind the tool records: calls, reads, writes, imports.
5. Each parser: JavaScript, TypeScript, TSX, Python.

Bound of that PASS: these fixtures only. It does not show that the tool never guesses on other code. At the pin plus the smallest repair, item 2 would fail on the export list case (2.4).

### 7.3 A PASS-capable check for FR-PSE-03

The statement covers names, numbers and conditions.

A fixture set that could earn PASS:

1. For each split form in 4.1, and for one-line code: each sentence is NOT RESOLVED, or it holds every name and number of the statement, exactly, with no added one.
2. Condition cases: the condition text in the sentence equals the source condition after line joins. A rule must say which spacing and which outer brackets may differ.
3. A case where NOT RESOLVED is not allowed, so that a tool that resolves nothing does not pass.
4. Each sentence form in `sentenceFor`: start, check condition, for each, while, catch, else, return, set, call.
5. JavaScript, TypeScript and Python.

The test must compare the token list of the source statement with the sentence, not search for one token.

Bound of that PASS: the fixture forms only. At the pin plus the modelled repair, item 1 would fail on the one-line `if` with a split body (4.2). The probe did not test whether one-line code keeps every name and number in all forms.

## Open questions

1. Repair ruling: does the defect 1 repair include the dead code guard? Without it, the tool claims two dead definitions where one runs. [Ruled Dec 24, 2026: R1, shape B. See section 8.]
2. Should a name with no call also give INDETERMINATE for duplicate definitions? The modelled guard does not. [Ruled Dec 24, 2026: R1. The no-call case stays as modelled. See section 8.]
3. In straight-line code, the last definition is the correct target. Is UNRESOLVED wanted there, or is order reading a later item? FR-EXT-03 says "where a relation cannot be resolved". [Ruled Dec 24, 2026: R3, A. See section 8.]
4. Is the export list guess (2.4) part of the defect 1 repair, or a separate item? [Ruled Dec 24, 2026: R2, A. See section 8.]
5. Is one anchor line enough for a joined statement, or must the anchor show a line range? FR-PSE-02 says "the code span it renders". [Ruled Dec 24, 2026: R5, A. See section 8.]
6. May one NOT RESOLVED line stand for several source lines? FR-PSE-04 says "marked NOT RESOLVED in place". [Ruled Dec 24, 2026: R5, A. See section 8.]
7. Is the one-line `if` with a split body (4.2) part of the defect 2 repair? [Ruled Dec 24, 2026: R4, A. See section 8.]
8. Does a repair raise the tool version? [Ruled Dec 24, 2026: R6, A. See section 8.]
9. PASS-form ruling: must the fixture set cover all relation kinds and parsers, or only those in the FAIL evidence? [Ruled Dec 24, 2026: Q9, A. The full fixture sets as drafted. See section 8.]
10. PASS-form ruling: does a known failure outside the fixture set block PASS? [Ruled Dec 24, 2026: Q10, A. A known failure of the statement's own kind blocks PASS. See section 8.]

## Not probed

- `.jsx`, `.cjs`, `.mts`, `.cts` and `.tsx` for defect 1. TSX and JSX text for defect 2.
- Files with syntax errors or CRLF line ends under the defect 2 model.
- Other repositories. All numbers come from small fixtures and this repository.
- The effect of either repair on play points and on verification samples of other repositories.

## 8. Ruling record

The owner accepted all six recommendations on Dec 24, 2026.

- R1 (open question 1), Dec 24, 2026: shape B. The defect 1 repair is the smallest repair plus the dead code guard, as modelled in section 3. The collector marks same-name functions. The dead code rule gives INDETERMINATE for a marked function with no recorded use. The report gains its own explanation branch for that finding (section 3.3). Open question 2 is settled with it: the no-call case stays as modelled, so a duplicate name with no call keeps its current treatment.
- R2 (open question 4), Dec 24, 2026: A. The export list guess (section 2.4) is part of the defect 1 repair, with the probe fixture as its test.
- R3 (open question 3), Dec 24, 2026: A. An ambiguous name gives UNRESOLVED. This repair has no order reading.
- R4 (open question 7), Dec 24, 2026: A. The defect 2 repair is the modelled repair only, as probed in section 4.2. The one-line condition with a split body is not part of it. It stays a named leftover.
- R5 (open questions 5 and 6), Dec 24, 2026: A. The first line anchors a joined statement. One NOT RESOLVED line may stand for several source lines, as modelled.
- R6 (open question 8), Dec 24, 2026: A. Each repair build raises the tool version. The defect 1 build sets 0.10.0. The defect 2 build, which runs after it, sets 0.11.0.

Muse filed the repairs as GitHub issues on Dec 24, 2026: #40 for the defect 1 repair and #41 for the defect 2 repair.

Lane order:

1. The ruling record merges.
2. The defect 1 build runs (#40).
3. The defect 2 build runs (#41), after #40 merges.

PASS-form addendum, Dec 24, 2026, issues #42 and #43. Q9, A: use the full fixture sets as drafted in sections 7.2 and 7.3. Q10, A: a known failure of the statement's own kind blocks PASS. The one-line if with a split body joins the FR-PSE-03 build under this rule. Build #42 first. Build #43 after it.
