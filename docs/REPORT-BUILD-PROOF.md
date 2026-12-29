# Report build, part 1

Gate 0: remote main matched `5c248a48867251693d8e8407ecd02bbf2662cab9`.
The branch started at that pin in a fresh clone. The owner ruling in
REPORT-DESIGN.md section 7 accepts O1, O18, O19 and O20. This build ships
section 5.2 item 1 only.

## Changes

- Section 1: the collector hashes the JSON array of kind, place, name and
  ordinal with SHA-256. Python places use the project folder and normalized
  name. The ordinal follows evidence line order within the same identity.
- Section 1.4: the collector hashes sorted relative paths and text for
  licence files, comment blocks and NOTICE files. It normalizes line ends.
  It excludes package fields, lock files and METADATA. No text gives null.
- Section 4: each part has a concern class or null. No score or points
  are printed. The rules version remains 3.
- Section 2: only a named baseline is read. The tool compares the named
  fields and evidence hash. It keeps gone and unsure parts outside parts.
  An unread path prevents a gone state. The run record holds delta counts.
  The CLI rejects an unreadable baseline and the output folder with exit 2.
  A baseline without fingerprints gives no delta.
- Section 5: licence schema is 1.1. Run schema stays 1.0. The CLI uses
  tool version 0.28.0. The failed reading keeps rules version 3.
- Section 1.4 records the dated O1 ruling. No other design text changed.

## Delta fixture

The two-run fixture passed. Screen terms changed and gone correspond to
the data states updated and absent. Settled points belong to part 2;
these rows check states only.

| Part | Change | Expected state | State as run |
| --- | --- | --- | --- |
| P1 | MIT package, no change | unchanged | unchanged |
| P2 | MIT package, new version | updated | updated |
| P3 | MIT package, removed | absent | absent |
| P4 | ISC package, added | new | new |
| P5 | No licence, then MIT | updated | updated |
| P6 | Another unknown text | updated | updated |
| P7 | Ten lines above notice | unchanged | unchanged |
| P8 | Folder becomes an external link | unsure | unsure |
| P9 | Package moves to development | updated | updated |
| P10 | Python version and dist-info path change | updated | updated |

## Determinism and coverage

The fixture compared the same input and baseline twice. It also compared
a copy of the baseline at another path. The JSON bytes matched. A run
without a baseline had no baseline key. The self licence run repeated
these checks with 105 parts. A legacy baseline gave no delta.

The file listing included SHA-256 hashes and link targets. The build
clone had 4,360 entries before and after both audits. The listings matched.
The pin clone had 4,354 entries and also matched.

The source search found the existing node:http createServer import in
src/dashboard/server.ts. It was present at the pin. No network import
was added. The literal no-network-import line in B3 does not pass because
of this existing server import. The report build needs no network or
model call.

## Suite and audits

Each suite used a full removal of dist, npm run build, and the documented
suite file selection. The pin gave 229 / 228 / 0 / 1. The build gave
230 / 229 / 0 / 1 (total / passed / failed / skipped). Licence checks
went from 44 to 45. The new test covers P1 to P10.

| Audit | Pin PASS / FAIL / INDETERMINATE | Build PASS / FAIL / INDETERMINATE |
| --- | --- | --- |
| Plain | 40 / 11 / 48 | 40 / 11 / 48 |
| Sample | 43 / 11 / 45 | 43 / 11 / 45 |

Each audit counted 99 statements and exited 2 for reduced coverage.
The sample used two copies of the plain run and the current run.
Comparison by statement ID found zero previous verdict changes.

## Self licence

After npm ci and build, the self licence command exited 0. The answer
was Unclear, decided by fast-uri. Both versions had 105 parts. All
existing part fields matched the pin, including answers and evidence
locations. The existing licence checks passed. All 105 parts had a
fingerprint. A named baseline gave 105 unchanged and no other states.
The baseline copy gave identical bytes. Missing and output folder
baselines each exited 2.

## Pass lines

- B1: PASS. All ten fixture states matched.
- B2: PASS. Repeated and copied baseline bytes matched.
- B3: File hashes matched. The literal import line fails for the existing
  dashboard server import. No new network import was found.
- B4: PASS. The suite and audit figures matched. No prior verdict changed.
  Self licence answers, decidedBy and exit codes matched the pin.


# Report build, part 2

Gate 0: remote main matched 1d4af8718326e81bcd1eed0c38c1ce7aa254c91a.
The build used a fresh remote clone on codex/report-build-2.
The owner ruled all choices in section 7 of REPORT-DESIGN.md on Dec 28, 2026.
This build ships section 5.2 item 2. No merge or issue change was made.

## Changes

- Section 4.1 counts clear judged parts and floors the rate. Development
  packages and an owned root are outside the total. Unread entries can
  block a pass and badge.
- Section 4.2 uses the rules pass mark and badge marks. A Not allowed
  part blocks the pass and badge. The score records progress to the
  next level. The rules version is 4.
- Section 4.3 lists concerns with their source, reason, change and points.
- Section 4.4 calculates open and settled points from the rules table.
  The baseline record retains prior judged concerns so the score can
  be calculated again from saved data. Changed rules or own-code answers
  prevent settlement. No play state reads the score.
- Section 3 uses one summary renderer for all depths. The CLI prints
  one depth and rejects --summary with --json. The audit writes
  licence-summary.md in depth order.
- Section 5.1 raises the licence schema to 1.2 and the tool version to
  0.29.0. The CLI uses the shared tool version. Its failed-reading
  record uses rules version 4. The companion and dashboard are unchanged.

## Score fixtures

These are the values from the executed score fixtures. A dash means no value.

| Fixture | Clear / total | Rate | Complete | Pass | Badge | Settled points |
| --- | --- | --- | --- | --- | --- | --- |
| No part to judge | 0 / 0 | — | true | false | — | — |
| 199 of 200 | 199 / 200 | 99 | true | true | 2 | — |
| 100% clear | 2 / 2 | 100 | true | true | 3 | — |
| One Not allowed at 99% | 99 / 100 | 99 | true | false | — | — |
| Unread source | 0 / 0 | — | false | false | — | — |
| Own code yes, root has no licence | 1 / 1 | 100 | true | true | 3 | — |
| GPL development package with no text | 1 / 1 | 100 | true | true | 3 | — |
| Rules version changed | 1 / 1 | 100 | true | true | 3 | — |

The rules-version fixture also printed the line that explains why
points were not settled. The score checks also cover a resolved part,
a certain gone part, an unsure part, a development move and a reopened
concern under a new fingerprint.

## Determinism

The checks compared repeated scores and reversed part order. They
recalculated products and totals. Separate Node processes produced
identical score bytes, including a score with a named baseline.
The existing baseline checks compared the same input and a copied
baseline. Their licence JSON bytes matched.

## Suite and audits

Each suite removed dist in full before building. The pin ran
230 / 229 / 0 / 1. The build ran 243 / 242 / 0 / 1.
The counts are total, passed, failed and skipped. The build adds
13 checks to the pin. All 13 passed. The test selection included
*.checks.js and checks.js. It excluded helper modules.

| Statement table | Pin PASS / FAIL / INDETERMINATE | Build PASS / FAIL / INDETERMINATE |
| --- | --- | --- |
| Plain | 40 / 11 / 48 | 40 / 11 / 48 |
| Sample | 43 / 11 / 45 | 43 / 11 / 45 |

Each table has 99 statements. Both audits exited 2 for reduced coverage.
The sample used two distinct copies of the plain run and the current run.
Comparison by statement ID found zero prior verdict changes.

## Self licence

After npm ci and a clean build, the self command exited 0. Both the pin
and build had 105 parts. All part records matched. Both answers were
Unclear, decided by fast-uri at node_modules/fast-uri/LICENSE, line 1.
With own code not answered, 100 of 101 judged parts were clear.
The screen showed 99%, badge level 2, and 2 open points.

## Pass lines

- S1: PASS. All eight score fixtures gave their expected results.
- S2: PASS. Repeats, order changes and a process restart gave the same
  score bytes. The existing baseline byte checks passed.
- S3: PASS. The pin suite matched the supplied count. The build added
  13 passing checks. Audit tables and prior verdicts matched.
- S4: The texts below were captured from the CLI. The owner's reading
  in the home chat remains pending before any merge.

## Self summary, beginner

```text
Licence summary, beginner.
The answer is Unclear. This means that the tool cannot say yes or no.
A licence is a written permission. It says what you may do with code that another person wrote.
The tool checked one use. You change this code, then give it, sell it, or let people use it online.
You did not say who wrote this project. The tool judged the whole project.
The tool checked 101 parts. A part is code from another person that comes with your project.
100 parts are clear. Clear means that the tool read a licence that permits this use.
Some clear parts ask you to do things, such as keep the author's name with the code.
1 part is open. Its name is fast-uri.
The words of its licence file do not match any wording that the tool knows.
This does not mean that you may not use it. It means that a person should read it.
Score: 100 of 101 parts are clear. That is 99%.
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

## Self summary, medium

```text
Licence summary, medium.
The answer is Unclear. The tool cannot say yes or no.
A licence is the written permission that states how you may use another author's code.
The tool checked one use. You change this code, then give it, sell it, or host it for others.
To host means to run it on a computer that other people reach.
You did not say who wrote this project. The tool judged the whole project.
The tool judged 101 parts: 99 packages and 1 bundled notice and 1 root part.
A package is code that you install. Bundled code is another author's code inside your own files.
100 parts are clear. Their licences permit this use, some with conditions.
A condition is a thing that you must do when you use the code.
Some parts also ask you to say which files you changed.
Some parts ask you to keep the copyright notice and the licence text.
1 part is open: fast-uri, version 3.1.9.
Its licence text does not match a known licence. It may have been changed.
This is not a refusal. A person needs to read the text.
Score: 100 of 101 parts are clear, a clear rate of 99%.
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

## Self summary, advanced

```text
Licence summary, advanced.
The answer is Unclear. The tool cannot say yes or no.
The use checked is modification with distribution, sale or hosting. Distribution means giving copies to others.
You did not say who wrote the root project, the top folder that you audited. The tool judged it.
The tool judged 101 parts: 99 runtime dependencies and 1 bundled notice and 1 root part.
A runtime dependency is a package that your program needs while it runs.
A bundled notice marks another author's code inside your own files.
The licence identifiers are MIT 89, ISC 7, BSD-3-Clause 2, Apache-2.0 1, BSD-2-Clause 1, Unlicense 1.
A licence identifier is the short standard name of a licence, from the SPDX list.
100 parts are clear. Their obligations, meaning things you must do, include keeping copyright notices and licence texts.
Some parts have a non-endorsement condition.
Non-endorsement means that you do not use the authors' names to promote your product.
The open part is fast-uri 3.1.9, with declared identifier BSD-3-Clause.
Its licence text failed the exact match, which compares cleaned text word for word with known texts.
The tool therefore does not trust the declared identifier. The text may hold a changed term.
Score: clear rate 100 of 101, or 99%.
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

## Fixture summary, allowed

```text
Licence summary, beginner.
The answer is Allowed.
The licences permit this use.
A licence is a written permission.
The tool checked one use. You change this code, then give it, sell it, or host it for others.
You said that you did not write this project. The tool judged the whole project.
The tool judged 1 part.
A part is code from another person that comes with your project.
1 part is clear.
Clear means that the tool read a licence that permits this use.
Score: 1 of 1 parts are clear. That is 100%.
This score counts clear parts. It does not say how often the tool is right.
The pass mark is 90%. This report passes and has badge level 3 of 3.
The badge does not change the answer. The answer is still Allowed.
Open points: 0. Points only count what is left to settle. They change no answer.
No baseline was named. A baseline is an earlier run that you choose for comparison.
Next step: read the part list in the full report.
0 development packages only help to build or test the project.
The tool cannot find code that a person copied without a note.
This is information, not legal advice.
For the longer report, type: slopres licence --repo <path>
```

## Fixture summary, conditions

```text
Licence summary, beginner.
The answer is Allowed with conditions.
The licences permit this use if you do the things they ask.
A licence is a written permission.
The tool checked one use. You change this code, then give it, sell it, or host it for others.
You said that you did not write this project. The tool judged the whole project.
The tool judged 1 part.
A part is code from another person that comes with your project.
1 part is clear.
Clear means that the tool read a licence that permits this use.
Score: 1 of 1 parts are clear. That is 100%.
This score counts clear parts. It does not say how often the tool is right.
The pass mark is 90%. This report passes and has badge level 3 of 3.
The badge does not change the answer. The answer is still Allowed with conditions.
Open points: 0. Points only count what is left to settle. They change no answer.
No baseline was named. A baseline is an earlier run that you choose for comparison.
Next step: read the part list in the full report.
0 development packages only help to build or test the project.
The tool cannot find code that a person copied without a note.
This is information, not legal advice.
For the longer report, type: slopres licence --repo <path>
```

## Fixture summary, forbidden

```text
Licence summary, beginner.
The answer is Not allowed.
A licence that the tool read forbids this use.
A licence is a written permission.
The tool checked one use. You change this code, then give it, sell it, or host it for others.
You said that you did not write this project. The tool judged the whole project.
The tool judged 1 part.
A part is code from another person that comes with your project.
0 parts are clear.
Clear means that the tool read a licence that permits this use.
1 part is open.
..
Its licence forbids this use.
Score: 0 of 1 parts are clear. That is 0%.
This score counts clear parts. It does not say how often the tool is right.
This report does not pass, because a part reads Not allowed.
Open points: 5. Points only count what is left to settle. They change no answer.
No baseline was named. A baseline is an earlier run that you choose for comparison.
Next step: remove or replace this part, or get a separate permission.
0 development packages only help to build or test the project.
The tool cannot find code that a person copied without a note.
This is information, not legal advice.
For the longer report, type: slopres licence --repo <path>
```


# Part 2 naming fix

The Not allowed fixture used the root part. Its stored name was the
project path, ".". The summary added a full stop to that name and
printed "..". Bundled parts could also show a path instead of a name.

The summary now uses the same display name as the licence screen.
The root reads "This project". Bundled parts use the file base name
and "notice". Dependencies use the package name, including any scope.

The corrected fixture lines are

    1 part is open.
    This project.
    Its licence forbids this use.

The existing summary check now covers a root, a bundled part and a
scoped dependency at all three depths. The clean suite ran
243 / 242 / 0 / 1. The check gained assertions, with no new test file.

The plain audit gave 40 / 11 / 48 of 99. The sample gave
43 / 11 / 45 of 99. No prior statement verdict changed.
Self answers, part records, scores and rates matched the prior build.
All three self summaries and the audit summary file matched byte for byte.

- T1: PASS. The check names each part kind without a path fragment.
- T2: PASS. The clean suite passed with the extended check.
- T3: PASS. Self data and summaries matched. The fix changes only
  the shared display-name export and summary name rendering.
