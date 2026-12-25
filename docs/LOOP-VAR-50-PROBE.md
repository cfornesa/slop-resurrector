# Loop-variable probe for issue #50

Pin `1c48bb6c8de3ce73547376eeb3eca725c1e0563c`. Tool version 0.20.0.
This probe changes no collector code. It gives no ruling on the remedy.
The owner can use the prices and results to choose a build.

Assumptions. The archive is the evidence tree. The working tree is not the evidence tree for counts. Scope rules below describe JavaScript and TypeScript. Python has other rules. The trials do not change Python scope rules on purpose, but some shared node rules can affect Python.

## 1. The mechanism at the pin

All line numbers in this section refer to `src/collectors/tree-sitter.ts` at the pin.

- Lines 146-154 collect `variable_declarator` symbols. Lines 226-228 put declarations in a map by name. At line 227, `addDecl` starts at the declaration's parent unless it gets an exact scope. It takes the first node in its scope list.
- Lines 229-251 add parameter names with the function as the exact scope. Line 252 builds `scopeChain` from the use to the root. Line 253 makes `resolveName` search each scope in that order. Two entries in one scope return `ambiguous`. Lines 298-306 skip declaration names and resolve uses. An ambiguous use adds a read to `UNRESOLVED`. Lines 307-312 add a read to a resolved symbol.
- In `for (let i = 0; ...)`, the header has a `variable_declarator`. Line 228 adds its symbol. Line 227 skips the `for_statement` and takes the enclosing block or function scope. Line 252 skips the loop too. At line 253, two such headers in the same scope make each read ambiguous. This includes reads in the condition and update.
- In `for (const x of ...)`, the JavaScript tree has a `for_in_statement` with an identifier on the left. It has no `variable_declarator` for `x`. Lines 146-154 and 228 do not add a symbol for it. Lines 252-253 skip the loop and can find an outer `x`. The left identifier can also enter the use pass at line 298.
- In `for (var i = 0; ...)`, the header has a `variable_declarator` too. Lines 228 and 227 add it to the nearest listed scope. Lines 252-253 can find two entries there. The collector does not merge the two declarations into the one function variable that the language specifies. A block between the header and function can also give the wrong scope for `var`.
- In `catch (e)`, the parameter is an identifier in `catch_clause`. Lines 146-154 and 228 do not declare it. Line 252 visits the body block but has no catch scope entry. Line 253 can find an outer `e`. Line 305 does not skip the catch parameter as a declaration.

The source agrees with the starter on the missing loop scopes and missing catch and for-of declarations. The scope lists differ in one other way. Line 252 includes class nodes. Line 227 does not. The `var` case is not a pair of independent language variables.

## 2. The evidence at the pin

The evidence source is commit `8b0660aa7b864df9e8f65310be0b29465ef5f2d9` of My Own Making. The audit tool ran from the scratch clone. All evidence trials used a separate archive of that commit. The evidence checkout was read only.

| Tree | Unused | Reads | Dead code |
|---|---:|---:|---:|
| Working tree | 26 | 17,062 | 887 |
| Committed archive | 27 | 17,065 | 887 |

The working tree had one unstaged change. `git status` named only `public/app.js`. `git diff --stat` showed one deletion in that file. The deleted line was `const theme = document.documentElement.dataset.theme;`. This removes the `theme` finding and three reads. The archive reproduces the earlier record. No file in the evidence checkout was changed.

The archive has eight `i` findings among the 27 unused findings. All eight use `let`. None use `var` or `const`. Each pair has a classic `for` header.

| File | Lines | Name | Forms |
|---|---|---|---|
| `src/projects.js` | 47, 48 | `i` | `let`, `let` |
| `tests/issue106/fixture-records.mjs` | 18, 23 | `i` | `let`, `let` |
| `tests/phase4-15/prove.mjs` | 15, 17 | `i` | `let`, `let` |
| `tests/site-navigation.mjs` | 26, 42 | `i` | `let`, `let` |

The environment was macOS on ARM64 with Node `v24.15.0`. The AugmentrART checkout existed at `/Users/Fornesus/Code/augmentrart`. The My Own Making checkout existed at `~/slop-resurrector-test/my-own-making`. The three optional tools were absent. The audits exited 2 for reduced coverage.

## 3. The remedy shapes

Prices are estimates of changed source lines and files. They exclude this probe. Each price includes tests in `src/collectors/tree-sitter.checks.ts`. The compact source lines can make physical diff sizes larger.

- A adds `for_statement` and `for_in_statement` to both scope lists. Estimate 2 source lines in one collector file and 70-130 test lines in one test file.
- B assigns a header declaration to its loop node and adds loop nodes to the lookup chain. Other declaration scopes stay as they are. Estimate 8-15 source lines in one collector file and 70-130 test lines in one test file. The trial assigns both `let` and `var` headers to the loop.
- C chooses the closest preceding declaration in a scope with several names. It leaves the result ambiguous when there is no preceding declaration. Estimate 8-15 source lines in one collector file and 70-130 test lines in one test file. This is a position rule, not a language scope rule.
- D assigns `let` and `const` header declarations to the loop. It assigns `var` declarations to the function or program. Estimate 15-30 source lines in one collector file and 90-160 test lines in one test file. The trial does not merge repeated `var` declarations. A complete version needs a shared binding and read accounting. Estimate 15-35 more source lines for that work.

The table describes the shapes as priced. The body case uses a separate body block. The shadow case reads an outer name before and after the loop and the inner name inside it.

| Case | A | B | C | D |
|---|---|---|---|---|
| Two `let` loops | Separate scopes | Separate headers | Select by position | Separate scopes |
| Two `var` loops | Separates them incorrectly | Separates them incorrectly | Can select different declarations for one variable | Function scope. Repeated entries remain ambiguous until merged |
| Outer name and loop name | Outer before and after. Inner inside for `let` | Same for `let` | Can select the loop name after the loop | Outer before and after. Inner inside for `let` |
| Same name in body block | Body block remains separate | Body block remains separate | Block lookup stays first | Body block remains separate |
| Nested `let` loops | Inner loop shadows outer | Inner loop shadows outer | Position can select the wrong loop after the inner loop | Inner loop shadows outer |
| Catch name | No declaration. Can read outer name | Same | Same | Same |
| For-of name | No declaration. Can read outer name | Same | Same | Same |

For `var`, A and B can lose a read after the loop. For example, in `function f() { for (var i = 0; i < 2; i++) {} return i; }`, the return belongs to the function variable. A and B put its declaration in the loop. C can move a read to the wrong declaration. In `let i = 9; for (let i = 0; i < 2; i++) {} use(i);`, the last read belongs to the outer `i`. C can select the later loop declaration.

For a false negative, consider `let i = 9; for (let i = 0; ; ) { break; } use(i);`. The loop variable has no read. C can assign the final read to it and hide its finding.

A plus C and B plus C retain the `var` scope error. D plus C still has no proof that a position selects the right binding. A plus D needs the same language checks as D and can affect other declarations in loop headers. Estimate 2-8 extra source lines for a list change, or 5-15 for a position rule, in the collector file. Add 20-50 test lines in the test file for each combination. These are estimates.

## 4. The effect of each shape

Measured trials used disposable copies of the built JavaScript collector. No source change is in the branch. The self audit read the pin source with each trial collector. The suite ran each trial collector with the pin tests. These are trials of the narrow implementations in section 3. They do not prove a complete language implementation.

| Shape | Unused | Reads | Dead code | Change from pin |
|---|---:|---:|---:|---|
| Pin | 27 | 17,065 | 887 | None |
| A | 19 | 17,069 | 887 | -8 unused, +4 reads, 0 dead |
| B | 19 | 17,069 | 887 | -8 unused, +4 reads, 0 dead |
| C | 19 | 17,069 | 887 | -8 unused, +4 reads, 0 dead |
| D | 19 | 17,069 | 887 | -8 unused, +4 reads, 0 dead |

All four trials clear the eight evidence findings. Counts alone do not prove correct read targets. A and B fail the `var` case. C can hide a true unused finding by assigning a read to the wrong declaration. These are failure shapes for those cases. D preserves function scope for `var` but still needs a shared binding for repeated declarations.

| Shape | Self plain audit | Suite |
|---|---|---|
| Pin | 40 PASS, 11 FAIL, 33 INDETERMINATE | 103 pass, 0 fail, 1 skip |
| A | All 84 match the pin | 103 pass, 0 fail, 1 skip |
| B | All 84 match the pin | 103 pass, 0 fail, 1 skip |
| C | FR-EXT-03 changes to FAIL | 99 pass, 4 fail, 1 skip |
| D | All 84 match the pin | 103 pass, 0 fail, 1 skip |

The pin baseline has the following verdicts in plain mode. Both plain runs matched. The sample run has the same verdicts except for the three changes below.

- PASS INT-003, INT-006, FR-EXT-02, FR-EXT-03, FR-QUAL-03, FR-QUAL-04, FR-BUG-05, FR-INT-01, FR-INT-02, FR-INT-03, FR-INT-04, FR-INT-05, FR-PSE-01, FR-PSE-02, FR-PSE-03, FR-PSE-04, FR-REP-01, FR-REP-02, FR-REP-03, FR-REP-04, FR-REP-05, FR-META-01, FR-META-02, FR-META-03, FR-IF-01, FR-IF-02, FR-IF-03, FR-SPG-01, FR-SPG-02, FR-SPG-03, FR-SPG-06, FR-PLY-01, FR-PLY-02, FR-PLY-03, FR-PLY-04, FR-PLY-05, FR-PLY-07, NFR-01, NFR-02, NFR-04.
- FAIL FR-EXT-01, FR-QUAL-02, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-PSE-05, FR-SPG-04, FR-SPG-05, FR-PLY-06, NFR-05.
- INDETERMINATE INT-004, INT-005, INT-007, FR-EXT-04, FR-QUAL-01, FR-INT-06, FR-INT-07, FR-REP-06, FR-REP-07, FR-REP-08, FR-REP-09, FR-REP-10, FR-IF-04, FR-SPG-07, FR-SPG-08, FR-ARC-01, FR-ARC-02, FR-MD-01, FR-MD-02, FR-DOC-01, FR-PSE-06, FR-INT-08, FR-REP-11, FR-APL-01, FR-APL-02, FR-APL-03, NFR-03, NFR-06, ACC-01, ACC-02, ACC-03, ACC-04, KILL-01.

Sample changes to PASS: FR-REP-06, FR-REP-08, FR-REP-09.

The final self and suite trials ran from the normal scratch clone path. The collector in the built output was replaced for each trial and restored afterward. An initial run from separate tool paths affected checks that use paths relative to the tool. Those results do not serve as the suite or self baseline. C failed the bounded fingerprints test and three FR-EXT-03 tests in the final run.

ASSUMPTION. A build in the normal clone removes the path effect. It cannot remove the semantic risks in section 3. A complete D with shared `var` bindings needs new measurements. Its evidence counts can differ from the narrow trial.

ASSUMPTION. A plus C and B plus C can move reads as C does. D plus C can move reads across the same scope when declarations are still duplicated. No count or suite result was measured for these combinations. The self sample effects for all trial shapes are also unmeasured. They can change when the findings used for the sample change.

## 5. Proof fixtures for the build

Add fixtures to `src/collectors/tree-sitter.checks.ts`. Check symbol targets as well as finding counts. A and B are useful controls for the `let` case. D with a shared `var` binding is the candidate that can pass all language cases. The expected results below are for the build, not a claim that the trial passed these tests.

1. Two `let` loops. A, B and D must give no unused finding. Each read must name its own header. C can pass this case by position.
2. Two `var` loops in one function. D with a shared binding must give no unused finding for the one variable. A and B can give separate bindings. C can assign reads to different declarations. A shared variable must have one finding only if no read exists.
3. A shadowed outer name. A, B and D must send reads before and after the loop to the outer symbol and reads inside to the `let` symbol. C must fail if it selects the loop symbol after the loop.
4. A genuinely unread loop variable. Use `for (let i = 0; ; ) { break; }`. A, B, C and D must keep the unused finding. A condition or update that reads `i` would invalidate this fixture.
5. A for-of name. Give an outer `x` and a loop `const x`. A, B, C and D as trialled lack the loop symbol. A build that includes this gap must add the symbol and send the body read to it. The read after the loop must name the outer symbol.
6. A catch name. Give an outer `e` and `catch (e)`. All trial shapes lack the catch symbol. A build that includes this gap must send the catch read to the catch binding. A read after the catch must name the outer symbol.
7. Nested same-name loops. A, B and D must send each read to the nearest `let` binding. Check a read after the inner loop too. C can select the inner declaration for that read. Repeat with `var` and check the shared function binding.

If the build leaves the catch or for-of gap open, mark the missing binding as unresolved. Do not claim the outer binding is the target. This needs a separate proof if the owner puts those forms in scope.

## 6. Questions for the owner

1. Which shape should the build use? (Ruled: see section 7.)
2. Should `var` loops keep one shared variable as the language specifies, or should the tool separate them like `let`? Separation can give false results. (Ruled: see section 7.)
3. Should this build cover the catch and for-of declaration gap, or should the owner file it apart? (Ruled: see section 7.)
4. Is the risk of a read moving to a wrong declaration acceptable when the current result is ambiguous? (Ruled: see section 7.)

## 7. Ruling record

The owner ruled the #50 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #50 by Muse as comment 8075121782. One build, version 0.21.0.

- Question 1: shape D, complete. `let` and `const` loop-header declarations are scoped to the loop. `var` declarations are scoped to the function or program.
- Question 2: `var` keeps one shared variable, as the language specifies. Repeated `var` declarations of one name in one function merge into one shared binding, with read accounting across the merged declarations. The tool does not separate what the language joins.
- Question 3: the catch and for-of declaration gap is filed apart, as issue #54. This build does not touch it.
- Question 4: no. A read moved to a wrong declaration is not acceptable. Shape C is ruled out on that ground, and shape A alone is ruled out because it breaks the single-`var`-loop case that works today.

Named fallback, ruled in advance: if the shared-binding part proves materially larger than its price (15 to 35 source lines) when the build lane measures it, the build stops and the price returns to the owner. The fallback shape in that case is D without the merge: `let`/`const` fixed, repeated `var` left ambiguous as today, with no regression anywhere.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #50 and closes it after verifying the build merge.
