# Probe: the three display inconsistencies of issue #47

Status: OPEN. The owner rules the questions in section 8. This document recommends no remedy, changes no code and authorises no build.

Pin: `main` at `5e2e7c1c5be97bb81ea5802c89c8633b157be7fb`. Tool version 0.17.0. Probed Dec 25, 2026 on macOS with Node 24.15.0.

A PROVEN line states what the built tool printed at the pin (section 5). A READ line states what the code says and that no session exercised. A PREDICTION states the expected effect of a change that was not made.

## 0. Result first

| Fact | What the session showed at the pin |
| --- | --- |
| Dispute count | Reproduced. The two lines count different facts. The status line can move only for a disputed intent finding. |
| Resolved count | Reproduced. The three lines count different facts. Health drops the fixed QUALITY finding by its class filter. |
| Run number | Reproduced. "Imported run 7" after two imports. The number is the event count. |
| Item 1 note | Reproduced. A dispute renumbers the list. A stale number then judges a different finding. |

## Differences from the brief, and facts the brief did not hold

The cited lines and strings match the pin. Gate 0 passed: origin, HEAD, clean tree, absent branch, `npm ci` (104 packages audited, 2 vulnerabilities: 1 low, 1 critical; no dependency changed), `npm run build`, the suite (97 tests, 96 passed, 0 failed, 1 skipped), and both self audits (exit 2; jscpd, opengrep and scip-typescript absent; plain 40 PASS, 11 FAIL, 33 INDETERMINATE of 84; sample 43 PASS, 11 FAIL, 30 INDETERMINATE of 84; 9 lines excluded in each).

1. The foreign test ran tool 0.14.0. The pin is 0.17.0. All proofs here are at the pin.
2. The `relevant` class filter is defined at `progress.ts:90` and applied to the Health resolved figure at `progress.ts:92`.
3. The quality line says "QUALITY, confirmed by you", but its resolved figure has no confirmation filter (`progress.ts:137`). PROVEN in S5: nothing was confirmed and the line read "1 resolved".
4. A side fact outside issue #47: in the S7 fixture, a fixed intent finding did not become Resolved. The import line read "0 resolved ... 2 unknown" and Health printed a gap, although the gap table read NFR-01 PASS. The finding's file is `intent.md`, which is not in `filesRead`, so `compare` keeps it Unknown (`progress.ts:40`). PROVEN for this fixture. READ: the same applies to any intent file that the parser does not read as source.

## Assumptions

1. The issue's Dec 24 session is matched by behaviour. The evidence repository was not used.
2. A small scratch repository is enough, because each figure comes from the play code and the run files.
3. The Dec 24 resolved finding was a QUALITY finding. The quality line in the issue says so.
4. Line estimates in section 6 are PREDICTIONS. No candidate change was written or run.

## 1. The dispute count

| Line | Source | What it counts |
| --- | --- | --- |
| Status: "You disputed N items." (`cli.ts:102`) | `metrics()`, `progress.ts:128-134` | Distinct intent statement keys among newest-run items whose current call is dispute. |
| Item: "You disputed X of Y items of this rule." (`campaign.ts:95`) | `card()`, `campaign.ts:93-94` | X: newest-run findings of this `ruleId` whose current call is dispute. Y: all newest-run findings of this `ruleId`. |

Both read the same call map (`p.calls`) and the same newest run. They differ in two ways. The status line keeps only items that hold an `intentKey` (`filter(Boolean)`), and only `INTENT-*` findings hold one (`import.ts`). The status line counts statements. The item line counts findings of one rule.

PROVEN:

- S1. Three SPG-PARAMS disputes. The item screens read 1 of 4, 2 of 4, 3 of 4. The status line read "You disputed 0 items." after each.
- S2. Three INTENT-FAIL disputes. The status line read 1, 2, 3. The item screens read 1 of 3, 2 of 3, 3 of 3.
- S2 also shows the second effect of an intent dispute: the statement leaves the alignment figures. The total went 4, 3, 2, 1 and the alignment went 25%, 33%, 50%, 100%.

Can the status figure count a finding dispute? Only when the finding is an intent finding. It moves when all of these hold: the call is dispute, the finding is `INTENT-*`, the finding is decided (`judge` refuses a dispute on an undecided item, `cli.ts:61`), and the finding is in the newest run. READ: the call follows to a later run only on an exact match (`progress.ts:107-111`). READ: two findings that share one statement key count once.

The design line `docs/GAMIFIED-DESIGN.md:186` words the status figure as "You disputed D items."

## 2. The resolved count

| Line | Run pair | Filters | What it counts |
| --- | --- | --- | --- |
| Import: "Since the last run: N resolved" (`cli.ts:93`) | The newest import and the one before it | None. All classes. Disputed findings included. | Findings that `compare` marked Resolved in that pair. |
| Status class line: "... N resolved" (`cli.ts:106`, `progress.ts:137`) | All runs so far | One class per line (SPAGHETTI CODE, POTENTIAL BUG, QUALITY). Disputed excluded (`progress.ts:122`). No INTENT GAP line. | Findings Resolved by some pair and not reported again since. |
| Health: "Run a to b. N resolved" (`cli.ts:109`, `progress.ts:92`) | One line for each pair of imports | SPAGHETTI CODE and POTENTIAL BUG only, decided, not hotspot, not disputed. | Code-quality trend for one pair. |

`compare` never marks an undecided item Resolved (`progress.ts:45`), so no line counts one.

**Where the Health figure loses the finding:** the fixed finding is QUAL-UNUSED-VARIABLE, class QUALITY. `relevant()` at `progress.ts:90` returns false for that class, so the filter at `progress.ts:92` drops it. The other two lines apply no such filter. These are three different facts that share one word.

PROVEN:

- S5. One unused variable fixed, nothing confirmed. Import: "1 resolved". Status: "QUALITY, confirmed by you: 0 open, 1 resolved." Health: "Run 1 to 7. 0 resolved, 0 new." This is the issue's shape.
- S5b. A third import with no change. Import: "0 resolved". Status class line: still "1 resolved" (it accumulates). Health: two lines, both 0.
- S6. Two SPG-PARAMS findings fixed, one of them disputed. Import: "2 resolved". Status class line: "1 resolved". Health: "1 resolved".
- S6 also shows that two QUAL-DEAD-CODE findings read Changed. No summary figure counts Changed.
- S7. See difference 4: a fixed intent finding reads Unknown, and no status class line exists for INTENT GAP.

READ: a finding that returns in a later run stops counting as resolved on the class line (`progress.ts:111`). The import line and earlier Health lines do not change.

## 3. The run number

`seq` in "Imported run N" (`cli.ts:30`) is `events.length + 1` (`cli.ts:20`). The value goes into the stored run (`readRun(folder, seq)`, `cli.ts:25`, `import.ts`) and `readEvents` requires `seq` to equal the line number in `events.jsonl` (`state.ts`). Every appended event increments it:

| Event | Appended by |
| --- | --- |
| `run-imported` | `import` |
| `judged` | `judge` |
| `session-started` | the first `next`, and `next --new` |
| `mode-set` | `mode` |

`show`, `status`, `prompt`, a later `next` in the same session and a refused command append nothing.

PROVEN in S5:

| Step | Command | Announced | `events.jsonl` lines |
| --- | --- | --- | --- |
| 1 | first import | Imported run 1. | 1 |
| 2 | `next` | (nothing) | 2 |
| 3 to 6 | four `judge ... defer` | (nothing) | 6 |
| 7 | second import | Imported run 7. | 7 |
| 8 | third import | Imported run 8. | 8 |

The Health lines use the same numbers (`fromRunSeq`, `toRunSeq`), so "Run 1 to 7" and "Imported run 7" agree with each other.

What a user can match the number to: the line number in `~/.slopres/play/<repo>-<hash>/events.jsonl`, a file that no screen names. It does not match the run folder names (`s5-run1`, `s5-run2`), the count of imports, or any field of `run.json`.

## 4. The item label

The header (`campaign.ts:81`) prints the `number` that `cli.ts:45` passes: `ordered.indexOf(item) + 1`. `ordered` is `campaign(p).ordered`, rebuilt on each command (`cli.ts:40`). It is the leading set, then the five groups (`campaign.ts:36-60`). So the number is the item's **position in the list as it is now**. It is not stored. It has no reset, because it is not a counter.

A call changes the positions. A disputed item is not eligible (`progress.ts:12`), so it leaves the leading set, and the size of the leading set is `ceil(eligible / 5)` (`campaign.ts:46-47`).

`next` picks its batch from the state at the start of the session (`cli.ts:50-51`), skips items that now have a call (`cli.ts:52`), and prints the current position.

PROVEN:

- S3. `next` served NFR-01 as Item 1. After a dispute, `next` served FR-IF-01, a new finding, as **Item 1**. This is the issue's note.
- S3. After the second dispute, the NFR-04 finding held position 1, and `next` served the m1.js finding as Item 2. The script then ran `judge 1 dispute`. That call judged NFR-04, which `next` had not served. The m1.js finding was then served again, now as **Item 1**.
- S3. The disputed NFR-01 finding moved from Item 1 to Item 6.
- S4. With confirm calls, the positions stayed: `next` served Item 1, 2, 3, and `next --new` served Item 4.
- S3b. `next --new` and then `next` served the same unjudged finding twice.

A judged item is not served again by `next` within one run (`cli.ts:51-52`). Its old number is given to another item. READ: a later import can drop a call when the match is not exact (`progress.ts:111`), and that finding can then be served again. READ: a confirm on a QUALITY finding makes it eligible and can also move positions.

`show`, `judge` and `prompt` take this same number (`cli.ts:41-44`).

## 5. Reproduction record

### Run it

```bash
git clone https://github.com/cfornesa/slop-resurrector pin-clone
```

```bash
cd pin-clone && git checkout 5e2e7c1c5be97bb81ea5802c89c8633b157be7fb && npm ci && npm run build && cd ..
```

Save the script below as `session.sh`, then:

```bash
bash session.sh pin-clone work
```

The script keeps the play state in `work/`, so it does not touch `~/.slopres`. Two runs from new work folders gave identical output.

### Fixture shape

One git repository per scenario: `intent.md` with four statements (three FAIL, one PASS), `package.json` without `bin` or WASM grammar dependencies, four files `m1.js` to `m4.js` that each hold one function with 7 parameters, `q.js` with two unused variables, and `n.js` with one `fetch` call. Each audit exits 2 because three external collectors are absent.

### session.sh

```bash
#!/bin/bash
# usage: bash session.sh <built-clone-at-pin> <new-work-folder>
set -u
T=$(cd "$1" && pwd); mkdir -p "$2"; W=$(cd "$2" && pwd)
PLAY="$T/dist/play/cli.js"

fixture() {  # fixture <name>: a new scratch repo in $W/<name>
  R="$W/$1"; rm -rf "$R"; mkdir -p "$R"; cd "$R"
cat > intent.md <<'MD'
# Intent

- FR-IF-01: The tool shall give a command named audit.
- NFR-01: The tool shall make no network calls.
- NFR-04: The tool shall use WASM grammars.
- FR-INT-02: Each statement shall have an ID.
MD
printf '{\n  "name": "probe-fixture",\n  "private": true\n}\n' > package.json
for n in 1 2 3 4; do
cat > m$n.js <<JS
export function join$n(a, b, c, d, e, f, g) {
  return a + b + c + d + e + f + g;
}
JS
done
cat > q.js <<'JS'
export function spare() {
  const unusedAlpha = 1;
  const unusedBeta = 2;
  return 3;
}
JS
cat > n.js <<'JS'
export function load(url) {
  return fetch(url);
}
JS
git init -q . && git add intent.md package.json m1.js m2.js m3.js m4.js q.js n.js && git -c user.name=probe -c user.email=probe@localhost commit -qm fixture
}
audit() {  # audit <out-name>: audit the current repo
  node "$T/dist/cli.js" audit --repo "$R" --intent intent.md --out "$W/$1" >/dev/null 2>&1
  echo "\$ audit --out $1   (exit $?)"
}
slop() { SLOPRES_PLAY_HOME="$W/home-$H" node "$PLAY" "$@"; }
events() { echo "events.jsonl lines: $(cat "$W/home-$H"/*/events.jsonl | wc -l | tr -d ' ')"; }
imp() {  # imp <run-folder-name>
  echo "\$ import $1"
  slop import "$W/$1" | grep -E "^(Imported run|Since the last|Resolved:|Changed:|Moved:|Unknown:|New:|Untangle|Check for|Verify first|For info|Open quest|Leading set)"
  events
}
st() { echo "\$ status"; slop status | grep -E "^(Intent alignment|The tool could not decide|SPAGHETTI|POTENTIAL|QUALITY|Points|Run |Gap:|A second)"; }
num() {  # num <pattern>: the current number of the item whose screen holds <pattern>
  local i=1 s
  while s=$(slop show $i 2>/dev/null); do
    if echo "$s" | grep -qE "$1"; then echo $i; return; fi; i=$((i+1))
  done
  echo "no item matches $1" >&2; return 1
}
params() {  # params <file>: the current number of the SPG-PARAMS item of <file>
  local i=1 s
  while s=$(slop show $i 2>/dev/null); do
    echo "$s" | grep -q "SPG-PARAMS" && echo "$s" | grep -qx "Location: $1" && { echo $i; return; }; i=$((i+1))
  done
}
brief() { grep -E "^(Item |Location:|You disputed|This session|> )" | tr '\n' ' '; echo; }
show() { echo "\$ show $1"; slop show "$1" | brief; }
nxt() { echo "\$ next $*"; slop next "$@" | brief; }
judge() { echo "\$ judge $1 $2"; slop judge "$1" "$2" --reason probe; }
list() { local i=1 s; while s=$(slop show $i 2>/dev/null); do echo "$s" | grep -E "^(Item |Location:)" | tr '\n' ' '; echo; i=$((i+1)); done; }

echo "=== S0 fixture and first audit ==="
fixture base; audit run1

echo "=== S1 disputes: a rule that is not an intent rule ==="
H=s1; imp run1; st; echo "\$ list (show 1, 2, 3 ... )"; list
for f in m1.js m2.js m3.js; do
  judge "$(params $f)" dispute; st; show "$(params $f)"
done

echo "=== S2 disputes: intent findings ==="
H=s2; imp run1; st
for p in "> .*command named audit" "> .*network calls" "> .*WASM"; do
  judge "$(num "$p")" dispute; st; show "$(num "$p")"
done

echo "=== S3 item label: dispute what is served ==="
H=s3; imp run1; echo "\$ list"; list
nxt; judge 1 dispute; nxt; judge 1 dispute; echo "\$ list"; list
nxt; judge 1 dispute; nxt
echo "=== S3b the same session, continued until it ends ==="
nxt --new
for k in 1 2 3 4 5 6 7 8; do
  out=$(slop next); case "$out" in *"session is complete"*) echo "$out"; break;; esac
  n=$(echo "$out" | sed -n 's/^Item \([0-9]*\) .*/\1/p'); echo "\$ next"; echo "$out" | brief; judge $n defer
done

echo "=== S4 item label: confirm what is served ==="
H=s4; imp run1; nxt; judge 1 confirm; nxt; judge 2 confirm; nxt; judge 3 confirm; nxt
nxt --new

echo "=== S5 resolved: fix one unconfirmed QUALITY finding ==="
fixture s5; audit s5-run1
H=s5; imp s5-run1; nxt
for n in 1 2 3 4; do judge $n defer; done
events
sed -i.bak '/unusedAlpha/d' q.js; rm q.js.bak; echo "\$ fix: delete the unusedAlpha line in q.js"
audit s5-run2; imp s5-run2; st
echo "--- S5b a third audit and import with no code change ---"
audit s5-run3; imp s5-run3; st

echo "=== S6 control: fix two SPG-PARAMS findings, one of them disputed ==="
fixture s6; audit s6-run1
H=s6; imp s6-run1
judge "$(params m2.js)" dispute
for n in 1 2; do printf 'export function join%s(a) {\n  return a;\n}\n' $n > m$n.js; done; echo "\$ fix: one parameter in m1.js and m2.js"
audit s6-run2; imp s6-run2; st

echo "=== S7 fix one intent finding ==="
fixture s7; audit s7-run1
H=s7; imp s7-run1; st
printf 'export function load(url) {\n  return url;\n}\n' > n.js; echo "\$ fix: remove the fetch call in n.js"
audit s7-run2; imp s7-run2; st
```

### Output

The script keeps the count lines and item identity lines and removes the rest. Each full screen also started with these lines, the same at every step: "Files read: 6. Files parsed: 6. Files failed: 0." and "Collector NAME: absent. Coverage is reduced." for jscpd, opengrep and scip-typescript.

```text
=== S0 fixture and first audit ===
$ audit --out run1   (exit 2)
=== S1 disputes: a rule that is not an intent rule ===
$ import run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
A second run is needed.
$ list (show 1, 2, 3 ... )
Item 1 · INTENT-FAIL Location: intent.md 
Item 2 · INTENT-FAIL Location: intent.md 
Item 3 · SPG-PARAMS Location: m1.js 
Item 4 · SPG-PARAMS Location: m2.js 
Item 5 · SPG-PARAMS Location: m3.js 
Item 6 · SPG-PARAMS Location: m4.js 
Item 7 · INTENT-FAIL Location: intent.md 
Item 8 · QUAL-DEAD-CODE Location: q.js 
Item 9 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 10 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 11 · QUAL-DEAD-CODE Location: m1.js 
Item 12 · QUAL-DEAD-CODE Location: m2.js 
Item 13 · QUAL-DEAD-CODE Location: m3.js 
Item 14 · QUAL-DEAD-CODE Location: m4.js 
Item 15 · QUAL-DEAD-CODE Location: n.js 
Item 16 · SPG-CYCLE-CALL Location: No location 
Item 17 · QUAL-DUPLICATES Location: m1.js 
$ judge 3 dispute
Your judgment was saved.
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 3 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 1. Level: 1.
A second run is needed.
$ show 3
> export function join1(a, b, c, d, e, f, g) { Item 3 · SPG-PARAMS Location: m1.js You disputed 1 of 4 items of this rule. 
$ judge 4 dispute
Your judgment was saved.
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 2 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 2. Level: 1.
A second run is needed.
$ show 3
> export function join2(a, b, c, d, e, f, g) { Item 3 · SPG-PARAMS Location: m2.js You disputed 2 of 4 items of this rule. 
$ judge 4 dispute
Your judgment was saved.
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 1 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 3. Level: 1.
A second run is needed.
$ show 4
> export function join3(a, b, c, d, e, f, g) { Item 4 · SPG-PARAMS Location: m3.js You disputed 3 of 4 items of this rule. 
=== S2 disputes: intent findings ===
$ import run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
A second run is needed.
$ judge 2 dispute
Your judgment was saved.
$ status
Intent alignment: 33%
The tool could not decide 0 of 3 statements. You disputed 1 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 1. Level: 1.
A second run is needed.
$ show 7
> - FR-IF-01: The tool shall give a command named audit. Item 7 · INTENT-FAIL Location: intent.md You disputed 1 of 3 items of this rule. 
$ judge 1 dispute
Your judgment was saved.
$ status
Intent alignment: 50%
The tool could not decide 0 of 2 statements. You disputed 2 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 2. Level: 1.
A second run is needed.
$ show 6
> - NFR-01: The tool shall make no network calls. Item 6 · INTENT-FAIL Location: intent.md You disputed 2 of 3 items of this rule. 
$ judge 1 dispute
Your judgment was saved.
$ status
Intent alignment: 100%
The tool could not decide 0 of 1 statements. You disputed 3 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 3. Level: 1.
A second run is needed.
$ show 7
> - NFR-04: The tool shall use WASM grammars. Item 7 · INTENT-FAIL Location: intent.md You disputed 3 of 3 items of this rule. 
=== S3 item label: dispute what is served ===
$ import run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ list
Item 1 · INTENT-FAIL Location: intent.md 
Item 2 · INTENT-FAIL Location: intent.md 
Item 3 · SPG-PARAMS Location: m1.js 
Item 4 · SPG-PARAMS Location: m2.js 
Item 5 · SPG-PARAMS Location: m3.js 
Item 6 · SPG-PARAMS Location: m4.js 
Item 7 · INTENT-FAIL Location: intent.md 
Item 8 · QUAL-DEAD-CODE Location: q.js 
Item 9 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 10 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 11 · QUAL-DEAD-CODE Location: m1.js 
Item 12 · QUAL-DEAD-CODE Location: m2.js 
Item 13 · QUAL-DEAD-CODE Location: m3.js 
Item 14 · QUAL-DEAD-CODE Location: m4.js 
Item 15 · QUAL-DEAD-CODE Location: n.js 
Item 16 · SPG-CYCLE-CALL Location: No location 
Item 17 · QUAL-DUPLICATES Location: m1.js 
$ next 
> - NFR-01: The tool shall make no network calls. Item 1 · INTENT-FAIL Location: intent.md You disputed 0 of 3 items of this rule. 
$ judge 1 dispute
Your judgment was saved.
$ next 
> - FR-IF-01: The tool shall give a command named audit. Item 1 · INTENT-FAIL Location: intent.md You disputed 1 of 3 items of this rule. 
$ judge 1 dispute
Your judgment was saved.
$ list
Item 1 · INTENT-FAIL Location: intent.md 
Item 2 · SPG-PARAMS Location: m1.js 
Item 3 · SPG-PARAMS Location: m2.js 
Item 4 · SPG-PARAMS Location: m3.js 
Item 5 · SPG-PARAMS Location: m4.js 
Item 6 · INTENT-FAIL Location: intent.md 
Item 7 · INTENT-FAIL Location: intent.md 
Item 8 · QUAL-DEAD-CODE Location: q.js 
Item 9 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 10 · QUAL-UNUSED-VARIABLE Location: q.js 
Item 11 · QUAL-DEAD-CODE Location: m1.js 
Item 12 · QUAL-DEAD-CODE Location: m2.js 
Item 13 · QUAL-DEAD-CODE Location: m3.js 
Item 14 · QUAL-DEAD-CODE Location: m4.js 
Item 15 · QUAL-DEAD-CODE Location: n.js 
Item 16 · SPG-CYCLE-CALL Location: No location 
Item 17 · QUAL-DUPLICATES Location: m1.js 
$ next 
> export function join1(a, b, c, d, e, f, g) { Item 2 · SPG-PARAMS Location: m1.js You disputed 0 of 4 items of this rule. 
$ judge 1 dispute
Your judgment was saved.
$ next 
> export function join1(a, b, c, d, e, f, g) { Item 1 · SPG-PARAMS Location: m1.js You disputed 0 of 4 items of this rule. 
=== S3b the same session, continued until it ends ===
$ next --new
> export function join1(a, b, c, d, e, f, g) { Item 1 · SPG-PARAMS Location: m1.js You disputed 0 of 4 items of this rule. 
$ next
> export function join1(a, b, c, d, e, f, g) { Item 1 · SPG-PARAMS Location: m1.js You disputed 0 of 4 items of this rule. 
$ judge 1 defer
Your judgment was saved.
$ next
> export function join2(a, b, c, d, e, f, g) { Item 2 · SPG-PARAMS Location: m2.js You disputed 0 of 4 items of this rule. 
$ judge 2 defer
Your judgment was saved.
$ next
> export function join3(a, b, c, d, e, f, g) { Item 3 · SPG-PARAMS Location: m3.js You disputed 0 of 4 items of this rule. 
$ judge 3 defer
Your judgment was saved.
This session is complete. Use next --new to start another.
=== S4 item label: confirm what is served ===
$ import run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ next 
> - NFR-01: The tool shall make no network calls. Item 1 · INTENT-FAIL Location: intent.md You disputed 0 of 3 items of this rule. 
$ judge 1 confirm
Your judgment was saved.
$ next 
> - FR-IF-01: The tool shall give a command named audit. Item 2 · INTENT-FAIL Location: intent.md You disputed 0 of 3 items of this rule. 
$ judge 2 confirm
Your judgment was saved.
$ next 
> export function join1(a, b, c, d, e, f, g) { Item 3 · SPG-PARAMS Location: m1.js You disputed 0 of 4 items of this rule. 
$ judge 3 confirm
Your judgment was saved.
$ next 
This session is complete. Use next --new to start another. 
$ next --new
> export function join2(a, b, c, d, e, f, g) { Item 4 · SPG-PARAMS Location: m2.js You disputed 0 of 4 items of this rule. 
=== S5 resolved: fix one unconfirmed QUALITY finding ===
$ audit --out s5-run1   (exit 2)
$ import s5-run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ next 
> - NFR-01: The tool shall make no network calls. Item 1 · INTENT-FAIL Location: intent.md You disputed 0 of 3 items of this rule. 
$ judge 1 defer
Your judgment was saved.
$ judge 2 defer
Your judgment was saved.
$ judge 3 defer
Your judgment was saved.
$ judge 4 defer
Your judgment was saved.
events.jsonl lines: 6
$ fix: delete the unusedAlpha line in q.js
$ audit --out s5-run2   (exit 2)
$ import s5-run2
Imported run 7.
Untangle: 4
Check for breakage: 3
Verify first: 7
For information: 0
Open questions: 2
Leading set: 2 items.
Since the last run: 1 resolved, 16 open, 0 new, 0 unknown.
Resolved: QUAL-UNUSED-VARIABLE · q.js · spare
events.jsonl lines: 7
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 1 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
Run 1 to 7. 0 resolved, 0 new.
--- S5b a third audit and import with no code change ---
$ audit --out s5-run3   (exit 2)
$ import s5-run3
Imported run 8.
Untangle: 4
Check for breakage: 3
Verify first: 7
For information: 0
Open questions: 2
Leading set: 2 items.
Since the last run: 0 resolved, 16 open, 0 new, 0 unknown.
events.jsonl lines: 8
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 1 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
Run 1 to 7. 0 resolved, 0 new.
Run 7 to 8. 0 resolved, 0 new.
=== S6 control: fix two SPG-PARAMS findings, one of them disputed ===
$ audit --out s6-run1   (exit 2)
$ import s6-run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ judge 4 dispute
Your judgment was saved.
$ fix: one parameter in m1.js and m2.js
$ audit --out s6-run2   (exit 2)
$ import s6-run2
Imported run 3.
Untangle: 2
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 1 items.
Since the last run: 2 resolved, 13 open, 0 new, 0 unknown.
Changed: QUAL-DEAD-CODE · m1.js · join1
Changed: QUAL-DEAD-CODE · m2.js · join2
Resolved: SPG-PARAMS · m1.js · join1
Resolved: SPG-PARAMS · m2.js · join2
events.jsonl lines: 3
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 2 open, 1 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 1. Level: 1.
Run 1 to 3. 1 resolved, 0 new.
=== S7 fix one intent finding ===
$ audit --out s7-run1   (exit 2)
$ import s7-run1
Imported run 1.
Untangle: 4
Check for breakage: 3
Verify first: 8
For information: 0
Open questions: 2
Leading set: 2 items.
events.jsonl lines: 1
$ status
Intent alignment: 25%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
A second run is needed.
$ fix: remove the fetch call in n.js
$ audit --out s7-run2   (exit 2)
$ import s7-run2
Imported run 2.
Untangle: 4
Check for breakage: 2
Verify first: 8
For information: 0
Open questions: 1
Leading set: 2 items.
Since the last run: 0 resolved, 15 open, 0 new, 2 unknown.
Unknown: INTENT-FAIL · intent.md · 
Unknown: SPG-CYCLE-CALL ·  · 
events.jsonl lines: 2
$ status
Intent alignment: 50%
The tool could not decide 0 of 4 statements. You disputed 0 items.
SPAGHETTI CODE: 4 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
POTENTIAL BUG: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
QUALITY, confirmed by you: 0 open, 0 resolved. Unknown: 0. The tool cannot tell for unknown items.
Points: 0. Level: 1.
Gap: The tool cannot tell for one or more earlier items.
```

## 6. Remedy shapes, priced

No shape is recommended. Line counts are PREDICTIONS of changed lines.

The play checks are the 27 tests in `src/play/checks.ts`. Those that read the lines or figures below:

| Test | Reads |
| --- | --- |
| T5 R9 | `metrics().quality[0].resolved` for a disputed finding |
| T5 R14, R15, R16 | Health entry count, resolved and new values, comparable flag and reason |
| T9 | `metrics()` equality across modes |
| T11 (skipped without proof inputs) | the SPAGHETTI CODE, POTENTIAL BUG and QUALITY class lines |
| T13 | `/Imported run/` |
| T14 | "The tool version changed" (a Health gap line) |

No test reads the "You disputed" lines, the "Since the last run" line or the "Item N" header.

### 6.1 Dispute count

| Shape | Files and lines | Size | Play checks | Harder to show later |
| --- | --- | --- | --- | --- |
| A. One shared source: one function returns findings disputed (all, and by rule) and statements excluded; the status line prints the findings total | `progress.ts:128-134`, `cli.ts:102`, `campaign.ts:93-95` | 10 to 14 | No test changes expected | How many statements left the alignment figure, unless the line also prints it |
| B. Labels only: status "intent statements", item "findings of this rule in the newest run" | `cli.ts:102`, `campaign.ts:95` | 2 | No test changes expected | Nothing. The status screen still has no total of disputed findings |
| C. Mix: status prints both figures, each named; item line gets a label | `progress.ts` near 134, `cli.ts:102`, `campaign.ts:95` | 3 to 5 | No test changes expected | Nothing |

### 6.2 Resolved count

| Shape | Files and lines | Size | Play checks | Harder to show later |
| --- | --- | --- | --- | --- |
| A. One shared source: one per-pair list of resolved findings, by class, without disputed ones; the import line and Health read it; class lines sum it | `progress.ts:57, 89-93, 122, 137`, `cli.ts:93, 106, 109` | 15 to 25 | R15 and R9 are expected to hold on their fixtures. R15 names "decided spaghetti and bugs": a wider Health changes rule R15 of `GAMIFIED-DESIGN.md:248` | The narrow Health trend that leaves out QUALITY. A sum of pairs also differs from "resolved and not reported since" unless returns are subtracted |
| B. Labels only: each line names its pair, its classes and whether it includes disputes | `cli.ts:93, 104-106, 109` | 4 to 6 | T11 expects "QUALITY, confirmed by you: 0 open, 0 resolved". A new label changes that skipped test | Nothing. The three figures stay different |
| C. Mix: labels on the import and Health lines; a confirmation filter (or a new label) on the QUALITY resolved figure | B, plus `progress.ts:122, 137` for the filter | 6 to 9 | R9 holds. T11 reads 0, expected to hold | With the filter: unconfirmed QUALITY fixes leave the status screen |

A filter on confirmation cannot read `p.calls`: a resolved finding is not in the newest run, so it has no entry there. The filter needs the track's `confirmedAt` (`progress.ts:53`).

### 6.3 Run number

The announcement and the Health lines share one number. A change to `cli.ts:30` alone makes them disagree. The stored `seq` and `runSeq` must not change: `readEvents` and `judge` depend on them.

| Shape | Files and lines | Size | Play checks | Harder to show later |
| --- | --- | --- | --- | --- |
| Announce the count of imported runs | `cli.ts:30`, `progress.ts:91` (ordinals from `history`) | 2 to 4 | T13 holds. No test reads the numbers | The event line number. The Health field names `fromRunSeq` and `toRunSeq` then need new names |
| Announce the folder name | `cli.ts:30, 109`, `progress.ts:57, 91` | 4 to 6 | T13 holds if the words "Imported run" stay | The order of runs. Two runs can have the same folder name, for example when `--out` is used again |
| Both, for example "Imported run 2 (folder s5-run2)." | `cli.ts:30, 109`, `progress.ts:57, 91` | 5 to 8 | T13 holds | Longer lines |

## 7. Standing of the Item 1 note

PROVEN: the note has its own mechanism. It comes from the list order that `campaign()` rebuilds after each call (`campaign.ts:46-60`) and from `cli.ts:45`. It does not come from the dispute count, the resolved count or `seq`. A change from section 6 does not change it.

PROVEN: it is more than a label. `judge` acts on the number, so a number remembered from an earlier screen can judge a different finding (S3). READ: `prompt` and `show` take the number in the same way.

For scope: its code points are `campaign.ts:36-60` and `cli.ts:40-53`. Section 6 does not price it.

## 8. Questions for the owner

1. Dispute count: which shape, A, B or C (6.1)? (Ruled: see section 9.)
2. Resolved count: which shape, A, B or C (6.2)? (Ruled: see section 9.)
3. If shape A or C for the resolved count: does Health stay limited to SPAGHETTI CODE and POTENTIAL BUG (rule R15)? (Ruled: see section 9.)
4. QUALITY resolved figure: does it count confirmed findings only, or all resolved findings under a label without "confirmed by you"? (Ruled: see section 9.)
5. Run announcement: the count of imported runs, the folder name, or both? (Ruled: see section 9.)
6. Item number: does the serving note join the build for issue #47, or is it filed as its own defect? (Ruled: see section 9.)
7. The intent finding that cannot become Resolved (difference 4): is it filed as its own defect, added to this build, or left as it is? (Ruled: see section 9.)

## 9. Ruling record

Ruled by the owner on Dec 25, 2026, in the Slice R chat, on this probe's record. The remedy is the mixed shape, per fact, in one build.

Dispute count (question 1: shape C). The status line prints both figures, each named: the disputed findings in total, and the disputed intent statements. The item line names its fact: disputed findings of this rule in the newest run. Neither figure is dropped.

Resolved count (questions 2 and 3: shape A, with the R15 scope kept). One shared per-pair list of resolved findings feeds the import line and the class lines. Health keeps its rule R15 scope (SPAGHETTI CODE and POTENTIAL BUG only, per GAMIFIED-DESIGN.md), and its line names that scope, so the narrow figure no longer reads as the whole. Rule R15 itself does not change.

QUALITY resolved figure (question 4). The figure counts confirmed findings only, using the track's confirmedAt record (`progress.ts:53`), so the figure matches its "confirmed by you" label. A resolved finding that was never confirmed does not enter this figure; it still enters the import line's per-pair total.

Run announcement (question 5: both). The announcement gives the count of imported runs and the run folder name, in the form the build proves against play check T13. The stored `seq` and `runSeq` do not change; `readEvents` and `judge` depend on them.

Not in this build (questions 6 and 7). The item-number instability is its own issue, #51, sequenced after #48 and before #50: a number remembered from an earlier screen can judge a different finding, and no shape in section 6 touches its cause. The intent finding that cannot become Resolved is its own issue, #52; its sequence is not yet ruled.

Order of work. This ruling record merges with the probe document first. The build starter is then written, re-pinned to the probe merge. Issue #47 stays open until the build merges and the record checks out.
