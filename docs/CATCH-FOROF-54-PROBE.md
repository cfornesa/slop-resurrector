# Probe of the catch and for-of declaration gap, issue #54

Pin `fe7a16a448f6a8d1586cc07ab83a721bf446492f`. This probe changes no code. It gives no ruling on the remedy.

**PROVEN** means that a fixture or a measurement at the pin, or on a trial build of the pin, shows the claim. **READ** means that the claim comes from the source code only. **ASSUMPTION** means that the effect was not measured.

Environment: Darwin 27.2.0, arm64, macOS 27.2.1. Node v24.15.0. jscpd, opengrep and scip-typescript are absent. Each audit exits 2. The AugmentrART and My Own Making checkouts exist. **PROVEN.**

Assumptions. The archive copy is the evidence tree. The scope rules in this document are JavaScript and TypeScript rules. The trials do not change Python rules on purpose. Python was not examined.

Method. A script ran the collector and the finding rules on small fixtures. A scratch copy of the built collector logged each name use and its target. Each trial shape was built in a disposable clone.

## 1. The mechanism at the pin

All line numbers refer to `src/collectors/tree-sitter.ts` at the pin.

### The deciding lines

| Lines | What they do | Proof |
|---|---|---|
| 146-182 | The first pass makes symbols. The node type list at line 146 has `variable_declarator`. It has no `for_in_statement` and no `catch_clause`. | READ |
| 229-259 | The declaration step. Line 259 takes only the symbols from the first pass. Lines 241-243 give loop scope only to `let` and `const` in a `for_statement`. | READ |
| 282 | Parameter names are declared for function nodes only. A catch parameter is not one of them. | READ |
| 283 | `scopeChain` names `for_statement` for JavaScript and TypeScript files. It does not name `for_in_statement` or `catch_clause`. | READ |
| 284 | `resolveName` takes the first scope that holds the name. Two entries in one scope give `ambiguous`. | READ |
| 321-328 | `isWriteTarget` does not name the left side of a `for_in_statement`. So the header name is a read. | READ |
| 329-336 | The use pass visits `identifier` and `shorthand_property_identifier` nodes. The skip list at line 336 does not name a header name or a catch name. | READ |
| 337 | A name with no target gives no relation. It does not give an `UNRESOLVED` relation. | PROVEN |

The parser uses one node type, `for_in_statement`, for `for-of` and for `for-in`. It puts the name in the field `left`. A header holds no `variable_declarator`. A catch parameter is in the field `parameter` of `catch_clause`. TypeScript gives the same nodes. **PROVEN** by the parse trees.

Muse's first reading said that a symbol can exist for a `for-of` name. That is refuted. No `for-of` name, `for-in` name or catch name gets a symbol at the pin. **PROVEN.** The reading that `scopeChain` does not name the loop or the catch clause is correct. **READ.**

### The answer for each form

| Form | Symbol | Declaration and scope | How reads resolve | Proof |
|---|---|---|---|---|
| (a) `for (const x of)`, `for (let x of)` | None | None | The header name and the body reads go to an outer `x`. With no outer `x`, there is no relation. | PROVEN |
| (b) `for (var x of)` | None, unless a `var x` declarator is also present | None from the header | As (a). Reads after the loop also go to the outer `x`. With a `var x` declarator, all go to that symbol. | PROVEN |
| (c) `for (const x in)` | None | None | As (a). | PROVEN |
| (d) Two `for-of` loops with one name | None | None | As (a). There is no ambiguity, because there is no declaration. | PROVEN |
| (e) `catch (e)` | None | None | The parameter and the block reads go to an outer `e`. With no outer `e`, there is no relation. | PROVEN |
| (f) `catch ({ a })` | None | None | The pattern name is not a use. The block reads go to an outer `a`. | PROVEN |
| (f) `catch ({ k: m })`, `catch ([a])` | None | None | The pattern name is a use. It and the block reads go to the outer name. | PROVEN |
| (g) `catch {` | None | None needed | Reads go to the outer name. This is correct. | PROVEN |
| (h) `for (const { a } of)` | None | None | The pattern name is not a use. Body reads go to the outer `a`. | PROVEN |
| (h) `for (const [a] of)`, `for (const { k: v } of)` | None | None | The pattern name is a use. It and the body reads go to the outer name. | PROVEN |
| (i) TypeScript and TSX | None | None | The same as JavaScript. This includes `catch (e: unknown)`. | PROVEN |

The deciding lines for every row are 146, 259, 283 and 336. Row (b) also uses line 235. Line 235 finds `var` only through a `variable_declarator`. Rows (f) and (h) also use line 329. It does not visit `shorthand_property_identifier_pattern` nodes.

## 2. The fixture results at the pin

In the source column, ` / ` separates lines. `item@1` is the symbol `item` declared on line 1. "No relation" means that the collector records nothing for the read. Each fixture also gives dead-code findings for the unused function `f`. The tables do not list them. All rows are **PROVEN**.

### The starter fixtures

| Id | Source | Inside reads | After reads | Unused-variable findings |
|---|---|---|---|---|
| F5 | `const item = 1; / function f(xs) { / before(item); / for (const item of xs) { / inside(item); / } / after(item); / }` | `item@1` (wrong) | `item@1` | None |
| F5m | `const item = 1; / for (const item of xs) { / inside(item); / } / function after() { use(item); }` | `item@1` (wrong), from the module | `item@1`, from `after` | None |
| F6 | `const e = 1; / function f() { / before(e); / try { g(); } catch (e) { / inside(e); / } / after(e); / }` | `e@1` (wrong) | `e@1` | None |
| F6o | `const e = 1; / function b() { use(e); } / function f() { / try { g(); } catch (e) { inside(e); } / }` | `f` reads `e@1` (wrong) | `b` reads `e@1` | None |
| F7a | `function f(xs) { / for (const item of xs) { use(item); } / after(item); / }` | No relation | No relation | None |
| F7b | `function f() { / try { g(); } catch (e) { use(e); } / after(e); / }` | No relation | No relation | None |

### Names that no code reads

| Id | Source | Result | Unused-variable findings |
|---|---|---|---|
| F11a | `const item = 1; / function f(xs) { / for (const item of xs) { g(); } / }` | The header name reads `item@1` | None. `item@1` is unread. The finding is **lost**. |
| F11b | `const item = 1; / function f(xs) { / for (const item of xs) { use(item); } / }` | `item@1` is read twice | None. The finding is **lost**. |
| F11c | `const e = 1; / function f() { / try { g(); } catch (e) { h(); } / }` | The catch name reads `e@1` | None. The finding is **lost**. |
| F11d | `const e = 1; / function f() { / try { g(); } catch (e) { use(e); } / }` | `e@1` is read twice | None. The finding is **lost**. |
| F11e | `const key = 1; / function f(o) { / for (const key in o) { g(); } / }` | The header name reads `key@1` | None. The finding is **lost**. |
| F12a | `function f(xs) { / for (const item of xs) { g(); } / }` | No relation | None |
| F12b | `function f() { / try { g(); } catch (e) { h(); } / }` | No relation | None |

### The other forms

| Id | Source | Result |
|---|---|---|
| F1 | `function f(xs) { / for (const item of xs) { / use(item); / } / }`, and the same with `let` | No symbol. No relation. No finding. |
| F2 | `function f(xs) { / for (var item of xs) { / use(item); / } / use(item); / }` | No symbol. No relation inside or after. |
| F3 | `function f(o) { / for (const key in o) { / use(key); / } / }` | No symbol. No relation. |
| F4 | Two `for (const item of …)` loops in one function, each with a read | No symbol. No relation. No finding. |
| F8a | `const message = 1; / … catch ({ message }) { use(message); }` | The block read goes to `message@1` (wrong). |
| F8b | `const m = 1; / … catch ({ message: m }) { use(m); }` | The pattern name and the block read go to `m@1` (wrong). |
| F8c | `const first = 1; / … catch ([first]) { use(first); }` | The pattern name and the block read go to `first@1` (wrong). |
| F8d | `const e = 1; / … catch { use(e); }` | `e@1`. This is correct. |
| F9a | `const a = 1; / function f(xs) { / for (const { a, b } of xs) { use(a, b); } / }` | The body read goes to `a@1` (wrong). `b` has no relation. |
| F9b | `const a = 1; / … for (const { a } of xs) { g(); }` | No use. `a@1` gets a finding. This is correct. |
| F9c | `const a = 1; / … for (const [a, b] of xs) { use(a, b); }` | The header name and the body read go to `a@1` (wrong). |
| F9d | `const v = 1; / … for (const { k: v } of xs) { use(v); }` | The header name and the body read go to `v@1` (wrong). |
| F10 | F5, F6 and F8a as `.ts` files, and a `.tsx` for-of | The same results as JavaScript. |

### Cases next to the gap

| Id | Source | Result at the pin |
|---|---|---|
| F13a | `const item = 1; / function f(xs) { / for (var item of xs) {} / return item; / } / function g() { return item; }` | `return item` in `f` goes to `item@1`. This is wrong. The function `var` is the target in the language. |
| F13b | `function f(xs) { / for (var item of xs) {} / var item; / return item; / }` | The header and the return go to `item@3`. This is correct. |
| F13c | `function f() { / try { g(); } catch (e) { var e = 1; use(e); } / return e; / }` | All go to `e@2`, the `var` symbol. The read in the block should name the catch binding. |
| F13d | `let x = 0; / function f(xs) { / for (x of xs) { g(); } / }` | This header declares nothing. The collector records a **read** of `x@1`. The language makes a write. |
| F14 | `function f(item, xs) { / for (var item of xs) {} / return item; / }` | Both go to the parameter. This is correct. |
| F15 | `function f(item) { / var item = 2; / return item; / }` | `ambiguous`. A false finding reports `item@2`. This is a fault of the pin, apart from this gap. |

F13d and F15 are not part of #54.

## 3. The evidence effect

The evidence trees are `git archive` copies. My Own Making is commit `8b0660aa7b864df9e8f65310be0b29465ef5f2d9`, from a new scratch clone of its GitHub repository. Its intent file was `DESIGN.md`. This repository is the pin. Its intent file was `SRS.md`. No test clone and no working tree was used. **PROVEN.**

The shapes are in section 4. Shape (a-quiet) is shape (a) with no finding for an unread header or catch name.

### Forms in the evidence trees

| Tree | `for-of` | `for-in` | `var` header | Header with no keyword | `catch (name)` | catch pattern | `catch {` |
|---|---:|---:|---:|---:|---:|---:|---:|
| My Own Making | 307 | 0 | 0 | 4 | 170 | 0 | 51 |
| This repository | 226 | 0 | 0 | 0 | 14 | 0 | 21 |

**PROVEN** by a parse of the files that each audit read. So the evidence trees prove nothing about `for-in`, `var` headers or catch patterns. The fixtures carry those proofs.

### Figures

| Tree and build | Unused variable | Reads relations | Reads added / removed | Dead code |
|---|---:|---:|---|---:|
| My Own Making, pin | 19 | 16,709 | — | 887 |
| My Own Making, (a) | 22 | 17,513 | +807 / -3 | 887 |
| My Own Making, (a-quiet) | 19 | 17,513 | +807 / -3 | 887 |
| My Own Making, (b) | 76 | 17,500 | +797 / -6 | 887 |
| My Own Making, (c) | 19 | 16,706 | +0 / -3 | 887 |
| This repository, pin | 5 | 7,977 | — | 71 |
| This repository, (a) | 5 | 8,610 | +635 / -2 | 71 |
| This repository, (a-quiet) | 5 | 8,610 | +635 / -2 | 71 |
| This repository, (b) | 43 | 8,615 | +640 / -2 | 71 |
| This repository, (c) | 5 | 7,975 | +0 / -2 | 71 |

All figures are **PROVEN**. The #50 record shows 17,069 reads for My Own Making. This probe shows 16,709 at the pin. The cause was not examined. All comparisons here use one method.

The reads that shapes (a) and (a-quiet) add all go to symbols with no read at the pin. Shape (b) adds 43 and 99 `UNRESOLVED` reads on the two trees. **PROVEN.**

### Wrong targets that exist today

The removed reads are real wrong targets at the pin. **PROVEN.**

| Tree | From | To (wrong) | Cause |
|---|---|---|---|
| My Own Making | `renderToolsSection` | `public/app.js` `level`, line 489 | The loop `for(const level of toolLevels)` at line 471 |
| My Own Making | a closure in `public/app.js`, line 472 | the same `level` | The same loop |
| My Own Making | `parseGenerationReply` | `src/run-pipeline.js` `field`, line 68 | The loop `for (const field of failed)` at line 67 |
| This repository | `absenceCheck` | `src/checkers/absence-checks.ts` `verdict`, line 262 | The loop `for (… const verdict of verdicts)` at line 202 |
| This repository | the value `item`, line 204 | the same `verdict` | The same loop |

No unused-variable finding is hidden on these two trees. Shape (c) removes the false reads and changes no finding. **PROVEN.**

### Every finding that changes

Shape (a) changes three findings on My Own Making. All are `QUAL-UNUSED-VARIABLE`, and all are new. **PROVEN.**

| File | Line | Name | Form |
|---|---:|---|---|
| `public/app.js` | 857 | `index` | `for (const [index, option] of …)`. The body does not read `index`. |
| `src/server.js` | 756 | `error` | A catch binding with no read in its block |
| `src/server.js` | 763 | `error` | A catch binding with no read in its block |

Shapes (a-quiet) and (c) change no unused-variable or dead-code finding on either tree. Shape (a) changes none on this repository. **PROVEN.**

Shape (b) adds these `QUAL-UNUSED-VARIABLE` findings. It removes none. **PROVEN.**

My Own Making, 57 findings:

| File | Name | Lines |
|---|---|---|
| `public/app.js` | `index` | 857 |
| `public/app.js` | `level` | 471, 489 |
| `public/app.js` | `line` | 293, 294 |
| `scripts/profile-draft-proof.mjs` | `words` | 88, 91, 92 |
| `src/graph.js` | `problem` | 88, 98 |
| `src/learning.js` | `tag` | 207, 210, 212, 223, 233, 234 |
| `src/run-pipeline.js` | `field` | 67, 68 |
| `src/server.js` | `error` | 756, 763, 1261 |
| `src/server.js` | `index` | 1501, 1508 |
| `src/server.js` | `option` | 1823, 1827 |
| `tests/choice-c-step2.mjs` | `user` | 39, 120 |
| `tests/choice-c-step3.mjs` | `count` | 122, 125 |
| `tests/choice-c-step3.mjs` | `user` | 24, 99 |
| `tests/phase4-02/prove.mjs` | `table` | 56, 93 |
| `tests/phase4-06/prove.mjs` | `attempt` | 23, 31 |
| `tests/phase4-09/prove.mjs` | `mode` | 122, 130 |
| `tests/phase4-17/prove.mjs` | `marker` | 15, 16, 40 |
| `tests/phase4-17/prove.mjs` | `name` | 22, 29 |
| `tests/phase4-17/prove.mjs` | `value` | 22, 29 |
| `tests/phase4-18/prove.mjs` | `address` | 23, 27, 28 |
| `tests/phase4-18/prove.mjs` | `label` | 23, 28 |
| `tests/phase5-f2c/prove.mjs` | `score` | 151, 156 |
| `tests/phase5-f2g/prove.mjs` | `prompt` | 55, 106 |
| `tests/phase5-f2i/prove.mjs` | `fact` | 15, 16 |
| `tests/phase5-f2i/prove.mjs` | `phrase` | 45, 49 |

This repository, 38 findings:

| File | Name | Lines |
|---|---|---|
| `src/checkers/absence-checks.ts` | `error` | 244, 250 |
| `src/checkers/duplicate-share.ts` | `file` | 44, 50 |
| `src/checkers/intent.ts` | `record` | 32, 141 |
| `src/checkers/spaghetti.ts` | `group` | 99, 149 |
| `src/checkers/spaghetti.ts` | `symbol` | 127, 133, 171 |
| `src/cli.ts` | `item` | 365, 369, 374, 393, 402 |
| `src/cli.ts` | `rule` | 211, 222 |
| `src/cli.ts` | `stratum` | 157, 256 |
| `src/collectors/coverage-49.checks.ts` | `row` | 118, 123 |
| `src/collectors/coverage-49.checks.ts` | `rule` | 115, 141 |
| `src/collectors/tree-sitter.checks.ts` | `file` | 26, 46 |
| `src/collectors/tree-sitter.ts` | `n` | 147, 186, 259, 285, 298, 329 |
| `src/play/checks.ts` | `n` | 278, 282 |
| `src/play/progress.ts` | `i` | 56, 62 |
| `src/play/progress.ts` | `old` | 64, 74 |

One other message changes on My Own Making under (a), (a-quiet) and (b). `SPG-CYCLE-CALL` counts 9,211 unresolved call relations in place of 9,212. It stays `INDETERMINATE`. **PROVEN.**

## 4. The remedy shapes, priced

Source prices are the added and removed lines of the trial builds. The source lines are long, so a line holds much code. Test prices are an **ASSUMPTION**: 60 to 110 lines in `src/collectors/tree-sitter.checks.ts` for each shape.

### The shapes

- **(a) Extend the #50 work.** Add `for_in_statement` and `catch_clause` to the symbol pass. Use the same pattern walk as line 147. Give `let`, `const` and catch names the loop or the clause as scope. Give a `var` header name the function scope and the shared binding. Add both node types to `scopeChain`. Price: `tree-sitter.ts`, 11 added and 4 removed.
- **(a-quiet) Shape (a) with no finding for an unread header or catch name.** Mark those symbols. The finding rule skips them. Price: `tree-sitter.ts`, 12 added and 5 removed. `findings.ts`, 1 added and 1 removed.
- **(b) Declaration only.** Make the symbols as in (a). Add no scope rule. Each name goes to the nearest block or function. A `var` header name does not use the shared binding. Price: `tree-sitter.ts`, 2 added and 2 removed.
- **(c) Mask only.** This probe found this shape. Declare header and catch names with the loop or the clause as scope, but make no symbol. Do not count the header name as a use. Leave `var` headers as they are. Price: `tree-sitter.ts`, 10 added and 2 removed.

The trial of (a) marks no local name as exported. Python files were not tested. That the Python parser has neither node type is **READ**.

### Effect on the fixtures

All rows are **PROVEN**.

| Fixture | Pin | (a) | (a-quiet) | (b) | (c) |
|---|---|---|---|---|---|
| F1, F3 body read | No relation | Loop name | Loop name | Loop name | No relation |
| F2 reads | No relation | Loop `var` | Loop `var` | Loop `var` | No relation |
| F4 two loops | No relation | Each to its own loop | As (a) | `ambiguous`, two false findings | No relation |
| F5 inside / after | Outer / outer | Loop / outer | Loop / outer | Loop / **loop** | No relation / outer |
| F6 inside / after | Outer / outer | Catch / outer | Catch / outer | Catch / **catch** | No relation / outer |
| F7 inside / after | None / none | Name / none | Name / none | Name / **name** | None / none |
| F8a-c, F9a, F9c, F9d | Outer (wrong) | Pattern name, outer reported | As (a) | As (a) | No relation, outer reported |
| F9b | Outer reported | Outer and `a@3` reported | Outer reported | As (a) | As pin |
| F11a, c, e | Outer hidden | Outer and inner reported | Outer reported | As (a) | Outer reported |
| F11b, d | Outer hidden | Outer reported | Outer reported | Outer reported | Outer reported |
| F12 | No finding | Unread name reported | No finding | Unread name reported | No finding |
| F13a `return item` | Outer (wrong) | `var` symbol | `var` symbol | Header symbol | Outer (wrong) |
| F13b return | `item@3` | `item@3` | `item@3` | Header name, **false finding** on `item@3` | `item@3` |
| F13c `return e` | `var e` | `var e` | `var e` | **Catch name**, false finding | `var e` |
| F13c block read | `var e` (wrong) | Catch name | Catch name | Catch name | No relation |
| F14 `return item` | Parameter | **`ambiguous`**, and a false finding | **`ambiguous`**, no finding | Header symbol | Parameter |
| F13d, F15, F8d | As section 2 | No change | No change | No change | No change |

### The false-resolution case of each shape

- **(a)** F14. `function f(item, xs) { for (var item of xs) {} return item; }`. The parameter and the header `var` are two entries in one scope. The read becomes `ambiguous`. The finding rule reports `item` as unused. The pin resolves this case correctly. F15 shows that the pin already does this for `var item = 2;`. A repair that joins a `var` with a parameter costs about 2 to 5 source lines. **ASSUMPTION.** Neither evidence tree has a `var` header.
- **(a-quiet)** The same case as (a), with no false finding for the header name. It also stays silent for a header or catch name that no code reads.
- **(b)** F5. `after(item)` goes to the loop name. The unread outer name gets a false finding. F4 gives `ambiguous` reads and false findings.
- **(c)** F13a. `for (var item of xs) {} return item;` still goes to an outer `item`. Header and catch names have no symbol, so their reads are not in the graph. No rule can report them.

Shape (b) does not work as stated. It gives wrong targets on the fixtures. It adds 57 and 38 findings on the two trees. Shape (a) also reports 3 of them, and those names are unread. Shape (a) records reads for the other 92 names, so those findings are false. **PROVEN.**

### Effect on the checks and the self audits

| Build | Suite | Plain self audits (two) | Sample self audit |
|---|---|---|---|
| Pin | 121 pass, 0 fail, 1 skip | 40 PASS, 11 FAIL, 33 INDETERMINATE | 43 PASS, 11 FAIL, 30 INDETERMINATE |
| (a), (a-quiet), (b), (c) | The same | All 84 match the pin | All 84 match the pin |

All **PROVEN.** The #50 fixtures R1 to R7 pass in every build. The self audits ran the trial build on the unchanged pin source. So the suite and the self audits do not detect the faults of shape (b). The build needs the fixtures of section 5.

### The `for-in` form

`for-in` and `for-of` share one node type. All four trials include `for-in`. To leave it out needs one more test of the operator, about 1 source line. **ASSUMPTION.** The evidence trees have no `for-in` loop.

## 5. The proof fixtures for a build

Add these to `src/collectors/tree-sitter.checks.ts`. Each line checks the symbol target of the reads, not only a count. Relations join reads by owner and target. So each line that must separate two reads uses an unread control or a separate owner function. These are pass lines for a build. A trial did not run them as written.

| Line | Fixture | Pass condition |
|---|---|---|
| L1 | F11b | The only read target is the loop `item` on line 3. `item@1` is reported unused. |
| L2 | F6 with the `before` and `after` reads removed | The only read target is the catch `e`. `e@1` is reported unused. |
| L3 | F5m and F6o | The loop or catch read goes to the inner symbol. The separate owner reads the outer symbol. No unused finding. |
| L4 | F7a, F7b | The inside read goes to the inner symbol. The after read makes no relation. |
| L5 | F4, and two `catch (e)` blocks with one name | Two different target symbols, one for each loop or block. No `UNRESOLVED` read. No unused finding. |
| L6 | F8a, F8b, F8c, F9a, F9c, F9d | Each body read goes to the pattern symbol. The outer name is reported unused. |
| L7 | F11a, F11c, F11e | The outer name **must** be reported unused. The finding for the inner name follows question 3. |
| L8 | F2, F13a, F13b | All reads go to one function `var` symbol. F13a gives no read to `item@1` from `f`. |
| L9 | F14 | `return item` is not `ambiguous`. No unused finding for `item`. |
| L10 | F13c | The block read goes to the catch symbol. `return e` goes to the `var` symbol. |
| L11 | A closure in a loop body that reads the loop name | The closure reads the loop symbol. |
| L12 | F5 and F6 as `.ts` files, with `catch (e: unknown)` | The same targets as JavaScript. |
| L13 | F8d and F13d | No change from the pin. |
| L14 | The full suite, two plain self audits and one sample self audit | #50 lines R1 to R7 pass. All 84 verdicts match the pin. |
| L15 | The My Own Making archive | The three reads of section 3 are gone. No new `UNRESOLVED` read. New unused findings are only the ones that the ruling on question 3 allows. |

## 6. Questions for the owner

1. Which shape should the build use? (Ruled: see section 7.)
   - (a): correct targets for every form tried, except F14 (see question 4). It reports unread header and catch names.
   - (a-quiet): the same targets. It reports no unread header or catch name.
   - (c): removes the wrong outer reads only. It records no read of a header or catch name. It does not repair `var` headers.
   - (b) is not supported by the evidence. It gives wrong targets and 92 false findings.
2. Is `for-in` in scope? (Ruled: see section 7.)
   - Yes: the trials include it, and the fixtures pass.
   - No: add a test of the operator. F11e then stays a lost finding.
3. Should a catch binding or a header name with no read in its scope get an unused-variable finding? (Ruled: see section 7.)
   - Yes, for both: three new findings on My Own Making. Two are `catch (error)`. One is `index` in an array pattern. The code must use `catch {` to remove the catch findings.
   - No, for both: shape (a-quiet).
   - Header names yes, catch names no: one new finding on My Own Making. This needs a mark for catch symbols only. Its price is an **ASSUMPTION**: the same as (a-quiet).
4. Should the build also join a `var` with a parameter of the same name? (Ruled: see section 7.)
   - Yes: it repairs F14 and F15. About 2 to 5 source lines. **ASSUMPTION.**
   - Join only for header names: it repairs F14. F15 stays.
   - No: file it apart. Shape (a) then makes F14 worse than the pin.
5. F13d shows that `for (x of xs)` records a read in place of a write. Should the owner file it apart, put it in this build, or leave it? (Ruled: see section 7.)

## 7. Ruling record

The owner ruled the #54 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #54 by Muse as comment 8078821099. One build, version 0.24.0.

- Question 1: shape (a). `for_in_statement` and `catch_clause` join the symbol pass, with the #50 scope treatment: `let`, `const` and `catch` names take the loop or the clause as scope; a `var` header name takes the function scope with the shared binding. Pattern names in both places are declarations, walked as the existing pattern walk walks them.
- Question 2: yes, `for-in` is in scope. It shares the node type with `for-of`, and the trials cover it.
- Question 3: yes, for both. An unread header name or `catch` binding can draw an unused-variable finding. The three new findings shape (a) adds on My Own Making are all true (one unread destructured index; two catch bindings for errors no code reads, where the language offers `catch {`).
- Question 4: yes, the full join. A `var` declaration joins a parameter of the same name in its function. This repairs F14 (where shape (a) alone makes the pin's correct answer worse) and F15 (a false finding that stands at the pin today for a plain `var` over a parameter). Priced by this probe at about 2 to 5 source lines (estimate); if the build lane measures it materially above that, it stops before committing and the price returns to the owner.
- Question 5: filed apart as issue #58. The keyword-less header form (`for (x of ...)`) records a read in place of a write; that is an assignment-form defect, not a declaration gap.

Evidence terms for the build: the fixtures of section 5 (L1 to L15) are the proof, checking symbol targets. The evidence figures are measured with the CLI audit method behind the standing record (at the pin, on the committed-tree archive of My Own Making: 19 unused-variable findings, 17,069 reads relations, 887 dead-code findings). Under this ruling the expected evidence outcome is: the three wrong reads of section 3 gone, no new `UNRESOLVED` reads, dead code unchanged, and exactly the three true new unused findings that question 3 allows.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #54 and closes it after verifying the build merge.
