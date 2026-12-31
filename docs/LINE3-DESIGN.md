For the web page, docs/LINE3-REMOTE-DESIGN.md replaces D1 claims C2, C3 and C5, D4 and the D2 folder pick. It also replaces the blocking rule, the start test and the D3 browser adapter.

# Line 3 design: the browser web app

Status: DESIGN ONLY. No code exists for this form. Nothing here is a build go. Date: Dec 30, 2026. Read at `main` `94e37ce38e94bd47907601bf4798c5e54797220b`.

## How to read this document

- "Source:" names the file, record or ruling behind a point.
- "ASSUMPTION" marks a point with no source. The build must prove it or report it.
- "Q1" to "Q16" point to the open questions at the end.
- "Starter" means the owner's brief for this design lane, dated for Line 3, Stage 1.
- Quoted screen text is proposed text. No quoted screen sentence has more than 25 words (SRS NFR-05).
- "Node form" means the command line tool of today. "Browser form" means the web page this document designs.

Stages, from the Starter and `docs/SCOPING-DEC28.md` section 5: Stage 2 builds the file layer in Node only. Stage 3 runs the engine in the browser. Stage 4 builds screens and history. Stage 5 releases.

## Gate 0

| Check | Result |
| --- | --- |
| Fresh clone from the remote | Done, in a folder outside `/private/tmp` |
| HEAD and `origin/main` equal the pin | Yes, both `94e37ce38e94bd47907601bf4798c5e54797220b` |
| Branch | `claude/line3-stage1-design`, made from the pin |
| Clean build (remove `dist`, then build) | Passed |
| Suite, all `*checks.js` except the three named helpers | 310 tests, 309 pass, 0 fail, 1 skipped (`T11`) |
| Tool version, licence schema, rules | 0.36.0, 1.2, 8 |
| Machine | macOS arm64, Node 24.15.0 |

One extra run informs this design. A second copy of the repo at the pin was audited with `SRS.md` as intent. It read 67 files and parsed 67. It took 9.1 seconds. Its verdict counts were 18 PASS, 2 FAIL and 185 INDETERMINATE. The three outside collectors were absent.

## Where the record and the Starter differ

The code and the files govern (AGENTS.md). These points are reported, not fixed here.

1. **SRS section 2 does not show the R-5 amendment.** The Starter says it was amended. At the pin, `SRS.md` line 17 still lists "any hosted service" and "any public release" as out of scope. No branch on the remote holds the words "hosted page". This design takes the R-5 ruling as standing and does not redraft it. See Q1.
2. **More modules read files than the Starter names.** `src/collectors/licence.ts`, `src/collectors/licence-baseline.ts`, `src/checkers/findings.ts`, `src/checkers/intent.ts`, `src/checkers/spaghetti.ts`, `src/checkers/duplicate-share.ts` and the check modules also read. D3 covers them.
3. **Intent checks decide almost only this repo's own statements.** `src/checkers/intent.ts` chooses each check by requirement ID, such as `FR-IF-01`. `docs/GAMIFIED-DESIGN.md` records this as gap G8. A user's own intent file will mostly read "could not decide". This limits D1 and D6.
4. **`docs/SCOPING-DEC28.md` says issue #59 should be repaired before strangers read verdicts.** Issue #59 is still open. So are #55, #56, #58 and #60. See Q13.

---

## D1. Claims

### What the page may claim

| No. | Claim on the screen | Proof | Limit of the proof |
| --- | --- | --- | --- |
| C1 | "The checks run in your browser." | Stage 3 parity (D4). The page is static files (Source: ruling R-4; `docs/SCOPING-DEC28.md` 5.1). | Holds only for a release that passed parity. |
| C2 | "Your code stays on this computer. This page does not send it anywhere." | The blocking rule, the start test, and the network record check below. | See "What the rule does not stop". |
| C3 | "No account. No sign-in." | R-4. No server exists to sign in to. | None. |
| C4 | "No AI model reads your code." | The engine makes no model call (Source: AGENTS.md; SRS NFR-02; `run.json` `modelStepsUsed` is empty in `src/cli.ts`). | A later model feature ends this claim. |
| C5 | "The licence check passed a test on ten named projects. All 79 scored parts were right." | `docs/LINE3-EVAL-RERUN4.md`: 79 right of 79, zero wrong Allowed, evidence 79 of 79, E1 to E5 PASS. Tool 0.36.0, rules 8. | The test ran the Node form. It carries to the browser only through D4 licence parity. Ten projects are not all projects. |
| C6 | "This is information, not legal advice." | SRS FR-LIC-09; `licenceScreen()` in `src/collectors/licence.ts`. | None. |

Licence answers are shown (Source: Stage 0 closed, Starter). Every licence answer keeps the five limit lines that `limitLines` holds today.

### The mechanism that makes C2 checkable

**The blocking rule.** The page carries this Content Security Policy:

```text
default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:;
style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none';
base-uri 'none'; webrtc 'block'
```

- `connect-src` covers `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` and link pings. Source: [MDN connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src).
- `default-src 'none'` blocks outside images, fonts and frames. `form-action` blocks form posts. `webrtc` is in the [CSP3 draft](https://www.w3.org/TR/CSP3/). ASSUMPTION: not every browser applies `webrtc`.
- `wasm-unsafe-eval` lets the parser run. Source: [MDN script-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src).
- The policy is written in the page itself, so it holds on any static host. The host also sends it as a header where the host can (Q2).

**The worker.** The engine runs in a background worker, so the screen stays usable. A worker loaded from a web address does not take the page's policy. A worker made from a `blob:` address does. Source: [MDN, using web workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers). So the page makes its worker from a `blob:` of code it already holds.

**Nothing loads late.** The rule blocks the page's own later loads too. So the parser files, grammar files, licence rules, licence texts, prompt templates and lesson links all arrive inside the page's scripts. `web-tree-sitter` 0.20.8 accepts grammar bytes in place of an address, and accepts its own binary as a value (Source: `node_modules/web-tree-sitter/tree-sitter.js`). ASSUMPTION: the parser runs under this policy without `unsafe-eval`. Stage 3 proves it first, before other work.

**The start test.** Before the page reads any file, the page and the worker each try one request to the page's own host. The rule must refuse both. If either request goes through, the page stops.

**The user's own check.** The page says: "You can turn off your network now. The tool still works." This is true only because nothing loads late.

**The release check.** Stage 5 records the browser's network list for one full run on each named browser. It must show zero requests after the page loads.

### What the rule does not stop

- A script can move the whole page to another address. CSP names no directive that stops this (Source: the CSP3 draft lists only `form-action` and `frame-ancestors` as navigation directives). The proof here is the public source code and the network record.
- A browser add-on can read any page. The page cannot stop it.
- The host sends new page files on each visit. A bad release could drop the rule. The start test and the release check are the guards.
- The host sees that someone loaded the page. It does not see the code.
- A link to an outside lesson opens another site.

So the page must never say that sending is impossible.

### The sentence shown when a claim stops being true

| Moment | Screen sentence |
| --- | --- |
| The start test fails (C2) | "This browser did not apply the blocking rule. The tool stopped. No file was read." |
| Before the folder picker | "Your browser may use the word upload. The files stay on this computer." (ASSUMPTION: some browsers word the picker this way.) |
| Beside an outside lesson link | "This link opens another site. Your code is not sent with it." |
| Beside the copy button of a prompt | "This text holds parts of your code. Where you paste it, it goes." |
| Beside "Save history" | "This file holds lines of your code. Keep it as you keep your code." |
| Licence parity did not pass for this release (C5) | "This version does not show a licence answer. Its licence test has not passed." |
| Any later model feature (C4, C2) | "If you continue, parts of your code go to an AI company. Nothing is sent until you press Send." This is not in the MVP (R-4). |

### What the page must never claim

- "Safe", "clean", "secure" or "passed" for an item without that result (Source: `docs/GAMIFIED-DESIGN.md` section 6).
- A proven bug. Bug findings are POTENTIAL (AGENTS.md; SRS FR-BUG-05). Dead code is LIKELY at most.
- That INDETERMINATE is a pass (SRS FR-REP-05).
- Legal advice, or that code has no copied parts, or where code came from (SRS FR-LIC-09, FR-LIC-10).
- That the tool checks the user's code against any intent file in general. The honest sentence is: "For your own intent file, this version can decide very few statements." (Source: `src/checkers/intent.ts`; G8.)
- A percent of accuracy for the user's project.
- That every check ran (SRS NFR-06).
- That all functions are turned into plain English. Unmapped lines read NOT RESOLVED (AGENTS.md).
- That saved history is permanent.
- "Nothing can leave your computer."

---

## D2. Screens

### Rules for all screens

- Easy is the default mode. The easy path needs three presses: pick a folder, run, start a session.
- The words stay plain at every level. Only terminology rises, under mode rules M1 to M6 (Source: `docs/GAMIFIED-DESIGN.md` section 3).
- No colour carries meaning alone. Every action works with a keyboard. All repo text is escaped (Source: `docs/DASHBOARD-DESIGN.md` section 1).
- The screens reuse the text builders in `src/dashboard/pages.ts` and `card()` in `src/play/campaign.ts`. A script in the page handles each form. No form is sent anywhere.
- The browser form differs from `pages.ts` in four ways. It has no server token in links. It has no inline script, because the policy blocks it. It has no typed folder path. It does not show command line instructions.

### Flow

```text
Start -> Before the run -> Running -> Report -> Item <-> Prompt
                                        Top links: Report, Item, Status, Import
                                        Show: reached by item number
```

### 1. Start: pick a folder

- **Purpose:** say what the tool does, state claims C2 to C4, and take a folder.
- **User does:** presses "Choose your project folder".
- **Shows:** the claims, "You can turn off your network now. The tool still works.", and the picker.
- **Empty state:** "Choose the folder that holds your project. A zip file must be unpacked first."
- **Errors:** "This folder has no JavaScript, TypeScript or Python files. Choose another folder." The licence check still works on such a folder, so a second button says "Check licences only". The start test failure sentence from D1 replaces the whole screen.

### 2. Before the run: intent files and one question

- **Purpose:** choose intent files and answer the licence question (R-3).
- **User does:** ticks zero or more markdown files. Answers "Did you write this code?" Presses "Run".
- **Shows:** the folder name, file counts, and the markdown files found in the folder. No file is ticked (SRS FR-INT-01; see Q12). The question offers Yes, No and Not sure. "Not sure" is selected and means "not answered", which judges the code as another person's (Source: `docs/LICENCE-DESIGN.md` choice C4).
- **Empty state:** "No markdown file was found. You can run without one." A run with no intent file is valid (SRS FR-IF-01).
- **Limits shown:** when a D3 limit applies, the count of files that will not be parsed shows here, before the run.
- **Errors:** "Saved history exists for a folder with this name. Is this the same project?" See D5.

### 3. Running

- **Purpose:** show that work goes on.
- **User does:** waits, or presses "Stop".
- **Shows:** the current step: licence, parsing, checks, report.
- **Empty state:** none.
- **Errors:** "The run stopped. Nothing was saved. Your folder was not changed." With the reason on the next line. A file that cannot be read or parsed does not stop the run. It is listed in coverage (SRS NFR-06). "The browser ran out of memory. Choose a smaller folder."

### 4. Report

- **Purpose:** show the same report the Node form writes.
- **User does:** reads it, saves it to a file, or presses "Start a session".
- **Shows:** above the report: the licence answer, coverage, and the line "The browser version does not run three outside tools. See coverage." Then `report.html`, unchanged in content, in a frame that runs no script. The report header already holds the licence screen text (Source: `src/render/report.ts`). Below it: skill family progress (D6).
- **Empty state:** "No intent file was given." and "No quality findings." as the report writes them today.
- **Errors:** "The report could not be shown. Use Save to open it from your computer."

After a run, the page imports the run into history by itself. The user does not load a run folder. This is the easy path.

### 5. Item

- **Purpose:** judge one item (Source: `docs/DASHBOARD-DESIGN.md`, Screen: Item).
- **User does:** reads the card, writes a reason, presses Confirm, Dispute or Defer. An undecided item offers Note or Defer. A hotspot offers nothing.
- **Shows:** coverage lines, the card, lesson links, the family name of the item (D6).
- **Empty state:** "Start a session." with one button, or "This session is complete." with "Start another session". With no run: "No run has been imported." and a link to Start.
- **Errors:** "Give a reason." "A new run was imported after this page opened. Nothing was saved. Read the item again." (Source: `src/play/cli.ts`.)

### 6. Show

- **Purpose:** look at item N.
- **User does:** types a number, presses "Show".
- **Shows:** the Item screen for that number, and the quoted line.
- **Empty state:** the number field only.
- **Errors:** "Give a valid item number." (Source: `pages.ts`.)

### 7. Prompt

- **Purpose:** get a repair prompt as text. The tool runs no agent (Decision D5).
- **User does:** picks codex, claude-code, opencode or vibe. Presses "Make the prompt". Copies it or saves it.
- **Shows:** item number, rule, location, the text, and the D1 copy sentence. The Node form's file path line is not shown, because no file exists.
- **Empty state:** the four choices.
- **Errors:** "This item has no repair prompt." "The text was not copied. Select it and copy it yourself."

### 8. Status

- **Purpose:** see progress.
- **User does:** reads only.
- **Shows:** the lines of `status()` as `pages.ts` shows them, then the family block (D6).
- **Empty state:** "No run has been imported." and "A second run is needed."
- **Errors:** a gap line with its reason, as today. For example: "Gap: The dependency state changed." The page adds: "Choose the same folder each time, with the same installed packages."

### 9. Import: runs and history

- **Purpose:** show what the last run changed, and move history in and out.
- **User does:** reads the import text. Presses "Run again", "Save history", "Load history" or "Clear history".
- **Shows:** coverage, campaign groups, leading set and the change since the last run, as `import` returns them today. The `pages.ts` question about a run folder path, and its sample run note, are not carried over. A browser gives no path (Source: `docs/DASHBOARD-DESIGN.md`). See Q10.
- **Empty state:** "No history yet. Run the tool to start."
- **Errors:** the history file errors in D5.

"Run again" asks the user to pick the folder again. The page cannot read the folder a second time without that. ASSUMPTION: a changed file may not be readable through the first pick.

---

## D3. File layer contract

### What the Node code reads and writes today

| Module | Reads | Writes |
| --- | --- | --- |
| `src/cli.ts` `runAudit` | `readdir` with entry kinds to list sources; skips `.git`, `node_modules`, `dist`, `runs`, `.venv`, `venv`; reads its own run files | run folder files, `mkdir` |
| `src/collectors/tree-sitter.ts` | `stat` size, `readFile` UTF-8, grammar files beside the tool | none |
| `src/collectors/dependency-state.ts` | `access`, `readFile`, `readdir` with entry kinds, including `.venv`, `venv`, `env` | none |
| `src/collectors/licence.ts` | sync `stat`, `readdir`, `readFile`, `realpath`, `exists`; `.git/HEAD`; its rules and texts beside the tool | none |
| `src/collectors/licence-baseline.ts` | `realpath`, `stat`, `readFile` | none |
| `src/intent/registry.ts` | `readFile` | none |
| `src/render/pseudocode.ts` | `readFile`, grammar files | none |
| `src/render/report.ts` | none | `report.html` |
| `src/evidence/source-lines.ts` | `readFile`, sync SHA-256 | none |
| `src/checkers/*` and `src/suggest/` | `readFile`, `readdir` on repo and run folder | the run folder; check fixtures in a system temp folder |
| `src/adapters/` | templates beside the tool, `run.json` | prompt files, sample files |
| `src/play/import.ts` | sync `readFile`, `exists` on run folder and repo; sync SHA-256 | none |
| `src/play/state.ts` | `lstat`, `readlink`, `realpath`, `readFile`, environment variables | lock file, `events.jsonl`, prompt files |
| `src/play/progress.ts` | none (path functions only) | none |
| `src/play/campaign.ts` | `resources.json` beside the tool | none |

Source for every row: the named files at the pin.

### The layer

One interface, two adapters. The Node adapter wraps `node:fs`. The browser adapter arrives in Stage 3. Stage 2 builds the interface and the Node adapter only (Source: Starter).

The operations are synchronous. `licence.ts` and the play modules call sync reads today. In the browser, a worker can read picked files synchronously with `FileReaderSync` (Source: [MDN FileReaderSync](https://developer.mozilla.org/en-US/docs/Web/API/FileReaderSync)). So the browser form does not need to hold every file in memory.

| Group | Operation | Node adapter | Browser adapter |
| --- | --- | --- | --- |
| Repo and run files | `list(folder)` gives names and kinds | `readdirSync` | built from the picked paths |
| | `kind(path)` gives file, folder or none | `statSync` | same list |
| | `size(path)` | `statSync` | `File.size` |
| | `readBytes(path)` | `readFileSync` | `FileReaderSync` |
| | `realPath(path)` | `realpathSync` | the path itself (see below) |
| | `write(path, bytes)`, `makeFolder(path)` | `writeFileSync`, `mkdirSync` | memory only, under `/slopres-run/` |
| Engine data | `asset(name)` gives bytes | file beside the tool | bytes inside the page scripts |
| Hash | `sha256(data)` | `node:crypto` | a small sync function; the built-in one is async (Source: [MDN digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest)) |
| Paths | join, resolve, relative, base name, folder name, extension | `node:path` | the same POSIX rules |
| History | `readEvents()`, `append(event)`, `lock(surface, action)` | `events.jsonl` and `events.lock` | browser storage (D5) |
| Prompts | `writePrompt(tool, text)` | the file | the text on screen |

`resolve()` in the browser adapter never uses a working folder. All its paths are absolute.

The layer also carries two host facts: the tool package root, and a list of sentences that differ by host (D4).

### Record shapes

```text
Entry  { path: string, kind: "file" | "folder", size: number }
Event  the Event type in src/play/types.ts, unchanged
```

The browser form supplies `Entry` records from a folder input with `webkitdirectory`. Each picked file has a path relative to the picked folder, which starts with that folder's name (Source: [MDN webkitdirectory](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory)). The adapter replaces the first name with the virtual project path (D5). Folder entries are derived from file paths.

`showDirectoryPicker` is not used. MDN marks it as limited availability (Source: [MDN showDirectoryPicker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker)). One path for all browsers is the smaller build.

### Traps the layer must hold

- Text read with `readFile(..., "utf8")` keeps a byte order mark. The browser's decoder removes it unless told not to. The adapter keeps it.
- `licence.ts` uses a strict decoder of its own. It stays as it is.
- The engine sorts with `localeCompare()` and names no language. A browser in another language could sort in another order. The parse order decides which files fall past the 1000 limit. D4 tests this.
- Empty folders do not appear in a picked list.
- The picked list shows no links. A browser cannot tell that an entry is a link (ASSUMPTION; Q3).

### Node-only parts the layer does not cover

`src/graph/store.ts`, `src/collectors/subprocess.ts`, `src/mcp.ts` and `src/dashboard/server.ts` stay Node only. The check modules that build fixtures and start programs also stay Node only (`src/checkers/evidence-checks.ts`, parts of `absence-checks.ts`). The engine receives them from the host. In the browser, those checks give the text that Node gives today for any copy outside the tool root: "The fixture check requires the running tool package root." (Source: `src/checkers/intent-checks.ts`.)

### Input limits and what happens at each

| Limit, as the code holds it | At the limit |
| --- | --- |
| Source file over 256 KiB (`MAX_SOURCE_BYTES`) | Not parsed. "This source file is larger than 256 KiB. It was not parsed." It counts in Files failed. It does not use one of the 1000 places. |
| More than 1000 source files (`MAX_FILES_PER_RUN`) | App source goes first: `src`, `apps`, `packages`. Vendor and build folders go last. Each file past the limit is recorded and counts in Files failed. |
| A licence file, package file or source file over 2 MiB in the licence check | Listed as not read, "file is too large". It does not count as allowed. |
| Licence file that is not UTF-8 | Listed as not read. It does not count as allowed. |
| Licence package folder deeper than 4 levels | Not searched further. This is current behaviour and has no message. |
| Quoted line over 200 characters | Cut, with "[cut]" (SRS FR-REP-06). |
| Skipped folders: `.git`, `node_modules`, `dist`, `runs`, `.venv`, `venv` | Not audited as source. The licence and dependency checks still read installed packages. |

The browser form adds no new limit. ASSUMPTION: a large `node_modules` folder stays usable, because files are read only when asked. Stage 3 measures it.

### Proof that Node does not change (Stage 2)

- The suite passes by the clean-build method.
- A plain audit and a sample audit give the same run files at the Stage 2 pin and its parent, apart from the run date.
- `graph.db` holds the same rows.
- `slopres licence --json` gives the same output on this repo and the fixtures.

---

## D4. Parity rule

**Reference.** The Node engine at the same commit, on the same folder, in the same hour. The folder is a copy outside the tool package root.

**Records compared.** `symbols.json`, `relations.json`, `pseudocode.json`, `intent.json`, `gap-table.json`, `findings.sarif`, `suggestions.json`, `licence.json`, `licence-summary.md`, `run.json`, `report.html`, each prompt file, and the run event that `import` makes.

**How.** JSON files are parsed and compared record by record. Order matters, because SRS NFR-02 requires the same result each time. Text files are compared byte by byte. Before the compare, only the changes on the list below are applied.

**The closed list of allowed differences.**

| No. | Difference | Reason |
| --- | --- | --- |
| A1 | The repo root path and run folder path | The browser uses the virtual path (D5). |
| A2 | Run date and import time | Two runs, two times. |
| A3 | Error text of the three outside collectors, and evidence copied from it | D7. |
| A4 | `run.json` fields `host` and `notRun`, and one report line | D7. Additive only. |
| A5 | Command line instructions: `add --own-code yes`, `type: slopres licence`, `run this command again`, `rerun this audit` | A browser has no command line. Each has one named browser sentence. |
| A6 | The system's own words inside an error message | Node and browsers word errors differently. |
| A7 | Folder existence for folders that hold no files | Owner ruling, Dec 30, 2026. A folder pick derives folders from files, so an empty folder does not exist for the browser host. The dependency and licence records that turn on that folder's existence may differ, and the browser's reduced-coverage record stands in its output in its own words. |

Any other difference fails. A new list entry needs an owner ruling.

**The parity set.**

1. This repo at a named commit, with packages installed, with `SRS.md` as intent.
2. The fixtures in `fixtures/`, and the licence fixtures that `src/collectors/licence.checks.ts` builds, saved as folders.
3. New limit fixtures: a 257 KiB file, 1001 source files, a byte order mark, CRLF lines, a file that is not UTF-8, HTML inside code and intent text, and a browser set to a non-English language.
4. **The ten evaluation repos join.** They are escape-string-regexp, hasown, underscore, node-tutorial, six, idna, chardet, requests, httpie and packaging, at the pins and setup steps in `docs/LINE3-EVAL-RERUN4.md`. Reason: the gate that allows licence answers was passed on them, on the Node engine. Without them, claim C5 does not reach the browser.

**Pass line.**

- Zero differences outside the list, on every input, on every named browser (Q4).
- Zero cases where a browser licence answer is better than the Node answer, for any part or any total. "Better" means earlier in this order: Allowed, Allowed with conditions, Unclear, Not allowed.
- Zero changed verdicts.
- This repo finishes in under 60 seconds (Source: `docs/SCOPING-DEC28.md` 5.6 kill line).
- Folders that hold links are outside this pass line until Q3 is ruled. The build report must list their differences.

Automated runs may load folders with a test browser. One real pick by hand on each named browser is also required. ASSUMPTION: a real picker and a test upload can treat hidden files or links differently.

**Records the browser form cannot produce.**

| Record | Reason |
| --- | --- |
| `graph.db` and its rows | It needs a native module (`better-sqlite3`). |
| Results of `jscpd`, `opengrep`, `scip-typescript`, and `raw/` files | A page cannot start a program. |
| "link leaves the repo" entries | A picked list shows no links (Q3). |
| Verification sample files | They need three run folders and `--verification-runs`. A plain run does not make them. |
| Baseline fields in `licence.json` | No baseline is named in the MVP (Q15). |
| Fixture check results for the tool's own repo | They need the tool package root. A Node run on a copy lacks them too. |

---

## D5. History in the browser

### The virtual path

The browser form uses `/slopres/<project name>`. The project name is the picked folder's name. So two visits that pick the same folder give the same path, and `compare()` can compare them (Source: `src/play/progress.ts`, which refuses runs with different paths).

Two different projects can share a folder name. So when history exists for the name, the page asks: "Is this the same project?" Yes continues the history. No asks for a new project name, and that name goes in the path. A renamed folder starts new history, unless the user picks a saved project name.

A command line log and a browser log never compare. Their paths differ (Source: `docs/SCOPING-DEC28.md` 5.4).

### Where history lives

In the browser's own storage (IndexedDB), one list of events for each project path. The page never sends it.

The page must have its own web origin. Browser storage is shared by every page on one origin. A second page on that origin, without the blocking rule, could read the stored code lines (Q2).

The browser can delete stored data when space runs low. Safari can delete it after seven days of browser use with no visit. Source: [MDN storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). The page asks the browser to keep the data, and says: "This browser can delete saved history. Save a history file to keep it."

### What a history record holds

The browser form stores the same record the Node form stores (Source: `src/play/types.ts`; `src/play/import.ts`). Removing fields would break matching and the item card.

Said plainly, history holds parts of the user's code:

- the quoted source line of each item;
- the pseudocode of the function around it, which copies names and conditions;
- for quality items, every line in the project that holds the name (text matches);
- repair prompt text, which holds code;
- messages, evidence, file names, and intent statements;
- the reasons the user typed.

For this repo at the pin, one imported run is 1.8 MB with 537 items. Text matches are the largest part. A password written in a matched line would be stored too.

The screen says: "Your history holds lines of your code. It stays in this browser until you clear it."

Picked files are not stored.

### Save, load, clear

**Save.** "Save history" writes `slopres-history-<project name>.jsonl`. The format is that of `events.jsonl`: one event on each line, in order.

**Load.** "Load history" reads such a file. The page checks each line, the event order (`readEvents` already requires it) and the record fields. If history exists for that project, the page asks to replace it or cancel. It does not merge. Errors:

- "This file is not a history file. Nothing was changed."
- "This history file is from the command line tool. This page cannot continue it."
- "This history file is damaged at line {n}. Nothing was changed."

A history file holds prompt text that the user may give to an agent tool. So the screen says: "Load only a history file that you saved yourself." All loaded text is escaped.

**Clear.** "Clear this project's history" and "Clear all history". Each asks first: "This removes the history from this browser. You cannot undo it. Save a file first?"

**Two tabs.** A browser lock holds one write at a time. ASSUMPTION: the Web Locks function serves this. The Node message stays: "Nothing was saved. Try again."

A new tool version makes the first later run not comparable, as today.

---

## D6. Skill families

Four families ride in this line: programming literacy, AI literacy, Artificial Intelligence concepts, and critical thinking and problem solving (Source: owner ruling, Dec 29, 2026, carried in the Starter). No file in the repo at the pin records that ruling.

### The mapping

The mapping is data that ships with the engine: `src/play/families.json`, with a version number. Each rule has one primary family. A lesson is keyed by rule (`lessons` in `src/play/campaign.ts`), so a lesson takes its rule's family. A lesson link takes the family of the rule on the card. A test fails when the engine can emit a rule that the file does not list.

The whole table below is a design choice (ASSUMPTION). Existing concepts stay whole inside one family.

| Family | Concept (`src/play/groups.ts`) | Rules |
| --- | --- | --- |
| Programming literacy | Coupling and cycles | SPG-CYCLE-IMPORT, SPG-CYCLE-CALL |
| Programming literacy | Shared mutable state | SPG-SHARED-STATE |
| Programming literacy | Small functions | SPG-VERBOSE-LENGTH, SPG-VERBOSE-BRANCHES, SPG-VERBOSE-NESTING |
| Programming literacy | One source of truth | SPG-VERBOSE-DUPLICATE, QUAL-DUPLICATES |
| Programming literacy | Clear function inputs | SPG-PARAMS, BUG-CALL-SIGNATURE-MISMATCH |
| Programming literacy | Failure handling | BUG-THROW-WITHOUT-HANDLER, BUG-RESOURCE-NOT-CLOSED |
| Programming literacy | Empty values | BUG-NULL-USE |
| Programming literacy | none | QUAL-HOTSPOT (information only, never counts) |
| Critical thinking and problem solving | Unused code | QUAL-DEAD-CODE, QUAL-UNUSED-VARIABLE |
| AI literacy | Code matches intent | INTENT-FAIL, INTENT-INDETERMINATE (never counts) |
| Artificial Intelligence concepts | none | no rule |

`concept()` in `src/play/import.ts` gives an unlisted rule the name "Code matches intent". So the family file must list every rule itself and must not fall back to that default.

Reasons. The unused code lesson asks the user to prove a claim before acting, and that class is often wrong. The intent lesson is about what the user told their builder to make, compared with what exists.

### What counts as a verified event

Progress counts verified events only (Source: Starter). There are two kinds:

1. **Proven fix:** a finding that the user confirmed, and that a later comparable run made Resolved. This is the condition that already sets "First proof" in `src/play/progress.ts`.
2. **Cleared concept:** rule R10.

A judgment, a mode change, a run import and a read card count for nothing here. An INDETERMINATE item never counts (R8). Points stay a quiet tally, with the rules R1 to R12 unchanged.

A family's count is the number of its verified events, computed from the history. No new event type is stored.

### Surfaces

| Surface | What shows |
| --- | --- |
| Item card | "Skill: Programming literacy." |
| Report screen, below the report | One line per family, computed from history. `report.html` itself does not change, so parity holds. |
| Status screen | A block "Skill families": name, level, verified count for each. |
| Import screen | One line for each new verified event and each new level. |

Proposed line: "Programming literacy: level 2. 6 proven changes." Proposed level rule: 1 plus the whole part of the count divided by 5 (Q6). A family with no reachable check reads: "No check in this version can prove this skill yet." It shows no level.

---

## D7. Absent in the browser

| Absent | How it is recorded | What the screen says |
| --- | --- | --- |
| `jscpd`, `opengrep`, `scip-typescript` | In `collectors[]` with status `absent`, the same status the build machine records. The error text reads "jscpd does not run in the browser." When no JavaScript or TypeScript file exists, `scip-typescript` keeps its current "ok" record (Source: `src/collectors/subprocess.ts`). | Coverage lines: "Collector jscpd: absent. Coverage is reduced." (Source: `coverage()` in `src/play/campaign.ts`.) |
| Duplicate check | The same INDETERMINATE finding as today (`QUAL-DUPLICATES`). | The next step reads "This browser version cannot run jscpd. The command line tool can." |
| `graph.db` | New `run.json` field `notRun`, with `graph.db` and the reason. | Report line: "The browser version writes no graph database." |
| MCP server | The same field. | Report line: "The browser version runs no MCP server." |

`run.json` also gets `host: "browser"`. Both fields are additive. They are not added to `collectors[]`, because a change there makes runs not comparable.

`raw/` files do not exist in the browser. No screen offers them. No exit code exists in the browser, so every run with an absent collector says "Coverage is reduced." on the report screen.

The screen never says that a duplicate check, a pattern scan or an index ran.

---

## D8. Amendments and open questions

These are proposed texts for the owner's ruling. None is applied. SRS section 2 is not re-opened here.

### NFR-01, proposed text

> NFR-01: Local first. A run shall need no network access and shall send no code or data to any server. One file, src/dashboard/server.ts, may import createServer and types from node:http, to listen on the loopback address 127.0.0.1 only. That listener shall open no connection. The browser form loads its own files from a web host before a run. After that load, it shall make no network request. The page shall set a rule that blocks outgoing requests from its scripts. Before it reads a file, it shall test that rule, and it shall stop if a request goes through. One file, src/web/start-test.ts, may call fetch for that test only. These two files are the only exceptions to this rule.

Two build facts come with this text:

- `src/checkers/intent.ts` holds a fingerprint of the current NFR-01 words. If the words change and the fingerprint does not, the self audit reads FAIL for the dashboard server. The build changes both together.
- The check reads any `fetch(` as a network call. The start test needs the named exception in the check too. Issues #56 and #60 stay open, so this check is not proof of privacy (Source: `docs/SCOPING-DEC28.md`).

### DESIGN.md, proposed text

Add at the end of section 1:

> The engine has two hosts. The Node host runs all six parts. The browser host runs the engine in a background worker of a static page. Both hosts reach files, engine data, hashes and history through one file layer. The browser host runs no subprocess collector and builds no graph database. It records each as not run.

Add to section 3, first line:

> The graph database exists in the Node host only.

Add to section 6:

> Browser: a static page. The user picks a folder. The page runs the same checks and shows the report and the play screens. docs/LINE3-DESIGN.md holds its claims, parity rule and history rules.

Replace in section 7, "Distribution for the prototype is a repo clone and `npm install`." with:

> Distribution is a repo clone and `npm install`, or the static web page. The web build packs the compiled engine, the grammar files and the data files into static files. It keeps the licence notice of each packed part.

### AGENTS.md, proposed text

| Current | Proposed |
| --- | --- |
| "A local interpretability engine prototype." | "A local interpretability engine prototype. It runs as a command line tool and as a static web page." |
| "TypeScript on Node 20+ only." | "TypeScript only. Node 20 or later runs the command line tool. The web page runs the same compiled engine." |
| "No network calls at runtime." | "No network calls during a run. The web page loads its own files first and then makes no request." |
| "No silent fallback. A failed or absent collector is recorded in run.json" | Add after it: "A check that a host cannot run is recorded as not run." |

The other hard rules stand. "Output only adapters: write text files" still holds, because the browser shows and saves text and runs no agent.

---

## Split test result

**The four families need more than a mapping and surfaces. Part of this work should split into its own line.**

Evidence, from the pin:

1. **Artificial Intelligence concepts has no source of events.** The engine's lesson list in `src/play/campaign.ts` has 17 rules. All are about code structure, bugs, unused code or intent. None teaches an AI concept. A family with no rule can have no verified event.
2. **AI literacy has one rule, and a user can almost never reach it.** Only INTENT-FAIL maps to it. `src/checkers/intent.ts` decides by this repo's requirement IDs (gap G8). A user's own intent file gives INDETERMINATE, which never counts.
3. **No lesson text for either family exists.** `src/play/resources.json` holds 29 links, all under the nine code concepts. A search of `docs/` and `README.md` found no record of family content.
4. **Critical thinking is thin but live.** It has two rules. Their class scored 4 of 20 in the last check (`docs/GAMIFIED-DESIGN.md` section 6). Disputing a wrong call is good practice, but no run can verify it.

**What stays in this line:** the mapping file, the verified event rule, the surfaces, and live progress for programming literacy and critical thinking. The two AI families show their name and the sentence "No check in this version can prove this skill yet."

**What would split into its own line:** teaching content for AI literacy and Artificial Intelligence concepts, and a way to verify that a user learned it. A second part is intent checks that work on a user's own intent file. This document does not design either one. The owner rules the split (Q8).

---

## Open questions

| No. | Question | Choice it blocks |
| --- | --- | --- |
| Q1 | The R-5 text is not in `SRS.md` at the pin. Where is it, or who adds it? | Whether Stages 3 to 5 may be built under AGENTS.md, where SRS wins. |
| Q2 | Which host and which web address? It needs its own origin. A header policy is also needed for `frame-ancestors`, which a page cannot set for itself. The GitHub Pages limits page says nothing about custom headers. | The release design in Stage 5, and protection against another site framing the page. |
| Q3 | A browser shows no links. Node reads a link that leaves the repo as not read, so the licence answer is Unclear. Accept this as a named gap with a screen sentence, or hold licence answers for folders whose installed packages may use links? | The licence pass line of D4, and claim C5. |
| Q4 | Which browsers are named? Proposed: current Chrome, Firefox and Safari on a desktop. No phones. | The parity runs in Stage 3 and the release check. |
| Q5 | The browser build needs one bundled script. May the project add one build package (a bundler), or must it write its own small packer? `docs/DASHBOARD-DESIGN.md` planned no bundler. | The first step of Stage 3. |
| Q6 | What count raises a family level? Proposed: 5. | The level lines in Stage 4. |
| Q7 | Do the command line `status` and the dashboard also show family lines? Proposed: not in this line, so Node output stays unchanged. | Whether Stage 4 edits `src/play/cli.ts`. |
| Q8 | Accept the split above, or ask for AI family content inside this line? | The scope of Stage 4. |
| Q9 | A new tool version or rules version makes the licence test old. Must it run again before release, or is D4 licence parity enough? | Every release after the first. |
| Q10 | May the Import screen take a command line run folder that the user picks? Proposed: no. | The Import screen in Stage 4. |
| Q11 | What name does the public page carry? "Slop Resurrector" is a codename, and SRS section 2 keeps name claims out of scope. | Stage 5 release text and address. |
| Q12 | Should the page tick `AGENTS.md`, `CLAUDE.md` or `SRS.md` for the user? Proposed: no, the user names intent files (FR-INT-01). | The default on the "Before the run" screen. |
| Q13 | Must issue #59 be repaired before the public release, as scoping recommended? | The Stage 5 release go. |
| Q14 | FR-PLY-02 says the companion writes to "its own state folder". Browser storage is not a folder. Amend the words? | The self audit reading of Stage 4. |
| Q15 | Does the MVP need a licence baseline from an earlier run? Proposed: no. | The licence screen in Stage 4. |
| Q16 | A report holds the licence screen with every part. `docs/LICENCE-DESIGN.md` 5.3 planned a shorter block. Keep the code as it is? Proposed: yes. | The report screen's first view. |
