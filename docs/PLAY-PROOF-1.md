# Play slice 1 proof

## Gate 0

The fresh clone fetched origin. The remote main tip was
`a71a776654ff857f9d9e32372412d5e7e2612a1e`.
The amended design contains M1 to M6, both metric definitions and the resource table.
Each of FR-PLY-01 to FR-PLY-07 occurs once as a requirement line.
The CLI writes run.json, findings.sarif, gap-table.json, symbols.json,
pseudocode.json, suggestions.json and relations.json. It also writes prompts
for FAIL and POTENTIAL results. The fields needed by the companion are available.
The engine records absent collectors and parser errors.

## Design reading and assumptions

The run event copies the fields needed for matching, lessons and comparison.
Judged events record calls and reasons. Mode and session events record the
user's choice and session size. The event log is the source of state.
Prompt files are output artifacts. The companion reads local files only.

The key uses the rule, file, scope, normalized message and trimmed quote.
Cycles, intent and coverage use the special keys in section 4. Equal keys use
line-order ordinals. The three passes match exact keys, the same rule and
scope in the same file, then the same pattern elsewhere. Changed and Moved
items need a new judgment. Uncertain comparisons remain Unknown.

Intent alignment is PASS divided by PASS plus FAIL. Disputes leave the
calculation. Code quality counts open, resolved and unknown items by class.
QUALITY requires confirmation. Resolved points require a prior confirmation.
Modes change lesson depth, resource rows and session size. Easy uses 3 items,
medium 5 and hard 10. Modes change no finding, judgment, point or metric.

The leading set takes intent failures first. It then takes whole file and
scope units by impact until it reaches one fifth of decided findings, rounded
up. The set can exceed that size. The tool makes no claim about a whole topic.

## P1

The first audit used the pin and SRS.md. The CLI exited 2 because jscpd,
opengrep and scip-typescript were absent. The run files were complete.
Tree-sitter parsed 34 of 34 files. Zero files failed. The run held 250 findings.

Campaign groups

- Untangle 44
- Check for breakage 9
- Verify first 33
- For information 59
- Open questions 105

Leading set, 11 items

1. INTENT-FAIL, SRS.md
2. INTENT-FAIL, SRS.md
3. SPG-VERBOSE-LENGTH, src/checkers/findings.ts
4. SPG-VERBOSE-BRANCHES, src/checkers/findings.ts
5. SPG-PARAMS, src/checkers/findings.ts
6. SPG-VERBOSE-BRANCHES, src/checkers/guards.ts
7. SPG-VERBOSE-NESTING, src/checkers/guards.ts
8. SPG-PARAMS, src/checkers/guards.ts
9. SPG-VERBOSE-BRANCHES, src/checkers/intent.ts
10. SPG-PARAMS, src/checkers/intent.ts
11. SPG-VERBOSE-LENGTH, src/checkers/intent.ts

The leading set is about one fifth of the 53 decided items. The companion
includes whole work units after the intent failures.

## P2

The user call for SPG-PARAMS in createGraphStore was Confirm.
Reason recorded in the event log
"The graph store accepts six inputs. Group the finding and intent records."

## P3

Branch `codex/play-proof-fix` contains the single-file fix in
src/graph/store.ts. Commit `aa81153ef78ce893730f7932ad1f815bc3ec7a09`.
The function accepts a record options object. Its rest tuple also accepts the
existing pair of arrays for compatibility with the current caller.
The build passed. No other file changed on the proof branch.

## P4

The second audit used the same clone path and SRS.md on the fix branch.
Tree-sitter parsed 34 of 34 files. Zero files failed. The same three
collectors were absent. The CLI exited 2 for reduced coverage.

Full delta text

```text
Since the last run: 1 resolved, 248 open, 1 new, 0 unknown.
Changed: QUAL-HOTSPOT · src/graph/store.ts · createGraphStore
Resolved: SPG-PARAMS · src/graph/store.ts · createGraphStore
New: QUAL-UNUSED-VARIABLE · src/graph/store.ts · createGraphStore
```

The new item names the local variable options. The engine found no read
relation for it. This is a QUALITY finding. It has no user confirmation.

### Metric hand calculations

Both gap tables hold 15 PASS, 2 FAIL and 74 INDETERMINATE statements.
There are no disputes. Alignment is 15 / (15 + 2) = 88.24 percent.
The display rounds this to 88 percent. The undecided count is 74 / 91.

The first SARIF has 44 decided SPAGHETTI CODE items and 7 POTENTIAL BUG items.
The second has 43 and 7. One earlier SPG-PARAMS item is absent on the
comparable run. Its file was parsed. No new INDETERMINATE item covers it.
Thus the second display has 43 open and 1 resolved SPAGHETTI CODE item.
POTENTIAL BUG has 7 open and 0 resolved in both runs.
Each class has 0 unknown items. QUALITY has 0 open and 0 resolved in both
runs. The 59 hotspots in each run and all unconfirmed QUALITY items are
outside these counts. The new QUALITY item does not change the counts.

The first run has 0 points. The Confirm event adds 1 point. The comparable
second run resolves the confirmed item and adds 10 points. Total 11.
Level is 1 + floor(11 / 50) = 1.

The health line counts decided SPAGHETTI CODE and POTENTIAL BUG only.
It shows 1 resolved and 0 new. The delta lists the new QUALITY item.

## P5

The TypeScript build passed. The named test suite passed all 24 tests,
including the proof metric checks. The repository had no existing tests
discovered by node --test before this slice.

- T1 Same run twice, identical keys and zero resolved and new. Also checked
  with two imports of the real first run.
- T2 An unrelated file preserves earlier keys.
- T3 Inserted lines preserve the key.
- T4 Unparsed anchor, changed version and new INDETERMINATE give Unknown.
- T5 Separate tests passed for R1 to R9, R12 and R14 to R17.
- T6 Source scan found no network API or model client in the companion.
- T7 Git status stayed identical before and after each command. Also checked
  each command against the real clone with a separate state folder.
- T8 Commands passed in zsh and bash.
- T9 Mode changes preserved findings, calls, points and metrics.
- T10 Commands ran with external access and subprocess calls blocked.
  Resource URLs were displayed as text.
- T11 Both proof screens matched the hand counts above.
- T12 Build and all named tests passed. The existing test command found no
  additional tests.

P6: PASS. Owner read the easy-mode screens on Dec 24, 2026. Language judged good: friendly but informative, succinct and straightforward.

## Limits

The proof demonstrates one resolved pattern. It does not prove the code is
safe. The optional collectors were absent. The proof fix retains the old
call form for compatibility. The new QUALITY item requires a separate check.
