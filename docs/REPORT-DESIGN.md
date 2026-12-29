# Design: licence report fingerprints, delta, summaries and score

Status: DESIGN ONLY. Nothing here is a build go. No code, test, README or SRS line changes with this document. Answers to the choices in section 7 are rulings to record here. They are never an implementation go. Implementation waits for its own later lane. Date: Dec 28, 2026. Read at `main` `7af2823691a04eb034a017c193c3321250f64c3d`, tool version 0.27.0, rules version "3".

This document extends `docs/LICENCE-DESIGN.md`. It changes one limit that the record accepted. Section 1.4 names the change and puts it to the owner.

## 0. Rulings, assumptions and baseline

### Rulings on the record

- Wording (owner, Dec 28, 2026): plain English is the standard at every depth. Only the terms rise. The sentence shape does not change.
- Beginner uses no unexplained term. Medium allows more complex terms, each explained in plain words. Advanced allows the most complex terms, still explained in a reasonably plain manner.
- Score shape (owner): a computed clear rate, a pass mark fixed in the rules data, badge levels, a concerns section called "What needs your eye", and points from a fixed table.
- Boundary (owner): play joins the report only where it supports plain English and interaction. Points stay a quiet tally. No licence answer gates points, clearing or Resolved states in play.

### Facts from the code and from one run at the pin

- `licence.json` parts hold `kind`, `name`, `path`, `version`, `dev`, `foundIn`, `declaredLicenceId`, `licenceId`, `chosen`, `file`, `line`, `answer`, `conditions` and `reason` (`src/collectors/licence.ts`). No field identifies a part across runs.
- `node:crypto` SHA-256 is already used by `hash` in `src/play/progress.ts`. No new dependency is needed.
- A source file can give two notice parts with the same `kind`, `name` and `path`.
- The path of an installed Python package holds its version. A Python package that is not installed has a different path.
- `compare()` returns "The tool version changed." for any new tool version. That stops Resolved for code findings for one run pair.
- The fallback record for a failed licence reading in `src/cli.ts` writes `rulesVersion: "3"` as a literal. A later rules version must change that line.
- The built screen lists every part. Section 7.1 of the licence design says it lists only Unclear and Not allowed parts. This design leaves the built screen as it is.
- One run of `slopres licence --own-code yes` on an installed copy at the pin gave: total Unclear, decided by `fast-uri` 3.1.9. It listed 105 parts: 1 root (own code, not judged), 1 bundled, 99 runtime packages and 4 development packages. `notRead[]` was empty.

## 1. Fingerprint

### 1.1 What it is for

The fingerprint matches one part across two runs, in the sense of SARIF `partialFingerprints`. It answers one question: is this the same part as before?

It is **not**:

- a sign that the part or its licence text did not change;
- proof of where code came from;
- a check that a package is the package that its name says;
- an identity across two different repositories;
- a security or integrity value.

### 1.2 Inputs and method

| Input | Value |
| --- | --- |
| `kind` | `root`, `bundled` or `dependency` |
| `place` | Root: `.`. Bundled: the part path. JavaScript package: the part path, which is its lock key under the project folder. Python package: the project folder, then `/`, then the normalised name, installed or not. |
| `name` | The part name as stored |
| `ordinal` | 1 for the first part with the same `kind`, `place` and `name`, then 2, 3, in evidence line order |

Method: SHA-256 of the UTF-8 bytes of `JSON.stringify([kind, place, name, ordinal])`, written as 64 hex characters. The field is:

```json
"partialFingerprints": { "licencePart/v1": "<64 hex characters>" }
```

All inputs are relative to the repo. The collector computes the value, because only it knows the project folder of a Python package. A change to the inputs or the method gets a new key, `licencePart/v2`.

### 1.3 Stability

| Change | Fingerprint | State in section 2 |
| --- | --- | --- |
| The same repo at another folder on disk | Same | No effect |
| Lines move inside a source file | Same | Unchanged |
| Code changes outside a notice | Same | Unchanged |
| A package gets a new version | Same | Changed |
| A package is installed after a run that did not find it | Same | Changed |
| A licence file is edited | Same | Changed |
| A package moves between runtime and development | Same | Changed |
| The rules give a new answer | Same | Changed |
| A JavaScript package moves to another `node_modules` level | New | Gone and new |
| A folder or source file is renamed or moved | New | Gone and new |
| A package is renamed | New | Gone and new |
| A notice that sits in several files loses its first file | New | Gone and new |

One blind spot: a second notice added above the first in one file shifts the ordinals. Both parts can then read as changed.

### 1.4 Proposed change to an accepted limit: evidence hashes

The licence design says that `licence.json` holds no hash of the evidence files. It accepted that limit for line 2 (section 12.1).

Owner ruling, Dec 28, 2026 (O1): add the evidence hash for licence texts, comment blocks and NOTICE files.

Without a hash, one change stays hidden. A licence file is replaced by another text that the tool also cannot match. The answer and the reason stay the same, so the part reads "unchanged".

The proposal adds one field to each part:

```json
"evidenceHash": "<64 hex characters, or null>"
```

- Input: every licence file, licence comment block and `NOTICE` file that the tool read for this part, sorted by path. Each entry is its relative path and its text. The text has line ends normalised.
- It does **not** hash lock files, `package.json` or `METADATA`. Their licence values are already in the part fields.
- It is `null` when no such text was read.
- It says that the text changed. It does not say what changed, and it is not proof of origin.

If the owner says no, the delta compares the other fields only, and the screen adds this line:

```text
The tool cannot see a change inside a licence file that gives the same answer.
```

## 2. Baseline and delta

### 2.1 The baseline is named, never found

A baseline is the `licence.json` content of one earlier run. The user names it:

```text
slopres audit --repo <path> --out <folder> --baseline <run folder or file>
slopres licence --repo <path> --baseline <run folder or file>
```

- A folder means its `licence.json` file. An audit run folder already holds one.
- A file means saved `licence.json` content. `slopres licence --json` prints that content, and the user saves it.
- `slopres licence` still writes no file.
- The tool never searches for an earlier run. A search would make the output depend on a state that nobody named.
- With no `--baseline`, this is a first run. No part gets a delta state and `licence.json` has no `baseline` key.

The tool checks the baseline before it writes anything. These cases stop the command with exit 2:

```text
The tool could not read the baseline: {path}.
Give a baseline that is not the output folder.
```

A baseline with no fingerprints, such as one from 0.27.0, gives no delta. The run continues and says:

```text
The baseline has no part fingerprints. The tool compared nothing.
```

The tool cannot check that a baseline came from the same repository. The user is responsible for that.

### 2.2 States

| Screen word | SARIF `baselineState` | Rule |
| --- | --- | --- |
| new | `new` | The fingerprint is not in the baseline |
| changed | `updated` | Same fingerprint, and a compared field differs |
| unchanged | `unchanged` | Same fingerprint, and no compared field differs |
| gone | `absent` | A baseline fingerprint is not in this run |

Compared fields: `version`, `dev`, `foundIn`, `declaredLicenceId`, `licenceId`, `chosen`, `file`, `answer`, `conditions`, `reason` and `evidenceHash`. `line` is not compared, so that moved lines do not read as changes.

**A gone part must be certain.** A part is not reported gone when this run could not read its path or a folder above it. It gets no state and goes to `unsure[]`. When a licence reading fails, no delta is made.

### 2.3 Where the delta is recorded

In `licence.json`. Each current part gets `baselineState`. Gone parts are **not** added to `parts[]`, because counts and totals read that list. They sit in one new key:

```json
"baseline": {
  "sha256": "<hash of the baseline licence.json bytes>",
  "toolVersion": "0.28.0",
  "rulesVersion": "3",
  "repoCommit": null,
  "ownCode": "yes",
  "counts": { "new": 0, "updated": 0, "unchanged": 105, "absent": 0 },
  "absent": [],
  "unsure": []
}
```

The record holds no baseline path. A moved copy of the same baseline gives the same bytes. An `absent` entry holds the fingerprint, kind, name, path, answer and concern class of the old part.

`run.json` gets the counts only, inside the existing `licence` key: `"delta": { "new": 0, "updated": 0, "unchanged": 105, "absent": 0, "unsure": 0 }`, or `null`. The key stays outside `collectors[]`, so `compare()` does not read it.

No third file records the delta.

### 2.4 What the screen shows

```text
Since the baseline: {new} new, {changed} changed, {gone} gone, {unchanged} unchanged.
{name} is new. Its answer is {answer}.
{name} changed. Its answer was {oldAnswer} and is now {answer}.
{name} is gone. Its answer was {oldAnswer}.
The tool could not tell whether {name} is gone.
```

Unchanged parts are counted, not listed. These lines follow when they apply:

```text
No baseline was named. The tool compared nothing.
The rules changed between the two runs. Some changes may come from the rules.
The own-code answer differs between the two runs. Some changes may come from that answer.
```

### 2.5 Determinism

A run's files depend only on the audited repo, its installed packages, the `--own-code` value, the rules data, the tool version and the named baseline. They hold no date and no baseline path.

## 3. Summaries by depth

### 3.1 Where they live

Both places, from one function that reads only the `licence.json` content.

- `slopres licence --repo <path> --summary beginner|medium|advanced` prints one summary. `--summary` with `--json` is an error.
- `slopres audit` writes `licence-summary.md` in the run folder, with all three depths in order.

The depth words are not the play modes `easy`, `medium` and `hard`. A summary never changes with the play mode.

### 3.2 Rules

- Each depth has the same parts in the same order: answer, use, own code, parts, open parts, score, next step, development, limit, where to look.
- The worked case fixes the wording for one Unclear answer. The other three answers follow the same order. The owner reads their wording in the build lane before it merges.
- A summary says nothing that `licence.json` does not hold. So it does not say which clause differs.
- It names at most three open parts, worst answer first, then by path. It then says: `{count} more parts are open. The full report lists them.`
- Singular and plural lines are separate templates.
- No date, no absolute path.

### 3.3 Moving between the three views

| From | To | How |
| --- | --- | --- |
| Summary | Screen | The last lines give the command |
| Screen | `licence.json` | `--json`, or the file in the run folder |
| `licence.json` | Screen or summary | Each part has the same `name`, `file` and `line` in all views |
| Two runs | One part | `partialFingerprints`, in the data only |

### 3.4 Worked case: this repo, own code yes, first run

The score lines use the recommended values from section 7.

**Beginner**

```text
Licence summary, beginner.
The answer is Unclear. This means that the tool cannot say yes or no.
A licence is a written permission. It says what you may do with code that another person wrote.
The tool checked one use. You change this code, then give it, sell it, or let people use it online.
You said that you wrote this project. The tool did not judge your own code.
The tool checked 100 parts. A part is code from another person that comes with your project.
99 parts are clear. Clear means that the tool read a licence that permits this use.
Some clear parts ask you to do things, such as keep the author's name with the code.
1 part is open. Its name is fast-uri.
The words of its licence file do not match any wording that the tool knows.
This does not mean that you may not use it. It means that a person should read it.
Score: 99 of 100 parts are clear. That is 99%.
This score counts clear parts. It does not say how often the tool is right.
The pass mark is 90%. This report passes and has badge level 2 of 3.
1 more clear part would reach badge level 3.
The badge does not change the answer. The answer is still Unclear.
Open points: 2. Points only count what is left to settle. They change no answer.
Next step: read the file node_modules/fast-uri/LICENSE, or ask a person who knows licences.
4 other parts only help to build or test the project. They do not change the answer.
The tool cannot find code that a person copied without a note.
This is information, not legal advice.
For the longer report, type: slopres licence --repo <path>
```

**Medium**

```text
Licence summary, medium.
The answer is Unclear. The tool cannot say yes or no.
A licence is the written permission that states how you may use another author's code.
The tool checked one use. You change this code, then give it, sell it, or host it for others.
To host means to run it on a computer that other people reach.
You said that you wrote this project. The tool did not judge your own code.
The tool judged 100 parts: 99 packages and 1 piece of bundled code.
A package is code that you install. Bundled code is another author's code inside your own files.
99 parts are clear. Their licences permit this use, some with conditions.
A condition is a thing that you must do when you use the code.
The conditions are: keep the copyright notice and keep the licence text.
One part adds a condition: do not use the authors' names to promote your product.
1 part is open: fast-uri, version 3.1.9.
Its licence text does not match a known licence. It may have been changed.
This is not a refusal. A person needs to read the text.
Score: 99 of 100 parts are clear, a clear rate of 99%.
A clear rate counts clear parts. An accuracy rate would count correct answers, and this is not one.
The pass mark is 90%. This report passes and has badge level 2 of 3.
1 more clear part would reach badge level 3.
The badge does not change the answer. The answer is still Unclear.
Open points: 2. Points are a count of what is left to settle. They change no answer.
No baseline was named. A baseline is an earlier run that you choose for comparison.
Next step: read node_modules/fast-uri/LICENSE, or ask a person who knows licences.
4 development packages only build or test the project. They do not change the answer.
The tool cannot find copied code that has no notice. A notice is a note that names the licence.
This is information, not legal advice.
For each part, type: slopres licence --repo <path>
```

**Advanced**

```text
Licence summary, advanced.
The answer is Unclear. The tool cannot say yes or no.
The use checked is modification with distribution, sale or hosting. Distribution means giving copies to others.
You said that you wrote the root project, the top folder that you audited. It was not judged.
The tool judged 100 parts: 99 runtime dependencies and 1 bundled notice.
A runtime dependency is a package that your program needs while it runs.
A bundled notice marks another author's code inside your own files.
The licence identifiers are MIT 89, ISC 7, BSD-3-Clause 2, BSD-2-Clause 1 and Unlicense 1.
A licence identifier is the short standard name of a licence, from the SPDX list.
99 parts are clear. Their obligations, meaning things you must do, include keeping copyright notices and licence texts.
One part adds a non-endorsement condition.
Non-endorsement means that you do not use the authors' names to promote your product.
The open part is fast-uri 3.1.9, with declared identifier BSD-3-Clause.
Its licence text failed the exact match, which compares cleaned text word for word with known texts.
The tool therefore does not trust the declared identifier. The text may hold a changed term.
Score: clear rate 99 of 100, or 99%.
The rate measures coverage by clear answers, not the accuracy of those answers.
The pass mark is 90%. This report passes and has badge level 2 of 3.
1 more clear part would reach badge level 3.
The badge does not change the answer. The answer is still Unclear.
Open points: 2, from 1 text mismatch at 2 points each.
No baseline was named. A baseline is an earlier run.
The tool would compare its fingerprints, which are stable part identifiers, with this run.
Next step: compare node_modules/fast-uri/LICENSE with the reference BSD-3-Clause text, or ask a lawyer.
4 development dependencies are excluded from the answer. They are used only to build or test.
The tool does not prove provenance, meaning where the code came from.
It does not check licence compatibility, meaning whether two licences can be combined.
This is information, not legal advice.
For the data, type: slopres licence --repo <path> --json
```

## 4. Score

### 4.1 Clear, and the rate

**A part is clear when its answer is Allowed or Allowed with conditions.** Conditions do not reduce the rate. The tool does not check that the user met them.

| Part | In the total | Clear |
| --- | --- | --- |
| Runtime package or bundled part, Allowed or with conditions | Yes | Yes |
| Unclear or Not allowed | Yes | No |
| Package that is not installed | Yes | No, unless its answer is clear, which section 2.5 of the licence design rules out |
| Root, own code yes | No | — |
| Root, own code no or not answered | Yes | By its answer |
| Development package | No, counted apart | — |
| Gone part | No | — |

`notRead[]` entries that are parts are already in the total. Other entries, such as an unreadable file or unlisted indirect packages, have no known count. If one concerns a runtime part or a source file, or says that packages are not listed, the report is **incomplete**. These are the entries that make the total at least Unclear under section 3.2 of the licence design. It prints the rate over the listed parts, does not pass and gets no badge.

`rate = floor(100 × clear ÷ total)`. The tool never rounds up, so 199 of 200 reads 99%. With no part to judge, there is no rate.

This is a clear rate, not an accuracy rate: it counts clear answers, and it does not measure how often an answer is right.

### 4.2 Pass mark and badge levels

The pass mark and the badge levels are in `licence-rules.json`, fixed before the run. A report passes when all of these are true:

1. It is complete.
2. No judged part reads Not allowed.
3. `100 × clear ≥ passMark × total`.

The badge level is the highest level whose mark the report meets. Progress is the number of clear parts still needed for the next level: `ceil(mark × total ÷ 100) − clear`. These are badge levels. They are not the companion's `Level`, which stays as it is.

A badge never changes the answer, the exit code or a play state.

Screen text, in the order shown. A count of 1 uses its own singular line:

```text
Clear rate: {clear} of {total} parts, {rate}%.
This is a clear rate, not an accuracy rate. It does not say how often the tool is right.
Pass mark: {passMark}%.
```

Then one of these:

```text
This report passes and has badge level {level} of 3.
This report does not pass. {count} more clear parts would pass.
This report does not pass, because a part reads Not allowed.
The tool could not read everything. This rate covers only the listed parts, and no badge is given.
There is no part to judge, so there is no rate.
```

Then, when a higher level exists and nothing blocks it:

```text
{count} more clear parts would reach badge level {next}.
```

Then, always with a badge:

```text
The badge does not change the answer. The answer is still {answer}.
```

### 4.3 What needs your eye

This section sits after the answer and the score, before the part list. It holds one block for each judged part that is not clear. It is a plain list with one points line, with no art and no animation.

Each block:

```text
What needs your eye
{name}{versionPhrase}
Why: {reason}
Source: {file}, line {line}.
What would change the answer: {change}
Points: {value}. They count as settled when a later run reads this part as clear or gone.
```

The build stores a `concern` code on each part that is not clear, so that no code reads English to find the class.

| `concern` | Class words | Text for `{change}` |
| --- | --- | --- |
| `forbidden` | Forbidden use | `Remove or replace this part, or get a separate permission. The tool cannot see a separate permission.` |
| `no-licence` | No licence | `A later version of the part may add a licence. You may also remove or replace it.` |
| `two-licences` | Two licences | `The part must state the same licence as its licence file. You may also remove or replace it.` |
| `text-not-known` | Text not known | `A later version may ship a known text, or the tool may add this text after review.` |
| `unknown-name` | Unknown licence | `The tool must add this licence to its list, or the part must change its licence.` |
| `not-read` | Not read | `Install the packages or fix the file, then run the command again.` |

Order: `forbidden` first, then the other classes, then by path. A not-installed part whose lock field forbids the use is `forbidden`.

For an incomplete report, each entry with no part gets a block of class `not-read`, with no version, line or points line. It adds no points, because no part exists.

The worked case:

```text
What needs your eye
fast-uri, version 3.1.9
Why: The licence text of fast-uri does not match a known licence. It may have been changed.
Source: node_modules/fast-uri/LICENSE, line 1.
What would change the answer: A later version may ship a known text, or the tool may add this text after review.
Points: 2. They count as settled when a later run reads this part as clear or gone.
```

### 4.4 Points

Points come from the `points` table in `licence-rules.json`, keyed by `concern`. The table is versioned by `rulesVersion`.

**Open points** come from this run only: for each class, count × value.

**Settled points** exist only with a baseline. A baseline concern is settled when its fingerprint is now a clear part, or is certainly gone. It is worth its value in the current table. These do not count:

- a part that is now a development package, because it is no longer judged;
- a gone part whose name and class appear again in a new open part;
- any part in `unsure[]`;
- any part, when `rulesVersion` or `ownCode` differs between the runs.

```text
Open points: {total}.
{classWords}: {count} × {value} = {product}.
Points settled since the baseline: {total}.
{classWords}: {count} × {value} = {product}.
Points are not settled between these runs, because the rules or the own-code answer changed.
```

The tool stores no running total. Licence points do not enter `events.jsonl`, the companion points, its `Level`, its achievements or concept clearing. No licence answer gates any of them.

The data, in `licence.json`:

```json
"score": {
  "clear": 99, "total": 100, "rate": 99, "complete": true,
  "passMark": 90, "passed": true, "badgeLevel": 2,
  "open": [ { "concern": "text-not-known", "count": 1, "value": 2, "points": 2 } ],
  "openPoints": 2,
  "settled": null,
  "settledPoints": null
}
```

In the rules data:

```json
"score": {
  "passMark": 90,
  "badgeMarks": [90, 95, 100],
  "points": { "forbidden": 5, "no-licence": 3, "two-licences": 2, "text-not-known": 2, "unknown-name": 2, "not-read": 1 }
}
```

**The check that proves it.** One function takes the parsed `licence.json` parts, `notRead[]`, the baseline record and the table. It reads no clock, environment, file or event log. The build check:

1. computes the score twice and compares the bytes;
2. shuffles the part order and gets the same bytes;
3. recomputes each product and total from the printed breakdown;
4. runs one fixture repo twice and compares `licence.json` byte for byte.

### 4.5 Where the score shows

| Place | Score |
| --- | --- |
| Summary, all depths | Yes |
| `slopres licence` screen, and so the report block | Yes |
| `licence.json` | Yes, the data |
| `licence-summary.md` | Yes |
| Companion line, dashboard, `run.json` | No |

The companion already has its own points. A second tally beside it would confuse the two.

## 5. Fit with what stands

This design does **not** change:

- the four answers or their ranks;
- the text matching, the cleanup or the licence texts;
- the total, `decidedBy` or the development rule;
- the exit codes for any licence answer;
- the insulation of play: the `licence` key stays outside `collectors[]`, and `compare()` is not touched;
- the merged fields `declaredLicenceId`, `licenceId`, `toolVersion` and `repoCommit`;
- the existing screen lines, the companion line and the report section order.

New exit 2 cases are only the two bad baselines in section 2.1.

### 5.1 Versions

| Addition | `licence.json` `schemaVersion` | `rulesVersion` | Needs |
| --- | --- | --- | --- |
| Fingerprint, `evidenceHash`, `concern` | 1.1 | 3, no change | Nothing |
| Baseline and delta | 1.1 | 3, no change | The fingerprint |
| Score, points, concerns section | 1.2 | 4 | `concern`; settled points need the delta |
| Summaries | No change | No change | Nothing; score lines need the score |

All additions are new fields. A reader of 1.0 data can ignore them. `run.json` keeps `schemaVersion` "1.0".

### 5.2 Shipping

Each new tool version stops Resolved for code findings for one run pair. So fewer shipments cost less. The recommendation is two:

1. Tool 0.28.0: fingerprint, `evidenceHash`, `concern`, baseline and delta. Schema 1.1.
2. Tool 0.29.0: score, concerns section and summaries. Schema 1.2, rules 4.

Each is safe alone. The second without the first is possible only for open points, with no settled points.

## 6. Test and proof shape for the later build

### 6.1 Fixtures

The fixtures are built in temporary folders while the checks run, as section 9.2 of the licence design does. No fixture licence file is committed.

**Two-run delta fixture.** Run A, then change the folder, then run B with A as baseline.

| Part | Change between runs | Expected |
| --- | --- | --- |
| P1, MIT package | None | unchanged |
| P2, MIT package | New version | changed |
| P3, MIT package | Removed | gone |
| P4, ISC package | Added | new |
| P5, package with no licence | Gets an MIT field and text | changed; 3 points settled |
| P6, unknown licence text | Replaced by another unknown text | changed |
| P7, source notice | 10 lines added above it | unchanged |
| P8, bundled folder | Becomes a link that leaves the repo | unsure, not gone |
| P9, package with no licence | Moved to development only | changed; no points settled |
| P10, Python package | New version, so a new `dist-info` path | changed, same fingerprint |

**Score fixtures.**

| Fixture | Expected |
| --- | --- |
| No part to judge | No rate, no badge |
| 199 clear of 200 | 99%, level 2 |
| 100% clear | Level 3 |
| One Not allowed part at 99% | No pass |
| One unreadable source file | Incomplete, no badge |
| Own code yes, root with no licence | Root not in the total |
| GPL development package with no text | Not in the total |
| Rules version differs from the baseline | No settled points, with the line |

### 6.2 Checks

- The same input and baseline give identical bytes.
- A copy of the baseline at another path gives identical bytes.
- A run with no baseline has no `baseline` key.
- A file listing with hashes of the audited repo is the same before and after.
- A source search finds no network import.
- The score checks in section 4.4.
- Every wording line in this design that the build uses has 25 words or fewer.
- The worked case on this repo gives 105 parts, 99 of 100 clear and the three summaries of section 3.4.
- One test pair from the old and new tool version shows the version gap, as before.
- Suite and both audits are compared with the lane's baseline.

### 6.3 Pass and kill lines

Pass lines:

- [ ] The delta fixture gives each expected state and settled point.
- [ ] Each score fixture gives its expected result.
- [ ] The same input and baseline give the same bytes.
- [ ] The audited repo is unchanged by a run.
- [ ] Answers, `decidedBy` and exit codes on the existing fixtures are unchanged.
- [ ] No statement that existed before changes its verdict without a named reason.
- [ ] The owner reads the three summaries and can say what each number means.

Kill lines:

- [ ] A run with no named baseline reads an earlier run.
- [ ] A part that could not be read is reported gone or earns settled points.
- [ ] A report that is incomplete or holds a Not allowed part gets a badge.
- [ ] A rate shows higher than the count gives.
- [ ] A licence answer or score changes companion points, `Level`, clearing or Resolved.
- [ ] The same input gives a different output.
- [ ] Any need for a network call or a model call.

## 7. Open choices

Owner ruling, Dec 28, 2026: all 21 choices are accepted as recommended, including O1 and O7. This is not a build go.

Rule each line. A ruling is recorded here and is not a build go.

| No. | Choice | Recommendation | Reason | State |
| --- | --- | --- | --- | --- |
| O1 | Change the accepted limit and add `evidenceHash` for licence texts (1.4) | Yes | Without it a replaced licence text can read "unchanged" | Ruled |
| O2 | Pass mark | 90% | A small project with 10 parts can pass with 1 open part | Ruled |
| O3 | Badge level 1 | 90% | Same as the pass mark, so each pass has a badge | Ruled |
| O4 | Badge level 2 | 95% | A clear step for projects with many parts | Ruled |
| O5 | Badge level 3 | 100% | It means that nothing is left open | Ruled |
| O6 | A Not allowed part blocks the pass | Yes | A badge beside a forbidden use would mislead | Ruled |
| O7 | A report with an Unclear total may get a badge, with the answer beside it | Yes | Otherwise the badge repeats the total answer and shows no progress | Ruled |
| O8 | Points for `forbidden` | 5 | The part must be replaced or permission obtained | Ruled |
| O9 | Points for `no-licence` | 3 | Usually needs the author or a replacement | Ruled |
| O10 | Points for `two-licences` | 2 | A person must find which statement is right | Ruled |
| O11 | Points for `text-not-known` | 2 | A person must read and compare one text | Ruled |
| O12 | Points for `unknown-name` | 2 | A person must read one licence | Ruled |
| O13 | Points for `not-read` | 1 | Often one install command settles many at once | Ruled |
| O14 | Show both open and settled points | Yes | Open points need no baseline; settled points show progress | Ruled |
| O15 | Score in summaries and screen only, not companion or dashboard | Yes | Keeps one point tally in play | Ruled |
| O16 | Summaries both printed and written, three depths in one file | Yes | A run folder keeps a copy, and the command still writes nothing | Ruled |
| O17 | Option name `--summary`, apart from play modes | Yes | Play modes change card selection, not wording depth | Ruled |
| O18 | Baseline only by name, no automatic search | Yes | It keeps a run's output fixed by named inputs | Ruled |
| O19 | A moved part reads as gone and new | Accept | Guessing a move could hide a new part | Ruled |
| O20 | `schemaVersion` 1.1, then 1.2 | Yes | A reader can tell which fields to expect | Ruled |
| O21 | Ship in two parts (5.2) | Yes | Two version gaps in play instead of four | Ruled |
