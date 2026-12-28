# Scoping: three work lines and one build order

Status: SCOPING ONLY. Nothing here is a build go. An answer to a question in this document is a scoping ruling to record, not permission to build. Date: Dec 28, 2026. Read at `main` `9457cd4857e707cf5fb838441fc172070e085927`, tool version 0.24.0.

The three lines, in scoping order:

1. Concept clearing and achievements (the first parked item).
2. Licence and provenance inspection.
3. The MVP web app (core phase 3).

## 0. Short answer

| Line | Size | Runner hours | Owner gate hours |
| --- | --- | --- | --- |
| 1. Clearing and achievements | Small | 2 to 4 | 0.5 to 1.5 |
| 2. Licence inspection | Medium | 7 to 12 | 2 to 4 |
| 3. MVP web app, recommended shape (engine in the browser) | Large | 30 to 55 | 8 to 15 |
| 3. MVP web app, other shape (GitHub-connected server) | Large | 60 to 110 | 20 to 40, then ongoing duty |

Recommended order: 1, then 2, then 3. The reasons are in section 9. The owner rules the order.

### Assumptions

1. A runner hour is one hour of one agent working, with its tests and audits. It does not include waiting for the owner.
2. An owner gate hour is the owner reading, ruling, and trying screens.
3. The ranges are estimates, not measurements. The one reference point is the git record of Dec 25: the dashboard went from a merged design (18:31) to six screens (21:06).
4. "The smallest build" for line 1 uses the accepted rules R10, R11 and R13 in `docs/GAMIFIED-DESIGN.md`, and adds no new reward system.
5. SRS.md still lists "any hosted service" and "any public release" as out of scope. The owner direction for this lane calls the web app and the desktop app core phases. Under AGENTS.md, SRS.md wins until it is amended, and the disagreement is reported. This document reports it. Line 3 cannot be built before that amendment.
6. The desktop app is not one of the three lines. It is not sized here.

## 1. Gate 0 and baseline at the pin

The clone was made fresh from the remote. Its HEAD and `origin/main` both equalled the pin. Node 24.15.0, macOS arm64.

`npm ci` reported 2 vulnerabilities: `cross-spawn` (critical, Windows command injection) and `hono` (low). No dependency was changed. `npm run build` passed.

**Suite.** `grep -l "node:test" $(find dist -name '*.js') | sort | xargs node --test`

| Tests | Pass | Fail | Skipped |
| --- | --- | --- | --- |
| 174 | 173 | 0 | 1 (`T11`, which needs proof run folders) |

**Audits.** `node dist/cli.js audit --repo "$PWD" --intent SRS.md --out <folder outside the repo>`. The sample run added `--verification-runs <copy A>,<copy B>`, where both are copies of the plain run.

| Audit | Counted | PASS | FAIL | INDETERMINATE | Excluded lines | Files read |
| --- | --- | --- | --- | --- | --- | --- |
| Plain | 85 | 40 | 11 | 34 | 10 | 56 |
| Sample | 85 | 43 | 11 | 31 | 10 | 56 |

FAIL in both runs: FR-EXT-01, FR-QUAL-02, FR-BUG-01, FR-BUG-02, FR-BUG-03, FR-BUG-04, FR-PSE-05, FR-SPG-04, FR-SPG-05, FR-PLY-06, NFR-05.

`jscpd`, `opengrep` and `scip-typescript` were absent. Both audits exited 2 for that reason. Both left `git status` clean.

All later gates compare against this baseline. A later lane records its own baseline at its own pin and reports each statement that moved.

## 2. How each line was sized

- **Small:** one build lane and one merge lane.
- **Medium:** one design lane, then build and merge.
- **Large:** its own plan with several slices.

File names below were read from the code at the pin.

## 3. Line 1: clearing and achievements

**Size: Small.**

- Runner hours: 2 to 4. Assumption: four source files change (three, plus a small move in `campaign.ts`) and the event log format does not.
- Owner gate hours: 0.5 to 1.5. Assumption: one ruling (section 7, R-1) and one reading of the `status` and import screens.

### What the words mean

- **Clearing** (R10): a concept is cleared when at least one of its findings earned resolved points, and the newest run has no open, changed, moved or unjudged item of that concept in campaign groups 1 to 3. Disputed items do not count. It adds 20 points, one time for each repo (R11).
- **Achievements** (R13): two exist. "First proof" is the first resolved finding. "Concept cleared" is one for each concept.

### What exists and what is missing

| Part | State at the pin |
| --- | --- |
| Nine concepts and their rules (`conceptRules`, `src/play/import.ts`) | Exists |
| Resolved state from two comparable runs (`compare`, `src/play/progress.ts`) | Exists |
| Points for judgments and resolved findings, ledger, level (R1 to R9, R12) | Exists |
| Health line (R14 to R17) | Exists |
| `status` on CLI and dashboard | Exists |
| Concept cleared state, its 20 points (R10, R11) | Missing |
| "First proof" and "Concept cleared" text (R13) | Missing |

The header of `docs/GAMIFIED-DESIGN.md` still says "No code exists for this layer". That line is out of date.

### 3.1 Deliverables

- `src/play/progress.ts`: compute cleared concepts while events replay. Add them to `Progress`. Add the ledger kind `concept`, rule R10.
- `src/play/cli.ts`: `status` shows "Concepts cleared: N of 9" with the names. `import` shows one line for each new clear, and one line for the first proof.
- `src/play/checks.ts`: new tests.
- No new command. No new screen. No change to `src/dashboard/`: its Status and Import pages already show the text of `status` and `import`.

Build note: `group()` lives in `src/play/campaign.ts`, and that file imports `progress.ts`. An import back would make a cycle that the tool itself reports. The build moves `group()` out of `campaign.ts` to a file both can import.

### 3.2 Functionalities

After the build the user can:

- see that a whole topic has no open item left, and which run proved it;
- see the first time a fix of theirs was proven.

Profiles: the no-code beginner first, and the AI builder with a live app. The inheritor and the freelancer gain little from this line.

Proposed wording, to keep the honesty rules: "No open item of this topic is left in the newest run. This does not prove the code is safe." A later run can bring new items. Then the line says so.

A limit the owner should know before ruling. In the plain run at the pin, open items by concept were:

| Concept | Items in groups 1 to 3 |
| --- | --- |
| Failure handling | 65 |
| Small functions | 40 |
| Unused code | 30 |
| Clear function inputs | 11 |
| Code matches intent | 11 |
| One source of truth | 7 |
| Coupling and cycles | 5 |
| Empty values | 3 |
| Shared mutable state | 1 |

These counts include fixture files. To clear a concept, each item must be resolved or disputed. On a real repo, only the small concepts are likely to clear. This line completes the design. It does not change that.

### 3.3 Data structures and algorithms

- Read: the existing `events.jsonl`, and nothing else.
- Computed: a set of cleared concepts, each with the event that cleared it. For each concept: did a finding earn resolved points, and is any undisputed item of the concept left in the newest run?
- One condition the rules do not state: when the newest pair of runs is not comparable, nothing clears. Without it, an engine change that drops items could clear a concept.
- Stored: nothing new. No new event type. No migration.
- Unchanged: matching, Resolved conditions, weights for judgments and resolved findings, both metrics, the engine and the run files.
- One design choice for the build: a dispute made after an import can leave a concept with no open item. The simplest rule is to check after every event, and pay once.

Evidence rule. Progress comes only from a verified Resolved state. The reward shown is the metrics. The 20 points go into the quiet tally that already exists. There are no badge pictures, no badge objects and no leaderboard. The Dec 26 research found support for immediate feedback, progress tracking and levels, and no significant learning effect for points, badges or avatars.

### 3.4 Testing

- One test each for R10, R11 and R13.
- A deferred, confirmed or unjudged item blocks clearing. A disputed item does not.
- A concept with no resolved points never clears, even with zero items.
- The same events give the same result.
- A new item after clearing does not pay again and is shown.
- A comparable pair is required: a version change clears nothing.
- The wording never says "safe", "clean" or "passed".
- Existing T and D2 tests stay green. Suite and both audits are compared with the lane's baseline.

### 3.5 Criteria and pass test

Pass lines:

- [ ] On a two-run fixture, one confirmed and fixed finding clears its concept, and the ledger shows 20 points once.
- [ ] A third import of the same code adds nothing.
- [ ] `status` shows the same lines on the CLI and the dashboard.
- [ ] No statement verdict moves in either audit. Each new finding is listed.

Kill lines:

- [ ] Any clear or first proof without a Resolved state from a comparable run.
- [ ] A need for a new event type or a change to stored events.

**Change account.** Existing users get new lines in `status` and `import`. Because all totals are computed from the log, points and level can rise on the first command after the upgrade, with no new run. The release note says so. Commands, run folders and logs do not change. Removing the feature removes computed values only.

**Dependencies.** None on lines 2 or 3. Issue #57 matters: a finding that is still in the code can read Resolved after its line is edited. That could announce a false "First proof". Recommend that #57 is repaired before this build, as its own small lane. Issue #58 can change the count in "Unused code", but does not block.

## 4. Line 2: licence and provenance inspection

**Size: Medium.** It needs a design lane, because the meaning of the four answers is a product decision.

- Runner hours: 7 to 12. Assumption: design 2 to 3, build 4 to 8, merge 1. JavaScript and Python only, and about 12 common licences.
- Owner gate hours: 2 to 4. Assumption: two rulings (R-2, R-3), an SRS amendment to read, and the wording.

The answer is information, not legal advice. It runs before alignment work on inherited code.

### 4.1 Deliverables

- New `src/collectors/licence.ts`: find licence facts.
- New data file of licence rules: for each licence ID, the answer and the conditions in plain English.
- New command: `slopres licence --repo <path>`. It needs no intent file and writes nothing in the audited repo.
- `src/cli.ts`: the audit computes the answer first, writes `licence.json`, and adds a summary to `run.json`.
- `src/render/report.ts`: a block on the first screen, next to the dependency state. It is not a new report section, because FR-REP-02 fixes the section order.
- `src/play/types.ts`, `src/play/import.ts`, `coverage()` in `src/play/campaign.ts`: the companion and the dashboard show the answer above the work list.
- New `src/collectors/licence.checks.ts` and fixtures.
- SRS amendment with new requirement lines, in the build stage and not in this lane.

### What can be reused

| Source | Use |
| --- | --- |
| Licence files in the repo (`LICENSE`, `LICENCE`, `COPYING`, `NOTICE`, `LICENSES/`) | Read and match the text locally. |
| `package.json` and `package-lock.json` licence fields | At the pin, all 103 lock entries in this repo carry one. |
| Installed packages (`node_modules/*/package.json`, Python `dist-info/METADATA`) | Read when present. |
| Dependency detection (`src/collectors/dependency-state.ts`) | Already finds the package files and what is installed. |
| `SPDX-License-Identifier` lines and licence blocks inside source files | Find bundled parts. `src/dashboard/pages.ts` holds an MIT block for Simple.css, which makes a real test case. |
| GitHub licence detection | GitHub uses [Licensee](https://github.com/licensee/licensee), which compares licence files at the project root (and `LICENSES/`) with a short list. It [does not look at dependencies](https://github.com/licensee/licensee/blob/main/docs/what-we-look-at.md). |

The GitHub [licence API](https://docs.github.com/en/rest/licenses/licenses) is a network call. A local run may not make one (NFR-01). So the local tool copies the method, not the service. A GitHub-connected web app (line 3, shape A) could show GitHub's answer beside the tool's own.

### 4.2 Functionalities

After the build the user can ask "May I use this code this way?" and get one of four answers, with the file and line behind it:

- **Allowed.**
- **Allowed with conditions.** The conditions are listed, for example "Keep the copyright notice".
- **Not allowed.** A licence was found, and it forbids the stated use.
- **Unclear.** No licence was found, the text is not known, or a part could not be read.

Profiles: the inheritor of a foreign codebase first, then the freelancer or agency, then the AI builder with a live app. A no-code beginner gets the one-line answer.

### Wording risks that need owner care

- "Allowed" can read as legal advice. Every answer names the use and says "This is information, not legal advice."
- No licence file does not mean free to use. GitHub states that [without a licence, default copyright laws apply](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). It also does not mean "Not allowed": the user can hold a written permission that the tool cannot see. Proposed answer: "Unclear", with that explanation.
- The user's own project often has no licence file. It must not read as a problem with their own code.
- A licence file shows what the file says. It does not prove that the person who added it owned the code.
- The tool reads manifests and notices. It cannot find code copied in with no notice. The output says so. So this line reports licences and bundled parts. It does not prove provenance.
- Licence text can be changed or added to. A near match is "Unclear", not the known licence.

### 4.3 Data structures and algorithms

- Read: licence and notice files, package and lock files, installed package metadata, source file headers.
- Written: `licence.json` in the run folder: `use`, `answer`, `parts[]` (`name`, `path`, `foundIn`, `licenceId`, `answer`, `conditions[]`), and `notRead[]` with reasons. A summary goes in `run.json`.
- Computed:
  1. Find each part.
  2. Get its licence from a stated field, or by comparing its text with known licence texts after removing spacing and names.
  3. Look up the answer for the stated use. For "A OR B", take the better choice. For "A AND B", apply both.
  4. The total is the worst part, in this order: Not allowed, Unclear, Allowed with conditions, Allowed.
- A part with no readable licence is never Allowed. Development-only packages are counted apart.
- Unchanged: every existing check, finding and verdict. No network call, no model call, no new package.
- The summary is not added to the `collectors[]` list, because a change there makes two runs not comparable.
- If the build ships licence texts or summaries from an outside source, it keeps that source's licence notice.

### 4.4 Testing

- One fixture for each answer, and for OR, AND, no licence, changed text, and a licence block inside a source file.
- Missing `node_modules`, a `yarn.lock` or a Python lock file with no licence field gives "Unclear" with a count.
- This repo: the root reads Apache-2.0, and the Simple.css block is found.
- One foreign repo, checked by hand, for each part listed. This can also serve the AugmentrART foreign-code test still owed after D2, if the owner rules so.
- The audited repo is unchanged. The same input gives the same output. A source search finds no network call.
- Suite and both audits are compared with the lane's baseline.

### 4.5 Criteria and pass test

Pass lines:

- [ ] Each fixture gives its expected answer with a file as evidence.
- [ ] A hand check of the foreign repo finds no part with a wrong "Allowed".
- [ ] The owner reads the screen and can say what the answer covers and what it does not.

Kill lines:

- [ ] A part with no readable licence shows as Allowed.
- [ ] Any need for a network call or a model call.
- [ ] More than one in ten hand-checked parts is wrong.

**Change account.** CLI users get one new command, one new file in each run folder, and a new block in the report. Dashboard users see one more line. The tool version must change, so the first run after the upgrade is not comparable with older runs; the health line shows a gap once, and no points or clears come from that pair. Audit exit codes must not change because of a licence answer. The rules live in one data file, so a wording or licence fix is a data change.

**Dependencies.** None on line 1. Line 3 benefits from it: a hosted screen that reads inherited code should show this answer first. Issues #55 to #60 do not block it. #60 is related only in that no network module may enter this work.

## 5. Line 3: MVP web app

**Size: Large.**

The engine makes no model call today, and AGENTS.md forbids one in the prototype. So the smallest honest web MVP runs the same checks as the CLI, and needs no AI credits at all.

### 5.0 Facts from the code that shape every option

- 20 source files outside the tests import Node or native modules. The engine reads folders with `node:fs`.
- The dashboard serves one repo, to one user, on `127.0.0.1`. Its guard is a secret in the address and a `Host` check. It is not an account system and cannot be reused as one.
- The play log is keyed to the repo's full path, and `compare()` calls two runs not comparable when the path differs.
- The play log stores quoted source lines, pseudocode, text matches and prompts. Keeping history means keeping pieces of the user's code.
- The parser reads at most 1000 files of 256 KiB or less.
- One audit of this repo (56 files) took 10.5 seconds on the build machine.

### 5.1 Two shapes

**Shape A: GitHub-connected web app (a server does the work).** The user signs in with GitHub, installs a GitHub App on chosen repos, and picks one. The server downloads it, runs the engine, and shows the dashboard screens.

**Shape B: the same engine in the browser (no server does the work).** A static web page. The user picks a project folder. The engine runs in the browser tab. Nothing is uploaded. History stays in the browser and can be saved to a file.

A third idea, a hosted page that talks to a helper on the user's machine, is not recommended. The user still installs the tool, so it adds browser security work and removes no step.

| Hard part | Shape A | Shape B |
| --- | --- | --- |
| Accounts and sign-in | Required. GitHub sign-in, sessions, sign-out, delete-my-data. | None. |
| Where code goes | To the server, and into stored history. | It stays on the user's computer. |
| How it is protected | Read-only repo permission, [one-hour installation tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app), an isolated job per run, delete the copy after, encrypt history, guard the app's private key. | A browser rule that blocks every outgoing connection (`connect-src 'none'`). The user can check it. |
| Hosted risk | A leak between users. Hostile repos: large input, and symbolic links that the intent and package readers follow to server files. Legal duties for stored code. | A bad release of the page. Hostile repos stay inside the user's own tab. |
| Key or credits | Not needed in the MVP. Later, a user key must be stored or sent through the server. | Not needed in the MVP. Later, a user key can go from the browser to the model provider. The design lane must verify this. |
| Cost to run | Server, database, job isolation, monitoring, incident duty. | Static file hosting. |
| Cost per audit to the owner | Server time. | None. |
| "Code stays local" | Ends. The site must say: "Your code is copied to our server." | Stays true for the checks. It would end for any later model call, and the screen must say so at that moment. |
| Ease for a beginner | Good if the code is already on GitHub. | Good if the user can get the project as a folder. A builder export comes as a zip that the user unpacks. |
| Main build risk | Security and operation, which never finish. | Moving the engine off Node without changing its answers. |
| Runner hours | 60 to 110 | 30 to 55 |
| Owner gate hours | 20 to 40, then ongoing | 8 to 15 |

**Bring your own key or included credits.** The Dec 26 research: one deep audit costs about $1.50 at workhorse model prices and about $6.00 at flagship prices, and bring-your-own-key is the only form with no per-audit loss risk for a one-person operation. Recommendation: no deep audit in the MVP. When one is designed, use the user's own key. Do not include credits.

**Recommendation: shape B.** It is the smallest web experience that keeps the product's strongest true claim. It needs no accounts, stores no code on a server, and runs no stranger's repo on the owner's machine. Its limit is real: the user supplies a folder by hand, and history lives in one browser unless saved. Shape A can follow if that limit is shown to stop users.

**What changes the recommendation:** the owner requires accounts in the MVP, or the target users cannot get their project as a folder.

### 5.2 Deliverables (shape B)

- A file-access layer used by `src/cli.ts` (`runAudit`), `src/collectors/tree-sitter.ts`, `src/collectors/dependency-state.ts`, `src/intent/registry.ts`, `src/render/`, `src/evidence/source-lines.ts`, `src/adapters/`, and `src/play/import.ts`, `state.ts` and `progress.ts`. Node keeps its current behaviour.
- A browser entry under a new `src/web/`: pick a folder, pick intent files, run, show the report, then the Item, Show, Prompt, Status and Import screens from `src/dashboard/pages.ts`.
- Left out in the browser: `graph.db`, the MCP server, and the three outside collectors. They are recorded as absent, as they are on the build machine today.
- A build command for the static page, and tests.
- Amendments, each ruled before the build: SRS section 2 (hosted page, public release), NFR-01 wording, DESIGN.md, AGENTS.md.

Shape A would instead add: sign-in, a GitHub App, a database, a job runner with isolation, per-user play logs at a stable path (`src/play/state.ts` takes its home from a process-wide variable today), deletion tools, and policy pages.

### Suggested slices

1. Design lane: claims, screens, file layer, parity rule.
2. File layer in Node only. Both audits unchanged.
3. Engine in the browser, with record-by-record parity.
4. Screens and history.
5. Release: hosting, the blocked-connection proof, and a first-user reading.

### 5.3 Functionalities

After the build a user can, with nothing installed: open a web address, choose a project folder, read the gap table, findings and pseudocode, work one item at a time, copy a repair prompt, run again, and see what was resolved.

Profiles: the no-code beginner and the AI builder with a live app first. The inheritor and the freelancer can get a quick first look without installing anything.

The local CLI and dashboard keep doing everything they do now.

### 5.4 Data structures and algorithms

- Read: the files the user picks, inside the tab.
- Stored: the event log in browser storage, in the same format. The user can save it to a file and load it. Source files are not stored; the log still holds quoted lines, and the screen says so.
- Computed: the same checks, matching and points.
- A project gets a fixed virtual path, so later runs in the web app stay comparable. A CLI log and a web log do not compare in the MVP, because their paths differ.
- Unchanged: check logic, limits, verdict rules, run file formats.

### 5.5 Testing

- Parity: the browser and Node runs of this repo and the fixtures give the same symbols, relations, findings, verdicts and pseudocode, compared record by record. Each difference is named and explained.
- No connection leaves the page during a full run, shown in the browser's network record, with the blocking rule on.
- The existing suite stays green, and both audits match the baseline after slice 2.
- Reload keeps history. Save and load round-trips.
- Hostile inputs: a huge folder, a large file, HTML inside code and intent text.
- Named browsers, checked by hand.
- A first-time user finishes one item with no help.

### 5.6 Criteria and pass test

Pass lines:

- [ ] Parity holds, with every difference explained.
- [ ] Zero outgoing requests after the page loads.
- [ ] A person who installed nothing finishes one run and one judgment, and can say where the code went.
- [ ] A second run shows a Resolved finding.

Kill lines:

- [ ] A check gives a different verdict in the browser and the difference cannot be removed or explained.
- [ ] The engine needs a server to work.
- [ ] This repo cannot be audited in the tab in under 60 seconds.

**Change account.** CLI and dashboard users see no change. The risk to them is the file layer, which touches many engine files; slice 2 lands it alone with both audits as the guard. There is one engine and one set of check rules. Two entry points and one file layer are the added upkeep.

**Dependencies.** Line 1 should land first, so the web screens get the finished play layer. Line 2 gives the web app its first screen for inherited code. Issues:

- #59: FR-META-03 reads PASS and names a search that does not run. Repair it before strangers read the tool's verdicts.
- #60 and #56: the NFR-01 check misses some network modules and aliased calls. Do not use it as proof that the web page is private. Use the browser's blocking rule. Rule #60 before adding web code, since new entry points join the self audit.
- #55: one walk of each syntax tree cut a probe run from about 10.9 to 3.7 seconds. It helps browser speed. Its record-by-record method also serves the parity proof. It does not block.

## 6. Running lines in parallel

No line has a hosted production state today. The one shared state is the play home folder on a machine. Each parallel lane uses its own clone, its own branch, and `SLOPRES_PLAY_HOME` set to a scratch folder.

| Pair | In parallel? | Condition |
| --- | --- | --- |
| Line 1 build and line 2 build | Yes | They touch different logic. Both may edit `src/play/types.ts` and tests. Merge one at a time; the second lane re-records its baseline. |
| Line 3 design (documents only) and either build | Yes | It changes no code. |
| Line 3 build and line 2 build | No | Both change `src/cli.ts` and the report. |
| Line 3 build and line 1 build | No | Line 3 changes `src/play/`. |
| An issue repair in `src/play/progress.ts` (#57) and line 1 | No | Same file. #57 goes first. |

## 7. Rulings needed

None of these stopped the sizing. Each must be made before its build starts.

- **R-1 (line 1).** R13 names "achievements", and later research found no significant learning effect for badges. Recommended: show each as one plain text line in `status`, with no badge. Keep the R10 points in the quiet tally.
- **R-2 (line 2).** Which use does the answer assume? Recommended for the first build: "You change this code, then give it, sell it, or host it for others." The screen states it.
- **R-3 (line 2).** How do "no licence file" and "my own code" read? Recommended: "Unclear", with the explanation; and one question, "Did you write this code?", so the user's own root project is not judged.
- **R-4 (line 3).** Shape A or shape B. Recommended: B, with no accounts and no model call in the MVP.
- **R-5 (line 3).** Amend SRS section 2 to allow a hosted page and a public release, or the web app cannot be built. A public release also raises the product name, which SRS keeps out of scope.

## 8. Proposed issues (not filed)

No issue is filed by this lane. These are filed only after the owner rules the build order.

1. SRS amendment and design for licence inspection.
2. SRS and NFR-01 amendment for a hosted web page.
3. Design lane for the file layer and the browser parity rule.
4. Before any server shape: the intent and package readers follow symbolic links out of the repo.

## 9. Recommended build order (a recommendation; the owner rules)

1. **Line 1, clearing and achievements**, after the #57 repair: it is small, finishes work already ruled, and gives the web app a complete play layer.
2. **Line 2, licence inspection:** it is useful on the CLI at once, needs no server, and becomes the web app's first screen for inherited code. It can build beside line 1.
3. **Line 3, MVP web app (shape B):** it is the largest and needs two rulings first; its design lane can start during 1 and 2, so the core phase is not left waiting.
