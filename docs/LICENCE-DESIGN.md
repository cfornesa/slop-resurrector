# Design: licence and provenance inspection (line 2)

Status: DESIGN ONLY. Nothing here is a build go. No code, test, README or SRS line changes with this document. Date: Dec 28, 2026. Read at `main` `4d4548ff38b2db15d849fdb177461ed1d741bade`, tool version 0.25.0.

The answer this design produces is information, not legal advice.

## 0. Rulings, assumptions and baseline

### Rulings on the record

- Build order, line 2: licence and provenance inspection runs before alignment work on inherited code.
- R-2: the answer assumes one use. "You change this code, then give it, sell it, or host it for others."
- R-3: no licence file reads as "Unclear". The flow asks one question, "Did you write this code?", so the user's own root project is not judged.
- Four answers: Allowed, Allowed with conditions, Not allowed, Unclear. Each names the file and line behind it.

### Choices this design makes that the owner can overturn

These fill gaps in the record. Each takes the reading that cannot turn a doubt into "Allowed", except C2.

| No. | Choice | Section |
| --- | --- | --- |
| C1 | A package that is not installed reads "Unclear", even when the lock file states its licence. This follows `docs/SCOPING-DEC28.md` 4.4. | 2.5 |
| C2 | "Counted apart" means a development-only package does not change the total. It is shown on its own line. | 3.3 |
| C3 | When there is no part to judge, the total is "Unclear". | 3.2 |
| C4 | If the own-code question is not answered, the root project is judged. | 3.4 |
| C5 | `"license": "UNLICENSED"` in a package file reads "Not allowed". | 2.3 |
| C6 | A licence file that matches no known text makes its part "Unclear", even when a package field names a known licence. | 2.2 |
| C7 | A licence that forbids one of the three ways in R-2 reads "Not allowed". | 4.2 |

### Baseline

Recorded from the lane brief. This lane changes no code and did not run the suite or the audits. Gate 0 was run: the fresh clone's HEAD and `origin/main` both equalled the pin.

| Measure | Value at the pin |
| --- | --- |
| Suite | 184 tests, 183 pass, 0 fail, 1 skipped |
| Plain audit | 40 PASS, 11 FAIL, 34 INDETERMINATE of 85 |
| Sample audit | 43 PASS, 11 FAIL, 31 INDETERMINATE of 85 |

The build lane records its own baseline at its own pin.

### Facts from the code that shape the design

- `detectDependencyState` (`src/collectors/dependency-state.ts`) reads only the root folder. It returns file names, counts and a state. It does not return package names.
- `package-lock.json` at the pin has lock version 3 and 103 package entries. All 103 carry a licence field. 4 are development-only.
- In an installed copy of this repo, all 103 packages have a licence file, and each `package.json` field equals the lock field.
- A trial cleanup of those files (drop titles, copyright lines, quote marks and spacing) gave 3 wordings for 91 MIT packages, and 1 or 2 for each other licence. The trial is not the final algorithm.
- `src/dashboard/pages.ts` holds the full MIT text for Simple.css in a comment from line 12. Line 35 names it again inside a string.
- `package.json` in this repo has no licence field. The root licence is in `LICENSE` (Apache-2.0 with a filled-in appendix).
- `run.json` `collectors[]` is compared between runs (`compare`, `src/play/progress.ts`). A change there blocks Resolved and clearing.
- `toolVersion` is written twice in `src/cli.ts`.

## 1. Parts

### 1.1 What a part is

| Kind | What it is |
| --- | --- |
| `root` | The audited project itself. Exactly one. |
| `bundled` | Code from another author that sits inside the tree: a folder with its own licence file or package licence field, or a licence notice in a source file. |
| `dependency` | A package the project declares, locks or has installed. JavaScript or Python. |

A workspace or a lock entry with `"link": true` points to a folder in the tree. It is a `bundled` part, not a dependency.

### 1.2 Sources read for each part

| Source | Root | Bundled | Dependency |
| --- | --- | --- | --- |
| `LICENSE*`, `LICENCE*`, `COPYING*`, `UNLICENSE*` files | root folder | its folder | its installed folder or `dist-info` |
| `NOTICE*` files | root folder | its folder | its installed folder |
| `LICENSES/` folder, each file | root folder | its folder | its installed folder or `dist-info/licenses/` |
| `package.json` `license` or `licenses` field | root file | its file | installed file |
| `package-lock.json` `license` field | none | link entries | each entry |
| Python `dist-info/METADATA` | none | none | installed package |
| `SPDX-License-Identifier` lines and licence blocks in source files | yes | yes | not read |

Owner ruling, Dec 29, 2026, Choice A, B1.

> A licence file is a file, never a folder. Its name starts with `LICENSE`, `LICENCE`, `COPYING` or `UNLICENSE`, ignoring letter case. Any text may follow.
>
> Two kinds of file are not licence files:
>
> 1. A file with a source extension from §1.3. It is read as a source file.
> 2. A file whose name starts with `LICENSE`, `LICENCE`, `COPYING` or `UNLICENSE` and ends with `.md`, `.markdown`, `.rst` or `.json`, unless it holds a §1.3 trigger phrase or a known licence text. Read the file for this test only. If it fails the test, it makes no part.
>
> Continuation ruling, Dec 29, 2026, Choice A: item 2 covers singular and plural names. A §1.3 trigger phrase counts anywhere in the file, including quoted material. The tool does not test for quotation.
>
> A folder named `LICENSES` or `LICENCES`, ignoring letter case, is a licences folder. This includes `dist-info/licenses/`. Each file in it is a licence file, whatever its name, except a file with a source extension and a file whose name starts with `AUTHORS`, `CONTRIBUTORS` or `NOTICE`. A folder that holds a licences folder with at least one licence file is a bundled part. A licences folder is not a part of its own.

A `NOTICE` file is never compared with a licence text. It adds a condition: "Keep the NOTICE file."

Source files inside installed packages are not searched for notices. The limit lines in section 6 cover this.

### 1.3 How parts are found

**Walk the tree once.** Skip `.git`, `node_modules`, `.venv`, `venv`, `env`, `runs` and `dist`. Do not follow a link whose real path leaves the repo. Record it in `notRead[]`.

**Project folders.** Every folder that holds `package.json` or one of the Python package files is a project folder, not only the root. A project with `client/` and `server/` folders is common. Dependencies are read for each project folder.

2026-12-29, Choice B, A1, A2 and A6 ruled.

The Python package files are `pyproject.toml`, `setup.py`, `setup.cfg`, `requirements*.txt`, `Pipfile.lock`, `poetry.lock` and `uv.lock`. From `setup.py`, read only literal lists in `install_requires` and `extras_require`. From `setup.cfg`, read `install_requires` and `extras_require`. The file is never run. If a list is built or changed in any other way, `notRead[]` says that indirect packages are not listed.

An installed distribution whose normalized name equals the project's own name is the project itself. It is not a dependency. The name comes from the project's `pyproject.toml`, `setup.cfg` or literal `setup.py` name. If no name is found, the distribution stays a dependency.

**Bundled folders.** A folder below the root is a bundled part if it holds a licence file, or a `package.json` with a licence field. A subfolder `package.json` with no licence field and no licence file belongs to its parent.

**Source notices.** Read each JavaScript and Python source file (`.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, `.cts`, `.py`), up to 2 MiB. A larger file goes to `notRead[]`. A notice counts only in a comment that starts at the start of a line (`/*`, `//` or `#`), and only if it holds one of:

- `SPDX-License-Identifier:`
- `Permission is hereby granted`
- `Redistribution and use in source and binary forms`
- `Licensed under the Apache License`
- `GNU General Public License`, `GNU Lesser General Public License` or `GNU Affero General Public License`
- `Mozilla Public License`
- `@license`
- `Released under the`
- `Available under`

A comment block that states "Released under the <ID> license" or "Available under <ID> license", with an optional URL and nothing after it on that line, names that licence, as a stated field does. A block that also holds "not", "no", "may", "must" or "only" reads "Unclear". A block that holds a trigger and no such line reads "Unclear".

A comment block is one `/* */` comment, or a run of `//` or `#` lines.

- An `SPDX-License-Identifier` line with the same licence as the root project, and no full licence text, belongs to the root project.
- Every other notice is a `bundled` part. Its path is the source file. Its evidence line is the first line of the comment block.
- A notice with an identical text in several files is one part with the first file in path order.

The build keeps these trigger phrases out of its own comments, so that the tool does not report itself.

**JavaScript dependencies.** From `package-lock.json`: every `packages` entry with a key under `node_modules/`. Names declared in `package.json` and absent from the lock are added. With `yarn.lock`, `pnpm-lock.yaml`, `bun.lockb` or no lock file, only declared names are listed, and `notRead[]` gets one entry: indirect packages are not listed.

**Python dependencies.** Names from a lock file (`poetry.lock`, `uv.lock`, `Pipfile.lock`), or else declared names. Without a lock file, every `dist-info` in `.venv`, `venv` or `env` is also listed. Without a lock file and without such a folder, `notRead[]` says that indirect packages are not listed. Python lock files carry no licence field, so Python licences come from installed metadata only.

### 1.4 Reuse of `dependency-state.ts`

Reused unchanged in behaviour:

- `detectDependencyState`, for the `dependencyState` record. Its output shape must not change, because it is compared between runs.
- The `jsNames`, `pythonNames` and `normalized` functions, and the site-packages search.

The build exports those functions and moves the site-packages search into one exported function. That is the only change to the file. Both audits prove it changed nothing.

New reading, all in `src/collectors/licence.ts`:

1. Lock entries: path, version, `license`, `dev`, `link`, and the line number of each.
2. Installed `package.json` for each lock path: `license`, `licenses`.
3. `dist-info/METADATA` headers and the licence files in each `dist-info`.
4. Licence, notice and `LICENSES/` files.
5. Source file comments.

## 2. Identification

### 2.1 Order

1. A stated field: `package.json`, lock entry, `METADATA`, or SPDX line.
2. Text comparison of licence files and blocks with known texts.

For `METADATA` the field order is `License-Expression`, then `License` when it is one known ID or alias, then the licence classifiers through the alias list. A long `License` value is treated as a licence text. "BSD", "BSD License" and "BSD-like" name a family, not one licence. When the field is a family name and every licence file matches a known ID in that family, the part has those IDs. Otherwise it reads "Unclear".

Owner ruling, Dec 29, 2026, Choice B, A7.

### 2.2 When a field and a file both exist

| Field | Licence file or files | Result |
| --- | --- | --- |
| Known | None present | The field |
| Known | Each file matches an ID the field names | The field |
| Known | A file matches a known ID the field does not name | Unclear: the two disagree |
| Known | A file matches no known text | Unclear: the file was changed or is not known |
| None | Each file matches a known ID | Those IDs, joined with AND |
| None | A file matches no known text | Unclear |
| `SEE LICENSE IN <file>` | The named file | The match of that file, or Unclear |
| Unknown value | Any | Unclear |

The licence that ships a second text names it in the data file. LGPL-3.0 also ships the GPL-3.0 text, and that is not a disagreement.

### 2.3 Field values

- An expression follows SPDX: `OR`, `AND`, brackets. `AND` binds before `OR`.
- `WITH` exceptions read as unknown.
- A legacy `licenses` array reads as unknown, because it does not say whether the user may choose.
- `UNLICENSED` is the npm way to say that no use is granted. It reads "Not allowed".
- `-or-later` and `-only` forms map to the same data entry through `aliases`. Licence IDs and aliases are compared without regard to letter case. Only listed IDs and aliases count. No fuzzy match on names.

Owner ruling, Dec 29, 2026, Choice B, A3.

### 2.4 Text comparison

A file matches a licence only if it is equal to one of that licence's texts after this cleanup:

1. Normalise line ends. Remove comment marks and Markdown marks at the start of lines.
2. Remove the title line and copyright statement lines. A statement line starts with "Copyright" followed by `(c)`, `©`, a year, `[` or `<`, or is "All rights reserved". A line that holds "not", "no", "may", "must" or "only" is never removed.
3. Fill name slots, such as the owner name in BSD-3-Clause. A slot is at most 100 characters and may not hold those same five words.
4. Remove list markers at the start of items. Remove quote marks. Join all whitespace, including paragraph wraps, to one space. Ignore letter case. Remove one full stop at the end of the cleaned text.

Then the two texts must be equal, character for character. There is no score and no threshold. A near match is "Unclear", never the known licence.

- Extra text before or after the licence makes it unequal. This includes a clause added after "END OF TERMS AND CONDITIONS".
- A licence can have several accepted texts, for example with and without its appendix. Each is a whole text.

Owner ruling, Dec 29, 2026, Choice B, A4.

The title line is the first line when it is the name of a listed licence, or when it equals the name of the part, ignoring letter case.

Owner ruling, Dec 29, 2026, Choice B, A8.

The following are accepted whole texts, each stored as its own file with its publisher or package: Apache-2.0 without the appendix and without the "END OF TERMS AND CONDITIONS" line; the `uglify-js` BSD-2-Clause text; the `idna` 2.10 BSD-3-Clause text; the `pygments` BSD-2-Clause text.

Owner ruling, Dec 29, 2026, Choice B, A9.

A publisher's standard notice that refers to a licence (the Apache appendix notice, the MPL Exhibit A notice) is an accepted text of that licence only when a stated field names the same ID. The `certifi` notice file is stored as one whole text.

Owner ruling, Dec 29, 2026, Choice B, A10.

A licence file whose whole cleaned text equals a stored pointer text that offers "either" of named files in the same folder → the IDs of those files, joined with OR. If a named file is absent or matches no known text, or any other licence file exists, the part reads "Unclear".

Owner ruling, Dec 29, 2026, Choice B, A11.

In a source comment block (not a licence file), a known text matches when it runs from the licence title or copyright line to the licence's last sentence, and no other line of the block holds the word "may", "must", "only", "shall", "permission", "condition", "use", "sell" or "commercial".

Owner ruling, Dec 28, 2026, Fix package 1. The re-run found 19 wrong parts of 148, 12.84 percent, with 0 wrong Allowed. The cleanup covers slot brackets, copyright statements and presentation. The named added-line MIT texts are accepted as whole variants. Class (d) stays Unclear. The entities disclaimer does not match. Correction, Dec 28, 2026: the diagnoses showed a removed Apache definition, an escape-html copyright line, two inserted MIT headings and three missing final periods. The paragraph test and final-period rule preserve the definition and absorb the presentation differences. The two heading variants are stored as whole texts.

A paragraph immediately after a removed copyright statement is part of that statement if it contains a URL or email address, has no grant, condition or disclaimer word, and comes before the first grant. Keep the whole paragraph if any test fails.

The TypeScript Apache-2.0 text without the appendix is an accepted whole text. The terms match the publisher text after presentation cleanup.

Owner ruling, Dec 29, 2026: The second correction answers the third diagnosis of the tinypool attribution and TypeScript appendix.

### 2.5 Parts that cannot be read

- A part with no readable licence is never Allowed. Its answer is "Unclear".
- A package that is not installed was not read. Its answer is the worse of "Unclear" and the answer of its lock field. It goes to `notRead[]` with the reason "not installed".
- A file that is too large, is not UTF-8 text, or cannot be opened goes to `notRead[]`.

Cost of C1: a lock file can list packages for other operating systems, which are never installed. A runtime package of that kind keeps the total at "Unclear". A development-only one does not change the total. The relaxing ruling would be: "An uninstalled optional package that names an operating system or processor is answered from its lock field."

## 3. The answer rule

### 3.1 Ranks

Ruled Dec 29, 2026 (Choice B): The reason for a root project or an installed distribution with no licence file names the folder that was searched: the project root folder for the root part and the package folder for an installed part.

Worst first: **Not allowed, Unclear, Allowed with conditions, Allowed.**

- "A OR B": take the better of the two. Keep the conditions of the chosen side. On a tie, take the first side. `licenceId` keeps the whole expression and `chosen` names the side.
- "A AND B": take the worse of the two. Keep the conditions of both.

### 3.2 Total

The total is the worst answer among:

1. the root part, unless the user wrote the code;
2. every bundled part;
3. every dependency that is not development-only.

`notRead[]` entries that concern a runtime part or a source file, or that say packages are not listed, make the total at least "Unclear". Something that was not read can never improve the answer.

If there is no part to judge, the total is "Unclear" and the screen says why.

`decidedBy` names the first part with the worst rank, in the order root, bundled, dependency, then path. The answer's file and line come from it.

### 3.3 Development-only packages

A package is development-only when its lock entry has `"dev": true`, or it is in the `develop` section of `Pipfile.lock`, or, without a lock, it is named only in `devDependencies`. `devOptional` counts as runtime. When the tool cannot tell, the package is runtime.

Development-only parts stay in `parts[]` with `dev: true`. They do not change the total. The screen shows their count and their worst answer.

A build tool can copy a development package into the shipped program. The tool cannot see that. A limit line says so.

### 3.4 The own-code question

| Answer | Root part | Other parts |
| --- | --- | --- |
| Yes | Shown as "your own code", not judged, not in the total | Judged the same way |
| No | Judged like any part. No licence reads "Unclear". | Judged the same way |
| Not answered | Judged as for No. The screen shows the question. | Judged the same way |

The answer never changes the reading of a bundled part or a dependency.

## 4. Data

### 4.1 Shape and place

Rules: `src/collectors/licence-rules.json`. Texts: `src/collectors/licence-texts/`. Both are shipped with the tool and read from `src/`, as `src/play/resources.json` is today. Nothing is fetched.

```json
{
  "rulesVersion": "1",
  "use": "You change this code, then give it, sell it, or host it for others.",
  "licences": [
    {
      "id": "MIT",
      "aliases": ["MIT License"],
      "answer": "Allowed with conditions",
      "conditions": ["Keep the copyright notice.", "Keep the licence text."],
      "texts": [{ "file": "MIT.txt", "source": "https://opensource.org/license/mit", "retrieved": "" }],
      "alsoShips": []
    }
  ]
}
```

An ID that is not in the file reads "Unclear". A change to an answer or a wording is a data change, with a new `rulesVersion`.

### 4.2 First list

The answers are for the R-2 use: change the code, then give it, sell it, or host it for others. A licence that forbids one of those ways reads "Not allowed".

| Licence | Answer | Conditions in plain English |
| --- | --- | --- |
| MIT | Allowed with conditions | Keep the copyright notice. Keep the licence text. |
| ISC | Allowed with conditions | Keep the copyright notice. Keep the licence text. |
| BSD-2-Clause | Allowed with conditions | Keep the copyright notice. Keep the licence text. |
| BSD-3-Clause | Allowed with conditions | Keep the copyright notice. Keep the licence text. Do not use the authors' names to promote your product. |
| Apache-2.0 | Allowed with conditions | Include the licence text. Keep the copyright notices. Say which files you changed. Keep the NOTICE file if there is one. |
| 0BSD | Allowed | None. |
| Unlicense | Allowed | None. |
| MPL-2.0 | Allowed with conditions | Keep changed files from this part under MPL-2.0. Make their source code available. Keep the notices. |
| LGPL-3.0 | Allowed with conditions | Share the source code of your changes to this library. Let users replace the library. Include the licence text. |
| GPL-2.0 | Allowed with conditions | If you give or sell the program, give its full source code under GPL-2.0. Include the licence text. Keep the notices. |
| GPL-3.0 | Allowed with conditions | If you give or sell the program, give its full source code under GPL-3.0. Include the licence text. Say what you changed. |
| AGPL-3.0 | Allowed with conditions | Give the full source code under AGPL-3.0. This also applies to people who use it over a network. Keep the notices. |
| PolyForm-Noncommercial-1.0.0 | Not allowed | This licence forbids commercial use. |
| Elastic-2.0 | Not allowed | This licence forbids hosting the software for others as a service. |

The first 12 rows are the common licences. The last two are refusing licences, so that "Not allowed" rests on real texts.

Not in the first list, so they read "Unclear": LGPL-2.1, CC0-1.0, the other Creative Commons licences, BUSL-1.1 and SSPL-1.0. LGPL-2.1 and CC0-1.0 are the first to add.

### 4.3 Where texts and summaries come from

- **Summaries and conditions** are written by this project, under its Apache-2.0 licence. They are not copied from any site.
- **Texts** are copied word for word from the publisher of each licence: the Open Source Initiative (MIT, ISC, BSD, 0BSD), `unlicense.org`, the Apache Software Foundation, Mozilla, the GNU Project, the PolyForm Project and Elastic.
- The text files are never edited. Cleanup happens when the tool runs. Some of these licences allow exact copies only.
- `licence-texts/NOTICE.md` lists each file with its publisher, address, date retrieved and the terms the publisher states for copying it. Every notice inside a text stays.
- Before the build ships a text, it reads those terms. If they do not allow a copy, the text is left out, and that licence is known by a stated field only.
- The build does not ship the SPDX License List data. This lane found no single licence statement in `spdx/license-list-XML` or `spdx/license-list-data`. SPDX short IDs are used as names. If a later build wants that data, it first records the terms and keeps their notice.

The addresses and terms are not verified in this lane.

## 5. Output

### 5.1 `licence.json`

2026-12-29, Choice 1: Each part records `declaredLicenceId` from its statement and `licenceId` from the identification rules. The declaration is null if no statement names a licence. The header records `toolVersion` and `repoCommit`. The commit is null if the Git files do not identify it.

2026-12-29, Choice A: Amendment B2 is ruled as follows.

> `declaredLicenceId` holds the statement as written. `licenceId` holds only a licence that the tool identified.
>
> 1. A listed ID or alias, in any letter case, is reported as the `id` of its entry in `licence-rules.json`. So `mit` and `MIT License` report `MIT`. `GPL-2.0-only` and `GPL-2.0-or-later` report `GPL-2.0`. The same applies to GPL-3.0, AGPL-3.0 and LGPL-3.0.
> 2. A `METADATA` classifier maps only as follows: "MIT License" to `MIT`; "Apache Software License" to `Apache-2.0`; "ISC License (ISCL)" to `ISC`; "Mozilla Public License 2.0 (MPL 2.0)" to `MPL-2.0`. Every other classifier is read as written and is identified only if it is a listed ID or alias. So "GNU Library or Lesser General Public License (LGPL)" and "Python Software Foundation License" identify nothing.
> 3. An expression is reported with each listed name replaced by its `id`. `AND`, `OR` and the brackets inside it stay. Brackets around the whole expression are removed. An `OR` expression that gives an answer other than Unclear keeps any unlisted name as written.
> 4. `licenceId` is null when nothing is identified: the statement names no listed licence and no text decides it; a licence file or block matches no known text; or the statement and a file disagree.
> 5. `UNLICENSED` is reported as written.
> 6. The reason for an unknown name uses the statement: "The tool does not know the licence {declaredLicenceId}." This replaces {licenceId} in §6.2.

```json
{
  "schemaVersion": "1.0",
  "rulesVersion": "1",
  "use": "You change this code, then give it, sell it, or host it for others.",
  "ownCode": "yes",
  "answer": "Allowed with conditions",
  "decidedBy": { "name": "Simple.css notice", "file": "src/dashboard/pages.ts", "line": 12 },
  "parts": [
    {
      "kind": "bundled",
      "name": "Simple.css notice",
      "path": "src/dashboard/pages.ts",
      "version": null,
      "dev": false,
      "foundIn": "source-block",
      "licenceId": "MIT",
      "chosen": null,
      "file": "src/dashboard/pages.ts",
      "line": 12,
      "answer": "Allowed with conditions",
      "conditions": ["Keep the copyright notice.", "Keep the licence text."],
      "reason": null
    }
  ],
  "notRead": [{ "name": "example", "path": "node_modules/example", "reason": "not installed" }]
}
```

- `foundIn` is one of `licence-file`, `package-field`, `lock-field`, `installed-metadata`, `spdx-line`, `source-block`, `none`.
2026-12-30, Choice A: For a part decided by a whole-text match, `file` and `line` point to the matched file and its identifying line. Each known text in the tool data names its identifying line. For Apache-2.0, this is the line that holds "Version 2.0, January 2004". A part decided by a statement keeps the statement as evidence.

- `file` and `line` are the evidence. For a part with no licence, they point to the line that lists it. For a root with no licence file, both are `null` and `reason` says which folder was searched.
- `ownCode` is `yes`, `no` or `not answered`.
- All paths are relative to the repo. There is no date and no absolute path. Parts are sorted by kind, path and name.

### 5.2 `run.json`

```json
"licence": {
  "status": "ok",
  "answer": "Allowed with conditions",
  "ownCode": "yes",
  "rulesVersion": "1",
  "parts": 105,
  "devParts": 4,
  "notRead": 0,
  "file": "licence.json"
}
```

The summary is a key of its own. It is **not** in `collectors[]`. `compare()` calls two runs not comparable when that list changes. A licence reading that fails or changes must not block Resolved states, points or clearing for code findings.

If the licence reading throws, the audit goes on. `status` is `failed`, the answer is "Unclear", `licence.json` holds the reason in `notRead[]`, and the report shows it (NFR-06). The exit code does not change.

### 5.3 Report

The block goes in the first-screen header of `src/render/report.ts`, directly after the "Dependency state" paragraph. It is not a new section, so the FR-REP-02 section order stays. It shows: the answer line, the use line, the disclaimer, the deciding file and line, the conditions, each part that reads "Unclear" or "Not allowed", the development line and the limit lines. All other parts are in `licence.json`.

### 5.4 Companion and dashboard

One line, added by `coverage()` in `src/play/campaign.ts`, so it shows above the work list on the CLI and the dashboard:

```text
Licence: Allowed with conditions, if you change this code and give, sell or host it. This is information, not legal advice.
```

`src/play/import.ts` copies the answer from `run.json` into an optional field of the run event (`src/play/types.ts`). No new event type. Old events have no field and show no line. `compare()` does not read it.

### 5.5 Exit codes

A licence answer never changes an audit exit code. "Not allowed" from an audit still exits 0 on a full run, and 2 only for the collector reasons that exist today.

## 6. Wording

Owner ruling, Dec 28, 2026: Each label is a plain phrase that states what follows it and reads on its own. Each part entry starts with the part name, then gives its answer and its source line when present. The same shape applies to root, bundled and dependency parts, including the deciding part.

Owner ruling, Dec 28, 2026: The shared licence screen displays the root as "This project" and bundled parts as the file base name followed by "notice". The Source line keeps the full path. Dependency names print exactly as named, including slashes in scoped package names. Part data stays unchanged.

Each block below is the exact text the tool writes. Words in braces are filled in. No sentence has more than 25 words (NFR-05).

### 6.1 The four answers

```text
Allowed.
Use checked: you change this code, then give it, sell it, or host it for others.
No licence that the tool read puts a condition on this use.
Source: {file}, line {line}.
This is information, not legal advice.
```

```text
Allowed with conditions.
Use checked: you change this code, then give it, sell it, or host it for others.
You may use the code this way if you do each thing in this list.
{conditions}
Source: {file}, line {line}.
This is information, not legal advice.
```

```text
Not allowed.
Use checked: you change this code, then give it, sell it, or host it for others.
A licence that the tool read forbids this use: {name}.
You may hold a separate permission that the tool cannot see.
Source: {file}, line {line}.
This is information, not legal advice.
```

```text
Unclear.
Use checked: you change this code, then give it, sell it, or host it for others.
The tool cannot say yes or no.
{reason}
Source: {file}, line {line}.
This is information, not legal advice.
```

When there is no file to name, the source line is: `Source: no licence file was found in {folder}.`

### 6.2 Reasons for "Unclear"

```text
No licence was found for {name}. This does not mean that you may use it freely. It also does not mean that use is not allowed. You may hold a permission that the tool cannot see.
```

```text
The licence text of {name} does not match a known licence. It may have been changed.
```

```text
{name} states one licence, but its licence file states another.
```

```text
The tool does not know the licence {licenceId}.
```

```text
The tool found no part to judge. It cannot check code that was copied with no notice.
```

### 6.3 A part that could not be read

```text
The tool could not read {name}: {reason}. It does not count as allowed.
```

```text
{count} packages are not installed. Install the packages, then run this command again.
```

```text
The tool could not list the packages that your packages use. It does not count them as allowed.
```

### 6.4 Development line

```text
{count} packages are used only to build or test. They do not change the answer. Their worst answer is {answer}.
```

### 6.5 The limit

```text
The tool reads licences and notices. It cannot find code that was copied with no notice.
It reports licences and bundled parts. It does not prove where code came from.
It does not check whether two licences can be combined.
A licence file does not prove that the person who added it owned the code.
A build tool can copy a development package into your program. The tool cannot see that.
```

### 6.6 The own-code question

```text
Did you write this code? (yes or no)
```

Yes:

```text
You said that you wrote this code. The tool does not judge your own code. It still judges each part from other authors.
```

No:

```text
You said that you did not write this code. The tool judges the whole project.
```

Not answered:

```text
You did not say who wrote this code. The tool judges it as code from another person.
If you wrote it, add --own-code yes to the command.
```

## 7. The command and the audit path

### 7.1 `slopres licence`

```text
slopres licence --repo <path> [--own-code yes|no] [--json]
```

- No intent file. No run folder. It writes nothing, in the audited repo or elsewhere. It prints to the screen.
- With no `--own-code` in an interactive terminal, it asks the question once. With no terminal, it does not wait. It prints the "not answered" lines.
- `--json` prints the `licence.json` content and nothing else, and never asks.
- Screen order: answer block, own-code lines, parts that read "Unclear" or "Not allowed", counts, development line, limit lines.
- Exit 0 for any answer. Exit 2 when the command cannot run, for example a wrong path.

### 7.2 `slopres audit`

`audit` takes the same optional `--own-code yes|no`. It never asks. In `runAudit`:

1. Detect the dependency state, as today.
2. Make the run folder. Compute the licence answer. Write `licence.json`.
3. Run the existing steps unchanged.
4. Add the `licence` summary to `run.json`, and pass the answer to the report.

The licence step reads files only. It does not change a finding, a verdict or a collector.

## 8. Comparability and change account

The build raises `toolVersion` to 0.26.0 in both places in `src/cli.ts`.

The first run after the upgrade is compared with a run from 0.25.0. `compare()` returns "The tool version changed." For that one pair:

- the health line in `status` shows `Gap: The tool version changed.` once, as the entry for that pair. It stays there as history.
- no finding becomes Resolved, because a version difference stops the Resolved path;
- no resolved points, no first proof and no concept clear come from the pair.

Judgments that match exactly still carry over. Points for a new judgment are still paid, because they do not come from the pair. The next pair of 0.26.0 runs compares as normal. The build proves this with a test on one 0.25.0 run and one 0.26.0 run.

Other changes a user sees: one new command, one optional option, one new file in each run folder, one new key in `run.json`, one report block and one companion line. Removing the feature removes these and nothing else.

## 9. Testing shape for the build lane

### 9.1 Success test, set first

Each fixture gives its expected answer, with a file and line. The foreign repo has no wrong "Allowed".

### 9.2 Fixtures

`src/collectors/licence.checks.ts` builds each fixture in a temporary folder while it runs. It reads licence texts from `licence-texts/`. No fixture licence file is committed, because a committed one would become a bundled part of this repo.

| Fixture | Content | Expected |
| --- | --- | --- |
| Allowed | Own code yes, one installed 0BSD package | Allowed |
| Conditions | One installed MIT package | Allowed with conditions |
| Not allowed | A vendored folder with the PolyForm Noncommercial text | Not allowed |
| Unclear | An installed package with no field and no file | Unclear |
| OR | `MIT OR PolyForm-Noncommercial-1.0.0` | Allowed with conditions, chosen MIT |
| AND | `MIT AND Elastic-2.0` | Not allowed |
| No licence | Root with no licence file, own code no | Unclear, with the 6.2 lines |
| Own code | The same root plus one 0BSD package, own code yes | Allowed, root not judged |
| Changed text | MIT text with one added sentence, field `MIT` | Unclear |
| Added after end | Apache-2.0 text with a clause after the end marker | Unclear |
| Source block | A source file with a full MIT block | A bundled part with its line |
| Missing `node_modules` | A lock file with licence fields, nothing installed | Unclear with the count |
| No licence field | A lock entry with no field, package not installed | Unclear |
| Other lock | `yarn.lock` | Unclear, indirect packages line |
| Python | One package by `License-Expression`, one by classifier, one with none | Each as stated, the last Unclear |
| Development | A GPL-3.0 development package and an MIT runtime package | Total from MIT, development line shows GPL |
| Subfolder | A package with no licence declared by `client/package.json` | It is listed, Unclear |

**The named real case.** This repo, installed, own code yes: total "Allowed with conditions". `src/dashboard/pages.ts` gives one bundled MIT part (Simple.css) with its line. With own code no, the root reads Apache-2.0 from `LICENSE`.

Amendment, Dec 28, 2026, by owner ruling after the build: the expected total for this repo, installed, is Unclear, not Allowed with conditions. The deciding part is fast-uri. Its BSD-3-Clause text narrows the third condition: it protects the names of contributors only and omits the copyright holder. That is a term difference, so the text matches no known licence and the part reads Unclear under sections 2.2 and 2.4. The bundled Simple.css part still reads MIT, the root still reads Apache-2.0 when the own-code answer is no, and the json-schema-typed part reads BSD-2-Clause through an accepted variant text added under section 2.4.

**Other checks.** Two runs give identical `licence.json` bytes. A file listing with hashes of the audited repo is the same before and after. A source search finds no network import. An audit with a "Not allowed" answer keeps its exit code. Suite and both audits are compared with the lane's baseline.

### 9.3 Foreign-repo hand check

One repo from another author, with about 150 parts or fewer, installed. A person or a verifying agent opens the evidence of **every** part listed and marks the answer right or wrong, with a quote. The record names the repo and commit. Wrong means a different answer, or evidence that does not support it. A part the tool did not list also counts as wrong.

This check can also serve the AugmentrART foreign-code test that is still owed, if the owner rules so at build time.

## 10. SRS amendment, proposed text only

The build stage makes this change. This lane does not.

Section 2, add to "In scope": `one local licence inspection command, for JavaScript and Python projects.`

New subsection in section 3:

```markdown
### Licence inspection
- FR-LIC-01: The tool shall report, for one stated use, one of four answers: Allowed, Allowed with conditions, Not allowed, or Unclear. The use is: you change this code, then give it, sell it, or host it for others.
- FR-LIC-02: The tool shall read licence files, notice files, package fields, installed package metadata, and licence notices in JavaScript and Python source files.
- FR-LIC-03: The tool shall name the file and line behind each answer.
- FR-LIC-04: The tool shall report a part with no readable licence as Unclear. It shall never report such a part as Allowed.
- FR-LIC-05: The tool shall identify a licence from text only when the cleaned text equals a known text. A near match shall be Unclear.
- FR-LIC-06: The total answer shall be the worst part, in this order: Not allowed, Unclear, Allowed with conditions, Allowed.
- FR-LIC-07: The tool shall show development-only packages apart. They shall not change the total.
- FR-LIC-08: The tool shall ask whether the user wrote the code. The answer shall change only the reading of the root project.
- FR-LIC-09: Each licence answer shall say that it is information, not legal advice.
- FR-LIC-10: The tool shall state that it cannot find code copied with no notice, and that it does not prove provenance.
- FR-LIC-11: The command `slopres licence` shall need no intent file and shall write no file.
- FR-LIC-12: An audit shall write licence.json in the run folder and a summary in run.json. A licence answer shall not change the exit code.
- FR-LIC-13: The tool shall list each part that it could not read, with the reason.
```

Revision history line: `<date> — FR-LIC-01 to FR-LIC-13 added for licence inspection. Source: owner rulings on the build order, R-2 and R-3; design in docs/LICENCE-DESIGN.md.`

The new lines join the counted statements of this repo's own audit. Statements with no check read INDETERMINATE. The build lane reports each count that moved.

## 11. Pass and kill lines for the build lane

Pass lines:

- [ ] Each fixture in 9.2 gives its expected answer with its evidence.
- [ ] The hand check finds no part with a wrong "Allowed".
- [ ] The audited repo is unchanged by a run.
- [ ] The same input gives the same output, byte for byte.
- [ ] No statement that existed before changes its verdict without a named reason.
- [ ] The owner reads the screen and can say what the answer covers and what it does not.

Kill lines:

- [ ] A part with no readable licence shows as Allowed.
- [ ] Any need for a network call or a model call.
- [ ] More than one in ten hand-checked parts is wrong.
- [ ] A run changes the audited repo.
- [ ] The same input gives a different output.

## 12. Observability and evaluation

### 12.1 Observability contract

- Every answer carries its evidence in `licence.json`: file, line, `foundIn`, `licenceId`.
- Every part that could not be read is in `notRead[]` with its reason.
- The same input gives the same output, so a run can be checked again byte for byte. The input is the repo tree, the installed packages, the `--own-code` value and `rulesVersion`.
- No telemetry. No log outside the run folder.

Gaps in this contract:

| Gap | Effect | Handling |
| --- | --- | --- |
| `slopres licence` writes no file | No record unless the user saves the `--json` output | Accepted: the command writes nothing by design |
| `licence.json` holds no hash of the evidence files | A later reader cannot tell that a file changed since the run | Accepted for this line |
| Installed packages are not stored | A re-run needs the same installed packages | `run.json` already records the dependency state |
| A Python environment outside the repo is not read | Its packages read "Unclear" as not installed | Named in `notRead[]` |
| A text match does not record which accepted text matched | A wrong accepted text is harder to trace | The build may add it if the eval shows a need |

### 12.2 Evaluation

- The fixtures in 9.2 are the standing eval set. They run with the suite.
- Growth rule: each wrong answer found in real use adds one fixture, in the same change as the fix. A fix with no fixture is not done. A fixture with no fix does not close the report.
- The error budget for the hand check is in section 11: no wrong "Allowed", and at most one in ten parts wrong.
- **Later eval, not built in this line:** about ten real inherited repos with answers labelled by hand. It measures the share of parts, and of totals, that read "Allowed" wrongly. It runs before the web line shows this answer to strangers. The owner sets the limit for it then.

## Build size

This design keeps the scoping estimate of 4 to 8 runner hours for the build and 1 for the merge. It is an estimate, not a measurement. The part most likely to move it is collecting and checking the licence texts.
