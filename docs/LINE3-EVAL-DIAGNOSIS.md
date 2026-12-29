# Line 3 licence evaluation: diagnosis (Stage 0)

Status: CLASSIFICATION ONLY. Nothing here is a fix go. No code, test or design line changes with this document. The amendments in section 4 are proposed and are not applied. Date: 2026-12-29. Owner ruling: Choice B.

## 0. Gate 0, method and assumptions

- Fresh clone at `/Users/Fornesus/Code/slop-resurrector-line3-eval-diagnosis`. HEAD and `origin/main`: `677fb64f711957bfd363f0459657c52451804b48`, parents `c37288fc…` and `36603df4…` in that order.
- Clean build (no `dist`, `npm ci`, `npm run build`, the CI `node --test` command): 243 tests, 242 pass, 0 fail, 1 skipped. Tool 0.29.0, schema 1.2, rules 4. No differential. Node 24.15.0.
- Sources: `docs/LINE3-EVAL-GATE.md`, `docs/LICENCE-DESIGN.md` ("design", cited as §), `src/collectors/licence.ts` ("code", cited as `licence.ts:line`), `src/collectors/dependency-state.ts`, `licence-rules.json` and `licence-texts/`, all at the pin.
- Observed, not only read: the pinned tool was run again on the ten gate clones in `/Users/Fornesus/Code/line3-eval-repos`. Git status of each clone was the same before and after. The failing results in the gate record came out again. Text cases were compared with the tool's own cleanup function. Probes and the discovery simulation ran on copies in a temporary folder.

Assumptions, each open to the owner:

1. **Class 2 or class 3 for a text that does not match.** §2.4 makes a near match Unclear, so under the design every unmatched text is "Unclear" today. This record uses class 2 when the label names the true licence and the design has no way to reach it. It uses class 3 when the label's licence claim is itself wrong for the file.
2. **Package 1 "can change a total"** is read as: the fault can produce a wrong Allowed total or hide a part. A fault that only reads a part as Unclear errs on the safe side and goes to Package 2.
3. A fault that is not the cause of a named failure, but would surface after its fix, is listed apart (section 2.4) and not counted as a case.

## 1. Readings that shape the results

- **Some labels are wrong.** `docco` ships "The Lil License v1", not MIT. The tool's Unclear is right (case 2).
- **httpie discovery is two faults.** Its installed packages were skipped against §1.3 (code), and its `setup.py` declarations are in no source list (design).
- **Fixing discovery alone would not make the httpie rows right.** On a copy with an empty `requirements.txt`, all 12 distributions were listed and the total became Unclear. `certifi`, `idna`, `pygments`, `pysocks`, `requests` and `requests-toolbelt` still read Unclear (section 2.4).
- **Two wrong-Allowed paths were reproduced** beyond httpie: a `setup.py` project with nothing installed, and a dependency with an unread `LICENSE.COMMERCIAL` file. Both read "Allowed with conditions" with an empty `notRead[]`.

## 2. Classification

Classes: **1** tool fault, **2** design gap, **3** label fault. Packages: **P1** discovery and total safety, **P2** text, ID forms and multiple files, **P3** evidence. **U** unassigned.

### 2.1 The 16 fixture rows

| Case | Subject | Class | Design § | Code at pin, or label source | Cause | Pkg |
|---|---|---|---|---|---|---|
| 1 | hasown `jiti`, `"license": "mit"` | 2 | §2.3 "Only exact aliases count. No fuzzy match on names." | `licence.ts:32-33`, `128-129` | IDs are compared with exact case. The design gives no case rule. | P2 |
| 2 | underscore `docco` | 3 | §2.2 "A file matches no known text → Unclear"; §2.4 | label read `package.json` only | `LICENSE` is "The Lil License v1". The label "MIT, Allowed with conditions" is false. Correct: Unclear, `node_modules/docco/LICENSE:1`. | none |
| 3 | underscore `eslint` | 2 | §2.4 step 2 "Remove the title line" | `licence.ts:75-76` | The file starts with the title "ESLint". The code removes only listed licence names. The design does not say what a title line is. Without that line the text matches MIT. A reading of "title line" as any first title would make this class 1. | P2 |
| 4 | underscore `qunit-cli` | 2 | §1.2 source table | `licence.ts:37`, `250-260`, `382` | The only statement is in `readme.md:69`. README files are in no source list. | U |
| 5 | underscore `uglify-js` | 2 | §2.2 "Unknown value, Any → Unclear"; §2.4 | `licence.ts:174-176`, `81-109` | Field `BSD` is unknown, so the file is never used. The file text also differs: title sentence, and the disclaimer names only "the copyright holder". | P2 |
| 6 | underscore bundled QUnit | 2 | §1.3 trigger list; §2.1 | `licence.ts:40`, `318` | "Released under the MIT license" is no trigger, so no part is made. With a trigger only, §2.4 would still read the block Unclear. | P1 |
| 7 | underscore bundled QUnit Extras | 2 | §1.3; §2.1 | `licence.ts:40`, `318` | Same fault as case 6, wording "Available under MIT license". | P1 |
| 8a | node-tutorial root, no file and line | 3 | §5.1 "For a root with no licence file, both are `null`" | gate scoring | The tool's null file and line follow the design. Scoring them as wrong evidence, and the label quote `package.json:1` "{", miss §5.1. | none |
| 8b | node-tutorial root, searched folder | 1 | §5.1 "`reason` says which folder was searched" | `licence.ts:113`, `191` | The reason reads "No licence was found for .." and does not say that a folder was searched. | P3 |
| 9 | chardet `sphinx-rtd-theme` | 1 | §5.1 "For a part with no licence, they point to the line that lists it" | `licence.ts:419-420` | The code looks for the normalized name `sphinx-rtd-theme`. The file says `sphinx_rtd_theme`, so no line is found. | P3 |
| 10 | requests root `LICENSE` | 2 | §2.4 "Each is a whole text" | `licence.ts:81-109`; `licence-rules.json` Apache-2.0 texts | The Apache text has no appendix and no "END OF TERMS AND CONDITIONS" line. No accepted text has that form. Same fault as case 13. | P2 |
| 11 | requests `certifi` | 2 | §2.2 "A file matches no known text"; §2.4 | `licence.ts:177-180` | The file is an MPL-2.0 notice about the certificate bundle, not the full licence. The design accepts no notice form. | P2 |
| 12a | requests `idna`, field and text | 2 | §2.1 "The classifier "BSD License" names no single licence and reads as unknown"; §2.2 "Unknown value" | `licence.ts:429-432`, `174-176` | The field blocks the text. The text also has a header and a fourth list item with other wording. | P2 |
| 12b | requests `idna`, list markers | 1 | §2.4 step 4 "Remove list markers at the start of items" | `licence.ts:47`, `69` | The reStructuredText marker `#.` is treated as a comment mark and leaves a stray full stop. | P2 |
| 13 | requests dependency `requests` | 2 | §2.4 | as case 10 | Same text and same fault as case 10. This row is also the project's own installed copy (label fault L5 note). | P2 |
| 14a | packaging root, files not read | 1 | §1.2 "`LICENSE*` … files" | `licence.ts:37` | `LICENSE.APACHE` and `LICENSE.BSD` do not match the file pattern and are never opened. | P1 |
| 14b | packaging root, choice | 2 | §2.2 "Each file matches a known ID → Those IDs, joined with AND"; "A file matches no known text → Unclear" | `licence.ts:177-189` | `LICENSE` is a three-line pointer that offers either file. The design has no OR rule for files. | P2 |
| 15 | packaging bundled hatch parser | 2 | §1.3 "A comment block is … a run of `//` or `#` lines"; §2.4 "Extra text before or after the licence makes it unequal" | `licence.ts:310-327` | The block holds "Adapted from" lines and a change note around a full MIT text. The MIT part alone matches. The label's line 10 differs from the block line 1 that §1.3 requires. | P2 |
| 16a | packaging dependency, files not read | 1 | §1.2 | `licence.ts:37`, `442` | As 14a, in `dist-info/licenses/`. | P1 |
| 16b | packaging dependency, pointer | 2 | §2.2 "Known field; a file matches no known text → Unclear" | `licence.ts:177-180` | The `METADATA` expression is right, but the pointer file matches no text. Same fault as 14b. This row is also the project's own installed copy. | P2 |

### 2.2 The 11 httpie rows

**Shared fault F1 (class 1, sub-case a of every row).** §1.1 makes a dependency a package the project "declares, locks or has installed". §1.3 says: "Without a lock file, every `dist-info` in `.venv`, `venv` or `env` is also listed." `licence.ts:396` (`if (!names.length) continue;`) skips the site-packages read at `399-408` when the folder holds no `pyproject.toml`, requirements or lock file. httpie's root has only `setup.py` and `setup.cfg`. No `notRead[]` entry is made.

A narrower reading of §1.3 (the venv rule applies only inside a "project folder") would move sub-case a into class 2. This record does not take it, because §1.1 includes installed packages and §0 takes the reading that cannot turn a doubt into Allowed. The owner can overturn this.

**Shared fault F2 (class 2, sub-case b of declared rows).** §1.3: "Every folder that holds `package.json` or one of the Python package files is a project folder." The reused list (§1.4; `licence.ts:286`, `395`) has no `setup.py` or `setup.cfg`, so a declared name is lost when nothing is installed.

| Row | Package | Declared in `setup.py` | Sub-cases | Expected after F1 under current design | Evidence |
|---|---|---|---|---|---|
| H1 | urllib3 | no | a | Allowed with conditions | `METADATA:8` |
| H2 | pygments | yes | a, b | Unclear (follow-on G1) | `licenses/LICENSE:1` |
| H3 | certifi | no | a | Unclear (case 11) | `licenses/LICENSE:1` |
| H4 | requests | yes | a, b | Unclear (case 13) | `LICENSE:1` |
| H5 | charset-normalizer | yes | a, b | Allowed with conditions | `METADATA:7` |
| H6 | defusedxml | yes | a, b | Unclear (as labelled) | `METADATA:16` |
| H7 | chardet | no | a | Unclear (as labelled) | `METADATA:15` |
| H8 | setuptools | yes | a, b | Allowed with conditions | `METADATA:6` |
| H9 | requests-toolbelt | yes | a, b | Unclear (follow-on G2) | `LICENSE:1` |
| H10 | idna | no | a | Unclear (cases 12a, 12b) | `METADATA:13` |
| H11 | pysocks | no | a | Unclear (follow-on G3) | `LICENSE:1` |

Evidence paths are under each distribution's `dist-info` in `.venv/lib/python3.13/site-packages/`. All sub-cases are **P1**. F1 alone clears the wrong Allowed total: `chardet` is listed and reads Unclear.

### 2.3 Label-side faults

| Case | Fault | Class | Design § missed |
|---|---|---|---|
| L1 | six: the installed copy of six was labelled as its own dependency | 3 | §1.1 root is "The audited project itself. Exactly one." |
| L2 | httpie: the same for httpie | 3 | §1.1 |
| L3 | JavaScript hand totals omitted the unlisted indirect packages (escape-string-regexp, hasown, underscore) | 3 | §3.2 "`notRead[]` entries … that say packages are not listed, make the total at least "Unclear"" |
| L4 | Empty first line quoted as evidence (requests `requests`, line 1; httpie `requests`, line 1) | 3 | §0 "Each names the file and line behind it"; §9.3 "with a quote" |

**L5 note, not in the gate record.** The self-copy fault is wider than L1 and L2. The labels for `chardet`, `idna`, `packaging` and `requests` also list the project's own installed copy. `chardet` and `idna` were counted Right, `packaging` and `requests` Wrong (cases 16 and 13). Under §1.3 as written, listing an installed self copy is not clearly wrong, because the design says nothing about it. Amendment A2 closes this. six escaped listing only because of fault F1: on a copy with a requirements file, the tool lists `six`.

### 2.4 Follow-on faults (surface only after F1)

| No. | Part | Class | Design § and code | Cause | Pkg | Fixture and expected |
|---|---|---|---|---|---|---|
| G1 | pygments | 2 | §2.4; `licence.ts:81-109` | Disclaimer says "COPYRIGHT OWNER", the accepted text says "COPYRIGHT HOLDER". | P2 | Field `BSD-2-Clause` plus that text: Allowed with conditions, `METADATA` expression line (A8) |
| G2 | requests-toolbelt | 2 | §2.2, §2.4; `licence.ts:177-180` | `LICENSE` is the Apache appendix notice, not the licence. Same shape as case 11. | P2 | Classifier Apache plus notice: Allowed with conditions, classifier line (A9) |
| G3 | pysocks | 2 | §2.4; `licence.ts:81-109`, `425-433` | BSD-3 text with "DAN HAIM" in the disclaimer, "whether in contract, strict liability" missing, and "DAMANGE". `License: BSD` is unknown. | P2 | Recommended: stays Unclear, `LICENSE:1`. The words differ, as in the §9.2 narrowed-condition ruling. The owner may instead accept it as a whole text; then this stays class 2 under A7 and A8. |

## 3. Fixtures

All belong in `src/collectors/licence.checks.ts`, built in a temporary folder (§9.2). "Site" means `.venv/lib/python3/site-packages/`. New variant texts are stored in `licence-texts/` with a `NOTICE.md` entry (§4.3), never as committed fixture licence files. "MIT text" and the like mean the file in `licence-texts/`.

| Case | Tree (files, fields, texts) | Expected answer | Expected evidence |
|---|---|---|---|
| 1 | `packages()` helper with one package `a`, `"license": "mit"`, no licence file (after A3) | `a`: Allowed with conditions, `licenceId` MIT | the `license` line of `node_modules/a/package.json` |
| 3 | Package `eslint`, field `MIT`, `LICENSE` = line "ESLint", then "Copyright (c) 2013 A. All rights reserved.", then MIT body (A4). Second package with title "Non-commercial use only" | `eslint`: Allowed with conditions. Second: Unclear | `package.json` field line; second: `LICENSE:1` |
| 4 | Package `a`, no field, no licence file, `readme.md` with "## License" and "`a` is released under the MIT license." (A5). Second package whose section also says "except the examples" | `a`: Allowed with conditions. Second: Unclear | the sentence line of `readme.md`; second: its `package.json` or listing line |
| 5 | Package `a`, field `BSD`, `LICENSE` = uglify-js text (A7, A8). Second with one disclaimer word changed | `a`: Allowed with conditions, BSD-2-Clause. Second: Unclear | `LICENSE:1` for both |
| 6 | `test/vendor/q.js` starting `/*!`, a copyright line, "Released under the MIT license", `*/`; root MIT, own code no (A6) | bundled `q.js notice`: Allowed with conditions, total includes it | `test/vendor/q.js:1` |
| 7 | As 6 with "Available under MIT license <http://mths.be/mit>". Negative: "Available under MIT license for non-commercial use" | Allowed with conditions. Negative: Unclear | `…:1` |
| 8b | Root `package.json` with no licence field, no licence file, own code no | Unclear; `file` and `line` null; `reason` says the root folder was searched | screen line "Source: no licence file was found in ." |
| 9 | `docs/requirements.txt` = "httpbin-extra" line 1, "sphinx" line 2, "sphinx_rtd_theme>=1.0.0,<2" line 3, "httpbin" line 4; nothing installed | all Unclear, "not installed" | each part points to its own line: `sphinx-rtd-theme` 3, `httpbin` 4 |
| 10 | Root `LICENSE` = Apache-2.0 cut after "additional liability." (A8). Second with a clause added at the end | Allowed with conditions. Second: Unclear | `LICENSE:1` |
| 11 | Site `certifi-1.dist-info`: `License: MPL-2.0`, `licenses/LICENSE` = certifi notice; `requirements.txt` (A9). Second with field `MIT` | Allowed with conditions. Second: Unclear | `METADATA` `License` line; second: `licenses/LICENSE:1` |
| 12a | Site `idna-1.dist-info`: classifier "BSD License", `LICENSE.rst` = idna 2.10 text (A7, A8). Second with a text that matches nothing | Allowed with conditions, BSD-3-Clause. Second: Unclear | `LICENSE.rst:1` |
| 12b | Root `LICENSE` = BSD-3-Clause text with each item marked `#.` | Allowed with conditions | `LICENSE:1` |
| 13 | As 10, installed: site `requests-1.dist-info`, `License-Expression: Apache-2.0`, `licenses/LICENSE` = the cut text, first line empty | Allowed with conditions | `METADATA` expression line |
| 14a | Package `a`, field `MIT`, `LICENSE` = MIT, `LICENSE.COMMERCIAL` = "Commercial use is not allowed." | Unclear (today: Allowed with conditions) | `node_modules/a/LICENSE.COMMERCIAL:1` |
| 14b | Root `LICENSE` = packaging pointer text, `LICENSE.APACHE`, `LICENSE.BSD` (A10). Second with one extra pointer sentence | `Apache-2.0 OR BSD-2-Clause`, Allowed with conditions, chosen Apache-2.0. Second: Unclear | `LICENSE:1` |
| 15 | `src/x.py`: "#" block with "Adapted from:" line, "MIT License", copyright, MIT body, change note (A11). Negative: note "You must not sell this file." | Allowed with conditions. Negative: Unclear | `src/x.py:1` |
| 16a | Site `p-1.dist-info`, `License-Expression: MIT`, `licenses/LICENSE` = MIT, `licenses/LICENSE.COMMERCIAL` as 14a | Unclear | `licenses/LICENSE.COMMERCIAL:1` |
| 16b | Site `p-1.dist-info`, `License-Expression: Apache-2.0 OR BSD-2-Clause`, the three files of 14b under `licenses/` | Allowed with conditions | `METADATA` expression line |
| H1, H3, H7, H10, H11 (a) | `setup.py` and `setup.cfg` only; site `dep-1.dist-info` (`License-Expression: MIT`) that `setup.py` does not name, and `copyleft-1.dist-info` (classifier LGPL) | `dep`: Allowed with conditions; `copyleft`: Unclear; total Unclear | each `METADATA` field line |
| H2, H4, H5, H6, H8, H9 (a) | Same tree with `install_requires=['dep']` | `dep` listed once: Allowed with conditions | `METADATA` field line |
| H2, H4, H5, H6, H8, H9 (b) | `setup.py` with literal `install_requires=['dep']`, root `LICENSE` = MIT, nothing installed (A1). Second with `install_requires.extend(other)` | `dep`: Unclear, "not installed", total Unclear. Second: `notRead[]` "indirect packages are not listed" | the `setup.py` line that names `dep` |

One fixture may serve all rows of one shared fault. Under the growth rule (§12.2), each lands in the same change as its fix.

## 4. Proposed amendments (not applied)

Each needs a new `rulesVersion` where rules data change (§4.1).

**A1, §1.3, add after "Project folders":**
> The Python package files are `pyproject.toml`, `setup.py`, `setup.cfg`, `requirements*.txt`, `Pipfile.lock`, `poetry.lock` and `uv.lock`. From `setup.py`, read only literal lists in `install_requires` and `extras_require`. From `setup.cfg`, read `install_requires` and `extras_require`. The file is never run. If a list is built or changed in any other way, `notRead[]` says that indirect packages are not listed.

Cost: reads `setup.py` and `setup.cfg` for names. No new wrong-Allowed risk, because it only adds parts or `notRead[]` entries. More totals read Unclear (httpie's `setup.py` calls `.extend`). Whether `extras_require` names are development-only needs its own ruling; until then they are runtime (§3.3).

**A2, §1.3, add under "Python dependencies":**
> An installed distribution whose normalized name equals the project's own name is the project itself. It is not a dependency. The name comes from the project's `pyproject.toml`, `setup.cfg` or literal `setup.py` name. If no name is found, the distribution stays a dependency.

Cost: reads the project name. Risk: a distribution with the project's name but other content (an older release under another licence, or a name collision) is not judged, while the root is judged from the tree. With own code yes, neither is judged; the owner should weigh that.

**A3, §2.3, replace "Only exact aliases count. No fuzzy match on names.":**
> Licence IDs and aliases are compared without regard to letter case. Only listed IDs and aliases count. No fuzzy match on names.

Cost: no new source. Very low risk: case does not separate two licences in the list.

**A4, §2.4, step 2, add:**
> The title line is the first line when it is the name of a listed licence, or when it equals the name of the part, ignoring letter case.

Cost: no new source. Risk: low; a line with any other words stays and blocks the match.

**A5, §1.2, add a row "README licence section" (Dependency only), and add:**
> When a dependency has no licence field and no licence file, read its `README*` file. A section headed "License" or "Licence" counts as a stated field only when it is exactly one sentence of the form "<name> is released under the <ID> license." with one listed ID.

Cost: reads README files of such dependencies. New wrong-Allowed risk: the README is out of date or speaks of one component only. Declining A5 keeps these parts Unclear, which is safe.

**A6, §1.3, add to the trigger list `Released under the` and `Available under`, and add:**
> A comment block that states "Released under the <ID> license" or "Available under <ID> license", with an optional URL and nothing after it on that line, names that licence, as a stated field does. A block that also holds "not", "no", "may", "must" or "only" reads "Unclear". A block that holds a trigger and no such line reads "Unclear".

Cost: more source blocks become parts. New wrong-Allowed risk: the licence is taken from a name, with no text; a restriction written elsewhere in the file is not seen. More Unclear parts from loose phrases.

**A7, §2.2, add a row, and in §2.1 replace "names no single licence and reads as unknown":**
> "BSD", "BSD License" and "BSD-like" name a family, not one licence. When the field is a family name and every licence file matches a known ID in that family, the part has those IDs. Otherwise it reads "Unclear".

Cost: no new source. Low risk: a known whole text is still required.

**A8, §2.4, add:**
> The following are accepted whole texts, each stored as its own file with its publisher or package: Apache-2.0 without the appendix and without the "END OF TERMS AND CONDITIONS" line; the `uglify-js` BSD-2-Clause text; the `idna` 2.10 BSD-3-Clause text; the `pygments` BSD-2-Clause text.

Cost: four reference texts and their `NOTICE.md` terms (§4.3). Risk limited to those exact texts.

**A9, §2.4, add:**
> A publisher's standard notice that refers to a licence (the Apache appendix notice, the MPL Exhibit A notice) is an accepted text of that licence only when a stated field names the same ID. The `certifi` notice file is stored as one whole text.

Cost: notice texts stored. Risk: the full terms are not in the package, and a changed copy elsewhere is not seen. Without a field the part stays Unclear.

**A10, §2.2, add a row:**
> A licence file whose whole cleaned text equals a stored pointer text that offers "either" of named files in the same folder → the IDs of those files, joined with OR. If a named file is absent or matches no known text, or any other licence file exists, the part reads "Unclear".

Cost: reads the named sibling files. New wrong-Allowed risk: OR takes the better side, so a wrong pointer match would hide the worse licence. Whole-text match only; no reading of free wording.

**A11, §2.4, add:**
> In a source comment block (not a licence file), a known text matches when it runs from the licence title or copyright line to the licence's last sentence, and no other line of the block holds the word "may", "must", "only", "shall", "permission", "condition", "use", "sell" or "commercial".

Cost: no new source. New wrong-Allowed risk: a restriction outside the span that uses none of those words is ignored. The five words of §2.4 cannot serve as the guard, because the hatch change note holds "not".

## 5. Re-run protocol fixes (label side)

Same 10 repos, same 10 pins, same pass lines E1 to E5.

1. **A project is never its own dependency.** Remove the project's own installed copy from labels and from tool parts before scoring. It is not Right, Wrong, Missed or Extra. Apply this to all six Python repos, not only six and httpie. If A2 is rejected, keep this scoring rule and record the exclusion.
2. **Hand totals apply §3.2.** For each repo, first write the list of expected `notRead[]` conditions: unlisted indirect packages (no JavaScript lock file; Python with no lock file and no `.venv`), uninstalled runtime parts, unread source files. Then write two columns: worst labelled part, and total after §3.2. The total is at least Unclear when the list is not empty.
3. **Evidence quotes must hold.** Before the tool runs, a script checks every label: the file exists, the line exists, the quote is non-empty text equal to text on that line. A person then confirms that the quote supports the licence or the listing. A label that fails is marked DEFECTIVE and fixed before the run. After the run, no label changes. A root with no licence file has null file and line and names the searched folder (§5.1).
4. **Labels read the files.** For each part, open every licence file, not only the field, and apply the §2.2 table and §2.4. This would have caught case 2.
5. **Tool evidence is checked for the name.** For a listing line, the cited line must name that part. This would have caught the `httpbin` line in section 6.
6. **Same inputs.** The gate installs had no version locks. Install the exact distribution and package versions that the gate labels name, and record the full installed list.

## 6. Found during diagnosis, outside the named cases

Not counted in section 7.

- **O1, class 1, P3.** requests `httpbin` cites `requirements-dev.txt:3` (the `pytest-httpbin` line). It is listed on line 5. `licence.ts:419-420` matches a substring. The gate counted this Right. The case 9 fixture covers it.
- **O2, class 1, P1.** idna and packaging report "indirect packages are not listed" for the root although each has a `.venv` and no dependencies. §1.3 makes that entry only when there is no lock file and no such folder. Cause: `dependency-state.ts:62` returns "unknown" for `[project]` with no or an empty `dependencies` list, and `licence.ts:402` records it. It turns a correct total "Allowed with conditions" into Unclear, which E2 did not count. Both repos' total would still miss after the listed fixes. Fixture: `[project]` with `dependencies = []`, MIT root, empty `.venv` site folder; expect no `notRead[]` entry and Allowed with conditions.
- **O3, class 1.** `licence.ts:45`, `62` protect many more words (including "rights" and "reserved") than §2.4 step 2 names, so a line such as "Copyright … All rights reserved." is not removed as a statement. No case above changes its result because of this: the slot match absorbs the line.

## 7. Summary

Named cases: 31 (16 rows, 11 httpie rows, 4 label faults). The two E4 evidence defects are rows 8 and 9. Sub-cases make 41 classified entries.

| Group | Class 1 | Class 2 | Class 3 | Entries |
|---|---:|---:|---:|---:|
| 16 fixture rows | 5 | 13 | 2 | 20 |
| 11 httpie rows | 11 | 6 | 0 | 17 |
| 4 label faults | 0 | 0 | 4 | 4 |
| **Total** | **16** | **19** | **6** | **41** |

| Package | Entries | Which |
|---|---:|---|
| P1 | 21 | 6, 7, 14a, 16a, H1a–H11a, and b of H2, H4, H5, H6, H8, H9 |
| P2 | 11 | 1, 3, 5, 10, 11, 12a, 12b, 13, 14b, 15, 16b |
| P3 | 2 | 8b, 9 |
| Unassigned | 1 | 4: README as a licence source is neither discovery, matching nor evidence, and the fault errs on the safe side |

Amendments for the owner's ruling, with the entries each one serves:

| No. | Title | Serves |
|---|---|---|
| A1 | Read `setup.py` and `setup.cfg` as Python package files | b of H2, H4, H5, H6, H8, H9 |
| A2 | A project is not its own dependency | L5 note, protocol fix 1 |
| A3 | Licence IDs ignore letter case | 1 |
| A4 | Define the title line | 3 |
| A5 | README licence section for dependencies with nothing else | 4 |
| A6 | Short "released under" notices in source | 6, 7 |
| A7 | BSD family names let the text decide | 5, 12a |
| A8 | Four more accepted whole texts | 5, 10, 12a, 13, G1 |
| A9 | Standard licence notices with a matching field | 11, G2 |
| A10 | "either" pointer files read as OR | 14b, 16b |
| A11 | A licence inside a source comment with other text | 15 |

**Unknown or unproven:** no fix has been built, so no fixture has run and no claim is made that E2 or E3 will pass after the packages; the fixtures' expected results are read from the design and proposed text, and the G1–G3 causes were read from the files and the tool's output, not isolated one difference at a time.
