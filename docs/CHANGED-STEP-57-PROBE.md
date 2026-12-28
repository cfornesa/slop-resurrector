# Probe: false Resolved in the Changed step (issue #57)

Probe only. No remedy is approved by this record. The owner rules the remedy.

## 1. Gate and assumptions

The fresh clone of https://github.com/cfornesa/slop-resurrector.git had HEAD
`225afcac62f9fbca457b29fae7e811b23da1b8a8`. Remote main matched the pin.
The branch `codex/probe-57-changed-step` was created from it. Gate 0 passed.
The other test clone was not used.

Node 24.15.0 was in use. `npm ci` and `npm run build` passed.
Before probe work, the full suite used the command in SCOPING-DEC28.md.
It gave 174 tests, 173 pass, 0 fail and 1 skip. T11 needs optional proof inputs.
The final suite must equal this baseline.

Assumption: a call that remains in the same function and still triggers
BUG-THROW-WITHOUT-HANDLER is still open for that rule. A change to its quote
alone does not remove the call. The fixtures use source text to establish
which call remains. The engine has no call column in the imported item.

## 2. Reproduce

Run from the repo root after the build.

```sh
node fixtures/changed-step-57/probe.mjs
node fixtures/changed-step-57/probe.mjs removeEdit
```

The script creates a temporary Git repo. It audits each source version,
reads both run folders with `readRun()`, and calls `compare()`. It removes
the temporary files after the run. The output includes the item keys,
ordinals, quotes, evidence and states. Exit 2 from an audit means reduced
coverage. The fixture still checks the bug rule in the parsed source.

### 2.1 Minimal same-line edit

The function is `load(p, q)` in `load.js` in both runs.

| Run | Line 2 |
| --- | --- |
| A | `JSON.parse(p); JSON.parse(q);` |
| B | `JSON.parse(q);` |

A has two POTENTIAL BUG items for BUG-THROW-WITHOUT-HANDLER,
`load.js`, symbol `load`. Both have the same quote and key. Their ordinals
are 1 and 2. B has one item with the edited quote and a new key.
The call on `q` remains. The old items read Changed and Resolved, in order.
The old item for the staying call reads Resolved. The item data cannot
separate the two old calls by column. Section 2.2 removes that ambiguity.

### 2.2 No identity slide

The `removeEdit` case uses the same file and function. Run A has two lines.

```js
export function load(p, q) {
  JSON.parse(p);
  JSON.parse(q);
}
```

Run B has the following source.

```js
export function load(p, q) {
  JSON.parse(q); // edited
}
```

All three bug items have rule BUG-THROW-WITHOUT-HANDLER, class POTENTIAL BUG,
file `load.js` and symbol `load`. The key prefixes below identify distinct
keys. Each ordinal is 1.

| Run | Quote | Key prefix | A item verdict in compare |
| --- | --- | --- | --- |
| A | `JSON.parse(p);` | 393c22b3 | Changed |
| A | `JSON.parse(q);` | f39c6e1c | Resolved |
| B | `JSON.parse(q); // edited` | 5f05508d | Consumed by the first Changed |

The full A keys are
`393c22b340e8ba5eeccb1f66b0e4914507a5690ba702f5564adafbb311f49c9a`
and `f39c6e1ceec2b0c61d3a373810442029211cb840aea2bba5e72523eba51da5e6`.
No old key takes another ordinal. The old `q` call stays and still has
the same rule in B. The old `p` item takes the only new bug item.
The old `q` item then reaches Resolved. This is a false Resolved without
the #53 ordinal slide.

## 3. Mechanism and controls

READ: `src/play/import.ts`, `readRun()`, includes the trimmed source line
in the default key along with rule, file, scope and normalized message.
A line edit can change the key without changing the symbol or the rule.

READ: `src/play/progress.ts`, `compare()`, first pairs exact identities.
The pending-item loop at lines 74–80 takes the first unused item with the
same rule, file and scope and sets Changed. This test compares none of
the line text, symbol text beyond scope, or source position. It consumes
the new item. The remaining old item passes the guards at lines 81–93
in section 2.2 and receives Resolved at line 94. The guard checks include
run differences, file read status, indeterminate items and cycle counts.
They do not establish that the old call disappeared.

The following results refer to the bug items only. Other rules can also
produce items. The script prints those items separately.

| Case | Edit | Old bug states |
| --- | --- | --- |
| control | No edit | Open |
| rename | `p` becomes `q` in one call | Changed |
| editComment | Add a comment to the one call | Changed |
| append | Add a second call on the same line | Changed; one new item |
| remove | Remove the first of two calls on one line | Changed, Resolved |
| replace | Change `p` to `q` with both calls present | Changed, Changed |
| separate | Delete the `p` line; leave the `q` line intact | Resolved, Open |
| removeEdit | Delete the `p` line; edit the `q` line | Changed, Resolved |
| removeControl | Replace the only call with `return p;` | Resolved |
| renameFunction | Rename `load` to `loadNext`; keep the call line | Moved |
| symbol | Rename the function and change the call argument | Resolved |

The last two cases change the scope text. Moved uses the rule, normalized
message and quote at lines 79–80. When both scope and quote change, that
match fails in the symbol case. A Resolved reading there also needs review
because the call remains. A simple edit of a single call with the same
scope produces Changed in the tested cases. The false result in
`removeEdit` needs the earlier old item to consume the new item.

## 4. Audit scope

Before adding probe files, run the plain audits at the pin with
`node dist/cli.js audit --repo "$PWD" --intent SRS.md --out <outside-repo>`.
Plain A and B both exited 2. For the sample audit, add
`--verification-runs <plain-A>,<plain-B>,<plain-A>` and use a new output
folder. It also exited 2. jscpd, opengrep and scip-typescript were absent.
No audit wrote to the subject repo.

The scoping baseline in SCOPING-DEC28.md counts intent statements in
`gap-table.json`. The counts below match that baseline. Deltas are
PASS / FAIL / INDETERMINATE against the corresponding scoping row.

| Run | Count | PASS | FAIL | INDETERMINATE | Delta |
| --- | --- | --- | --- | --- | --- |
| Plain A | 85 | 40 | 11 | 34 | 0 / 0 / 0 |
| Plain B | 85 | 40 | 11 | 34 | 0 / 0 / 0 |
| Sample | 85 | 43 | 11 | 31 | 0 / 0 / 0 |

The raw `run.json` counts also include other checks. Its INDETERMINATE
counts are 133, 133 and 130 respectively. Each audit read 56 files.

With the output folders, run

```sh
node fixtures/changed-step-57/compare-audits.mjs <plain-A> <plain-B>
node fixtures/changed-step-57/compare-audits.mjs <plain-A> <sample>
```

Each comparison gave Open 283, Unknown 134, Resolved 0 and added 100.
The pair was not comparable because some earlier items were Unknown.
These counts describe the unmodified runs only. They cannot measure the
rate of false Resolved after edits. A run on a copy of the pin with
controlled source edits and a reviewed list of surviving calls could
measure it. The fixture proves possibility, not frequency.

## 5. Candidate remedies

Sizes are estimates in runner hours, including tests and both self audits.
No candidate was built or timed.

1. **Conservative guard, 2–4 hours.** In `src/play/progress.ts`, retain
   uncertainty for an unmatched old item if the new run contains a finding
   with the same rule, file and scope, even if another item already took it.
   Add new cases in a new probe or test file in the build lane. This prevents
   the false resolution in section 2.2 by leaving the item Unknown.
   It can lose a true Resolved when a different finding in that scope stays.
   Audit verdicts should not move because the change is in play comparison
   only. Measure both audits and compare each statement.
2. **Pair by unique evidence before Changed, 5–10 hours.** In
   `src/play/progress.ts`, reserve unique old/new pairs with matching
   rule, file and scope and evidence that distinguishes the call. Use
   recorded source context where it is unique, and leave ambiguous
   items Unknown. Add separate tests for edited context, equal evidence,
   true removal and old saved runs. The context includes the edited line,
   so it can fail to match the survivor. A true Resolved can be lost when
   evidence is absent or ambiguous. A weak evidence match can also pair
   the wrong call. Audit verdicts should stay fixed if only play code
   changes. Verify both audits against the lane baseline.

Recommend candidate 1 for the first build. It makes the smallest change
and makes uncertainty visible. The owner must rule whether its loss of
true Resolved readings is acceptable.

## 6. Pass and kill lines for the build lane

- P1. Run `removeEdit`. Pass only if the old `q` item reads Open, Changed
  or Unknown and never Resolved. Kill if it reads Resolved.
- P2. Run the same-line `remove` case. Pass only if the staying call does
  not read Resolved. If the items cannot be separated, use Unknown.
  Kill if the tool claims a fix for the staying call.
- P3. Run `removeControl`. Pass only if the old item reads Resolved
  under the existing guards. Kill if a true removal reads Unknown.
- P4. Run the existing guard cases for failed files, changed run inputs
  and indeterminate findings. Pass only if they do not become Resolved.
- P5. Run the full suite and both self audits. Report all differences from
  the build lane baseline. Kill on an unexplained verdict change.

This probe changes no engine source or existing test expectation.
It does not change the issue or merge a branch.
