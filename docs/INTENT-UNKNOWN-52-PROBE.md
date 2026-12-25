# Probe: a fixed intent finding reads Unknown (issue #52)

Status: OPEN. The owner rules the questions in section 6. This document recommends no remedy. It changes no code and it authorizes no build.

Pin: `main` at `44c478b36d4f7426330c0f3a20b6c8bf7b1b4748`. Tool version 0.21.0. Probed Dec 25, 2026 on macOS 27.2.1 with Node v24.15.0.

A PROVEN line states what the built tool did in a scripted session. A READ line states what the code says. No session exercised it. An ASSUMPTION line states an expected effect that was not measured.

## 1. The mechanism at the pin

### The walk

The session is a1. The fixture statement is `NFR-01: The tool shall make no network calls.` The first audit reports FAIL because `n.js` calls `fetch`. The user confirms the finding. The user removes the call. The second audit reports PASS. The finding reads Unknown.

| Step | File and line | What occurs |
| --- | --- | --- |
| 1 | `src/checkers/intent.ts:10-11` | A PASS statement makes no finding. The second run holds no NFR-01 item. |
| 2 | `src/play/import.ts:50-53` | The first run's item has the match key `[rule, source file, statement text]`. |
| 3 | `src/play/import.ts:78, 101` | `intentKey` and each verdict key are the hash of source file and text. |
| 4 | `src/play/cli.ts:27` | `deletedFiles` holds only old item files that are not on disk. `intent.md` is on disk. |
| 5 | `src/play/progress.ts:19-24` | The differences list is empty. |
| 6 | `progress.ts:28-32` | No item of the new run has the same key. The old item is pending, state Unknown. |
| 7 | `progress.ts:35-36` | No unused item has the same rule, file and scope. |
| 8 | `progress.ts:37-38` | No moved match. |
| 9 | `progress.ts:39` | The list is empty. The item continues. |
| 10 | `progress.ts:40` | **STOP.** `intent.md` is not in `filesRead`, not failed and not deleted. `filesRead` holds source files only. |
| 11 | `progress.ts:41-46` | Not reached. Line 42 would find PASS for the old key. |
| 12 | `progress.ts:90, 96-106` | `pairResolved` does not hold the item. No points are paid. The item goes to `unknown`. |

The status line already reads the fix: alignment goes from 25% to 50%. Only the finding's standing is wrong.

### The candidate causes

| Cause | Verdict | Evidence |
| --- | --- | --- |
| (i) The key changes on a text edit, so line 42 finds no PASS. | Not the cause in the #47 shape. A second stop in forms (b) and (c). | a1 does not edit the text. In b1, b3, b4, c1 and c2 the old key is absent, but line 40 stops the item first. Variant C (line 40 removed) still reads Unknown in b1. |
| (ii) The differences list is not empty, so line 39 stops the item. | Not the cause in the #47 shape. Deciding in a2, a4, a5 and c3. | a2 and a5: "The dependency state changed." a4: "The intent file list changed." c3: "The collector states changed." |
| (iii) The intent file is not in `filesRead`, so line 40 stops the item. | **PROVEN.** Deciding in a1, a6, b1, b3, b4, c1, c2 and f1. | Variant C makes a1 read Resolved. |
| (iv) The stated cause of the #47 probe. | Not a fourth mechanism. It is (iii). | The `session.sh` of `docs/DISPLAY-47-PROBE.md` section 5 was run again at this pin. S7 reads "0 resolved, 15 open, 0 new, 2 unknown". The only guard that is true for the intent item is line 40. |
| (v) Lines 35-36 pair the old item with a different intent finding. | **PROVEN.** Found by this probe. | a3: NFR-01 is fixed and a new failing statement is added. The old item reads Changed. The new finding is not counted as new. |

### Differences from the brief

1. `progress.ts` has 151 lines at the pin. The brief states 152.
2. `compare()` starts at line 17. The differences list is at lines 19-24. Resolved is set at line 46. The brief states 18, 20-25 and 47. The guards and their order agree with the brief. The brief states that line numbers are orientation.
3. `compute()` is at lines 61-127. The brief's range 90-127 is its second part.
4. The brief does not name lines 35-36 as a cause. This probe adds it as candidate (v).

Gate 0 passed: origin, HEAD, clean tree, absent branch, `npm ci` (2 vulnerabilities reported: 1 low, 1 critical), `npm run build`, the suite (111 tests, 110 passed, 0 failed, 1 skipped), and the three audits (section 4). The AugmentrART checkout exists at `~/Code/augmentrart`. The My Own Making checkout exists at `~/Code/my-own-making-release-merge`. jscpd, opengrep and scip-typescript are absent. Each audit exits 2.

## 2. The fix forms

Each session has its own fixture repository and its own `SLOPRES_PLAY_HOME`. Each confirms the finding first, except f1, which disputes it. The #47 session's form is **a1** (form (a)).

| Session | Form | Change before the second audit | State at the pin | Deciding guard |
| --- | --- | --- | --- | --- |
| a1 | (a) | Remove the `fetch` call. The #47 shape. | Unknown | L40 |
| a2 | (a) | Add the WASM packages for NFR-04. | Unknown | L39 |
| a3 | (a) | a1 and a new failing statement. | Changed | L35-36 |
| a4 | (a) | a1 and a second intent file. | Unknown | L39 |
| a5 | (a) | a1 and one unrelated dependency. | Unknown | L39 |
| a6 | (a) | `const send = globalThis.fetch;` (call not removed). | Unknown | L40 |
| b1 | (b) | Edit the text and remove the call. | Unknown | L40 (then L42: no key) |
| b2 | (b) | Edit the text only. The check still fails. | Changed | L35-36 |
| b3 | (b) | New text "no network calls and no file writes". Remove `fetch`. Add `writeFileSync`. | Unknown | L40 (then L42) |
| b4 | (b) | Replace NFR-01 with an unlabelled, weaker sentence. | Unknown | L40 (then L42) |
| c1 | (c) | Remove the statement only. | Unknown | L40 (then L42) |
| c2 | (c) | Remove the statement and the call. | Unknown | L40 (then L42) |
| c3 | (c) | Delete the intent file. | Unknown | L39 |
| f1 | (a) | a1, but the finding is disputed. | Unknown | L40 |
| k1 | control | No change. | Open | exact match |
| k2 | control | Unrelated code line. | Open | exact match |

All rows are PROVEN. In b3 the second run reports NFR-01 PASS, although the new text is not met. The check is selected by the ID. It reads the code, not the text (`intent.ts:109-113`).

In this repository, the checks that are registered for `SRS.md` hold a fingerprint of the text. An edited statement gets INDETERMINATE (`intent-checks.ts:204`). That protection does not apply to checks that are selected by ID only, and it does not apply to other repositories. READ.

### Reproduction

Clone the repository, check out the pin, then run `npm ci` and `npm run build`. Put the three files below in one folder. Run:

```bash
bash sessions.sh <built-clone> <new-work-folder>
```

For a variant of section 3, run `python3 patch.py <built-clone> ACE`, then `npm run build`, then the sessions. Restore with `git checkout -- src`. For a mixed run (first import by the pin build), set `PIN1` to a copy of the pin build that holds `dist/`, `package.json`, `templates/`, `src/play/resources.json` and `node_modules`.

`sessions.sh`

```bash
#!/bin/bash
# usage: bash sessions.sh <built clone> <new work folder> [scenario ...]
set -u
T=$(cd "$1" && pwd); mkdir -p "$2"; W=$(cd "$2" && pwd); shift 2
L=$(cd "$(dirname "$0")" && pwd); PLAY="$T/dist/play/cli.js"
ALL="a1 a2 a3 a4 a5 b1 b2 b3 b4 c1 c2 k1 k2 a6 c3 f1"
slop() { SLOPRES_PLAY_HOME="$W/home-$S" node "$PLAY" "$@"; }
first() { SLOPRES_PLAY_HOME="$W/home-$S" node "${PIN1:-$T}/dist/play/cli.js" "$@"; }
st() { echo "- FR-IF-01: The tool shall give a command named audit."
  echo "- NFR-01: The tool shall make no network calls."
  [ "${1:-}" = no04 ] || echo "- NFR-04: The tool shall use WASM grammars."
  echo "- FR-INT-02: Each statement shall have an ID."; }
intent() { { echo "# Intent"; echo; cat; } > intent.md; }
nofetch() { printf 'export function load(url) {\n  return url;\n}\n' > n.js; }
audit() { node "$T/dist/cli.js" audit --repo "$R" --intent "${2:-intent.md}" --out "$W/$S-$1" >/dev/null 2>&1; echo "  audit $1 exit $?"; }
num() { local i=1 s; while s=$(slop show $i 2>/dev/null); do echo "$s" | grep -q -- "$1" && { echo $i; return; }; i=$((i+1)); done; }
for S in ${@:-$ALL}; do
  R="$W/$S"; mkdir -p "$R"; cd "$R" || exit 1
  if [ $S = a3 ]; then st no04 | intent; else st | intent; fi
  printf '{\n  "name": "probe-fixture",\n  "private": true\n}\n' > package.json
  printf 'export function load(url) {\n  return fetch(url);\n}\n' > n.js
  git init -q . && git add intent.md package.json n.js && git -c user.name=probe -c user.email=probe@localhost commit -qm fixture
  SID=NFR-01; [ $S = a2 ] && SID=NFR-04
  IFILES=intent.md
  echo "=== $S ==="
  audit run1; first import "$W/$S-run1" >/dev/null
  n=$(num "> .*$SID:"); CALL=confirm; [ $S = f1 ] && CALL=dispute; first judge "$n" $CALL --reason probe >/dev/null && echo "  $CALL $SID (item $n)"
  case $S in
    a1) nofetch ;;
    a2) printf '{\n  "name": "probe-fixture",\n  "private": true,\n  "dependencies": {"web-tree-sitter": "0.20.8", "tree-sitter-wasms": "0.1.12"}\n}\n' > package.json ;;
    a3) nofetch; st | intent ;;
    a4) nofetch; printf '# More\n\n- NFR-09: The tool should be kind.\n' > more.md; IFILES=intent.md,more.md ;;
    a5) nofetch; printf '{\n  "name": "probe-fixture",\n  "private": true,\n  "dependencies": {"left-pad": "1.3.0"}\n}\n' > package.json ;;
    b1) nofetch; st | sed 's/no network calls\./no network requests./' | intent ;;
    b2) st | sed 's/no network calls\./no network requests./' | intent ;;
    b3) nofetch; printf 'import { writeFileSync } from "node:fs";\nexport function keep(x) {\n  writeFileSync("x", x);\n}\n' > w.js; st | sed 's/no network calls\./no network calls and no file writes./' | intent ;;
    b4) st | sed 's/^- NFR-01: .*/- The tool should avoid needless network calls./' | intent ;;
    c1) st | grep -v 'NFR-01' | intent ;;
    c2) nofetch; st | grep -v 'NFR-01' | intent ;;
    a6) printf 'export function load(url) {\n  const send = globalThis.fetch;\n  return send(url);\n}\n' > n.js ;;
    c3) rm intent.md ;;
    f1) nofetch ;;
    k1) : ;;
    k2) echo 'export const extra = 1;' >> n.js ;;
  esac
  audit run2 $IFILES; slop import "$W/$S-run2" | grep -E "^(Since the last|Unknown: INTENT|Resolved: INTENT|Changed: INTENT|Moved: INTENT|Removed: INTENT|New: INTENT)" | sed 's/^/  /'
  node -e 'const g=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log("  run2 verdicts: "+g.statements.map(s=>s.id+"="+s.verdict).join(" "))' "$W/$S-run2/gap-table.json"
  slop status | grep -E "^(Intent alignment|Points|Gap:|Run |The tool could not)" | sed 's/^/  /'
  node "$L/trace.mjs" "$T" "$(ls "$W/home-$S"/*/events.jsonl)" $SID
done
```

`trace.mjs` (its guard list evaluates the pin's guards only)

```js
// usage: node trace.mjs <built clone> <events.jsonl> <statement id>
import { readFileSync } from "node:fs";
const [clone, file, sid] = process.argv.slice(2);
const { compare, compute } = await import(clone + "/dist/play/progress.js");
const { id } = await import(clone + "/dist/play/types.js");
const events = readFileSync(file, "utf8").trim().split("\n").map(JSON.parse);
const [a, b] = events.filter(e => e.type === "run-imported");
const old = a.items.find(i => i.message.includes(": " + sid + ":"));
const d = compare(a, b);
const state = d.states.find(s => id(s.item) === id(old)).state;
const used = new Set();
for (const o of a.items) { const n = b.items.findIndex((x, j) => !used.has(j) && id(x) === id(o)); if (n >= 0) used.add(n); }
const exact = b.items.some(x => id(x) === id(old));
const guards = [];
if (!exact) {
  if (b.items.some((x, j) => !used.has(j) && x.ruleId === old.ruleId && x.file === old.file && x.scope === old.scope)) guards.push("L35-36 same rule/file/scope");
  if (d.reason && !d.reason.startsWith("The tool cannot")) guards.push("L39 differences: " + d.reason);
  if (old.file && (b.failedFiles.includes(old.file) || (!b.filesRead.includes(old.file) && !b.deletedFiles?.includes(old.file)))) guards.push("L40 file not read");
  const v = b.intentVerdicts.find(v => v.key === old.intentKey)?.verdict;
  if (v !== "PASS") guards.push("L42 verdict for old key: " + (v ?? "no such key"));
}
const p = compute(events);
console.log(`  old item ${old.ruleId}: state=${state}; exact match=${exact}; guards true=[${guards.join(" | ")}]`);
console.log(`  points=${p.points}; pairResolved intent=${p.pairResolved.filter(i => i.class === "INTENT GAP").length}; unknown intent=${p.unknown.filter(i => i.class === "INTENT GAP").length}`);
```

`patch.py`

```python
# usage: python3 patch.py <clone> <letters: A B N C D E>
import sys
clone, v = sys.argv[1], sys.argv[2]
def sub(f, old, new, n=1):
    p=f"{clone}/{f}"; s=open(p).read(); assert s.count(old)==n, (f,old,s.count(old)); open(p,"w").write(s.replace(old,new))
P="src/play/progress.ts"
if "A" in v:
    sub("src/play/import.ts","return s ? hash(JSON.stringify([s.sourceFile,s.text]))","return s ? hash(JSON.stringify([s.sourceFile,s.id]))")
    sub("src/play/import.ts","statements.map(s => ({key: hash(JSON.stringify([s.sourceFile,s.text]))","statements.map(s => ({key: hash(JSON.stringify([s.sourceFile,s.id]))")
if "E" in v:
    sub(P,"x.file === old.file && x.scope === old.scope);","x.file === old.file && x.scope === old.scope && (old.class !== \"INTENT GAP\" || x.intentKey === old.intentKey));")
    sub(P,"x.quote.trim() === old.quote.trim());","x.quote.trim() === old.quote.trim() && (old.class !== \"INTENT GAP\" || x.intentKey === old.intentKey));")
if "B" in v:
    sub(P,"if (differences.length) continue;","if (differences.length && old.class !== \"INTENT GAP\") continue;")
if "N" in v:
    sub(P,"if (differences.length) continue;","if (differences.some(t => old.class !== \"INTENT GAP\" || ![\"The dependency state changed.\",\"The intent file list changed.\"].includes(t))) continue;")
if "C" in v:
    sub(P,"if (old.file && (b.failedFiles","if (old.class !== \"INTENT GAP\" && old.file && (b.failedFiles")
if "D" in v:
    sub(P,"    if (old.class === \"INTENT GAP\" && b.intentVerdicts","    if (old.class === \"INTENT GAP\" && !b.intentVerdicts.some(v => v.key === old.intentKey)) { entry.state = \"Removed\" as State; continue; }\n    if (old.class === \"INTENT GAP\" && b.intentVerdicts")
```

## 3. The remedy shapes, priced

The "Alone" column is PROVEN for (a), (b), N and (c). It is READ for (d) and (e), because line 40 stops the item before their effect.

All line counts are estimates. A measured count is the size of the scratch patch. A build also needs checks and messages. Shapes are letters so that they can be combined.

| Shape | Change | Source lines and files (estimate) | Alone, it fixes |
| --- | --- | --- | --- |
| (a) Stable identity | `intentKey` and verdict keys use source file and statement ID, not text. The ID is the one that `import.ts:51` already matches. | 2 changed in `import.ts` (measured). About 5 more to keep old keys (see section 4). | Nothing. |
| (b) Line 39 | Intent items ignore the differences list. Narrow form N: ignore only the dependency state and the intent file list. | 1 changed in `progress.ts` (measured, both forms). | Nothing. |
| (c) Line 40 | Intent items do not need their file in `filesRead`. This is the #47 cause in its own terms. A narrower form requires the file in the new run's `intentFiles` (ASSUMPTION, about 2 lines). | 1 changed in `progress.ts` (measured). | a1. |
| (d) Named state | An intent item whose key is absent reads Removed. It needs (c). | About 4: `progress.ts` 2, `types.ts` 1, the import count line in `play/cli.ts` 1. | Nothing. |
| (e) Pairing | Lines 35-38 pair intent items only when `intentKey` is equal. This probe adds it for cause (v). | 2 changed in `progress.ts` (measured). | Nothing. |

### The false-Resolved risk of each shape

A false Resolved pays 4 points and closes a finding that the player did not fix.

| Shape | Concrete case | Would it mark Resolved? |
| --- | --- | --- |
| (c) | a6: the call goes through an alias. The text check finds no `fetch(`. | Yes. PROVEN. The cause is a weak check. Today line 40 hides it. |
| (c) | A statement is removed or edited (c1, b1). | No. Line 42 finds no key. PROVEN. |
| (a) with (c) | b3: the text is made stricter. The code meets the old text only. | **Yes. PROVEN.** The new statement is not met. |
| (a) with (c) | b4: the statement is replaced by an easier one without the ID. | No. The ID is absent. PROVEN. |
| (a) with (c) | An easier statement keeps the ID NFR-01 and the code is not changed. | No. The NFR-01 check still fails. b2 shows the same form. |
| (a) | Unlabelled statements get IDs by order (`registry.ts:78`). A removed line renumbers the later ones. | No today. No check is selected by an `INT-` ID. READ. A later check of that kind would make this risk real. |
| (b) full | The tool version changes and a check becomes weaker. The statement and the code are unchanged. | Yes, with (c). ASSUMPTION. N does not have this risk, because the version still blocks. |
| (b) N | The user names a different intent file list. | No for text keys: the same file and text must pass. ASSUMPTION. |
| (d) | It never marks Resolved. But with text keys, it reads Removed for an edited statement that still exists. | Not a false Resolved. A false report. PROVEN (ACDE replay of b1, b2). |
| (e) | It never marks Resolved by itself. It lets line 42 run for a3. | The same risk as the shape that runs line 42. |

## 4. The effect of each shape

### Session results per variant

Twelve scratch variants were built, measured and restored. `*` marks a pair that paid the 4 Resolved points. f1 reads Resolved in variants with (c), but it pays nothing and it is not in the resolved count, because it is disputed.

| Session | pin | A | C | B | N | AC | BC | NC | CE | ACE | BCE | ACD | ACDE |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a1 | Unk | Unk | Res* | Unk | Unk | Res* | Res* | Res* | Res* | Res* | Res* | Res* | Res* |
| a2 | Unk | Unk | Unk | Unk | Unk | Unk | Res* | Res* | Unk | Unk | Res* | Unk | Unk |
| a3 | Chg | Chg | Chg | Chg | Chg | Chg | Chg | Chg | Res* | Res* | Res* | Chg | Res* |
| a4 | Unk | Unk | Unk | Unk | Unk | Unk | Res* | Res* | Unk | Unk | Res* | Unk | Unk |
| a5 | Unk | Unk | Unk | Unk | Unk | Unk | Res* | Res* | Unk | Unk | Res* | Unk | Unk |
| a6 | Unk | Unk | Res* | Unk | Unk | Res* | Res* | Res* | Res* | Res* | Res* | Res* | Res* |
| b1 | Unk | Unk | Unk | Unk | Unk | Res* | Unk | Unk | Unk | Res* | Unk | Res* | Res* |
| b2 | Chg | Chg | Chg | Chg | Chg | Chg | Chg | Chg | Unk | Chg | Unk | Chg | Chg |
| b3 | Unk | Unk | Unk | Unk | Unk | Res* | Unk | Unk | Unk | Res* | Unk | Res* | Res* |
| b4 | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Rem | Rem |
| c1 | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Rem | Rem |
| c2 | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Rem | Rem |
| c3 | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk | Unk |
| f1 | Unk | Unk | Res | Unk | Unk | Res | Res | Res | Res | Res | Res | Res | Res |
| k1 | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open |
| k2 | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open | Open |

Res is Resolved. Unk is Unknown. Chg is Changed. Rem is Removed. All cells are PROVEN. N is the narrow form of (b).

The suite read 110 passed, 0 failed, 1 skipped in every variant. No current check covers the standing of an intent finding.

### Health lines and points

- Health counts only SPAGHETTI CODE and POTENTIAL BUG (`progress.ts:91`). No shape changes a Health count for an intent item. PROVEN (a1, b1 under ACE: "0 resolved").
- A Health line is comparable only when the differences list is empty and no decided item is Unknown. A fix of this finding can turn a "Gap:" line into a comparable line. READ.
- Under (b), points are paid while Health still prints "Gap: The dependency state changed." PROVEN (a2 under BC).
- A Resolved intent finding pays the INTENT GAP weight of 4 (`progress.ts:6, 101-102`). It pays only after a confirm judgment, and only once. PROVEN for the confirm case.

### Disputed statements in `metrics()`

`metrics()` removes disputed statements from the verdicts by `intentKey` (`progress.ts:139-140`). Under (a) both sides use the new key in one run. A dispute still moves to a later run only on an exact match, and the match key still uses the text. No shape changes this. READ. f1 under each variant with (c) shows 0 resolved and no points. PROVEN.

### The sample audit

Each variant ran two plain audits and one sample audit of this repository. All 84 verdicts agreed with the baseline in all 12 variants. PROVEN.

The invocations were:

```bash
node dist/cli.js audit --repo <clone> --intent SRS.md --out <folder A>
```

```bash
node dist/cli.js audit --repo <clone> --intent SRS.md --out <folder B>
```

```bash
node dist/cli.js audit --repo <clone> --intent SRS.md --out <folder C> --verification-runs <folder A>,<folder B>
```

The pin baseline: plain 40 PASS, 11 FAIL, 33 INDETERMINATE; sample 43 PASS, 11 FAIL, 30 INDETERMINATE. The two plain runs agreed. A statement that is not in these lists is PASS.

- FAIL, plain and sample: FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-EXT-01, FR-PLY-06, FR-PSE-05, FR-QUAL-02, FR-SPG-04, FR-SPG-05, NFR-05.
- INDETERMINATE, plain and sample: ACC-01, ACC-02, ACC-03, ACC-04, FR-APL-01, FR-APL-02, FR-APL-03, FR-ARC-01, FR-ARC-02, FR-DOC-01, FR-EXT-04, FR-IF-04, FR-INT-06, FR-INT-07, FR-INT-08, FR-MD-01, FR-MD-02, FR-PSE-06, FR-QUAL-01, FR-REP-07, FR-REP-10, FR-REP-11, FR-SPG-07, FR-SPG-08, INT-004, INT-005, INT-007, KILL-01, NFR-03, NFR-06.
- INDETERMINATE in plain, PASS in sample: FR-REP-06, FR-REP-08, FR-REP-09.

### Old saved state

The play state is computed again from the event log on each command. So a change in `compare()` also changes pairs that were imported before the change.

| Variant | Replay of events that the pin saved | Mixed: run 1 saved by the pin, run 2 by the variant |
| --- | --- | --- |
| C | a1 reads Resolved and pays 4 points, with no new import. PROVEN. | Same as a new state. PROVEN. |
| BC | a1 and a2 read Resolved and pay. PROVEN. | ASSUMPTION: same as a new state. |
| ACE | a1 and a3 read Resolved and pay. PROVEN. | **a1 reads Unknown.** The key form changed between the two runs. PROVEN. |
| ACDE | a1 and a3 pay. Old edited statements (b1, b2) read Removed. PROVEN. | **a1, a3, b1, b2 and c1 all read Removed.** The fixed statement a1 still exists. PROVEN. |

A remedy with (a) must keep the old text key, or must read it for old events. ASSUMPTION: about 5 lines.

READ: `cli.ts:310` holds the tool version. A build that raises it makes line 39 stop the first pair across the upgrade (all variants except full (b)). The mixed sessions did not raise the version.

## 5. The proof session that a build would carry

Each session uses a scratch `SLOPRES_PLAY_HOME`. The pass lines are fixed before the build. The base is `sessions.sh` in section 2.

| Session | Pass line |
| --- | --- |
| a1 (form (a)) | After the second import the finding reads Resolved. The import line reads "1 resolved". A confirmed finding pays 4 points one time. |
| a2, a4, a5 | As the ruling on question 4 states: Resolved, or Unknown with the reason on the "Gap:" line. |
| a3 | The old finding reads Resolved. The new failing statement reads New. |
| b1, b3 (form (b)) | As the ruling on question 2 states. See the options below. |
| b2 | The finding stays open. No points. |
| c1, c2 (form (c)) | As the ruling on question 3 states. |
| c3 | Never Resolved and never Removed. The reason names the collector. |
| k1, k2 | The unchanged failing statement reads Open. Its judgment stays. No points. |
| f1 | A disputed finding pays nothing and is not in the resolved count. |
| Old state | A state saved by the current build loads. A fixed finding is never reported Removed when its statement exists. |

Options for form (b):

| Option | b1 reads | b3 reads | Consequence |
| --- | --- | --- | --- |
| B1: an edit is the same finding (shape (a)) | Resolved | Resolved | Pays for b3, where the new text is not met. |
| B2: an edit is a new statement (today's text key) | Unknown, or Removed with (d) | the same | No false Resolved. An honest edit gets no credit. "Removed" is wrong wording for an edit. |
| B3: identity by ID, and a changed text reads Changed, with no points. ASSUMPTION, about 3 more lines. | Changed | Changed | No false Resolved. It tells the truth: the statement changed. |

Checks that the build would add to `src/play/checks.ts`:

1. A fixed statement in a `.md` intent file reads Resolved (a1).
2. An intent file that is deleted or unreadable gives no Resolved and no Removed (c3).
3. An edited statement and a removed statement give the ruled states (b1, c1).
4. A new failing statement does not take the place of a fixed one (a3).
5. An unchanged failing statement stays Open (k1).
6. A saved state with text keys gives no false state after the change (mixed run).

No current check must change. The registered check `resolvedCases` (`intent-checks.ts:139-158`) uses items that are not intent items.

## 6. Questions for the owner

1. Which shape do you choose? The smallest set that fixes the #47 case is (c). The set that also fixes a3 is (c) with (e). (Ruled: see section 7.)
2. Does an edited statement count as a fix of the old finding, or as a new statement with a new finding? Options B1, B2 and B3 are in section 5. (Ruled: see section 7.)
3. Does a removed statement read Resolved, the named state Removed, or Unknown as today? (Ruled: see section 7.)
4. Must line 39 still block an intent Resolved when the intent file list changed? The same question applies to the dependency state (a2, a5). (Ruled: see section 7.)
5. May a new FAIL in the same intent file take the place of a fixed statement (lines 35-36)? Shape (e) stops this. (Ruled: see section 7.)
6. Old saved state: is one Unknown pair after the upgrade acceptable, or must the build keep the old keys? (Ruled: see section 7.)
7. a6 shows that a weak check can pass. With shape (c) this pays points. Do you accept this, or do you want a separate issue for the NFR-01 check? (Ruled: see section 7.)

## 7. Ruling record

The owner ruled the #52 remedy on Dec 25, 2026, as Muse recommended from this probe. The ruling is posted on issue #52 by Muse as comment 8076623401. One build, version 0.22.0.

- Question 1: the full set. (c) Line 40 no longer stops intent items. (e) The pairing pairs intent items only on an equal `intentKey`. (b) in its narrow form N: for intent items, line 39 ignores the dependency-state and intent-file-list differences only. (a) Stable identity by source file and statement ID, with the B3 reading. (d) A removed statement reads Removed.
- Question 2: B3. An edited statement is the same statement by its ID, and a changed text reads Changed, with no points. It is not a fix of the old finding and not a new finding.
- Question 3: a removed statement reads Removed (shape (d)). With identity by ID, an edited statement is never absent, so Removed cannot fire on an edit.
- Question 4: the narrow form only. The tool version and every other difference still block an intent Resolved.
- Question 5: no. Shape (e) stops a new FAIL from taking a fixed statement's place. The fixed item reads Resolved; the new statement reads New.
- Question 6: the build keeps the old text keys readable for old events (dual read, about 5 lines by this probe's estimate). No saved state gives a false report after the upgrade; in particular, a fixed statement never reads Removed when its statement exists.
- Question 7: accepted for this build, and filed apart as issue #56. The NFR-01 alias case is a checker defect; the audit verdict itself is PASS there, and the play layer reports the audit's verdict faithfully.

On the record: the version rise to 0.22.0 itself makes line 39 block the first pair across the upgrade, for every item, as upgrades do today. After that pair, intent items resolve under the new rules.

Order of work: this record, then the probe merge, then the build, then the build merge. Muse posts the record on #52 and closes it after verifying the build merge.
