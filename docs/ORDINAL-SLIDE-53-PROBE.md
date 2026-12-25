# Probe: the ordinal slide (issue #53)

Pin: `main` at `7feff555bbe5b144c5793e7eb0e70b4dc394aae6`. Tool version 0.22.0. Probed on Dec 25, 2026. This document changes no code.

Environment: Darwin 27.2.0 (arm64). Node v24.15.0. jscpd, opengrep and scip-typescript are absent. Each audit exits 2. The AugmentrART and My Own Making checkouts exist.

Marks: **PROVEN** means a scripted session or a measurement shows it. **READ** means code reading only. **ASSUMPTION** means an effect that no one measured.

**Short result:**

- The slide is real. **PROVEN.**
- It does two harms. A judgment moves to a different finding. A finding that is still present is reported as Resolved, and it can earn points. **PROVEN.**
- On real runs, the start line separates almost no members of a shared-key group. **PROVEN.**
- No shape that was tried keeps every judgment and also never pairs the wrong finding. Section 5 gives each cost.

## 1. The mechanism at the pin

### 1.1 The key

`src/play/import.ts:46-54` builds the key. **READ.**

- The default key is the hash of: rule, file, scope, message with each number replaced by `#`, and the trimmed quote.
- The scope is the symbol name. All `anonymous-` names become `anonymous`.
- The quote is the source line of the first location.
- A coverage row, a row with no file, and an INDETERMINATE duplicate row use the rule only.
- A cycle row uses its member set. An intent row uses the statement file and ID.

### 1.2 The ordinal

`src/play/import.ts:82-91` sorts items by the SARIF `startLine`. Ties use the SARIF order. Each key group then counts 1, 2, 3. **READ.** The identity is `matchKey:ordinal` (`src/play/types.ts:23`). **READ.**

The item does not carry a line or a column. `startLine` is read at `import.ts:39` and is not stored. **READ.** The evidence text of some rules holds line numbers. **PROVEN** (measured item data). `runFindingId` is a counter over the whole run (`src/cli.ts`). It changes when an earlier finding goes away. **PROVEN** (section 2).

### 1.3 Where the identity is used

| Place | Use | Mark |
|---|---|---|
| `progress.ts:47` | `compare()` pairs old and new items by exact identity first. | READ |
| `progress.ts:53-56` | Then by rule, file, scope (`Changed`). Then by rule, message, quote (`Moved`). | READ |
| `progress.ts:70` | An old item with no pair can become `Resolved`. | READ |
| `progress.ts:98` | A judgment finds its item by `matchKey:ordinal` in the same run (`runSeq`). | READ |
| `progress.ts:133-139` | Only an `Open` pair carries a judgment to the new run. `past` keeps `paid` and `rewarded` by identity. | READ |
| `progress.ts:147` | `calls` is keyed by identity. | READ |
| `campaign.ts:51,64-65` | The judged state and the leading set use identity. | READ |
| `cli.ts:51-52` | `next` skips judged items. It matches its batch by identity. | READ |
| `cli.ts:64` | A judged event stores `matchKey`, `ordinal` and `runSeq`. | READ |
| `state.ts` | The event log stores each run with its items. State is computed again from the log on each command. | READ |

The fixed item numbers from #51 are a separate mechanism. They come from the campaign order of the latest imported run (`cli.ts:40`). That order uses the ordinal as a tie-break (`campaign.ts:40`). **READ.**

### 1.4 The claims in the starter

| Claim | Result |
|---|---|
| The key is built in the item builder. | Confirmed. READ. |
| The ordinal follows `startLine` order, and the line is not stored. | Confirmed. READ. |
| A removed sibling moves the next item into its identity. | Confirmed. PROVEN, section 2. |
| A later run can attach the judgment to the wrong finding, silently. | Confirmed. PROVEN. There is also a second harm: a false `Resolved`. |
| The #51 numbers are separate. | Confirmed. READ. |
| Line identity can use the `compare()` steps to absorb a moved line, as for `Moved` items today. | Refuted. `Moved` and `Changed` pairs do not carry a judgment. PROVEN for `Changed` (section 5). READ for `Moved`. |
| #51 measured 378 items, 326 keys, 77 shared. | Not the same at this pin: 397, 334, 90. The #51 probe used an older pin (`22e5262`). The source grew. |

### 1.5 The step where the harm occurs

The import of run 2 computes the state again. `compare()` pairs old `:1` with new `:1` (`progress.ts:47`). That is now a different finding. The pair is `Open`, so `progress.ts:133-139` puts the old judgment on it. Old `:2` has no partner. It reaches `Resolved` at `progress.ts:70`. **PROVEN** by the sessions below.

## 2. The slide, reproduced

### 2.1 The fixture

One file, `load.js`, and an `INTENT.md` with one line, `- INT-001: The tool reads files.`

```js
export function load(first, second) {
  // first call
  JSON.parse(first);
  // second call
  JSON.parse(first);
  return second;
}
```

Run 2 deletes lines 2 and 3. Commands for each run: `node dist/cli.js audit --repo <fix> --intent INTENT.md --out <run>`. Then `node dist/play/cli.js import <run>` with a scratch `SLOPRES_PLAY_HOME` and `SLOPRES_PLAY_REPO=<fix>`. The judgment is `judge <n> confirm --reason <text>`.

### 2.2 The ids

The key is `822a48e6d4a9434246421ee87c3e929c92fcaf60c28ade2a5c5f7fd222d90ba4`. Below, `K` is this key. **PROVEN.**

| Finding | Run 1 | Run 2 |
|---|---|---|
| Call on line 3 (removed) | `K:1`, `F-0003` | gone |
| Call on line 5 (stays; line 3 in run 2) | `K:2`, `F-0004` | `K:1`, `F-0003` |

### 2.3 Results

| Session | Judgment in run 1 | After run 2 | Mark |
|---|---|---|---|
| S1 | `confirm` on `K:1` | The surviving call has `confirm`. The import prints `Resolved: BUG-THROW-WITHOUT-HANDLER · load.js · load`. `K:2`, the survivor, is the item reported resolved. Points stay 1. | PROVEN |
| S2 | `confirm` on `K:2` | The surviving call has no judgment. `K:2` is `Resolved` and confirmed resolved. Points go from 1 to **7**, although the bug is present. | PROVEN |
| S3 | `dispute` on `K:1` | The surviving call is disputed. `status` reads `POTENTIAL BUG: 0 open, 1 resolved`. The one real call is in neither number correctly. | PROVEN |

What the player sees in S1: `next` skips the surviving call, because it has a judgment. The player never gave one for that call. **PROVEN.** No message says that an identity moved. **PROVEN** (import output).

### 2.4 Control

Run 2 has no change. `confirm` on `K:1` stays on `K:1`. `confirm` on `K:2` stays on `K:2`. Both items are `Open`. Nothing is resolved. Points stay 1. **PROVEN.**

## 3. The exposed surface

### 3.1 Counts

| Run | Items | Distinct keys | Shared-key groups | Items in groups | Largest group |
|---|---|---|---|---|---|
| This repo, plain A at the pin | 397 | 334 | 27 | 90 | 15 |
| This repo, plain B at the pin | 397 | 334 | 27 | 90 | 15 |
| This repo, sample C at the pin | 394 | 331 | 27 | 90 | 15 |
| My Own Making `8b0660aa…`, archive copy | 1,249 | 1,204 | 25 | 70 | 17 |

All **PROVEN**. The My Own Making copy is a `git archive` of commit `8b0660aa7b864df9e8f65310be0b29465ef5f2d9`, in a scratch folder. Its intent file was `DESIGN.md`. The only checkout found with that commit is `~/slop-resurrector-test/my-own-making`. Only its git objects were read.

The largest groups: on this repo, 15 `BUG-NULL-USE` findings in `addDecl` (`src/collectors/tree-sitter.ts`). On My Own Making, 17 `QUAL-HOTSPOT` findings in `renderProjectForm` (`public/app.js`), on one long line.

### 3.2 Groups by rule

| Rule | This repo: groups / items | My Own Making: groups / items |
|---|---|---|
| BUG-THROW-WITHOUT-HANDLER | 14 / 30 | 12 / 29 |
| BUG-NULL-USE | 6 / 41 | none |
| QUAL-HOTSPOT | 5 / 15 | 4 / 23 |
| QUAL-DEAD-CODE | none | 9 / 18 |
| SPG-VERBOSE-DUPLICATE | 2 / 4 | none |

### 3.3 What differs inside a group

The count is the number of groups in which the value differs between members. **PROVEN.**

| Value | This repo (27 groups) | My Own Making (25 groups) | Stored on the item |
|---|---|---|---|
| Start line of the first location | 2 | 7 | No |
| Any location (all lines) | 19 | 12 | No |
| Evidence text | 19 | 9 | Yes |
| Message (numbers are masked in the key) | 7 | 8 | Yes |
| Quote (indentation only; the key trims it) | 1 | 1 | Yes |
| `runFindingId` | 27 | 25 | Yes, not stable between runs |
| Prompt text | 14 | 12 | Yes |
| Pseudocode | 0 | 2 | Yes |
| File, scope, anchors, suggestion, effect, verdict, class, text matches | 0 | 0 | Yes |

Members that share the first start line: 88 of 90 on this repo, and 56 of 70 on My Own Making. **PROVEN.** A window of 2, 5 or 10 lines around that line separates the same members and no more. **PROVEN.** So the position of the finding line separates few real group members. For `BUG-NULL-USE` the first location is the declaration, so all uses of one value share it.

## 4. The hard case

**Yes. Two findings can have the same rule, file, scope, message form, quote and line.** It happens on real runs and in fixtures. **PROVEN.**

| Rule family | Fixture on one line | Result | Mark |
|---|---|---|---|
| BUG-THROW-WITHOUT-HANDLER | `JSON.parse(p); JSON.parse(p);` | 2 findings. Stored data equal except `runFindingId`. | PROVEN |
| BUG-NULL-USE | `[x.length, x.length]` | 2 findings. Stored data equal. | PROVEN |
| BUG-RESOURCE-NOT-CLOSED | two anonymous functions that each call `openSync` | 3 findings (one per function, and one for the outer function). Stored data equal. The outer function also has scope `anonymous`. | PROVEN |
| QUAL-UNUSED-VARIABLE | `{ const zz = 1; } { const zz = 1; }` | 2 findings. Stored data equal. | PROVEN |
| QUAL-DEAD-CODE | two `function q(){}` blocks | 2 findings. Stored data equal. | PROVEN |
| QUAL-DEAD-CODE, SPG-PARAMS | two anonymous arrows | Same key. The message differs only in a number (the column in `anonymous-1-19`). | PROVEN |
| BUG-CALL-SIGNATURE-MISMATCH | `f(1,2); f(1,2);` | 1 finding only. The relation list removes equal calls on one line (`tree-sitter.ts:204`). With `f(1,2); f(1,2,3);` there are 2 findings; only the message number differs. | PROVEN |
| QUAL-HOTSPOT | real runs | Same line pairs exist; message numbers differ. | PROVEN |
| INTENT | two bullets with one ID | No pair. The second got its own key. | PROVEN |
| SPG cycles, SPG-SHARED-STATE, QUAL-DUPLICATES | not constructed | A cycle row uses the member set. No collision was built. | READ |

### 4.1 Can a pair slide?

An edit of the shared line changes the quote, so the key changes. The exact slide then does not occur. **PROVEN** for `JSON.parse(p); JSON.parse(q);`: the judgment was dropped. But the call that stayed was still reported `Resolved`, because the `Changed` step used the other old item.

The slide does occur when the change is on another line. For `BUG-NULL-USE` the quote is the declaration line. **PROVEN:**

```ts
const x: string | null = v;
return [x.length, x.size];   // run 2: return [x.size];
```

A `confirm` on the `x.length` finding moved to the `x.size` finding. `x.size` was reported `Resolved`.

### 4.2 Is there a discriminator?

- Stored data: **none** for the equal pairs above. **PROVEN.**
- The run folder at import: **none** was found. SARIF has no column. Relations have no column. **PROVEN** for SARIF; READ for relations.
- A column: the checkers know it for `BUG-NULL-USE` and `BUG-THROW`, and symbol ids hold it. It is not written to SARIF. A column can separate a pair inside one run. It cannot follow a finding: when the first use goes, the second can move into its column. **ASSUMPTION.**
- The text at the use site can separate `x.length` from `x.size`. It needs a column. It cannot separate two equal expressions. **ASSUMPTION.**

So a pair of equal expressions cannot be told apart. The only safe action for such a pair is to detect that the group count changed.

## 5. The remedy shapes, priced

### 5.1 The shapes

Each shape was built as a scratch patch in a copy of the pin. No patch is committed. Line numbers are `added/removed` by `git diff --numstat`. Test lines are not priced. **ASSUMPTION** for test lines.

| Shape | What it does | `import.ts` | `progress.ts` | `types.ts` |
|---|---|---|---|---|
| a | Line identity: `key:line:position`. | 6/1 | 1/1 | 3/2 |
| b0 | Detection with stored data: an exact pair with different evidence or message reads Unknown. | 0 | 1/1 | 0 |
| b1 | Detection with a stored line: an exact pair with a different line reads Unknown. | 1/1 | 1/1 | 1/1 |
| c | a, plus: a key group whose count changed reads Unknown. | 6/1 | 7/1 | 3/2 |
| d1 | Count guard only. Identity unchanged. | 0 | 6/0 | 0 |
| d2 | Context identity: `key:context:position`. Context is a hash of the finding line and 2 lines each side. | 11/1 | 1/1 | 3/2 |
| d3 | d2, plus a count guard on `key:context`. | 11/1 | 7/1 | 3/2 |
| d4 | Identity unchanged. For shared keys only: pair by context. An unclear pair reads Unknown. A single-item key works as today. | 6/1 | 26/3 | 2/2 |

The count guard of c and d1 changes nothing when the new count is zero. Then all old members can still be resolved.

Suite on each patch: 118 / 117 / 0 / 1, except **a** and **c**: 116 pass, 1 fail. The failure is `T3 inserted lines preserve the key` (`src/play/checks.ts:61`). **PROVEN.**

### 5.2 Session results

In the tables, **ok** means correct. **wrong** means a judgment on a different finding, or a present finding reported `Resolved`. **lost** means a judgment dropped, with no wrong result.

| Session | pin | a | b0 | b1 | c | d1 | d2 | d3 | d4 |
|---|---|---|---|---|---|---|---|---|---|
| Slide (section 2) | wrong | wrong | wrong | wrong | lost | lost | wrong | wrong | lost |
| Removal with line count kept | wrong | ok | wrong | wrong | lost | lost | wrong | wrong | lost |
| Control | ok | ok | ok | ok | ok | ok | ok | ok | ok |
| 2 lines added above | ok | wrong | lost | lost | wrong | ok | ok | ok | ok |
| Comment edited near one member | ok | not run | not run | not run | ok | ok | lost | lost | lost |
| Same-line pair, one use removed | wrong | wrong | wrong | wrong | lost | lost | wrong | wrong | lost |
| Far removal, distinct context | wrong | wrong | wrong | wrong | lost | lost | **ok** | **ok** | **ok** |
| Identical 5-line blocks, one removed | wrong | wrong | wrong | wrong | lost | lost | wrong | lost | lost |
| One removed, one new (same count) | wrong | wrong | wrong | wrong | wrong | wrong | lost | lost | lost |

All **PROVEN**. Notes:

- **wrong** in the slide for d2 and d3: the removed lines were inside the context window of the survivor. The judgment was dropped, but the survivor was still `Resolved`, and a confirmed one paid 6 points.
- "ok" for a, with the line count kept: the survivor did not move. It is the only removal case that a passes.
- **wrong** in the same-line pair for d2 and d3: the judgment was dropped, but `x.size` was still reported `Resolved`.
- "lost" under the count guard also means: the old items read `Unknown`, the run pair is not comparable, and `status` shows a gap in Health. **PROVEN** for `comparable false`; READ for the text of `status`.

### 5.3 The false-identity case of each shape

| Shape | Case | Mark |
|---|---|---|
| a | The survivor moves up into the line of the removed call, and takes its id. 2 added lines move the first call into the line of the second. | PROVEN |
| b0 | The evidence holds no call line. Two calls in one function have equal evidence. A removal that keeps the function range is not detected. | PROVEN |
| b1 | The same as a: a finding that moves into the old line passes the line check. | PROVEN |
| c | A move without a count change. It is the same as a. | PROVEN |
| d1 | One finding goes and one comes. The count is equal. The judgment goes to the new one. | PROVEN |
| d2 | Equal context, such as two copied blocks. Also a false `Resolved` when an edit changes the context of the survivor. | PROVEN |
| d3 | A false `Resolved` when an edit changes the context of the survivor. This includes the same-line pair. | PROVEN |
| d4 | A single-item key: one finding replaced by one with the same key is not seen (as at the pin). For old state with no context, d4 acts as d1. | READ |
| d4 | Equal context, equal count, one out and one in. | ASSUMPTION |

### 5.4 Old saved state

Old run events hold items with no line and no context. State is computed again from them on each command. So a new rule in `compare()` also changes the past. **PROVEN** by a replay of the state that the pin saved in S1 and S2 (two imported runs).

| Shape | Replay of S1 (pin: 1 point, 1 judgment) | Replay of S2 (pin: 7 points) | First import after the change |
|---|---|---|---|
| a | same as pin | same as pin | All judgments are dropped. Items read `Changed`. |
| b0 | judgment dropped | 7 points | Drops where evidence or message differ. |
| b1 | same as pin | 7 points | All judgments on located items read `Unknown`. |
| c | judgment dropped | **1 point** | All judgments are dropped. |
| d1 | judgment dropped | **1 point** | Judgments stay where the count is equal. |
| d2 | same as pin | 7 points | All judgments are dropped. |
| d3 | judgment dropped | **1 point** | All judgments are dropped. |
| d4 | judgment dropped | **1 point** | Judgments stay where the count is equal. |

All **PROVEN**. A replay can lower the points that a player saw. No event is deleted. The event log does not change.

For a, c, d2 and d3, a judged event still finds its item in its own run by `matchKey` and `ordinal`. The patches changed that lookup. **READ.**

### 5.5 Other effects

- **#51 numbers.** The first import of plain run A gave the same 397 numbers in the same order under all shapes and at the pin. **PROVEN.** After a later import, a dropped `dispute` changes the leading set, so numbers can differ. **READ.**
- **Self audits.** Each shape was audited by its own build on its own source. Plain 40 PASS, 11 FAIL, 33 INDETERMINATE. Sample 43, 11, 30. All 84 verdicts equal the baseline. **PROVEN** for a, b0, b1, c, d1, d2, d3, d4.
- **Reading the tree at import.** The d patches read the source at import time. The tree can differ from the audited tree. In one session with the wrong tree, d2 carried a judgment across the slide. **PROVEN.** A build should record the context during the audit, in `src/evidence/source-lines.ts`, and import should read it from SARIF. About 6 more lines. That change was not built. **ASSUMPTION** for size and for its audit effect.
- **How often.** The number of lost judgments in daily use was not measured. **ASSUMPTION.**

### 5.6 What the evidence suggests

- a and b1 do not work as stated. Real members share lines, and lines move.
- b0 does not work. The stored evidence does not identify a call.
- d1 is the smallest change that stops the slide. It loses all judgments of a group when one member goes. It misses one-out, one-in.
- d4 with context recorded by the audit keeps more judgments than d1. A removed, separate member is resolved correctly. It detects one-out, one-in when the contexts differ. It costs about 35 lines.
- No shape can keep a judgment on one of two equal expressions.

### 5.7 Proof sessions for a build (pass lines fixed now)

- **P1 slide.** Section 2, judged on each member in turn. Pass: no judgment moves to another finding. The survivor is not `Resolved`. No points are paid.
- **P2 control.** No change between runs. Pass: all ids, judgments and points are the same. The pair is comparable.
- **P3 line move.** 2 lines are added above both members. Nothing else changes. Pass: each judgment stays on its finding.
- **P4 same-line pair.** Section 4.1, `x.length` judged, then removed. Pass: the judgment is not on `x.size`. `x.size` is not `Resolved`.
- **P5 old state.** A state that the pin build saved (two runs, then one new import). Pass: it loads with no error. No judgment moves to another finding. Points follow the owner's ruling on question 4.
- **P6 separate removal.** Two members 6 or more lines apart. The first is removed. Pass: the survivor keeps its judgment, and only the first is `Resolved`. (d1 and c cannot pass this line.)
- **P7 one out, one in, and copied blocks.** Pass: no judgment moves to another finding.
- **Gate.** The suite passes. Both self audits match the baseline verdict for verdict.

## 6. Questions for the owner

1. **Which shape?** (Ruled: see section 7.)
   - (i) d4 with context recorded by the audit. It keeps the most judgments among the safe shapes. It has the most lines.
   - (ii) d1, the count guard. It is 6 lines and needs no new data. It loses the group and fails P6 and one-out, one-in.
   - (iii) Line identity (a or c). The evidence is against it: it moves judgments on a line move, and it fails test T3.
2. **A finding whose context or line changed, with no member removed: what happens?** (Ruled: see section 7.)
   - (i) It reads Unknown, and its judgment is dropped (d4 today).
   - (ii) It keeps its judgment when the group count is equal (d1 behaviour). Then one-out, one-in stays silent.
3. **Is detection alone acceptable if prevention costs too much?** Detection is d1. It stops the slide in section 2. It does not keep identity. Issue #53 accepts "detected and not applied silently". (Ruled: see section 7.)
4. **What happens to judgments and points recorded before the change?** (Ruled: see section 7.)
   - (i) Recompute. Some judgments read Unknown and points can go down (7 to 1 in S2).
   - (ii) Keep the old pairing for run pairs where either run has no new data. The old wrong points stay. This needs a small version check. **ASSUMPTION** for size.
5. **A group count change makes the whole run pair "not comparable", so Health shows a gap. Is that right?** (Ruled: see section 7.)
   - (i) Yes. It is the present rule for any Unknown item.
   - (ii) No. Count these items apart and keep the pair comparable. This is a change of `compare()`. **ASSUMPTION** for size.
6. **Equal same-line pairs cannot be told apart. Is a permanent Unknown on change acceptable for them?** (Ruled: see section 7.)
   - (i) Yes.
   - (ii) No. Then the checkers must write a column and the use text. This changes the audit output. It still cannot separate equal expressions.
7. **The false `Resolved` in the `Changed` step** (section 4.1: an edited line, the call that stays is reported resolved). This also happens when no identity slid. Should it be in the #53 build or in a new issue? (Ruled: see section 7.)

## 7. Ruling record

The owner ruled the #53 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #53 by Muse as comment 8078044568. One build, version 0.23.0.

- Question 1: shape d4, with the context recorded by the audit. Identity stays as it is. For shared keys only, items pair by the context of their surrounding lines; an unclear pair reads Unknown. The context is recorded during the audit (`src/evidence/source-lines.ts`, per this probe) and read from the audit output at import. Reading the source tree at import is not acceptable: this probe proved it carries a judgment across the slide when the tree has changed.
- Question 2: option (i). A finding whose context changed, with no member removed, reads Unknown and its judgment is dropped. Named cost, accepted: an edited comment inside the context window can cost a finding its judgment.
- Question 3: detection alone is not the pick. d4 is detection plus correct pairing where the context separates the members.
- Question 4: option (i), recompute. Points can go down on replay (7 to 1 in this probe's session S2). Those points were paid for a fix that never happened. No event is deleted; the event log does not change.
- Question 5: option (i). A group count change makes the run pair not comparable, and Health shows its gap line, as it does for any Unknown item today.
- Question 6: option (i). Equal same-line pairs read Unknown on change, permanently. Nothing stored can separate them (section 4).
- Question 7: filed apart as issue #57. The false `Resolved` in the `Changed` step (section 4.1) happens with no identity slide, so it is a different mechanism and does not widen this build.

Price note: this probe priced d4 at about 34 source lines plus about 6 for the audit-recorded context (the second figure an estimate, not built in the probe). If the build lane measures the total materially above that, it stops before committing and the price returns to the owner.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #53 and closes it after verifying the build merge.
