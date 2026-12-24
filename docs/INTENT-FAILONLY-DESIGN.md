# Design: FAIL-only checks for FR-EXT-03 and FR-PSE-03

Status: RULED. The owner accepted all five recommendations in section 8 on Dec 24, 2026. No code is changed. Pin: `main` at `b8a52faaf4ca3e4d7fc159f8422951327ba9f73f`. Tool version at the pin: 0.8.0. Tracks issue #36. Follows C4 ruling 3 in [INTENT-C4-DESIGN.md](INTENT-C4-DESIGN.md).

This document authorises no build and no repair.

## 0. Result first

Both defects reproduce at the pin. Add 2 registry entries. Each runs one function of the tool on a small fixture. Each can give FAIL or INDETERMINATE. It cannot give PASS.

The two statements, as they stand in `SRS.md` (lines 24 and 52):

> FR-EXT-03: Where a relation cannot be resolved, the tool shall record it as UNRESOLVED. It shall not guess a target.

> FR-PSE-03: Names and numbers in pseudocode shall match the code exactly. No paraphrase may change a name, a number, or a condition.

| Run | Decided | PASS | FAIL | INDETERMINATE | Display form |
| --- | --- | --- | --- | --- | --- |
| Pin, plain (observed) | 49 of 84 | 38 | 11 | 35 | 78% |
| Pin, sample (observed) | 52 of 84 | 41 | 11 | 32 | 79% |
| After the build, plain (predicted) | **51 of 84** | 38 | 13 | 33 | 75% |
| After the build, sample (predicted) | **54 of 84** | 41 | 13 | 30 | 76% |

Nine lines are excluded in each run. The counted set does not change.

### Assumptions

1. A statement is judged by its own words. The C2 verdict rule applies: FAIL if one tested clause is false.
2. The C1 rule applies: fixtures run inside the audit.
3. The counts are gap table statement counts. `run.json` `verdictCounts` also counts findings that are not statements (108 INDETERMINATE in the plain run at the pin). It is a different total.
4. The checks run on a self audit only, from the tool's own package root, as all graded checks do.

## 1. Probes at the pin

All probes ran on the built tool at the pin, with Node 24.15.0 and Python 3.13.3. Python and Node ran the fixtures only to learn which definition the language uses. The designed checks do not run them.

### 1.1 FR-EXT-03: reproduced

Fixture `a.py`:

```python
def f():
    return 1

def f():
    return 2

print(f())
```

Fixture `b.js` (a script, with no `export`):

```js
function f() { return 1; }
function f() { return 2; }
function g() { return f(); }
g();
```

Function run: `collectTreeSitter(root, ["a.py", "b.js"])`. No errors.

| Observed | `a.py` | `b.js` |
| --- | --- | --- |
| Definitions | `a.py:1:0:f`, `a.py:4:0:f` | `b.js:1:0:f`, `b.js:2:0:f` |
| `calls` relation for the call of `f` | to `a.py:1:0:f`, line 7 | to `b.js:1:0:f`, line 3 |
| The language runs | the line 4 definition (prints 2) | the line 2 definition (prints 2) |

The defect is as recorded, and wider in two ways:

- It also occurs in a JavaScript script, not only in Python.
- The tool contradicts itself. For `a.py` it also records a `reads` relation for the same name as `UNRESOLVED`, reason `AMBIGUOUS`, "The call name has more than one possible target."

Cause (read in the code): the call branch in `src/collectors/tree-sitter.ts` (line 240) sees an ambiguous name, finds more than one function with that name, and takes `overloads[0]`.

Controls, same function:

| Fixture | Observed |
| --- | --- |
| One definition of `f` | Resolved to it. Correct. |
| `def f`, then `f = lambda: ...`, then `f()` | `UNRESOLVED`, `AMBIGUOUS`. Correct. |
| `def f` in an `if` arm and in the `else` arm | `UNRESOLVED`, `NOT-FOUND`. No guess. |
| Call between the two definitions | Records the first definition. This is correct here, by chance. |
| TypeScript overload signatures and one body | One function symbol. Resolved to the body. Correct. |
| TypeScript `declare function` signatures only | `UNRESOLVED`, `NOT-FOUND`. |

The call between the definitions shows that the tool takes the first definition in all cases. It does not reason about order.

Note on the premise: in straight-line code this relation can be resolved (to the last definition). So the fault is not only "it guessed where no answer exists". The tool recorded a wrong target, by a fixed pick, while its own reference pass calls the name ambiguous. Both forms are a guess that the second sentence of the statement forbids.

### 1.2 FR-PSE-03: reproduced

Fixture `c.ts`:

```ts
export function name_case(alpha: number, beta: number) {
  const total = alpha +
    beta;
  return total;
}
export function number_case(alpha: number) {
  const total = alpha
    + 42;
  return total;
}
```

Functions run: `collectTreeSitter(root, ["c.ts"])`, then `renderPseudocode(root, symbols)`. No errors.

| Anchor | Observed text |
| --- | --- |
| `c.ts:1` | Start name_case. |
| `c.ts:2` | Set total to alpha +. |
| `c.ts:3` | NOT RESOLVED |
| `c.ts:4` | Return total. |
| `c.ts:6` | Start number_case. |
| `c.ts:7` | Set total to alpha. |
| `c.ts:8` | NOT RESOLVED |
| `c.ts:9` | Return total. |

The defect is as recorded, and wider. With the operator at the start of the second line, the text is a complete sentence that is false: "Set total to alpha." The number 42 is not in the pseudocode.

Cause (read in the code): `renderPseudocode` in `src/render/pseudocode.ts` gives one source line at a time to `sentenceFor` (lines 49 and 50). `sentenceFor` cannot see that the statement continues.

Other probes, same functions:

| Fixture | Observed |
| --- | --- |
| The sum on one line | Set total to alpha + beta. (correct) |
| `return alpha &&` with `beta;` on the next line | Return alpha &&. |
| Python sum split with `\` | Set total to alpha + \\. |
| `if (...)` condition split over two lines | NOT RESOLVED on both lines (no false text) |
| Python sum split inside parentheses | NOT RESOLVED on both lines (no false text) |

### 1.3 Effect on the predicted verdicts

Both defects reproduce. So both statements are predicted FAIL.

## 2. Check form

Two entries in the one registry, `intentChecks` in `src/checkers/intent-checks.ts`. Same shape as the C1 entries. No new machinery.

| Field | FR-EXT-03 | FR-PSE-03 |
| --- | --- | --- |
| `fingerprint` | `2aa588f00fa5d37c609836a62899b061dd6e2ada58eab77b435f6ea9ff58b8d6` | `c9ecb42247acf8ee39e957ac09aebf13eea69b2059b3097e6aa3dbc18e246e9a` |
| `clauses` | Defect search, FAIL only | Defect search, FAIL only |
| `phase` | `source` | `source` |
| `grade` | `D` | `D` |
| `cases` | `FR-EXT-03` | `FR-PSE-03` |
| Function run | `collectTreeSitter` | `collectTreeSitter`, then `renderPseudocode` |
| Fixture | `a.py` and `b.js` (section 1.1) | `c.ts` (section 1.2) |
| Output read | `symbols` and `relations` of kind `calls` | `lines[].text` and `lines[].line` |

The check function is in `src/checkers/evidence-checks.ts`. It reuses `fixture()`, which writes the files to a temporary folder, extracts, and removes the folder. It makes no network call, no model call and no agent run. It starts no process.

`runRegisteredCheck` already gives INDETERMINATE for: changed statement text, a root that is not the tool package, and a thrown error.

### Why no outcome can earn PASS

- A new helper, for example `failOnlyCheck`, returns `defect ? "FAIL" : "INDETERMINATE"`. The text `PASS` is not a possible value of its return type.
- It does not call `evidenceCheck`, which returns PASS when all cases are correct. The two IDs do not go into `evidenceIds`.
- No other branch in `evaluateIntent` decides these two IDs. A registered result replaces the fallback.
- A repaired tool gives INDETERMINATE, not PASS.

## 3. FAIL patterns

### FR-EXT-03

For each fixture file, let `first` and `last` be the two function symbols named `f`, in line order.

- **Defect in a case:** a `calls` relation on the call line (`a.py` line 7, `b.js` line 3) has `to` equal to the id of `first`.
- **FAIL:** one case or both cases show the defect.
- **INDETERMINATE:** no case shows it. This includes: `to` is the id of `last`; `to` is `UNRESOLVED`; no such relation; the fixture does not give exactly two symbols named `f`; an extraction error.

### FR-PSE-03

| Case | Function | Statement line | Start of text | Token that must appear |
| --- | --- | --- | --- | --- |
| Name | `name_case` | 2 | `Set total to alpha` | `beta` |
| Number | `number_case` | 7 | `Set total to alpha` | `42` |

- **Defect in a case:** the line at the statement line starts with the given text, and no line of that function contains the token as a whole word.
- **FAIL:** one case or both cases show the defect.
- **INDETERMINATE:** no case shows it. This includes: the statement line says NOT RESOLVED; the text holds the token; no function or no line; an extraction error.

A search that finds no defect proves nothing about other code. That is why it gives INDETERMINATE.

## 4. Evidence text

Each verdict carries the fixture, the observed output and the reason. It holds no temporary folder name, so two audits give equal evidence. Each sentence is 20 words or less.

Frame:

> Fixture grade D. Defect search, FAIL only. `<case sentences>` `<reason>` Searched: `<bound>`. Not searched: all other code. This check cannot give PASS.

The C4 note ends with "A PASS holds inside this bound only." That sentence is wrong here, so these checks do not use it.

**FR-EXT-03, FAIL (predicted text):**

> Fixture grade D. Defect search, FAIL only. Fixture a.py defines f at line 1 and line 4. Python runs the line 4 definition. The tool recorded the call on line 7 to a.py:1:0:f. Fixture b.js defines f at line 1 and line 2. JavaScript runs the line 2 definition. The tool recorded the call on line 3 to b.js:1:0:f. The tool recorded a wrong target. It did not record UNRESOLVED. Searched: two fixtures that define one name twice. Not searched: all other code. This check cannot give PASS.

**FR-PSE-03, FAIL (predicted text):**

> Fixture grade D. Defect search, FAIL only. Fixture c.ts splits a sum over lines 2 and 3. Line 2 gave "Set total to alpha +." The name beta is not in the pseudocode. Fixture c.ts splits a sum over lines 7 and 8. Line 7 gave "Set total to alpha." The number 42 is not in the pseudocode. The pseudocode does not match the code. Searched: two sums split over two lines. Not searched: all other code. This check cannot give PASS.

**INDETERMINATE, both checks:** the case sentences state the observed target or text. The reason is:

> No defect was found in these fixtures. This does not show that the statement is true.

## 5. Predicted counts

These are predictions. Nothing was built.

- Plain: 49 + 2 = 51 decided. PASS 38. FAIL 11 + 2 = 13. INDETERMINATE 35 - 2 = 33. Display 75%.
- Sample: 52 + 2 = 54 decided. PASS 41. FAIL 11 + 2 = 13. INDETERMINATE 32 - 2 = 30. Display 76%.

No other statement is expected to change verdict. Reasons, from reading the code:

- The change is in files that the audit already loads. `evidence-checks.ts` gains one import, `render/pseudocode.js`, which `cli.ts` already loads.
- It adds no process start, network module, clock use or new write call type. The C4 inventory checks read these.
- NFR-05 (report sentence length) is already FAIL at the pin.

This is not proven. Evidence text in other statements will show new totals (for example function and pseudocode line counts). Pass line B4 tests it.

## 6. Repair, priced and not built

This section authorises nothing.

### FR-EXT-03

**Small repair (recommended if a repair is ruled).** At `src/collectors/tree-sitter.ts` line 240, record `UNRESOLVED` with reason `AMBIGUOUS` when the name has more than one function definition. Remove the `overloads[0]` pick. TypeScript overload signatures did not use this pick in the probes.

- One file, a few lines.
- `src/checkers/findings.ts` (line 231) marks calls to an overloaded target INDETERMINATE. For duplicate definitions, those rows would go.
- The definitions lose an incoming call. QUAL-DEAD-CODE may then report them as LIKELY dead. This needs a probe before a repair.
- Other shapes that may use the pick (declaration merging, same names from other constructs) were not probed.

**Large repair.** Resolve to the definition that the language uses. This needs rules for order, call position, functions called later, and branches, for each language. It is not priced. It is not recommended.

### FR-PSE-03

**Small repair (recommended if a repair is ruled).** `renderPseudocode` gives NOT RESOLVED for each line of a statement that covers more than one line. A test for a final operator is not enough: the `c.ts` line 7 case ends with a name. The repair needs statement ranges from the syntax tree.

- `src/render/pseudocode.ts`, and a parser from `src/collectors/tree-sitter.ts`. Block openers such as `if (x) {` must still render.
- More lines show NOT RESOLVED. Line counts in FR-PSE-02, FR-PSE-04 and FR-PSE-05 evidence change. FR-PSE-05 is FAIL today. A repair could change its verdict. This was not probed.

**Large repair.** Join the lines of one statement and render one sentence. It also needs a new anchor rule. It is not priced.

### PASS after a repair

A repair alone does not make either statement PASS. The new checks would give INDETERMINATE.

- **FR-EXT-03.** "It shall not guess a target" covers all input. A PASS needs a new owner ruling on a bound. One form is stated cases: duplicate definitions (Python, JavaScript), branches, reassignment, unknown receiver, missing import target. Each must give UNRESOLVED or the known correct target, with a planted wrong target as control. C4 section 4.2 rejected this form, because correct cases show nothing about other cases.
- **FR-PSE-03.** A stronger form exists. Check every rendered line of the audited run, as FR-PSE-02 and FR-PSE-04 do. Each line must be NOT RESOLVED, or must hold every name and number of its complete source statement. A control plants one dropped name. This covers the run's own pseudocode only. It does not cover other code, and it does not fully test "condition". A PASS needs an owner ruling on that bound.

## 7. Build shape

| File | Change |
| --- | --- |
| `src/checkers/evidence-checks.ts` | The two fixtures and `failOnlyCheck`, with a stand-in subject argument for tests |
| `src/checkers/intent-checks.ts` | 2 registry entries (section 2) |
| `src/cli.ts` | Tool version 0.8.0 to 0.9.0 |
| `src/checkers/intent.checks.ts` | Tests |
| `docs/INTENT-FAILONLY-PROOF.md` (new) | Proof runs |

No new dependency. No SRS change. No repair of the resolver or the renderer. The other `0.8.0` strings at the pin are fixture data and do not change.

### Draft pass lines

- B1: A plain self audit gives 51 decided of 84: 38 PASS, 13 FAIL, 33 INDETERMINATE.
- B2: A sample self audit gives 54 decided of 84: 41 PASS, 13 FAIL, 30 INDETERMINATE.
- B3: The two new FAIL verdicts are FR-EXT-03 and FR-PSE-03. Their evidence names each fixture and observed output.
- B4: The other 82 statements have the same verdict as in a 0.8.0 run of the same kind.
- B5: For each check, a stand-in with the defect gives FAIL.
- B6: For each check, stand-ins for a repaired result, UNRESOLVED or NOT RESOLVED, and missing output give INDETERMINATE. None gives PASS.
- B7: A changed word, a foreign root and a thrown error give INDETERMINATE.
- B8: Two audits give equal evidence text for the two statements.
- B9: A companion import of a 0.8.0 run, then a 0.9.0 run, pays no points.
- B10: `npm run build` passes. All test files pass.

If a run does not match B1 to B3, the build reports the difference. It does not change a fixture to match the prediction.

## 8. Rulings

| No. | Choice | Options | Recommendation and reason |
| --- | --- | --- | --- |
| 1 | Where the checks run | (a) In the audit, as registry entries. (b) Outside the audit, as tests. | (a). The report then shows the known defect. A test result does not change the statement verdict. |
| 2 | Life of the FAIL-only form | (a) Permanent. (b) Until a repair, then decide on a PASS form. | (b). After a repair the checks still guard the defect and give INDETERMINATE. A PASS form needs its own ruling. |
| 3 | The two repairs | (a) In. (b) Out. (c) Later decision. | (c). Land the FAIL verdicts first. The effects on dead code findings and FR-PSE-05 are not yet probed. |
| 4 | Does a false line followed by NOT RESOLVED break FR-PSE-03 | (a) Yes. (b) No, because the second line is marked. | (a). "Set total to alpha." is a complete false sentence. The NOT RESOLVED line does not correct it. |
| 5 | The JavaScript case in FR-EXT-03 | (a) Include it. (b) Python only. | (a). The probed defect class is duplicate definitions, not one language. It adds one small file. |

With ruling 1 (b), the counts stay as at the pin. With ruling 4 (b), the FR-PSE-03 pattern as designed is not valid. FR-PSE-03 would then stay INDETERMINATE: plain 50 (38, 12, 34), sample 53 (41, 12, 31).

### Ruling record

> Owner rulings, Dec 24, 2026: all five accepted as recommended. 1(a) the checks run in the audit, as registry entries. 2(b) FAIL-only until a repair, with a PASS form ruled separately after. 3(c) the two repairs are decided later. 4(a) a false line followed by NOT RESOLVED still earns FAIL. 5(a) the JavaScript case is included.
