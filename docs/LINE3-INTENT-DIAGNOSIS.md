# Line 3 intent diagnosis

Date: 2026-12-31. Read-only diagnosis. No code changed. No fix is designed here.

## Summary

The owner's numbers reproduce exactly: 70 files, 5 decided, 81 not decided, 10759 statements with no ID.

The web path does not differ from the command line when both get the same file list. The weak result has these main causes:

1. The web page selects all 100 markdown files. Each text line becomes a statement.
2. 29 checks for this repo can run only when the audited folder is the tool's own folder. In the browser it never is.
3. The report screen hides every PASS. It shows 5 "decided" items for 4 failed statements.
4. The banner says this repo lacks the tool's IDs. That is false.
5. A repo other than this one has no check that can give an intent PASS or FAIL.

## Base and runs

Gate 0: `git ls-remote` gave `74f7e137022c4788db27c9f64291b1ffb596fa68` for `codex/line3-licence-purpose-build`. It matched the named tip. The audited commit in every run is `a9837cc8abd807084f338a951cb65e0114b11fa7`, except the run ORD.

| Run | Path | Tool built at | Audited folder | Intent files |
|---|---|---|---|---|
| WEB | Built page (`npm run build:web`) in headless Chrome | 74f7e13 | a9837cc tree | page default (100) |
| C1 | CLI | 74f7e13 | separate clone of a9837cc | the same 100, same order |
| C2 | CLI | 74f7e13 | separate clone of a9837cc | SRS.md |
| C3 | CLI | a9837cc | the tool's own folder | SRS.md |
| C4 | CLI | a9837cc | the tool's own folder | the same 100 |
| ORD | CLI | 74f7e13 | a small made repo, package name `ordinary-app` | SRS.md |

WEB used a temporary harness. It served `dist/web` on a local address and answered GitHub requests from local git objects, with a placeholder token. No request left the machine. The harness is not committed. CLI runs used `--own-code yes`.

The owner's build was not inspected. His run line shows a Purpose field, which the base tip has, and WEB matches his counts. So this report takes his page to be the base tip build.

Intent results, side by side:

| Run | Statements | PASS | FAIL | INDETERMINATE | Screen: decided | Screen: not decided | Screen: no ID |
|---|---|---|---|---|---|---|---|
| Owner | not seen | not seen | not seen | not seen | 5 | 81 | 10759 |
| WEB | 10858 | 14 | 4 | 10840 | 5 | 81 | 10759 |
| C1 | 10858 | 14 | 4 | 10840 | 5 | 81 | 10759 |
| C2 | 100 | 16 | 4 | 80 | 4 | 75 | 5 |
| C3 | 100 | 38 | 12 | 50 | 12 | 45 | 5 |
| C4 | 10858 | 34 | 12 | 10812 | 13 | 53 | 10759 |

The "Screen" columns for CLI runs apply the web page's counting rule (`src/web/report-format.ts:31-63`) to the CLI's `findings.sarif`.

## 1. Selection

**The page takes every `.md` file in the tree, and every box starts checked.** `src/web/start.ts:198-208`: the filter is `/\.md$/i`, and `box.checked = chosen ? chosen.has(entry.path) : true`. When there are more than 5 files, the page shows 3 and puts the other 97 behind "Show 97 more".

WEB selected 100 of 100. In order: AGENTS.md, CLAUDE.md, DESIGN.md, README.md, SRS.md, VERDICT.md, then `docs/` (78 files), `patterns/` (12), `samples/` (1), `src/collectors/licence-texts/NOTICE.md`, `templates/` (4). SRS.md was among them, in fifth place.

The CLI has no default selection. `src/cli.ts:47` reads `--intent`, and an absent value gives an empty list. So the default lists differ: web, 100 files; CLI, none.

## 2. Extraction

The one ID pattern is at `src/intent/registry.ts:12`: `FR-XXX-NN` (2 to 5 letters), `NFR-NN`, `ACC-NN`, `KILL-NN`.

Text mentions, then statements that took an ID:

| Form | SRS.md mentions (distinct) | Other 99 files mentions (distinct) | WEB statements | C2 statements | Example |
|---|---|---|---|---|---|
| FR-XXX-NN | 128 (82) | 1404 (88), in 43 files | 88 | 82 | FR-EXT-01 |
| NFR-NN | 8 (6) | 259 (7), in 39 files | 6 | 6 | NFR-01 |
| ACC-NN | 7 (4) | 82 (4), in 16 files | 4 | 4 | ACC-01 |
| KILL-NN | 2 (1) | 20 (1), in 13 files | 1 | 1 | KILL-01 |

All four forms are found. None is absent. SRS.md also has ID-like tokens that the pattern does not look for, for example the `CAND-`, `Q` and `R-` forms. This report did not decide whether any of them is meant as a requirement ID.

A line with no ID gets `INT-001`, `INT-002`, and so on, by one counter across all files (`registry.ts:42,78`).

**The first file that mentions an ID owns it** (`registry.ts:79`: `if (seen.has(id)) continue;`, one set for all files). In WEB, the 99 ID statements came from SRS.md (85), DESIGN.md (8) and `docs/LINE3-COMPLETENESS-DESIGN.md` (6). DESIGN.md sorts before SRS.md and took, among others, FR-EXT-03, FR-PSE-02, FR-PSE-03, FR-PSE-04, FR-BUG-05, FR-INT-06, FR-REP-09 and NFR-06. The later SRS.md line for each of these is dropped.

## 3. The gate

There are two gates. The first one passes. The second one fails.

**Gate A, package name** (`src/checkers/intent.ts:30`): `const self = packageJson.name === "slop-resurrector";`. In WEB the left value is `"slop-resurrector"`, read from the fetched `package.json`. **It passes.** Proof: 17 IDs are decided only under `self`, and they were decided in WEB (FR-INT-02, -03, -05; FR-IF-01, -03; FR-PSE-01, -02, -04, -05; FR-REP-01 to -05; NFR-01; NFR-04; FR-BUG-05). These 17 branches check the ID and not the source file.

**Gate B, tool folder** (`src/checkers/intent-checks.ts:206`), for every registered check that has a grade:

```
if (check.grade && resolve(context.repo) !== resolve(dirname(fileURLToPath(import.meta.url)), "../.."))
  return unknown("The fixture check requires the running tool package root.");
```

In WEB the two values are `/slopres/slop-resurrector` and `/slopres-tool`. The first comes from `src/remote-file-layer.ts:16`. The second comes from the fixed `import.meta.url` in `esbuild.web.mjs:48`. They are never equal for any repo. **It fails.** 29 statements carry this reason.

The page also cannot run these checks if the gate passed: `esbuild.web.mjs:28-35` replaces the fixture checks with functions that throw "This fixture needs the Node tool root."

Gate B is not only a web matter. C1 used the command line on a second clone of the same repo and got the same 29. Only a run where the audited folder is the folder of the running tool passes it (C3, C4).

Registered checks also need the source file to be `SRS.md` (`intent-checks.ts:201`) and the text to match a stored fingerprint (`:204`).

## 4. The 10759

**A statement is one text line.** `registry.ts:14-25` splits on line breaks. It skips blank lines, headings, code blocks, table separator lines and lines that start with `<!--`. It removes a list marker and bold marks. All other lines count. A sentence that wraps over two lines counts twice. A table header row counts.

| Line kind (10759 with no ID) | Count |
|---|---|
| Table row | 4429 |
| Other text line | 3779 |
| List item | 2421 |
| Block quote | 130 |

By folder: `docs/` 10558, root files 126, `patterns/` 37, `src/` 30, `templates/` 8. SRS.md gives 7. Files with PROOF, PROBE, EVAL or DIAGNOSIS in the name give 7715. Files with DESIGN or SCOPING give 2901.

The largest files: `docs/LINE3-STAGE2-PROOF.md` 1370 statements, `LINE3-EVAL-GATE.md` 326, `LINE3-EVAL-RERUN.md` 316, `LICENCE-BUILD-PROOF.md` 315, `LINE3-DESIGN.md` 293 (these figures include any ID lines).

The size of the number comes from this repo's proof and design documents. The rule that makes it is general: any repo with much prose in markdown gets a large count, because the page selects all of it. ORD showed this: a wrapped sentence gave 2 statements and a small table gave 2.

## 5. The 5 and the 81

### The 5 "decided"

The screen counts only `findings.sarif` entries. A PASS writes no entry (`intent.ts:12`). So "decided" means FAIL entries only.

| Entry | ID | What decided it | Note from this diagnosis |
|---|---|---|---|
| F-0589 | FR-INT-05 | `intent.ts:51-54` | **False FAIL.** See below. |
| F-11377 | FR-INT-05 | the same check, second pass | **The same statement counted twice** (`intent.ts:36`) |
| F-0639 | NFR-01 | `intent.ts:110-138` | **False FAIL** for this commit. See below. |
| F-0591 | FR-PSE-05 | `intent.ts:66-84` | Truth not assessed |
| F-11375 | NFR-05 | `sentenceLength`, `intent-checks.ts` | Truth not assessed |

So 5 entries are 4 statements.

**FR-INT-05.** The check asks that every UNCHECKABLE statement be INDETERMINATE. Three UNCHECKABLE statements (FR-BUG-05, FR-PSE-02, FR-PSE-04, all taken from DESIGN.md) were given PASS by ID-only branches. So the check fails, while its evidence text says "9143 UNCHECKABLE statements have the INDETERMINATE verdict. No check was invented." C2 and C3 (SRS.md only) give PASS.

**NFR-01.** The base tip does not contain a9837cc (`git merge-base --is-ancestor` fails; the common commit is `dc51de4`). a9837cc merged the Q12 network rules, which changed the SRS.md NFR-01 text and the check's allowance list. The page's older check does not know the new text, so it allows no web file. C3 (a9837cc tool) gives PASS.

14 statements were PASS in WEB and do not show in the worklist: FR-BUG-05, FR-PSE-01, -02, -04, FR-INT-02, -03, FR-REP-01 to -05, FR-IF-01, -03, NFR-04. They do show in the report's gap table and in the Status screen's "Intent alignment" figure (14 of 18).

The 18 decided statements are the 17 Gate A IDs plus NFR-05.

### The 81 "not decided"

| Reason the code assigns | Count |
|---|---|
| STATIC, but no query or pattern matches it | 40 |
| The fixture check requires the running tool package root (Gate B) | 29 |
| UNCHECKABLE class | 6 |
| No named stored metric data file | 3 |
| A verification sample from two earlier runs is required | 2 |
| TEST class, no named test or contract file | 1 |

"No ID" is not among the 81. Those are the separate 10759: UNCHECKABLE 9134, STATIC with no match 1283, TEST 235, METRIC 107. No item had a hotspot reason.

## 6. The banner

The condition is at `src/web/start.ts:939`:

```
el("intent-reason").hidden = !/<td[^>]*>INDETERMINATE<\/td>/.test(current.html);
```

The text is fixed at `src/web/page.html:158`. The banner shows when **any one row** of the gap table is INDETERMINATE. It does not test for IDs, the package name or the gate.

**"This repo does not have those IDs" was not true in this run.** WEB found 99 statements with IDs, passed Gate A and decided 18. The condition that misfired is "any INDETERMINATE row", which stands in for "this repo lacks the IDs". With any prose in an intent file, the condition is almost always true, also on this repo in C3.

## 7. CLI against web

**With the same selection and tool version, there is no difference.** WEB and C1 agree on all counts and on the verdict of every ID statement. The web adapter is not the differing step.

The differences from the earlier local results come from three other steps:

| Step | Shown by | Effect on ID statements |
|---|---|---|
| Audited folder is not the tool folder | C1 against C4 | 29 statements cannot be decided (NFR-02 among them stays INDETERMINATE in C3 for its own reason) |
| Selection of all markdown files | C4 against C3 | DESIGN.md takes IDs from SRS.md; FR-INT-05 turns to a false FAIL |
| Tool version (base tip lacks Q12) | C1 NFR-01 against C3 | NFR-01 FAIL in place of PASS |

WEB against C3 differs on 32 statements: 28 Gate B statements decided in C3, FR-EXT-03 and FR-PSE-03 (owned by DESIGN.md in WEB, so their SRS.md checks never ran), FR-INT-05 and NFR-01.

The `INT-003` and `INT-006` checks are tied to counter numbers. In C2 and C3 they land on the intended SRS.md lines and give PASS and FAIL. In WEB those numbers land on AGENTS.md lines 11 and 14, so neither check runs.

## 8. Points

The rules are in `src/play/progress.ts`: opening or prompting gives 1 (`:136-145`), a confirm or dispute gives 1 (`:152`), a confirmed item that a later run shows resolved gives 2 to 10 (`:9-14`).

### On an ordinary repo

ORD gave 0 PASS, 0 FAIL, 7 INDETERMINATE, also for its lines labelled FR-INT-02, FR-APP-01 and NFR-04, and with a `fetch` call in its code. No code path gives an intent PASS or FAIL to a repo with another package name (`intent.ts:34,44-145`; TEST and METRIC branches only write evidence).

| Class | Open | Prompt | Judge | Resolve |
|---|---|---|---|---|
| INTENT GAP | closed | closed | closed | closed |
| POTENTIAL BUG (POTENTIAL) | 1 | 1 | 1 | 6 |
| SPAGHETTI CODE (decided) | 1 | closed | 1 | 10 |
| QUALITY | 0 | 0 | 0 | 2, after a confirm |

Resolve needs a second run. The "Code matches intent" bonus of 20 is also closed, because it needs a resolved INTENT FAIL.

### On this run

In WEB the score started at 0. Actions on this same report did earn points: open an INTENT FAIL (+1), confirm it with a reason (+1), open and confirm a POTENTIAL BUG (+2), open and confirm a SPAGHETTI item (+2). Total 6. So the 0 did not come from paths that cannot fire.

One recording fault exists. `start.ts:1241-1244` finds the **first** item of a rule and records nothing when that item is INDETERMINATE, even when the opened item is decided. Opening a decided BUG-NULL-USE item (Item 232) gave 0 points while the page said "Confirm or Dispute adds 1 point." Rules with both kinds in this run: BUG-NULL-USE (3 decided) and BUG-CALL-SIGNATURE-MISMATCH (4 decided). A judgment on such an item uses another path and still records.

**UNANSWERED:** whether the owner took no earning action, or opened only items of those two rules. His report says no item shows as opened or judged, and both cases look like that. His browser history file (the page's "Save history" function) would answer it: an empty `actions` and `judgments` list shows that no action was recorded, and only the owner can say what he opened.

## Faults found

| # | Fault: what the code does | What the owner saw | What a fix would have to change |
|---|---|---|---|
| F1 | Intent checks exist only for this tool's own IDs and name | 10759 and 81 not judged; no other repo can get a verdict | Intent checking: `src/checkers/intent.ts`, `src/checkers/intent-checks.ts`; scope in SRS.md |
| F2 | 29 checks need the audited folder to be the tool folder, and the web build stubs them | 29 of the 81 | `src/checkers/intent-checks.ts`, `src/checkers/evidence-checks.ts`, `src/checkers/absence-checks.ts`, `esbuild.web.mjs` |
| F3 | The page checks every markdown file by default | 10759 | Web page: `src/web/start.ts` |
| F4 | Every text line is a statement | 10759 | Parser: `src/intent/registry.ts` |
| F5 | The first file takes an ID; checks then require SRS.md, and two checks require a counter number | Fewer verdicts; checks silently not run | `src/intent/registry.ts`, `src/checkers/intent-checks.ts` |
| F6 | "Decided" counts FAIL entries only; PASS is absent | "5 decided" in place of 18 statements | Web counting: `src/web/report-format.ts`, `src/web/start.ts` |
| F7 | FR-INT-05 is written to findings twice | 5 entries for 4 statements | `src/checkers/intent.ts` |
| F8 | FR-INT-05 fails when another branch passes an UNCHECKABLE statement; its evidence says the opposite | 2 of the 5 | `src/checkers/intent.ts` |
| F9 | The base tip lacks the Q12 NFR-01 rule that main has | 1 of the 5, a false FAIL | Branch integration; `src/checkers/intent.ts` |
| F10 | The banner tests for any INDETERMINATE row | A false statement about his repo | `src/web/start.ts`, `src/web/page.html` |
| F11 | Open and prompt points are lost for rules with mixed verdicts | Not shown in his run; reproduced here | `src/web/start.ts` |

## Not assessed

- Whether the FR-PSE-05 and NFR-05 FAILs are correct. Reading those two checks against their evidence would answer it.
- Whether the 12 FAILs in C3 are correct. C3 shows only that the checks give a verdict.
- The owner's earning actions (see question 8).

## What this means for the points system

On an ordinary repo the INTENT GAP class gives no points at all: no open, no prompt, no judgment, no resolve, no intent bonus. The other classes keep the paths in the table under question 8.

On this repo through the web page, INTENT GAP offers 5 entries. Of these, 3 rest on the two false FAILs found here (FR-INT-05 twice, NFR-01), and a user can confirm them and earn a point. The other 2 were not assessed. The 14 PASS statements earn nothing, by rule.

The owner's 0 is consistent with no recorded earning action. It is not explained by closed paths, because points did fire on the same report in WEB.
