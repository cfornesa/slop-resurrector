# Dashboard design (Slice D1)

Status: RULED. The owner accepted the recommended answer to each of Q1 to Q7 on Dec 25, 2026 (section 9). This ruling is not a build go. No code exists for the dashboard. Pin: `main` at `82c5881ef1c4ab6056cc8909748fc834ad997a9c`. Date: Dec 25, 2026. Base: [GAMIFIED-DESIGN.md](GAMIFIED-DESIGN.md) and the owner ruling of Dec 24, 2026: the local web dashboard is the first visual surface of the play companion.

## How to read this document

- **DECIDED** marks a settled point. The ground follows it: the record, the code, or this design.
- **Q1** to **Q7** were the open points. The owner ruled them. Section 9 holds the rulings and the options.
- **PROVEN** marks a claim about the code that was read at the pin. The file and line follow it.
- **READ** marks a claim from a record or from general knowledge of browsers. It was not traced or tested.
- A point marked "for owner ruling" is now ruled as section 9 says.

A hosted dashboard, accounts and any network service are future work. They are not in this design.

## 1. The surface and the screens

### Rules for all screens

DECIDED. Ground: owner display rulings, FR-PLY-07 and this design.

1. Plain English comes first.
2. Easy is the default mode.
3. The browser sets the text size. No rule here changes it.
4. No colour carries a meaning alone. A word always carries the meaning.
5. Every action works with the keyboard alone. The pages use native links, buttons, radio buttons and text fields.
6. The pages hold no script. The server builds each page. Each action is a form.
7. A page never refreshes by itself. There is no timer.
8. The page loads nothing from outside the server. It has no web font and no outside image.
9. All text from a run or from a repo is escaped before it goes into a page. A source line is untrusted text.
10. To open a page writes nothing to the event log. Only a button writes.

Each page has the same top links, in this order: Item, Status, Import. The mode control is below them.

### Screen: Import

Purpose: load a run folder. CLI surface: `import`.

Order:

1. The name of the repo this dashboard serves.
2. The question: "Which run folder do you want to load?"
3. One text field for the full path of the run folder.
4. The button "Load this run".
5. After a load: the coverage lines, the line "Imported run N (folder F).", the campaign groups, the leading set and the change since the last run.

The result text is the text that `import` returns now. PROVEN: `src/play/cli.ts:23-31`.

DECIDED: the player types or pastes the path. Ground: READ, a browser does not give a page the full path of a chosen folder.

DECIDED: one server serves one repo. A run for a different repo is refused with "This run is for a different repository. Nothing was saved." Ground: the CLI takes the repo from the run folder at import (PROVEN: `src/play/cli.ts:17`). Without this rule, a page for one repo could write the log of another.

### Screen: Item (the next item)

Purpose: judge one item. CLI surfaces: `next`, `judge`.

Order:

1. The coverage lines.
2. The card of the item, line by line, with the same words as the CLI. The quoted source line comes first. The pseudocode comes after it. The lesson, the honesty words and the resources are in the card. PROVEN: `src/play/campaign.ts:76-104`.
3. The question: "What is your call on this item?"
4. The choices. A decided item has Confirm, Dispute and Defer. An item that the tool could not decide has Note and Defer. A hotspot has no choice and shows "This item is for information only." PROVEN: `src/play/cli.ts:61-63`.
5. One text field: "Write your reason." The reason is required. PROVEN: `src/play/cli.ts:59-60`.
6. The button "Save".
7. A link to the prompt screen, for an item that can have a prompt.

After a save, the page shows "Your judgment was saved." and a link "Next item".

If no session is open, the page shows one button, "Start a session", and no item. If the session is complete, the page shows "This session is complete." and the button "Start another session". Ground: `next` writes a `session-started` event (PROVEN: `src/play/cli.ts:47-55`), so a button starts a session and a page view does not.

DECIDED: one screen holds one item and one question. Ground: GAMIFIED-DESIGN section 5.

The screen shows a resource link as a link. The player decides to open it. The server does not open or fetch it.

### Screen: Show (a named item)

Purpose: look at item N. CLI surface: `show <n>`.

The screen has the same order as the Item screen. It adds a field "Item number" and a button "Show". The player can judge the item here, as `judge <n>` allows. A wrong number shows "Give a valid item number." PROVEN: `src/play/cli.ts:41-46`.

Item numbers stay the same until a new run is imported. PROVEN: `src/play/cli.ts:40`.

### Screen: Prompt

Purpose: get the fix prompt for one item. CLI surface: `prompt <n> --tool <name>`.

Order:

1. The item number, the rule and the location.
2. The question: "Which agent tool do you use?"
3. Four radio buttons: codex, claude-code, opencode, vibe.
4. The button "Make the prompt file".
5. After the press: the path of the file, then the prompt text in a read-only text box. The player copies it.

An item that the tool could not decide, and a hotspot, show "This item has no repair prompt." PROVEN: `src/play/cli.ts:67-81`.

DECIDED: the dashboard does not run an agent tool. Ground: Decision D5 and FR-PLY-07.

### Screen: Status

Purpose: see progress. CLI surface: `status`. Section 5 gives the exact lines. The player only reads this screen.

### Mode control

Purpose: set the depth. CLI surface: `mode`.

The control is on every page. It holds three radio buttons (easy, medium, hard) and the button "Set the mode". The current mode is marked in words. Below it stands: "The mode changes how much you read and which links you see. It does not change a finding or a number."

DECIDED: the mode changes depth and resources. It also sets the size of the next session (3, 5 or 10 items). It never changes a finding, a verdict, a points value or a metric. Ground: GAMIFIED-DESIGN rules M1 to M6; PROVEN: `src/play/progress.ts:10`, `src/play/cli.ts:51`.

## 2. The write mechanism

A web page cannot append to a file on its own. Four shapes can carry a judgment to the event log.

| Shape | Parts | Failure modes | What the player installs or starts |
|---|---|---|---|
| (a) Loopback server | One server module. Page builders. A token. A lock (section 4). | The port is busy. The server stops and a press fails. A different web page or program on the machine tries to reach the server (section 3). The NFR-01 check reads FAIL (Q3). | Nothing to install. One command starts it. The player opens the printed address. |
| (b) No server, decisions file | A static page. A browser copy of the import and campaign logic. An export format. A new CLI import command. | The player forgets the import. The page shows old state. The same file is imported two times. The two copies of the logic drift. | Nothing to install. The player opens a file, picks folders, exports, then runs a command. |
| (c1) The page writes the log itself | A static page with browser file access. A browser copy of the play logic. | READ: not all browsers have the file access function. The page cannot take the lock of section 4 in a sure way. A bug can damage the log. | A browser that has the function. The player picks folders each time. |
| (c2) A page that shows commands | A generated page. The player copies a CLI command. | The page is old after each judgment. The player still works in the terminal. | Nothing. The player opens the file and runs each command. |

The play modules use Node file and hash functions (PROVEN: `src/play/import.ts:1-2`, `src/play/campaign.ts:1-2`). Shapes (b) and (c1) cannot use them in a browser. They need a second implementation, and the lane forbids that. The project adds no packages for this layer (GAMIFIED-DESIGN section 8), so no bundler is planned.

DECIDED for this design, for owner ruling as **Q1**: shape (a). Ground: it reuses the play modules, it saves a judgment in one press, and a local web surface can later move into a desktop app (owner ruling).

DECIDED in all shapes: the dashboard writes only in the play state folder. It never writes in an audited repo. It never writes a run folder. It reads both. Ground: FR-PLY-02. PROVEN: the state folder guard is `src/play/state.ts:26-34`; the import reads the repo for text matches at `src/play/import.ts:62-71`.

## 3. The no-network reading

### The rule as the project holds it

- AGENTS.md: "No network calls at runtime. No model calls anywhere in the prototype. A run is local and deterministic."
- NFR-01: "A run shall need no network access and shall send no code or data to any server."
- FR-PLY-07: "The companion shall make no network call and no model call, and shall not run any agent tool."

The words do not say if a server on the same machine is allowed.

### The reading

DECIDED as this design's reading, for owner ruling as **Q2**:

1. The rule forbids each connection that the tool opens.
2. The rule forbids each byte of code or data that leaves the machine.
3. A server that listens only on the loopback address, and answers only the player's own browser, does neither. It is allowed, inside the limits below.
4. A link that the player presses is an action of the player's browser. It is not a call of the tool.

### Limits of the server

1. **Binding.** It listens on `127.0.0.1` only. It never listens on `0.0.0.0` or on a network address.
2. **Port.** By default the system picks a free port. The server prints the full address. With `--port`, a busy port stops the start with an error. The server does not try a different port in silence.
3. **Token.** The server makes a new random token at each start. The token is the first part of the path. A request without it gets no page. This protects the source lines from other programs that do not see the printed address.
4. **Host.** A request with a `Host` value that is not `127.0.0.1:<port>` is refused.
5. **Origin.** A write request with an `Origin` value that is not the server's own address is refused.
6. **Routes.** The server has a fixed list: Item, Show, Prompt, Status, Import and Mode. It does not turn a path into a file. It serves no file from the disk.
7. **Methods.** A read uses GET. A write uses POST. All other methods are refused.
8. **Headers.** Each page forbids scripts and outside content, is not cached and sends no referrer to outside links.
9. **No outbound call.** The server module opens no connection.

The server refuses a request with a short plain page. It writes nothing for a refused request.

### The limits of this reading

- The token is in the address. A person who can read the player's browser history or terminal can see it. It stops being valid when the server stops.
- The server does not protect against a program that already runs as the player. That program can read the files without the server.
- The listener is not encrypted. The traffic stays on the machine.

### What the current checks say about a server

This is a real conflict. It needs the owner, as **Q3**.

- NFR-01 reads FAIL if any audited source file imports `node:http` or `node:https`. PROVEN: `src/checkers/intent.ts:109-113`. At the pin it reads PASS.
- Test T6 forbids these imports and `node:net` in `src/play/`. PROVEN: `src/play/checks.ts:122-126`.
- The FR-PLY-07 check follows the imports of `src/play/cli.ts` only. A network module inside that set reads FAIL. PROVEN: `src/checkers/absence-checks.ts:105,107,161-164`. A dashboard with its own entry point is outside the set. Then FR-PLY-07 still reads PASS, and the PASS says nothing about the dashboard.

DECIDED: the build does not hide the import from a check, for example with a joined module name. Ground: AGENTS.md, no silent fallback.

## 4. One writer to the event log

### The risk

The log takes no lock. PROVEN: `src/play/state.ts:43-46`. A command reads the log, then makes the next sequence number, then appends. PROVEN: `src/play/cli.ts:19-22`. Two writers can use the same number. Then each later read fails with "The event sequence is not valid." PROVEN: `src/play/state.ts:35-42`. The player loses the use of the whole log.

### The mechanism

DECIDED for this design, for owner ruling as **Q4**:

1. A lock record, `events.lock`, stands in the state folder.
2. A surface makes it with an exclusive create. The create fails if the record exists.
3. The record holds the surface name, the process number and the time.
4. A surface holds the lock while it reads the log, computes and appends. Then it deletes the record.
5. Each surface takes the lock to read the log too. A reader then never sees half of a line.
6. The CLI and the dashboard use the same function. The function is in `src/play/state.ts`. Ground: the FR-PLY-02 check reads a write call in another companion file as INDETERMINATE (PROVEN: `src/checkers/absence-checks.ts:175`).
7. No surface removes a lock that it did not make. An automatic removal can remove a live lock.

The lock time is short. So the player can use the CLI while the dashboard runs.

### What each surface says

| Case | CLI | Dashboard |
|---|---|---|
| The lock is held | "The <surface> is using the play log now. Nothing was saved. Try again. If no slopres program runs, delete this file: <path>." Exit code 1. | The same words on the page, with the button "Try again". The typed reason stays in its field. |
| A new run was imported after the page opened | The CLI reads the log on each command. Its numbers come from that read. | "A new run was imported after this page opened. Nothing was saved. Read the item again." |

For the second case, each write form carries the number of the run that the page showed. The write call takes this number and compares it inside the lock. Ground: item numbers change only at an import (PROVEN: `src/play/cli.ts:40`). This stops a judgment on the wrong item.

The terminal can also be old: the player can type `judge 3` after a dashboard import. The CLI cannot see which list the player read. This risk exists now with two terminals. It is not changed by this design.

A CLI build from before the lock does not check it. The D2 build must replace the CLI and add the dashboard in one version.

## 5. The status screen and the display rulings

### Rulings carried in

DECIDED. Ground: owner standing rulings.

- Plain English first.
- Easy is the default mode.
- The mode changes depth and resources. It never changes values.
- The coverage facts show in all modes.
- The honesty words of GAMIFIED-DESIGN section 6 govern each claim. No screen says confirmed bug, safe, clean or passed for an item without that result.

### The two decided elements

**Decided share.** The share of items that the player has decided.

- B is the number of items in the newest run that the engine decided and that are not hotspots.
- A is the number of those items with the call Confirm or Dispute. Defer means "not now", so it does not count.
- The meaning of this name is open as **Q5**.

**Bounded PASS count.** The number of intent statements that read PASS with a stated bound. The check writes "Bounded search." in the evidence. In the baseline runs of this repo at the pin, 7 statements hold it: 7 of 40 PASS in a plain run and 7 of 43 PASS in a sample run.

The event log does not hold this fact now. The import keeps the verdict and the text of a statement, not its evidence. PROVEN: `src/play/import.ts:102`, `src/play/types.ts:17`. The D2 build must add one true or false value for each statement at import. For a run that was imported before, the screen says that it does not know. It does not read the old run folder again, because the folder can be gone.

### The lines of the status screen

DECIDED. Ground: `status` as built (PROVEN: `src/play/cli.ts:97-116`) plus the two elements. The D2 build adds the new lines to `status` itself, so the CLI and the dashboard show the same text. A line in angle brackets changes with the data.

1. Heading: "Intent alignment: <P>%" or "Intent alignment: No number"
2. "Statements with PASS divided by the sum of statements with PASS and statements with FAIL."
3. New: "<N> of the <M> statements with PASS hold inside a stated bound only."
   - For a run without the fact: "The tool does not know how many PASS statements have a stated bound. Import a new run to see this number."
4. New: "You have decided <A> of <B> items that the tool decided."
   - If B is 0: "The tool decided no item in this run."
5. "The tool could not decide <U> of <T> statements. Disputed findings in total: <X>. Disputed intent statements: <Y>."
6. Only when there is no PASS and no FAIL: "No statements have a PASS or FAIL verdict."
7. Heading: "Code quality"
8. "Open is the number in the newest run that you did not dispute."
9. "Resolved is the number that a comparable later run no longer reports and that no newer run reports again."
10. "SPAGHETTI CODE: <o> open, <r> resolved. Unknown: <u>. The tool cannot tell for unknown items."
11. "POTENTIAL BUG: <o> open, <r> resolved. Unknown: <u>. The tool cannot tell for unknown items."
12. "QUALITY, confirmed by you: <o> open, <r> resolved. Unknown: <u>. The tool cannot tell for unknown items."
13. "Points: <n>. Level: <l>." The CLI shows it as a heading in markdown output. The dashboard shows it as plain text, so it stays a quiet tally.
14. "Mode: <mode>."
15. "Files read: <n>. Files parsed: <n>. Files failed: <n>."
16. One line for each file that failed: "File not parsed: <file>."
17. One line for each collector that did not run: "Collector <name>: <status>. Coverage is reduced."
18. "Health:"
19. One line for each pair of runs: "Run <a> to <b>. Spaghetti code and potential bugs only: <r> resolved, <n> new." or "Gap: <reason>"
20. With one run: "A second run is needed."

With no run imported, the coverage line reads "No run has been imported."

## 6. The reuse map

DECIDED. Ground: owner direction of Dec 24, 2026: the logic stays apart from the screen code.

| Module | Functions the dashboard uses | Use | PROVEN |
|---|---|---|---|
| `src/play/state.ts` | `statePath`, `readEvents`, `append`, and the new lock | Find and read the log | `:26`, `:35`, `:43` |
| `src/play/progress.ts` | `compute`, `metrics`, `uncertain`, `hotspot`, `size` | State, numbers, item kind | `:10-12`, `:109`, `:193` |
| `src/play/campaign.ts` | `campaign`, `coverage`, `card` | Order, coverage, card text | `:41`, `:68`, `:76` |
| `src/play/import.ts` | `readRun` | Load a run folder | `:23` |
| `src/play/cli.ts` | `main` for writes, `status` for the status text | One set of write rules | `:13`, `:97` |

The judgment rules, the prompt rules and the session rule are inside `main` now. PROVEN: `src/play/cli.ts:47-81`. The dashboard calls `main` for each write, with the reason as one argument. It does not copy a rule.

The dashboard must also know which item it draws. So D2 exports two small functions from `src/play/cli.ts`, taken from lines that exist: the ordered item list (`:40`) and the next item of the session (`:49-52`). The CLI calls them too.

The one new module for the write shape is the server, in `src/dashboard/`. The CLI does not import it.

The dashboard must never:

- compute a metric in its own way;
- keep a second copy of the campaign order;
- store state that the event log does not hold, on the server or in the browser;
- write in an audited repo or in a run folder;
- run an agent tool or open a connection.

The token lives in server memory. It is not play state. A prompt file is an output file, as now (PROVEN: `src/play/state.ts:48-57`).

**Card layout.** `card` returns one block of text. PROVEN: `src/play/campaign.ts:76-104`. The dashboard shows it line by line. It does not read meaning from the words. A card with headings and folding parts is **Q6**.

## 7. The excluded-lines note

Found: [INTENT-C3-REWRITE-DESIGN.md](INTENT-C3-REWRITE-DESIGN.md), line 269, the "Decided share" note. It said "(7 lines excluded)". This lane changes it to "(9 lines excluded)". The other numbers in that line are predictions of that design and do not change.

The true count at the pin is 9. The baseline audits of this lane list 9 excluded lines in `run.json`.

Not changed, and why:

- Line 20 of the same file also says 7 lines. It states what the design proposed at that time.
- `SRS.md` line 150 says "Seven lines". It is a dated revision entry.
- The C3 proof records give the counts of their own runs.

The count went from 7 to 8 with the step 2 history line, and to 9 with the FR-PLY-04 amendment (READ: `docs/INTENT-C3-STEP2-PROOF.md`, `docs/PLY04-AMENDMENT-PROOF.md`).

## 8. The D2 build, priced in parts

Size classes are estimates and are not measured. Small: fewer than 60 changed source lines. Medium: 60 to 250. Large: more than 250. Tests are not in the line count.

| Part | What it holds | Size | Needs |
|---|---|---|---|
| P1 | SRS amendment text for the dashboard | Small | Q2, Q7 |
| P2 | Lock in `state.ts`, used by the CLI, with tests for two writers and a left-over lock | Small | Q4 |
| P3 | Shared item list and next item functions; the run number guard | Small | |
| P4 | Decided share and bounded PASS count in `types.ts`, `import.ts`, `progress.ts` and `status`, with tests | Small | Q5 |
| P5 | Server: binding, port, token, Host and Origin checks, routes, with refusal tests | Medium | Q1, Q2 |
| P6 | Six screens: page builders, forms, escaping, mode control | Medium | P3, P4, Q6 |
| P7 | NFR-01 and FR-PLY-07 check changes, with planted-instance controls | Medium | Q3, its own ruling |
| P8 | Proof: a keyboard-only walk, the same numbers on both surfaces, unchanged repo and run folder, a proof record | Medium | All |

No part is Large. No part adds a package.

Proof lines that D2 should hold:

- Each status line in the dashboard equals the CLI line on the same log.
- A page view writes no event.
- Two writers at the same time leave a log that reads correctly.
- A request with a wrong token, Host, Origin, method or path writes nothing.
- A source line that holds HTML shows as text.
- `git status` of the audited repo and the bytes of the run folder are the same before and after.
- Each action works with the keyboard alone.

New source files add to the files that a self audit reads. D2 must set its own audit baseline.

## 9. Questions for the owner

### Rulings

The owner accepted each recommended answer on Dec 25, 2026. The questions below stay as the record of the options.

| Question | Ruling |
|---|---|
| Q1 | (a). A loopback server. |
| Q2 | (a). The no-network reading of section 3, with its nine limits. |
| Q3 | (a). Change NFR-01 to allow a loopback listener in one named file, with a control test, and add the dashboard entry point to the FR-PLY-07 search. This work needs its own lane. That lane also decides if the dashboard joins the FR-META-03 entry points. |
| Q4 | (a). The lock is held for each read and write only. |
| Q5 | (a). The decided share is the player meaning, with the words of line 4 in section 5. |
| Q6 | (a). The card is shown line by line, with the CLI words. |
| Q7 | (a). The SRS gets a line for the dashboard. FR-PLY-01 to FR-PLY-07 apply to it. |

No SRS text and no code is changed by these rulings.

### The questions

**Q1. Which write shape?**
(a) A loopback server. Recommended.
(b) No server, with a decisions file. It needs a second copy of the logic.
(c) A page that shows CLI commands. It does not save a judgment.

**Q2. Do you accept the no-network reading of section 3?**
(a) Yes, with its nine limits. Recommended.
(b) Yes, with a change to the limits.
(c) No. A listener counts as a network call. Then shape (a) is not allowed, and Q1 opens again.

**Q3. What happens to the checks when a server exists?**
(a) Change NFR-01 to allow a loopback listener in one named file, with a control test, and add the dashboard entry point to the FR-PLY-07 search. Recommended. This is an engine change and needs its own lane.
(b) Keep the checks. NFR-01 then reads FAIL on this repo, and the FR-PLY-07 PASS does not cover the dashboard.
(c) Do not build a server.

The FR-META-03 check also names a fixed set of entry points (PROVEN: `src/checkers/absence-checks.ts:108,184`). The same lane should decide if the dashboard joins that set.

**Q4. How long does a surface hold the lock?**
(a) For each read and write only. Recommended. The player can use both surfaces.
(b) For the whole life of the server. The CLI then refuses each command while the dashboard runs. This is simpler to explain, and a stopped server can leave the lock.

**Q5. What is the "decided share"?**
This lane says: the share of items that the player has decided. [INTENT-DIAGNOSIS.md](INTENT-DIAGNOSIS.md) section 8, the report (PROVEN: `src/render/report.ts:370`) and the note of section 7 use the same words for statements that the tool decided.
(a) Keep the player meaning, with the words of line 4 in section 5. Recommended.
(b) As (a), and count Defer as decided.
(c) As (a), and also show the statement share with the excluded lines. The import must then keep the excluded count.

**Q6. How does the card look?**
(a) Line by line, with the CLI words. Recommended for D2.
(b) Headings and folding parts. `card` must return parts, and the CLI output must stay the same.

**Q7. Does the SRS need a line for the dashboard?**
The SRS names "one local companion command" (GAMIFIED-DESIGN appendix).
(a) Yes. Add the dashboard to the scope and apply FR-PLY-01 to FR-PLY-07 to it. Recommended.
(b) No. The dashboard is a screen of the companion.
