# Design: C1 evidence links for the intent checker

Status: DRAFT. Rulings are needed (section 9). No code is changed. Pin: `main` at `2b58481bb75a20967e8806563a00fb6a89964e7e`. Based on [INTENT-DIAGNOSIS.md](INTENT-DIAGNOSIS.md), [INTENT-FIX-C2-DESIGN.md](INTENT-FIX-C2-DESIGN.md) and [INTENT-C2-PROOF.md](INTENT-C2-PROOF.md).

## 1. Result first

Put each C1 link in the C2 registry, as code. A check calls the tool's own function on a small fixture during the audit.

The diagnosis said 28 statements could move. This design predicts that **22 move**: 12 to PASS and 10 to FAIL. The other 6 stay INDETERMINATE, because no evidence this design can produce reaches what their words claim.

| Run | Decided | PASS | FAIL | INDETERMINATE | Display form |
| --- | --- | --- | --- | --- | --- |
| Today, plain | 19 of 91 | 18 | 1 | 72 | 95%, on 19 of 91 statements decided |
| Today, sample | 22 of 91 | 21 | 1 | 69 | 95%, on 22 of 91 statements decided |
| After C1, plain | **41 of 91** | 30 | 11 | 50 | 73%, on 41 of 91 statements decided |
| After C1, sample | **44 of 91** | 33 | 11 | 47 | 75%, on 44 of 91 statements decided |

The "Today" rows were reproduced at the pin. The "After C1" rows are predictions. Nothing was built.

The alignment number falls from 95% to 73%. The code does not get worse. The checker starts to see defects that it did not see before.

## 2. Assumptions

1. A statement is judged by its own words. A qualifier in the statement ("where the graph can show it") limits the claim. A qualifier that is not in the statement does not.
2. The C2 verdict rule applies. FAIL if one tested clause is false. PASS if every clause about the tool's code or output is true. INDETERMINATE if one such clause cannot be tested.
3. The rulings in section 8 of the C2 design stay in force: a person clause may pass with its unchecked state shown, INT-005 stays undecided, and NFR-03 stays undecided until publication.
4. The new checks run on a self audit only, as the C2 checks do.
5. All 28 statements have class STATIC in a run at the pin. FR-INT-05 therefore allows a verdict for each.

## 3. Link form

Three forms were compared.

| Ground | (a) Annotation in SRS.md | (b) Evidence map file, keyed by fingerprint | (c) Registry entry in code |
| --- | --- | --- | --- |
| Who writes and keeps the link | The owner of the requirement. Each link change is an SRS edit. | Whoever edits the map. It needs its own format, reader and error cases. | Whoever writes the check. The link and the check are one object, reviewed with the code. |
| A statement's wording changes | An annotation on the same line changes the fingerprint. An annotation on a new line is parsed as a new statement, unless it is a one-line HTML comment (`statementLines`, `src/intent/registry.ts`). | The fingerprint does not match. INDETERMINATE. | The fingerprint does not match. INDETERMINATE. This works today (C2 line B4). |
| Audit of a foreign repo | The repo's author writes the link. The tool would treat their claim as evidence. | The same, if the tool reads a map from the audited repo. A map in the tool cannot describe a repo it does not know. | No check runs. This works today (C2 line B5). |
| Named code moves or is renamed | Path text goes stale. Nothing finds it until a run. | The same. | An imported name that moves or changes breaks `npm run build`. |

**Recommendation: (c).** It adds no format and no reader. It is the only form where the compiler guards the link.

Its limits are these:

- A link change needs a code change and a build.
- A compiler guards imports only. A path in a string (`dist/mcp.js`) can still go stale. A check that cannot run returns INDETERMINATE.
- A check calls the **running build**, not the audited source. So a fixture check runs only when the audited repo root is the tool's own package root. In any other folder it returns INDETERMINATE, with that reason. A `dist/` that is older than `src/` is not detected, and the evidence text says so.

## 4. Evidence grades

| Grade | Evidence | What it shows | What it does not show |
| --- | --- | --- | --- |
| A | A named symbol exists | A name is present | That it does anything |
| B | A named test exists | Someone wrote a test | That it passes, or what it asserts |
| C | A named test passed in a stored run | It passed once | That it passes on this source. It needs a stored file that is bound to source hashes. |
| D | A fixture asserts the behaviour, in this run | On these inputs, this build did this | Any input that no fixture holds |
| R | The output of this run is checked (the C2 output form) | A property of every record in this run | Other runs |

All 28 statements claim behaviour ("shall report", "shall record", "shall write"). So **grade A and grade B pass none of them.** Grade C is not used: nothing stores test results today, and grade D needs no stored file. Each statement below needs D or R.

**Fixture rule.** The fixtures of a check come from the words of the statement:

- each listed item has a case (files, handles, connections);
- each stated condition has a case where it holds and a case where it does not ("no handler on the path");
- a qualifier in the statement removes the cases it covers.

The design fixes this rule before the build. A build must not drop a case because the case fails.

A PASS means "held on these fixtures". The evidence text names the cases. It is not proof.

## 5. The 28 statements

"Link" is **Reg** for a registry entry, or **None yet** where no entry is built until a ruling (section 9).

"Basis" says how the prediction was formed. **Probed**: the built tool at the pin was run on a small input. **Read**: the code was read only.

| ID | Evidence it needs | Link | Grade | Predicted | Basis and reason |
| --- | --- | --- | --- | --- | --- |
| FR-EXT-01 | Extract a source file that holds each definition form, with file and line range | Reg | D | FAIL | Probed: a `for (const item of xs)` variable, a `catch (err)` variable and a class field are not extracted. |
| FR-EXT-02 | A fixture with one call, read, write and import relation | Reg | D | PASS | Read: `collectTreeSitter` records all four kinds. |
| FR-EXT-04 | Dependency state in `run.json` and on the first screen, and marking of every check that rests on unresolved library code | None yet | D claimed, not reached | INDETERMINATE | Read: the first two parts hold. "Each check" has no closed list, and `run.json` says some checks are not marked. |
| FR-QUAL-01 | A run where the duplicate collector works and reports both locations | None yet | D claimed, not reached | INDETERMINATE | Probed: canned jscpd output gives two locations. That tests the adapter only. On this machine jscpd is absent, so duplicates are not checked. |
| FR-QUAL-02 | Fixtures: a function with no call, a function with an entry point mark, a function that is referenced but not called | Reg | D | FAIL | Probed: a referenced, never called function is not reported. Read: "Entry point marks read: none." |
| FR-QUAL-03 | A defined variable with no read, and one with a read | Reg | D | PASS | Read: `createFindings` matches the words. |
| FR-QUAL-04 | Functions above and below each limit, with the numbers in the finding | Reg | D | PASS | Read: limits 50 lines and 10 branch markers, both shown. |
| FR-BUG-01 | An unchecked use of a value that can be null or undefined, both declared and inferred, and a checked use | Reg | D | FAIL | Probed: `const hit = xs.find(...); hit.length` gives no finding. Only a local declaration with a written `null` or `undefined` type is seen. |
| FR-BUG-02 | A file, a handle and a connection, each closed and not closed, and a close on one path only | Reg | D | FAIL | Probed: `openSync` with `closeSync` on the only path is still reported, because the close pattern does not match `closeSync(`. |
| FR-BUG-03 | A count mismatch, a named argument mismatch (Python) and a correct call | Reg | D | FAIL | Probed: `f(b=1)` against `def f(a)` gives no finding. |
| FR-BUG-04 | A throwing operation inside a handler, outside any handler, and after an unrelated handler | Reg | D | FAIL | Probed: an unrelated `try` in the same function hides `JSON.parse`. |
| FR-INT-04 | Every record of this run has one of the three verdicts and non-empty evidence | Reg (output phase) | R | PASS | Probed on a run at the pin. |
| FR-REP-07 | Four layers in order on every finding, plain sentences, and every technical term defined at first use | None yet | R claimed, not reached | INDETERMINATE | Probed: 116, 31 and 49 findings each have four layers. "Every technical term" has no closed list. |
| FR-META-01 | One decided finding gives one prompt file for each of the four tools, from its template | Reg | D | PASS | Read: `writeMetaPrompts`. |
| FR-META-02 | The prompt holds the finding ID, each file and line anchor, and the numbers with anchors | Reg | D | PASS | Read: `writeMetaPrompts`. |
| FR-IF-02 | Start the MCP server and call all four tools on a fixture repo | Reg | D | PASS | Probed: all four tools answered. |
| FR-IF-04 | Audit runs in zsh and bash, on macOS and Linux, with no GUI, at the close of each filed issue | None yet | D claimed, not reached | INDETERMINATE | Probed: both shells ran the audit on macOS (exit code 2, reduced coverage). Linux and the issue closes are not tested. |
| FR-SPG-01 | Import and call cycles across files, with pattern, files, lines and graph facts; a same-file control | Reg | D | PASS | Read: `checkSpaghetti`; `fixtures/spaghetti/` holds these cases. |
| FR-SPG-02 | Each of the four measures above and below its limit, with number and limit shown | Reg | D | PASS | Read: `checkSpaghetti`. |
| FR-SPG-03 | A parameter count case and a shared state case | Reg | D | PASS | Read: `checkSpaghetti`. |
| FR-SPG-04 | One suggestion for each cycle finding, whose named change removes the cycle, including two cycles in one file group | Reg | D | FAIL | Probed: with two cycles the suggestion says "Cycle remains: yes." |
| FR-SPG-05 | A suggestion for each verbose finding, with a count that falls or a statement that none falls, and no gain word | Reg | D | FAIL | Probed: a self audit prints "lines change: 101 to 101". |
| FR-SPG-06 | One suggestion for each parameter and shared state finding, naming a change that removes the pattern | Reg | D | PASS | Probed on a self audit: 7 to 5 parameters, and one setter for three writers. |
| FR-SPG-07 | Proof that the suggestions increase efficiency and interpretability | None yet | None reaches it | INDETERMINATE | No check can decide the effect. |
| FR-SPG-08 | Finding ID, evidence and one effect on each suggestion, and "rooted in the mission" | None yet | D claimed, not reached | INDETERMINATE | The links can be checked. The mission clause cannot. |
| FR-PLY-03 | Confirm, dispute and defer on a decided item of each class | Reg | D | PASS | Read: `judge` in `src/play/cli.ts`. A hotspot is not a decided finding (GAMIFIED-DESIGN, "Impact first"). |
| FR-PLY-04 | A later run where a file of the finding was not parsed does not report it resolved | Reg | D | FAIL | Probed: the second file of a finding fails to parse, and the finding reads Resolved. Only the first file is tested. |
| FR-PLY-06 | A disputed finding stays out of the scored set in later runs | Reg | D | FAIL | Probed: after the finding moves, the dispute is gone. |

Totals: PASS 12, FAIL 10, INDETERMINATE 6. 12 + 10 + 6 = 28.

Entries to build: 22. Arithmetic for section 1:

- Plain: 19 + 22 = 41 decided. PASS 18 + 12 = 30. FAIL 1 + 10 = 11. 91 - 41 = 50.
- Sample: 22 + 22 = 44 decided. PASS 21 + 12 = 33. FAIL 1 + 10 = 11. 91 - 44 = 47.

No C1 check needs a verification sample.

The diagnosis ceiling was 58 of 91. With this design, and with C4 as the diagnosis sized it, the figure is 51: 58, less 6 from this table, less NFR-03.

### The 9 statements that are not built (out of scope)

FR-ARC-01, FR-ARC-02, FR-MD-01, FR-DOC-01, FR-PSE-06, FR-INT-08, FR-REP-11, FR-APL-01, FR-APL-03.

No entry is written for them. They stay INDETERMINATE. 28 + 9 = 37.

### Conflicts between documents that this work found

AGENTS.md says to report them.

- FR-PLY-04 (SRS) asks that the later run "parsed its files". GAMIFIED-DESIGN condition 3 also lets a deleted file count as Resolved. The tool follows the design.
- FR-QUAL-02 (SRS) says "no incoming call relation". DESIGN section 4 says "zero in-degree plus entry point marks". The tool counts a read as a use, and reads no entry point mark.

## 6. One registry, with C2

There is **one registry**: `intentChecks`. Each ID has at most one entry.

- A C1 entry has the same fields as a C2 entry (ID, fingerprint, clauses, phase). It adds `grade` and `cases`, and the evidence text states both.
- A statement that needs both a C2 test and a fixture gets one entry that runs both. FAIL beats INDETERMINATE, and INDETERMINATE beats PASS. None of the 28 is registered today, so this case does not occur in this build.
- The older checks that are chosen by ID in `src/checkers/intent.ts` stay as they are. They have no fingerprint. Moving them is not part of this work.

Three facts in the code change the build:

1. `runRegisteredCheck` makes every output phase check INDETERMINATE when there is no sample. FR-INT-04 needs no sample, so the entry must say whether it needs one.
2. FR-INT-04 reads final verdicts. It runs after the other checks, and before FR-INT-05.
3. Test B6 runs every entry against one broken folder and expects FAIL. A fixture check does not read that folder. B6 must cover the C2 entries only, and C1 needs its own form of it (line A5).

A check that throws returns INDETERMINATE with the error text. It never passes and it never stops the audit.

A fixture writes to a new temporary folder only. The audit still writes nothing to the audited repo. Fixtures make no network call, no model call and no agent run. FR-IF-02 starts local `node` processes.

Fixture text lives in source files that the self audit reads. It must not hold a pattern that NFR-01 matches. New source also adds findings, so finding counts will change while verdicts must not (line A4).

## 7. Cost and order

| Group | Statements | Work | Decides |
| --- | --- | --- | --- |
| 1, cheap: call one exported function on a fixture | FR-EXT-01, FR-EXT-02, FR-QUAL-02, FR-QUAL-03, FR-QUAL-04, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-META-01, FR-META-02, FR-SPG-01, FR-SPG-02, FR-SPG-03, FR-SPG-04, FR-SPG-05, FR-SPG-06, FR-PLY-04, FR-PLY-06 | One helper that makes a temporary repo | 19 (9 PASS, 10 FAIL) |
| 2, dearer: new order of work, a subprocess, or companion state | FR-INT-04, FR-IF-02, FR-PLY-03 | Output phase change, MCP client, state folder | 3 (3 PASS) |

After group 1 alone: plain 38 of 91 (27 PASS, 11 FAIL), sample 41 of 91 (30 PASS, 11 FAIL).

The 6 other statements are not built until a ruling.

| File | Change |
| --- | --- |
| `src/checkers/evidence-checks.ts` (new) | The 22 checks and their fixtures |
| `src/checkers/intent-checks.ts` | Registry entries, the sample flag, the root guard, the catch |
| `src/checkers/intent.ts` | Order of work in the output phase |
| `src/cli.ts` | Tool version 0.2.0 to 0.3.0, in both places |
| `src/checkers/intent.checks.ts` | Tests, and the B6 filter |

No new dependency. The MCP client is in `@modelcontextprotocol/sdk`, which the tool already uses.

Test count shape: one table-driven test with two cases for each check (the real function, and a stand-in that gives the other verdict), so 22 checks and 44 cases. Add 5 named tests: wording change, foreign repo, copied root, thrown error, version change. To allow the stand-in, each check takes the function under test as an argument.

Audit time will rise, because group 2 runs a second small audit. It was not measured.

The 10 FAIL verdicts are defects. A repair of them is a separate lane. A repair changes FAIL to PASS and leaves the decided count the same.

## 8. Build plan and pass lines

Order: the guard, the catch and the sample flag; group 1; group 2; the version change; the proof runs.

- A1: A plain self audit gives 41 decided, 30 PASS, 11 FAIL, 50 INDETERMINATE.
- A2: A sample self audit gives 44 decided, 33 PASS, 11 FAIL, 47 INDETERMINATE.
- A3: The new FAIL verdicts are exactly FR-EXT-01, FR-QUAL-02, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-SPG-04, FR-SPG-05, FR-PLY-04 and FR-PLY-06. Each evidence text names the failing case and what the tool gave.
- A4: In both runs, the 69 statements outside the 22 have the same verdict as in a 0.2.0 run of the same kind.
- A5: Each of the 22 checks has a test that gives PASS and a test that gives FAIL.
- A6: A changed word in a registered statement gives INDETERMINATE.
- A7: An audit of another repo runs none of the new checks. An audit of a copy of this repo from a build in another folder gives INDETERMINATE for each fixture check.
- A8: A check that throws gives INDETERMINATE.
- A9: A play import of a 0.2.0 run, then a 0.3.0 run, pays no points.
- A10: `git status` in the audited repo is the same before and after an audit.
- A11: `npm run build` passes. Both test files pass.

If a run does not match A1 to A3, the build reports the difference. It does not change a fixture to match the prediction.

**Fixtures for each new check kind**

| Kind | Fixture |
| --- | --- |
| Extraction | Small source files with each definition and relation form |
| Finding rules | One positive and one negative source file for each case of the fixture rule |
| Spaghetti and suggestions | The `fixtures/spaghetti/` cases as text, plus two cycles in one file group and a one-block long function |
| Prompts | One decided finding with two anchors and two numbers |
| Interfaces | A repo with one function and one intent line |
| Companion | Made-up run records: a move after a dispute, and a failed second file |
| Run output | A record set with one empty evidence string |

## 9. Rulings needed

None of these is decided here.

| No. | Question | Options | Recommendation |
| --- | --- | --- | --- |
| 1 | The diagnosis said a link should name a test with a stored result. This design runs the fixture inside the audit. Which? | (a) Fixture in the audit, grade D. (b) Stored test result, grade C, bound to source hashes. | (a). It cannot go stale and it stores no file. |
| 2 | May a statement with no limit in its words ("shall report X") PASS on fixtures? | (a) Yes, with the cases shown. (b) No, it stays INDETERMINATE. | (a). With (b), most C1 PASS verdicts go back to INDETERMINATE. FAIL verdicts stand under both. |
| 3 | FR-QUAL-02: is a read reference a use, and what is an entry point mark? | (a) Judge the words as written: FAIL. (b) Accept a read as a use and define the mark, then change the SRS in its own lane. | (a) now. The DESIGN reading may be right, but the SRS does not say it. If a read counts as a use but no mark is defined, it is INDETERMINATE. |
| 4 | FR-PLY-04: may a deleted file count as resolved? | (a) SRS: no. (b) GAMIFIED-DESIGN: yes, and the SRS says so. | (b). The FAIL stands under both, because of the second file case. |
| 5 | May a purpose or mission clause pass with its unchecked state shown, as a person clause does? This affects FR-SPG-07 and FR-SPG-08, and FR-SPG-04 and FR-SPG-05 after a repair. | (a) No. (b) Yes. | (a). FR-SPG-07 is all purpose. |
| 6 | FR-IF-04: how to treat Linux and the issue closes? | (a) Stay INDETERMINATE. (b) PASS on this machine's shells, with the rest shown as not checked. | (a). Linux is a claim about the code, not about a person. |
| 7 | FR-REP-07: which words are technical terms? | (a) Stay INDETERMINATE. (b) The owner names a closed list, and the check tests it. | (a) until a list exists. |
| 8 | FR-EXT-04: which checks rest on unresolved library code? | (a) Stay INDETERMINATE. (b) The owner names the list. | (a) until a list exists. |
| 9 | FR-QUAL-01: may canned collector output pass it? | (a) No. It needs a run where jscpd works. (b) Yes. | (a). A canned result tests no detection. A later entry can give a verdict where jscpd is installed. |
