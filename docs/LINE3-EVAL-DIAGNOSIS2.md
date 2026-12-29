# Line 3 licence evaluation: second diagnosis (Stage 0)

Status: CLASSIFICATION ONLY. No code, test or design line changes with this document. The amendments in section 4 are proposed and are not applied. The owner rules on them in the Line 3 home chat. Date: 2026-12-29. The gate verdict stands: **FAIL. Do not expose licence answers on the web.**

**Read first.** Probing found two ways to get a wrong "Allowed with conditions" that the ten re-run repos do not exercise (O1 and O6a, section 3). E1 passed on the re-run, but it does not cover them.

## 0. Gate 0, method and assumptions

- Fresh clone at `/Users/Fornesus/Code/slop-resurrector-line3-diagnosis2`. HEAD and `origin/main`: `31b2d596271b6ef4843c37c61fb66d21183add60`, parents `b0e4c664…` and `4d39d0d2…` in that order.
- Clean build (`npm ci`, no `dist`, `npm run build`, the CI `node --test` command): 278 tests, 277 pass, 0 fail, 1 skipped. Tool 0.32.0, schema 1.2, rules 6. Node 24.15.0.
- Sources: `docs/LINE3-EVAL-RERUN.md`, `LINE3-EVAL-GATE.md`, `LINE3-EVAL-DIAGNOSIS.md`, `docs/LICENCE-DESIGN.md` ("design", cited as §), `src/collectors/licence.ts` ("code", `licence.ts:line`), `licence-rules.json`, `dependency-state.ts`.
- The re-run clones in `/Users/Fornesus/Code/line3-eval-rerun-repos` were present. The pinned tool was run again on all ten, with network denied. Git status of each was the same before and after. The wrong and extra parts in the re-run record came out again.
- Probes used temporary folders only.

Assumptions, each open to the owner:

1. Class 1 means the tool differs from the design text at the pin. Class 2 means the design is silent, or its text gives a result it plainly did not intend. Class 3 means the tool's behaviour is right and the label is wrong.
2. A case is split when its parts have different causes (R3, R4, R5, O6).
3. "Safety order" means: a fault that can hide a part or change a total goes before one that cannot.

## 1. The three direct questions

### 1.1 Group 1: which licence ID does the design say the tool reports?

**The design does not say.** The words it has:

- §5.1: "Each part records `declaredLicenceId` from its statement and `licenceId` from the identification rules. The declaration is null if no statement names a licence."
- §2.2, the row for this shape: "Known | A file matches no known text | Unclear: the file was changed or is not known". It gives an answer, not an ID.
- §2.3: "Licence IDs and aliases are compared without regard to letter case. Only listed IDs and aliases count." It says how to compare, not which form to report.
- §2.1: classifiers are read "through the alias list". It does not say what `licenceId` holds for a name that is not in the list.
- §6.2: "The tool does not know the licence {licenceId}." This suggests that `licenceId` can hold an unknown name.

So a long form and a field with no matching text are both Class 2. Amendment B2 (section 4) gives the rule. One part of Group 1 is not silent: the labels that carry `LGPL-2.1-or-later` or `PSF-2.0` name licences that §4.2 says are not listed ("Not in the first list, so they read "Unclear": LGPL-2.1, …"). No rule can produce those IDs. Those parts are Class 3.

### 1.2 R7: are extra-list names runtime parts?

**Yes. The labels should have listed them. Class 3.** The design words:

- §1.3: "From `setup.py`, read only literal lists in `install_requires` and `extras_require`."
- §3.3: "A package is development-only when its lock entry has `"dev": true`, or it is in the `develop` section of `Pipfile.lock`, or, without a lock, it is named only in `devDependencies`. … When the tool cannot tell, the package is runtime."
- §3.2: the total includes "every dependency that is not development-only."
- §2.5: "A package that is not installed was not read. Its answer is the worse of "Unclear" and the answer of its lock field."

No rule makes an `extras_require` name development-only, so it is runtime. The first diagnosis said the same under A1 (cost note: "until then they are runtime (§3.3)"). The re-run record expected a `notRead[]` entry for three of these names but gave them no rows. `requests/setup.py` lines 103 to 107 hold the literal dictionary.

The tool does cite the wrong line for `pysocks` (O3). That is a separate fault.

### 1.3 R6, R8, R9, R10: what makes a separate part?

The design words:

- §1.1: "`bundled` | Code from another author that sits inside the tree: a folder with its own licence file or package licence field, or a licence notice in a source file."
- §1.2 names licence files as "`LICENSE*`, `LICENCE*`, `COPYING*`, `UNLICENSE*` files".
- §1.3: "A folder below the root is a bundled part if it holds a licence file, or a `package.json` with a licence field."
- §1.3: "Every other notice is a `bundled` part." and "A notice with an identical text in several files is one part with the first file in path order."

| Case | Meets the test? |
|---|---|
| R6, `test/vendor/qunit.js` line 1991 | **Yes.** It is a second notice, for other code (a diff algorithm by John Resig), with the trigger "Released under the". Its text differs from the block at line 1. |
| R8, folder `docs` | **By name only.** `licenses.rst` matches the pattern `LICENSE*`. It is a documentation page about a module. It holds no licence and no other author's code. |
| R9, folder `src/packaging` | **No.** `licenses` is a folder (a Python package), not a file. Nothing in `src/packaging` is a licence file. |
| R10, folder `tasks` | **By name only.** `licenses.py` matches `LICENSE*`. It is a script of the project. |

## 2. Case table

Classes: **1** tool fault, **2** design gap, **3** label fault. Packages are in section 6.

| Case | Subject | Class | Cause (file and function or rule, at the pin) | Fix shape | Pkg |
|---|---|---|---|---|---|
| R1 | underscore `docco`: label ID null, tool `MIT`, both Unclear | 2 | `licence.ts:235-237` (`decide`) sets `licenceId: value`, the declared field, when a file matches no known text. §2.2 and §5.1 do not say what to report. | B2: `licenceId` null, `declaredLicenceId` `MIT`. Fixture F1. | P2 |
| R2 | chardet root: label `LGPL-2.1-or-later`, tool null | 3 | The label took "or later" from the `setup.cfg` classifier. §1.2 reads no Python field for the root. §4.2 does not list LGPL-2.1, so the text cannot give it either. | Label: ID null, Unclear, `LICENSE:1`. | none |
| R3a | requests `chardet`: tool ID is the classifier string | 2 | `licence.ts:506-510`: an unknown classifier becomes `value`; `licence.ts:231-232` copies it to `licenceId`. Design silent. | B2: null. The string stays in `declaredLicenceId`. Fixture F2. | P2 |
| R3b | requests `chardet`: label `LGPL-2.1-or-later` | 3 | `METADATA` says `License: LGPL`; neither field nor classifier names 2.1 or "or later". The LGPL-2.1 text is not listed (§4.2). | Label: ID null. | none |
| R4a | httpie `chardet`: as R3a | 2 | As R3a. | B2. Fixture F2. | P2 |
| R4b | httpie `chardet`: as R3b | 3 | As R3b. | Label: ID null. | none |
| R5a | httpie `defusedxml`: tool ID is "Python Software Foundation License" | 2 | As R3a. | B2: null. Fixture F3. | P2 |
| R5b | httpie `defusedxml`: label `PSF-2.0` | 3 | PSF-2.0 is not listed (§4.2), and `License: PSFL` is not an alias. | Label: ID null. | none |
| R6 | underscore second part at `qunit.js:1991`, Unclear | 3 | The part follows §1.3. It reads Unclear because the line is "Released under the MIT license." and `licence.ts:385` accepts nothing after "license", as §1.3 says ("nothing after it on that line"). The labels list only line 1. | Label: add a bundled row, ID null, Unclear, `test/vendor/qunit.js:1991`. See J2. | none |
| R7 | requests: `cryptography`, `pyopenssl`, `pysocks`, `win-inet-pton` | 3 | `dependency-state.ts` `pythonNames` reads the `extras_require` literals, as §1.3 says. §3.3 makes them runtime. | Labels: add four rows, null, Unclear, evidence the `setup.py` line that names each (104, 104, 105, 106). | none |
| R8 | packaging part `docs` | 2 | `licence.ts:37` `filePattern` begins `license.*`, so `licenses.rst` is a licence file; `licence.ts:351` then makes the folder a part. This follows §1.2 `LICENSE*`. | B1: a plural-named documentation file needs licence content. Fixture F4. | P1 |
| R9 | packaging part `src/packaging`, null file and line (the E4 fault) | 1 | `filePattern` also matches the folder name `licenses`. `licence.ts:351` tests names, not files, so the parent becomes a part. `licenceFiles` (`licence.ts:312`) then tries to read the folder as a file, which adds a `notRead[]` entry and leaves no evidence. §1.2 says "files". | Count files only, and treat a licences folder by B1. Fixture F5. | P1 |
| R10 | packaging part `tasks` | 2 | `filePattern` matches `licenses.py`. It follows §1.2 `LICENSE*`. | B1: a source file is never a licence file. Fixture F6. | P1 |

R8, R9 and R10 also decide a total. The `packaging` tool total was Unclear against a hand total of Allowed with conditions. A copy of the clone without the three names gave "Allowed with conditions" and an empty `notRead[]`.

## 3. Found during diagnosis, outside the named cases

| No. | Where seen | Class | Cause | Fix shape | Pkg |
|---|---|---|---|---|---|
| **O1** | Probe only | 1 | `filePattern` does not match `LICENCE.COMMERCIAL`, `LICENCE-THIRD-PARTY`, `COPYING.LESSER`, `COPYING.commercial` or `UNLICENSE.extra`, though §1.2 says `LICENCE*`, `COPYING*`, `UNLICENSE*`. A root with an MIT `LICENSE` plus such a file reads **Allowed with conditions**. | Match the four prefixes as §1.2 says (B1). Fixture F7. | P1 |
| **O2** | Probe; same cause as R9 | 1 | A root or package with a `LICENSES/` folder gets "file could not be opened as UTF-8" for the folder, so the total is at least Unclear (`licence.ts:312-313`). | Read the folder's files only. Fixture F8. | P1 |
| **O3** | requests, re-run clone | 1 | `licence.ts:490-494` takes the first line in the file with the name token. `pysocks` cites `setup.py:56`, inside `test_requirements`, a list the design does not read. The declaring line is 105. §5.1: "they point to the line that lists it". The line does name the package, so protocol fix 5 did not catch it. | Keep the line number with each name from the list that was read. Fixture F9. | P2 |
| **O4** | httpie Spack recipe | 2 | `licence.ts:383` reports the SPDX text as written, `(Apache-2.0 OR MIT)`. Scoring ignored the brackets. | B2 item 3. Fixture F10. | P2 |
| **O5** | Probe only | 2 | A dependency with field `MIT` and a top-level `license.js` reads Unclear. Same family as R10. | B1. Fixture F6b. | P1 |
| **O6a** | Probe only | 1 | `licence.ts:519` reads only pattern-matching names under `dist-info`. §1.2 says `dist-info/licenses/`, "each file". A `licenses/COMMERCIAL.txt` beside an MIT `LICENSE` is never opened: **Allowed with conditions**. | Read each file in `dist-info/licenses/`. Fixture F11. | P1 |
| **O6b** | pygments and httpie clones | 2 | The literal fix for O6a would compare `licenses/AUTHORS` with licence texts, and `pygments` would turn Unclear. The design has no exception. | B1, attribution files. Fixture F12. | P1 |

One build caution, not a fault at the pin: `licence.ts:378` compares an SPDX line with `root.licenceId`. Under B2 that field is null for an unknown root licence. Compare with `declaredLicenceId` too, or the root's own SPDX lines become bundled parts.

## 4. Proposed amendments (not applied)

B-numbers avoid a clash with A1 to A11. Neither changes `licence-rules.json`.

### B1, §1.2, add after the source table

> A licence file is a file, never a folder. Its name starts with `LICENSE`, `LICENCE`, `COPYING` or `UNLICENSE`, ignoring letter case. Any text may follow.
>
> Two kinds of file are not licence files:
>
> 1. A file with a source extension from §1.3. It is read as a source file.
> 2. A `.md`, `.markdown` or `.rst` file whose name starts with `LICENSES` or `LICENCES`, unless it holds a §1.3 trigger phrase or a known licence text.
>
> A folder named `LICENSES` or `LICENCES`, ignoring letter case, is a licences folder. This includes `dist-info/licenses/`. Each file in it is a licence file, whatever its name, except a file with a source extension and a file whose name starts with `AUTHORS`, `CONTRIBUTORS` or `NOTICE`. A folder that holds a licences folder with at least one licence file is a bundled part. A licences folder is not a part of its own.

Cost and risk:

- A restriction written only in a source file named like a licence, with no trigger phrase, is not read.
- A restriction written only in a plural-named `.rst` or `.md` file, with no trigger phrase, is not read. This is a new path to a wrong Allowed. It is narrow. If the owner refuses it, drop item 2; R8 then stays, and the label must list the `docs` part.
- A restriction written only in an `AUTHORS` or `CONTRIBUTORS` file is not read.
- More files are read in licences folders, so some parts read Unclear that read Allowed today.

### B2, §5.1, add after the `declaredLicenceId` paragraph

> `declaredLicenceId` holds the statement as written. `licenceId` holds only a licence that the tool identified.
>
> 1. A listed ID or alias, in any letter case, is reported as the `id` of its entry in `licence-rules.json`. So `mit` and `MIT License` report `MIT`. `GPL-2.0-only` and `GPL-2.0-or-later` report `GPL-2.0`. The same applies to GPL-3.0, AGPL-3.0 and LGPL-3.0.
> 2. A `METADATA` classifier maps only as follows: "MIT License" to `MIT`; "Apache Software License" to `Apache-2.0`; "ISC License (ISCL)" to `ISC`; "Mozilla Public License 2.0 (MPL 2.0)" to `MPL-2.0`. Every other classifier is read as written and is identified only if it is a listed ID or alias. So "GNU Library or Lesser General Public License (LGPL)" and "Python Software Foundation License" identify nothing.
> 3. An expression is reported with each listed name replaced by its `id`. `AND`, `OR` and the brackets inside it stay. Brackets around the whole expression are removed. An `OR` expression that gives an answer other than Unclear keeps any unlisted name as written.
> 4. `licenceId` is null when nothing is identified: the statement names no listed licence and no text decides it; a licence file or block matches no known text; or the statement and a file disagree.
> 5. `UNLICENSED` is reported as written.
> 6. The reason for an unknown name uses the statement: "The tool does not know the licence {declaredLicenceId}." This replaces {licenceId} in §6.2.

Cost: no new source. No answer changes. The screen line "The licence is …" no longer shows for an unidentified name; the reason still names it. A saved licence baseline may show changed IDs once (not tested).

## 5. Fixtures

All belong in `src/collectors/licence.checks.ts`, built in a temporary folder (§9.2). "Site" means `.venv/lib/python3/site-packages/`. "MIT text" means the file in `licence-texts/`. Root is an MIT `LICENSE` unless the row says otherwise. Under §12.2 each lands with its fix.

| No. | Cases | Tree (files, fields, texts) | Expected answer | Expected evidence |
|---|---|---|---|---|
| F1 | R1 | Package `a`, field `MIT`, `LICENSE` = "The Lil License v1" and body | `a`: Unclear, `licenceId` null, declared `MIT` | `node_modules/a/LICENSE:1` |
| F2 | R3a, R4a | Site `p-1.dist-info`: `License: LGPL`, classifier "GNU Library or Lesser General Public License (LGPL)"; `requirements.txt` | Unclear, `licenceId` null, declared = the classifier string | the `METADATA` classifier line |
| F3 | R5a | As F2 with `License: PSFL` and classifier "Python Software Foundation License" | Unclear, `licenceId` null | the `METADATA` classifier line |
| F4 | R8 | `docs/licenses.rst` = a heading and prose, no trigger. Negative: `vendor/LICENSES.rst` = MIT text | No `docs` part; total Allowed with conditions. Negative: a `vendor` part | negative: `vendor/LICENSES.rst:1` |
| F5 | R9 | `src/a/licenses/__init__.py` and `_x.py`, no licence text | No `src/a` part; no `notRead[]` entry; Allowed with conditions | root `LICENSE:1` |
| F6 | R10 | `tasks/licenses.py`, no trigger | No `tasks` part; Allowed with conditions | root `LICENSE:1` |
| F6b | O5 | Package `a`, field `MIT`, `license.js` | `a`: Allowed with conditions, `MIT` | `node_modules/a/package.json` field line |
| F7 | O1 | Root MIT plus, one case each, `LICENCE.COMMERCIAL`, `LICENCE-THIRD-PARTY`, `COPYING.LESSER`, `UNLICENSE.extra` = "Commercial use is not allowed." | Unclear (today: Allowed with conditions) | the added file, line 1 |
| F8 | O2 | Root with no `LICENSE` file, only `LICENSES/MIT.txt` = MIT text. Second: `vendor/x/licenses/GPL.txt` = an unknown text | Root: Allowed with conditions, no `notRead[]`. Second: part `vendor/x`, Unclear | `LICENSES/MIT.txt:1`; `vendor/x/licenses/GPL.txt:1` |
| F9 | O3 | `setup.py`: `test_requirements = ['PySocks']` first, then `extras_require={'socks': ['PySocks']}` | `pysocks`: Unclear, "not installed" | the `extras_require` list line |
| F10 | O4 | Source file `# SPDX-License-Identifier: (Apache-2.0 OR MIT)` | Allowed with conditions, `licenceId` `Apache-2.0 OR MIT` | line 1 of the file |
| F11 | O6a | Site `a-1.dist-info`, `License-Expression: MIT`, `licenses/LICENSE` = MIT, `licenses/COMMERCIAL.txt` = "Commercial use is not allowed." | Unclear (today: Allowed with conditions) | `licenses/COMMERCIAL.txt:1` |
| F12 | O6b | As F11, with `licenses/AUTHORS` in place of `COMMERCIAL.txt` | Allowed with conditions | the `METADATA` expression line |

## 6. Package proposal

Two packages. Neither needs the other to build. P1 goes first because it can change a total and hide a part.

| Order | Package | Holds | Needs |
|---|---|---|---|
| 1 | **P1, which files are licence files** | O1, O6a, O6b, then R9, O2, R8, R10, O5 | B1 ruled. O1 is a plain fault and could be built first. O6a must land with O6b's exception. |
| 2 | **P2, ID form and one evidence line** | R1, R3a, R4a, R5a, O4, O3 | B2 ruled |

Not a fix package: the label corrections (R2, R3b, R4b, R5b, R6, R7). They go into the re-run protocol after B2 is ruled, and before the tool runs.

Class counts:

| Group | Class 1 | Class 2 | Class 3 | Entries |
|---|---:|---:|---:|---:|
| Named cases R1 to R10 | 1 | 6 | 6 | 13 |
| Outside items O1 to O6 | 4 | 3 | 0 | 7 |
| **Total** | **5** | **9** | **6** | **20** |

## 7. Rate statement

Start, from the re-run's "Gate counts" table: 82 scored, 69 right, 13 wrong (8 of them extra), 0 missed, 1 evidence fault.

With every Class 1 and Class 2 fix and every Class 3 label fix:

| Repo | Change to the 13 wrong | Scored | Right | Wrong |
|---|---|---:|---:|---:|
| underscore | R1 right; R6 labelled and right | 10 | 10 | 0 |
| chardet | R2 right | 3 | 3 | 0 |
| requests | R3 right; four R7 rows labelled and right | 17 | 17 | 0 |
| httpie | R4, R5 right | 13 | 13 | 0 |
| packaging | R8, R9, R10 parts no longer listed | 5 − 3 = 2 | 2 | 0 |
| five other repos | none | 34 | 34 | 0 |
| **Total** | | **82 − 3 = 79** | **79** | **0** |

Check: 69 already right + 10 turned right (R1 1, R2 1, R3 1, R4 1, R5 1, R6 1, R7 4) = 79. Five other repos: 4 + 18 + 9 + 2 + 1 = 34. 10 + 3 + 17 + 13 + 2 + 34 = 79.

**Bottom line: wrong 0 of 79 (0.0 percent), wrong Allowed parts 0, wrong Allowed totals 0, valid evidence 79 of 79.** The `packaging` total would be Allowed with conditions and match its hand total.

Other outcomes:

- **Label fixes only, no tool change:** right 69 + 6 (R2, R6, four R7) = 75, wrong 82 − 75 = 7, so 7/82 = 8.5 percent. E3 would pass. E4 would still fail (81/82, R9).
- **Both amendments refused**, labels fixed, R9 built: the `src/packaging` part goes, so 81 scored; wrong are R1, R3, R4, R5, R8, R10 = 6/81 = 7.4 percent.
- **O6a built without O6b:** `pygments` turns Unclear, 1/79.

**A passing E3 would prove little about the tool.** It can pass on label edits alone, with O1 and O6a still open.

Not proven:

- No fix is built and no fixture has run as a post-fix test. The counts come from editing rows in the record's tables.
- The new labels (R6, R7) and ID changes are **not blind**: they were written after the tool's output was seen. A later run needs labels fixed by rule before the tool runs.
- The `packaging` total was checked on a copy with the three names removed, not with a fixed tool.
- The same ten repos were used to find these faults and would be used to score the fixes. This does not show how the tool does on a repo it has not seen.
- O1 and O6a were found by probes of names that seemed likely. The search for other hidden files was not complete.

## 8. Judgment calls

- **J1, R2 to R5: Class 3 and Class 2 split.** The design is silent on the form of an unidentified ID (Class 2). It is not silent that LGPL-2.1 and PSF-2.0 are unlisted, so a label that names them is wrong (Class 3). The other choice is to add those two licences to the data file. That is a scope change, not a fix, and it is not proposed here.
- **J2, R6: Class 3, not Class 2.** §1.3 says "nothing after it on that line", and the line ends with a full stop. The result errs on the safe side. The owner may prefer that one final full stop counts as nothing; then this block reads MIT, the label says so, and it becomes Class 2. No text is proposed.
- **J3, R1: Class 2, not Class 1.** One can read "`licenceId` from the identification rules" as already requiring null. §2.2 gives no ID for that row, and §6.2 uses `{licenceId}` for unknown names, so the text does not settle it.
- **J4, R8 and R10: Class 2, not Class 1.** `licenses.py` and `licenses.rst` match `LICENSE*` as written. The code follows the design. R9 is Class 1 because a folder is not a file.
- **J5, O3: Class 1.** The cited line names the package, so it passed the re-run's checks. It is still not the line the part came from.
- **J6, R7: Class 3.** The A1 text does not say "runtime"; §3.3's last sentence does. The owner can rule extras development-only. That would change totals toward Allowed, so it needs its own ruling.

## 9. Pass lines

| Line | Result | Basis |
|---|---|---|
| D1 | PASS | R1 to R10 are classified, with R3, R4 and R5 split (section 2). |
| D2 | PASS | Every Class 2 entry points to B1 or B2, written out in full (section 4). |
| D3 | PASS | Every Class 1 and Class 2 entry has a fixture F1 to F12 (section 5). |
| D4 | PASS | Sections 1.1 to 1.3 quote the design. |
| D5 | PASS | Section 7. |
| D6 | PASS | 278 / 277 / 0 / 1 by the clean-build method at the pin. Only this file is added. |

Kill lines: no code changed and no amendment was applied.
