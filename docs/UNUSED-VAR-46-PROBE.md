# Unused-variable probe for issue #46

Issue: #46. Three false `QUAL-UNUSED-VARIABLE` findings from the Dec 24, 2026 foreign-code test (tool 0.14.0).
Probe pin: main at `0dde425c4359f1a93e2c5041b0b9a0578dd9790b`. Tool version 0.16.0. Probe date: 2026-12-25.
This lane builds nothing and repairs nothing. It recommends no remedy.

Units: 1 MB is 1,000,000 bytes. Each size gives its exact byte count.

A statement marked **Measured** names an observed result of a run or fixture. A statement marked **Code reading** comes from the source and was not run. A statement marked **Prediction** is a price or a forecast.

File and line references are to the pin. `collector` is `src/collectors/tree-sitter.ts`. `checker` is `src/checkers/findings.ts`.

## Where the facts differ from the brief or the record

| # | Difference | Kind | Section |
|---|---|---|---|
| 1 | The evidence clone is at the stated commit but its working tree is not clean: one line of `public/app.js` is deleted, the line that declares `theme`. All item 4 results use the committed files. | Measured | 4 |
| 2 | The identifier pass is the loop at collector lines 281-290, with its skip test on line 282. The brief gives 282-289. The imports map is declared on line 207 and filled on lines 208-213. These are the same facts. | Code reading | 1, 3 |
| 3 | A collector change that records a read for every imported name it meets also records reads from the `import` statement itself. That version hides unused imports and 5 dead-code candidates on this repo. | Measured | 5 |
| 4 | The #49 ruling gave the unused-variable rule no coverage mark because "a skip gives it no false positive". Each remedy below changes that premise. | Code reading of the ruling, Measured behaviour | 7 |
| 5 | Some findings on the evidence copy remain false after all the fixes priced here. Two `for (let i ...)` loops in one scope make `i` ambiguous. | Measured | 9 |

## 1. Imported-variable mechanism

**Measured.** Each fixture has a `lib.js` that declares the name and a `use.js` that imports it. Both files parse.

| Use in `use.js` | On the declared symbol | Unused finding |
|---|---|---|
| `send(PROMPT)` | one `imports` from `module:use.js` | yes |
| no use (`send(1)`) | the same one `imports` | yes |
| `send(p2)` after `import { PROMPT as p2 }` | one `imports` | yes |
| `send(P)` after a default import | one `imports` | yes |
| `send(lib.PROMPT)` after `import * as lib` | one `imports`; a `reads` to `UNRESOLVED` with `member=PROMPT` | yes |
| `send(PROMPT)` through `export { PROMPT } from "./lib.js"` | one `imports` | yes |
| `PROMPT.trim()`, `send({ PROMPT })`, `const x = PROMPT` | one `imports` | yes |

The first two rows give identical relations. The local binding in `use.js` is not a symbol, so no relation names it. The import specifier gets no relation of its own.

**The loss point.** **Code reading**, confirmed by the fixtures:

1. Collector lines 207-213 fill a per-file `imports` map. Line 211 adds the `imports` relation from the module to the declared symbol. Line 210 adds one for every export of a namespace-imported module, used or not.
2. `resolveName` (line 241) looks in local declarations first. For an imported name it returns `{ imp }` with no `symbol`.
3. **Line 283 ends with `if(!got.symbol)continue;`.** The read of an imported name is dropped here.

**Imported function that is called.** **Measured.** `helper(1)` after `import { helper }` records `calls` from the calling function to `helper`. It records no `reads`. The path is the call loop: line 244 takes `got.imp.target`, and line 251 adds the `calls` relation. A local function that is called gets both `calls` and `reads`. `lib.helper(1)` also records `calls` (line 247).

**Related cases that the same loss causes.** **Measured.**

- An imported function passed as a value (`list.map(helper)`, `return [helper]`) records only `imports`. `helper` then reads as `LIKELY dead code candidate: exported function helper has no incoming call or reference.` This is a false `QUAL-DEAD-CODE` finding.
- A variable that holds a function and is called through an import (`export const arrow = makeIt(1)`, then `arrow(1)`) records `calls` and no `reads`. It reads as an unused variable, because the checker counts only `reads` (checker line 104).

**Re-export and other import forms.** **Measured.**

- A named re-export (`export { X } from`) is followed (collector line 205). The loss is the same as for a direct import.
- `export * from` is not followed. The import reads `UNRESOLVED ... NOT-FOUND`.
- `await import()` and `require()` make no relation to the declared symbol.
- Python module-level variables are not exported: line 184 exports only functions and classes. `from lib import PROMPT` reads `NOT-FOUND`. No shape priced below changes this.

## 2. The test-file cause (case 2)

**Measured.** `src/lib.js` exports `OUTCOMES`. In one fixture the only reader is `tests/prove.mjs`. In the other it is `src/prove.js`. The two readers have the same text apart from the import path. Both give the same relations (one `imports` to `OUTCOMES`) and the same finding. Every variant in sections 5 and 6 treats the two the same way.

**The test-file cause is the item 1 cause.** A read of a local variable inside a test file is recorded (**Measured**).

**Code reading.** Differences by file path in the pipeline:

| Place | What it does | Effect on relations or this finding |
|---|---|---|
| Collector line 131, `priority()` | Orders parsing: `src`, `apps`, `packages` first; generated folders last. | Only decides which files pass the 1,000-file limit. |
| `src/checkers/intent.ts:124` | Matches test paths to word the evidence of a `TEST` statement. | None. |

The file list (`src/cli.ts:270`) skips `.git`, `node_modules`, `dist`, `runs`, `.venv` and `venv`. It does not skip or mark test folders. No other test-file rule was found by search.

## 3. Declarator positions (case 3)

**The skip condition.** **Code reading.** Collector line 282 skips an identifier when its parent is `function_declaration`, `function_definition`, `class_declaration`, `class_definition`, `method_definition`, **`variable_declarator`**, `formal_parameters` or `parameters`, or when the parent is an import or `export_statement` node (`isImport`, line 22), or when the identifier is a declared variable binding. The test is on the parent only. It does not look at which field of the declarator the identifier fills.

**Measured**, one fixture for each row. The read name is declared in the same file.

| Position | Example | `reads` recorded |
|---|---|---|
| whole value of a declarator | `const x = src;` | **no** |
| value of array destructuring | `const [a, b] = src;` | **no** |
| value of object destructuring | `const {a} = src;` | **no** |
| whole value, the brief's default case | `const x = fallback;` | **no** |
| value of an exported declarator | `export const w = v;` | **no** |
| default inside a pattern | `const {a = fallback} = make();` | yes |
| parameter default | `function f(a = fallback)` | yes |
| computed member | `const x = table[key];` | yes, both `table` and `key` |
| computed pattern key | `const {[key]: v} = make();` | yes |
| call argument in the value | `const x = wrap(seed);` | yes |
| callee in the value | `const x = make();` | yes |
| member object | `const x = obj.p;` | yes |
| spread, shorthand, binary, ternary, parentheses, `await`, TS `as`, TS `!` | `[...src]`, `{ a }`, `a + 1`, ... | yes |

So a read is lost only when the name is the direct child of the declarator. This is case 3: `octets` in `const [a, b] = octets;`.

**Other lost forms in the same test.** **Measured.** `export default v;` records no read (the parent is `export_statement`). `export default { v }` and `export default wrap(v)` record reads. The `function`, `class`, `method` and parameter entries in the list hold only declaration names as direct identifier children (**Code reading**).

## 4. Evidence recheck at the pin

**Method.** The evidence folder is `~/slop-resurrector-test/my-own-making` at `8b0660aa7b864df9e8f65310be0b29465ef5f2d9`. It was only read. `git archive HEAD` wrote a copy into a scratch folder, and the pin build audited that copy. No audit or subprocess tool ran inside the clone.

**Coverage.** **Measured.** 101 source files listed, 101 parsed, 0 skipped. `jscpd`, `opengrep` and `scip-typescript` are absent on this machine, so the run exits 2 for reduced coverage. `src/server.js` is 160,952 bytes (0.161 MB), under the 262,144-byte limit. 28,895 relations (11,301 `calls`, 16,687 `reads`, 542 `imports`, 365 `writes`). 34 unused-variable findings.

| Name | Kind in #46 | Declared | Stands at the pin |
|---|---|---|---|
| `improvementSystemPrompt` | false | `src/project-improvement.js:30` | yes |
| `WEBSITE_REVIEW_OUTCOME_CLASSES` | false | `src/website-review.js:12` | yes |
| `octets` | false | `src/website-review.js:21` | yes |
| `theme` | true | `public/app.js:1502` | yes |
| `savedPublicProfile` | true | `public/app.js:34` | yes |

**Readers.** **Measured** by text search. `src/server.js:588` passes `improvementSystemPrompt` to a call, and three test files import it. `tests/phase4-22/prove.mjs:83` reads `WEBSITE_REVIEW_OUTCOME_CLASSES`. `src/website-review.js:22` reads `octets`.

**The working tree.** **Measured.** The clone holds an uncommitted deletion of `public/app.js` line 1502. With that file in place of the committed one, the audit gives 33 unused findings and no `theme` finding; the other four stand. The committed file is 125,564 bytes (0.126 MB). The modified file is 125,504 bytes (0.126 MB), the size the #49 probe recorded.

## 5. Remedy shape A, collector-side

**The change priced.** At collector line 283, when `resolveName` returns an imported name with a resolved target, and the identifier is not inside an import statement, record the read to the target symbol in the exporting file.

**Touches.** **Code reading.** One file, the identifier pass inside `collectTreeSitter`. The checker does not change.

**Size.** **Measured** on the scratch copy: 6 lines added, 4 removed. The lines in this file are long; the added text is under 0.001 MB (852 bytes of diff output, markers included). **Prediction:** a build adds fixtures in the check files and a tool version change.

**Two extensions, priced separately.**

- Namespace members (`lib.X`): resolve the property in the member loop (lines 264-271). 1 more line changed. It clears the namespace fixture. It changes no count on either audited repo.
- `export default X` of a name (`E` below): 1 line at line 282. It adds 1 read on the evidence copy and no finding changes on either repo.

**The import-statement test is required.** **Measured.** Without it, the specifier identifiers in `import { X }` count as reads. An imported and never used variable then has no finding. On this repo that version also removes 5 `QUAL-DEAD-CODE` findings (the functions `a`, `b`, `c` of `fixtures/spaghetti/import-three` and `a`, `b` of `import-two`) through false reads.

**Effects on the relation model.** **Measured.**

| Relations | Evidence pin | Evidence A | This repo pin | This repo A |
|---|---|---|---|---|
| `calls` | 11,301 | 11,301 | 4,229 | 4,229 |
| `reads` | 16,687 | 17,047 | 7,249 | 7,514 |
| `imports` | 542 | 542 | 270 | 270 |
| `writes` | 365 | 365 | 110 | 110 |
| total | 28,895 | 29,255 | 11,858 | 12,123 |

"This repo" is the pin's sources, audited by each variant with no intent file.

**Effects on findings.** **Measured.**

- Evidence: unused 34 to 32. Gone: `improvementSystemPrompt`, `WEBSITE_REVIEW_OUTCOME_CLASSES`. `octets` stands. `theme` and `savedPublicProfile` stand.
- This repo: unused 12 to 7. Gone: `evidenceIds`, `SPAGHETTI_LIMITS`, `SPAGHETTI_CLASS`, `SPAGHETTI_PATTERN_FILES`, `size`.
- Dead code: 887 and 71, unchanged. In fixtures, an imported function passed as a value loses its false dead-code finding.
- A variable that is imported and never used, or shadowed by a parameter of the same name, keeps its finding.
- Not cleared: `export default X` of an import (needs `E`), `const x = X` of an import (needs section 8), `lib.X` (needs the namespace extension).

**Effects on the other consumers of relations.** **Code reading.** `QUAL-DEAD-CODE` counts `reads` and `calls` (checker lines 101-104). `BUG-CALL-SIGNATURE-MISMATCH` uses `calls` only. `BUG-NULL-USE` reads source text. The spaghetti checks use `imports`, `calls` and `writes`. No count of the last three changed in the measured diffs.

**Self audit.** **Measured** on a scratch copy of the changed source, audited by its own build, `--intent SRS.md`. Plain 40 PASS, 11 FAIL, 33 INDETERMINATE of 84, 9 lines excluded. Sample 43, 11, 30. Each of the 84 verdicts equals the pin's. The 62 tests in the `*.checks.js` files pass.

## 6. Remedy shape B, checker-side

**What the checker holds today.** **Code reading.** For an imported name it holds one `imports` relation: `from` is `module:<importing file>`, `to` is the declared symbol, `callLine` is the line of the import statement. It holds no local name, no use site and no use flag. It also holds the source lines of every listed file.

**It cannot separate used from unused.** **Measured.** The relations for "imported and used" and "imported and never used" are identical (section 1). Separating them from the source lines means a second name resolver in the checker: aliases, shadowing, strings and comments. That was not priced as a build (**Prediction:** larger than either shape below, and it can disagree with the collector).

**B0, checker alone.** Count an `imports` relation as a use. 1 line changed at checker line 104. It clears findings it must not (**Measured**): an imported and never used variable; a name shadowed by a parameter; and every export of a namespace-imported module, used or not (line 210).

**B1, the smallest collector addition.** The collector sets `used: true` on the `imports` relation when the identifier pass meets a use of the imported name outside an import statement. The checker counts `imports` relations that carry it. **Measured** size: 4 lines added, 3 removed, in the collector and the checker (1,118 bytes of diff output). `RelationRecord` gets one optional field. `graph.db` does not store it, because `src/graph/store.ts:34` names its columns (**Code reading**). `relations.json` does.

**Effects.** **Measured.**

| | Evidence B0 | Evidence B1 | This repo B0 | This repo B1 |
|---|---|---|---|---|
| relation counts | pin | pin | pin | pin |
| relations marked `used` | none | 255 | none | 103 |
| unused findings | 34 to 32 | 34 to 32 | 12 to 7 | 12 to 7 |
| dead-code findings | 887 | 887 | 71 | 71 |

B0 and B1 clear the same names as shape A on both repos. They differ on the fixtures:

| Fixture | A | B0 | B1 |
|---|---|---|---|
| imported, never used | stands | **cleared** | stands |
| shadowed by a parameter | stands | **cleared** | stands |
| namespace imported, member unused | stands | **cleared** | stands |
| `lib.X` used | stands (cleared with the extension) | cleared | stands |
| imported function passed as a value: false dead code | cleared | stands | stands |

**Self audit.** **Measured**, B0 and B1: the 84 verdicts equal the pin's in plain and sample mode. B0 and B1: 62 of 62 tests pass.

## 7. Skipped-reader forms

**Measured.** Each fixture makes one file larger than the limit (the reader file is 262,283 bytes, 0.262 MB). The acceptance shape of #46 is: no finding, or the finding with the coverage gap stated.

| Fixture | Pin | B0 | B1 + section 8 | A + section 8 | A + section 8 + guard |
|---|---|---|---|---|---|
| only reader skipped | plain | plain | plain | plain | **gap stated** |
| reader skipped; a parsed file imports and does not use | plain | **none** | plain | plain | **gap stated** |
| the middle re-export file skipped | plain | plain | plain | plain | **gap stated** |
| `export default X`, reader skipped | plain | plain | plain | plain | **gap stated** |
| `export { X }`, reader skipped | none | none | none | none | none |
| `export const a = 1,` newline `b = 2`; reader of `b` skipped | plain | plain | plain | plain | `a` gap stated, **`b` plain** |
| non-exported variable, unrelated file skipped | plain | plain | plain | plain | plain (correct) |

"Plain" means the finding stands with no statement of the gap. An `export { X }` list already records a read in the declaring file, so that form never has a finding.

**So under shapes A and B alone, a skipped reader leaves a plain finding.** It does not meet the acceptance shape.

**The #49 form.** **Code reading.** For dead code, checker lines 172-174 give `INDETERMINATE` when the symbol is exported and `unparsedFiles > 0`. `unparsedFiles` is declared on line 106 and is in scope at line 184. The `exported` test (lines 124-126) sits inside the function branch, so the variable rule needs it moved or repeated.

**The guard priced.** At line 184: when the variable is exported and `unparsedFiles > 0`, report `INDETERMINATE: exported variable X has no read relation. N files were not parsed, so a reader may exist there.` **Measured** size: 8 net lines more than A with section 8. It changes no finding on a fully parsed audit (evidence copy, this repo), and the 84 self-audit verdicts and 62 tests stay. The export test copied from line 124-126 reads the declaration line, so it misses a second declarator on a later line.

**The ruled mark.** **Code reading.** The #49 ruling adds `reducedCoverage` and an evidence sentence to five coverage rules, and names the unused-variable rule as not marked, because a skip gave it no false positive. With any shape here, a skip does give one: the same repo parsed in full has no finding.

## 8. Destructuring remedy

**The smallest change.** At collector line 282, remove `variable_declarator` from the parent list and skip only the identifier that is the declarator's `name` field. **Measured** size: 1 line changed (368 bytes of diff output).

**It must not touch:**

- the declared name itself (`const x = 1`): the `name` field test;
- pattern names on the left (`[a, b]`, `{a}`, `{a = d}`, `{[k]: v}`): they are declared variable bindings, which line 282 already skips (`unit.nodes.get(...)?.kind==="variable"`).

**Measured** on the item 3 fixtures: the four lost forms now record reads; `export const w = v` too. Every unused declared name (`x`, `a`, `b`, `w`, the pattern `v`) keeps its finding. No fixture started to count a declaration as a read.

**Effects.** **Measured.**

| | Evidence | This repo |
|---|---|---|
| `reads` | 16,687 to 16,704 | 7,249 to 7,256 |
| unused findings | 34 to 29 | 12 to 10 |
| dead-code findings | 887, unchanged | 71, unchanged |

Gone on the evidence copy: `octets`, `decisionHandler`, `fixtures`, `opening`, `open`. Gone here: `allSymbols`, `options`. The 84 self-audit verdicts equal the pin's.

**False-negative risk.** **Prediction.** A declared name that is neither the `name` field nor a registered binding would start to count as read. This can happen if a pattern type is missing from the binding walk (line 147) or a symbol is dropped as a duplicate id. No fixture showed it.

**Combined results.** **Measured.**

| Variant | Evidence unused | This repo unused | Lines added / removed |
|---|---|---|---|
| pin | 34 | 12 | |
| A | 32 | 7 | 6 / 4 |
| B1 | 32 | 7 | 4 / 3 |
| section 8 alone | 29 | 10 | 1 / 1 |
| A + section 8 | 27 | 5 | 7 / 5 |
| B1 + section 8 | 27 | 5 | 5 / 4 |
| A + section 8 + guard | 27 | 5 | 15 / 6 |
| A + namespace + section 8 + `E` | 27 | 5 | 8 / 6 |

With shape A or B1 plus section 8, the three false findings of #46 are gone and the two true ones stand.

A note on measuring: a first scratch patch used a nullable local named `a`. It reused a name that `BUG-NULL-USE` already tracks in `collectTreeSitter` and moved 5 `INDETERMINATE` findings in the self audit. The figures here use a new name.

## 9. Open questions

1. **Which remedy shape?** A records the read. It changes the relation model (+360 `reads` on the evidence copy, +265 here) and also clears a false dead-code form. B1 keeps the relation counts, adds a field, and fixes this rule only. B0 is one line and hides unused imports. (Ruled: see section 11.)
2. **What is the skipped-reader form?** A and B leave a plain finding. The #49 form (`INDETERMINATE` for an exported symbol) can be used here. It acts on any skipped file, related or not. Its export test misses a later declarator. The #49 ruling said this rule gets no mark, so the owner must rule whether that changes, and whether this rule also joins the `reducedCoverage` mark. (Ruled: see section 11.)
3. **Does the destructuring fix join this build?** It is 1 line, independent of A and B, and alone clears `octets` and 4 other evidence findings. Without it, `const x = IMPORTED;` stays lost under A. (Ruled: see section 11.)
4. **The other lost read forms: in or out?** (Ruled in part: see section 11.)
   - `export default X` (same line 282 test; 1 line; no effect on either repo).
   - Namespace member `lib.X` (no effect on either repo).
   - **Repeated block names.** `for (let i ...)` twice in one scope makes `i` ambiguous: `resolveName` (line 241) does not treat `for` as a scope, so the reads go to `UNRESOLVED` with `AMBIGUOUS` (**Measured**, fixture). On the evidence copy 8 of the 27 findings left are named `i`, in files that repeat a loop variable. The other 19 were not all read by hand.
   - `export * from`, `require()`, `await import()`, and Python module variables: the declared symbol keeps its finding.
5. **Is the false dead-code form part of #46?** An imported function passed as a value reads as dead code. A clears it. B does not. It is a different rule from the issue's. (Ruled: see section 11.)
6. **Imported and called variables.** The checker counts `reads` only, so a `calls` edge to a variable does not clear it. A records both for a named import. A `lib.x()` call through a namespace still records only `calls`. Does the rule also count `calls`? (Ruled in part: see section 11.)

Seen in passing, not part of #46: a `catch (e)` or `for (const item of ...)` name is not a declaration, so its reads go to an outer variable of the same name (**Measured**).

## 10. Closing record

**Deliverables.** This document, on branch `claude/unused-var-46-probe`, one commit over the pin. No code change. No issue change.

**Functionalities.** It traces the lost read for imported names, test files and declarator values; rechecks the evidence findings; prices a collector-side remedy, two checker-side forms, a skipped-reader guard and a destructuring fix; and lists the rulings needed.

**Data structures and algorithms.** The facts concern `SymbolRecord` and `RelationRecord` (`reads`, `calls`, `imports`, `writes`), the per-file `imports` map, `resolveName`'s scope-chain lookup, the identifier pass and the checker's `readTargets` set. Variants were compared by relation counts and by the multiset of findings (rule, file, line, message).

**Testing.** Fixtures and patched copies lived in a scratch folder. None is committed. Fixtures ran through the full audit. Each variant was a copy of the pin with one patch, built with `npm run build`. Self audits used `--intent SRS.md` (plain), then two plain runs as `--verification-runs` (sample). The pin gave plain 40/11/33 and sample 43/11/30 of 84, 9 lines excluded. `run.json` totals (108 and 105 `INDETERMINATE`) also count other findings. `npm ci` reported 2 vulnerabilities (1 low, 1 critical). No dependency changed.

**Criteria and pass test.**

| Line | Test |
|---|---|
| D1 | One commit over the pin that adds only this file; the remote tip equals the local tip. |
| D2 | Sections 1 to 3, each with fixtures and a code line. |
| D3 | Section 4: coverage and all five findings. |
| D4 | Sections 5 to 9; `npm run build` passes on the branch; a plain self audit on the branch reads 40, 11, 33 of 84 with 9 lines excluded. |

## 11. Ruling record

Ruled by the owner on Dec 25, 2026, in the Slice R chat, on this probe's record. The remedy is shape A in full, in one build. The build raises the tool version to 0.17.0.

Shape A (question 1). The collector records a reads relation for an imported name at its use site, to the declared symbol in the exporting file. The drop point is the identifier pass at collectors/tree-sitter.ts:283. The import statement itself never counts as a read; that test is part of the build, because without it an imported and never used name loses its finding, and false reads clear dead-code findings. Shape B1 is not used: its used field does not reach graph.db, and it fixes this rule only. B0 is rejected on the probe's fixtures.

Extensions (question 4, in part). Two priced extensions join the build. A use through a namespace member records its read the same way (collectors/tree-sitter.ts:264-271). `export default X` of a name records its read (the line 282 test). Neither changes any finding on either audited repo (`export default X` adds 1 reads relation on the evidence copy; the namespace extension changes no count); each clears its fixture form.

Destructuring fix (question 3). The section 8 fix joins this build. The declarator skip at line 282 takes only the declarator's name field, so the direct value side records its reads. Declared names and pattern bindings record no read.

Guard and mark (question 2). An exported variable with any file unparsed reads INDETERMINATE for QUAL-UNUSED-VARIABLE, with the gap stated in the message, in the #49 form (probe section 7). This rule also joins the reducedCoverage mark. That supersedes the #49 ruling's exclusion of this rule: the exclusion rested on the fact, now replaced, that a skip gave this rule no false positive. With cross-file reads recorded, a skip does give one.

Dead code effect (question 5). The false dead-code form the probe found (an imported function passed as a value) is cleared by shape A as a side effect. It is not a separate fix, and no other dead-code behaviour is in this build's scope.

Call edges (question 6). The rule keeps counting reads only. Shape A records the read at a named import's use sites, call positions included, so no checker change is made for call edges. A call through a namespace still records only a calls relation; that stands as today.

Not in this build. The repeated loop-variable ambiguity (resolveName does not treat `for` as a scope) is its own issue, #50, sequenced after #48. The catch and for-of name point stands on #50 as a related observation, unruled. `export * from`, `require()`, `await import()` and Python module variables keep their findings, as the probe records.

Order of work. This ruling record merges with the probe document first. The build starter is then written, re-pinned to the probe merge. Issue #46 stays open until the build merges and the record checks out.
