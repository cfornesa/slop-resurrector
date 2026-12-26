# Dashboard check changes (Slice D2 preparation, part P7 design)

Status: RULED. The owner accepted the recommended answer to each of Q1 to Q4 on Dec 25, 2026 (section 8). This ruling is not a build go. This document changes no code and no SRS text. Pin: `main` at `1e4156b0e9f315bb68afcbf08a91d21a513ec972`. Date: Dec 25, 2026. Base: [DASHBOARD-DESIGN.md](DASHBOARD-DESIGN.md), ruled Q1 to Q7.

How to read the marks:

- **DECIDED** marks a settled point. The ground follows it.
- **PROVEN** marks a claim about the code that was read at the pin. The file and line follow it.
- **READ** marks a claim from a record or from general knowledge. It was not traced or tested.
- **Q1** to **Q4** were the open points. The owner ruled them. Section 8 holds the rulings and the options. Where a section depends on one, it uses the recommended answer and says so.

"The named file" means `src/dashboard/server.ts`. It does not exist at the pin. Part P5 creates it.

## 1. The NFR-01 amendment

### The new text

DECIDED. Section 6 holds the exact text. Ground: ruling Q3 (a) of the D1 design.

### The named file

DECIDED: the path is `src/dashboard/server.ts`. Ground: the D1 reuse map puts one new module, the server, in `src/dashboard/` (READ: D1 section 6).

### What the exemption covers

DECIDED: one module, `node:http`, in one form. The form is a named import of `createServer`, of types, or of both.

```ts
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Server } from "node:http";
```

| Module | Covered | Ground |
|---|---|---|
| `node:http` | Yes, in the form above | A loopback listener needs `createServer` and the types only. |
| `node:https` | No | The D1 design has no encryption on the loopback address (READ: D1 section 3). |
| `node:net` | No | `node:http` makes the listener. A raw socket is not needed. |

A default import, a namespace import, an import with no names, a dynamic `import()`, a `require` and a re-export are not covered. Ground: each of these can give the file the functions that open a connection.

### What still reads FAIL

DECIDED. The check reads FAIL for each of these:

1. An import from `node:http` or `node:https` in any other audited file.
2. A call to `fetch`, a call to `http.request` or `https.request`, or a use of `axios`, in any audited file. This includes the named file.
3. In the named file, each reference to a network module that is not the covered form. The modules are `http`, `https`, `http2`, `net`, `tls`, `dgram` (with or without `node:`), `axios`, `node-fetch` and `undici`.

Rules 1 and 2 are the rules of the pin. PROVEN: `src/checkers/intent.ts:109-113`. Rule 3 is new. It makes the named file stricter than the other files.

### What the check does not read

The NFR-01 check is a text pattern. PROVEN: `src/checkers/intent.ts:110`. In files other than the named file, it does not read `node:net`, `node:http2`, `node:tls`, `node:dgram`, a dynamic `import()`, an import with no names or a bare `"http"`. This is true at the pin. This design does not change it. Q2 asks about it.

### Where the exemption applies

DECIDED. The exemption applies only when all of these are true:

1. The audited repo is this repo. The package name is `slop-resurrector`.
2. The statement comes from `SRS.md`.
3. The statement text has the fingerprint of the amended text. The fingerprint is `cf544a350d25be035416f2fc63ccf4714b7a03bf096735b6ee4f23d736ca1731`. It is the SHA-256 of the statement text after `NFR-01:`, with each run of spaces made one space.

Ground: the NFR-01 check runs on every audited repo. PROVEN: `src/checkers/intent.ts:109` has no self condition. The condition at `:29` is used for registered checks only. Without rule 1, a file at the same path in a different repo gets the exemption. Rule 3 means that the check does not allow what the rule text forbids.

If a condition is false, the check is the check of the pin.

### The evidence text

DECIDED. If no file uses the exemption, the evidence is the same as at the pin.

If the named file uses the exemption and the result is PASS, the evidence says:

> No network request API appears in N audited source files. The file src/dashboard/server.ts may import createServer from node:http. The check does not read the listen address. Bounded search. Searched: the text of the audited source files. Not searched: the listen address and code outside these files. A PASS holds inside this bound only.

Ground: a check must not claim coverage it does not have. The words "Bounded search." also add this statement to the bounded PASS count of the dashboard (READ: D1 section 5).

## 2. The named file and its compensating proof

### The limit, in plain words

The check reads text. It sees an import. It does not see an address. A server that listens on `0.0.0.0` has the same import as a server that listens on `127.0.0.1`. **The exemption trusts the named file.**

### The proof that carries the trust

DECIDED. The tests of part P5 carry the trust. P5 must hold these five proofs. They are P5 pass lines.

| Proof | What the test does |
|---|---|
| B1. Loopback binding only | It starts the server and reads `server.address()`. The address is `127.0.0.1`. |
| B2. Host refusal | A request with a wrong `Host` value is refused. |
| B3. Origin refusal | A write request with a wrong `Origin` value is refused. |
| B4. Token refusal | A request without the token gets no page. |
| B5. Fixed routes and methods | A path or a method outside the fixed list is refused. |

Each refusal in B2 to B5 also proves that no event is written.

### The shape that P5 must have

DECIDED. The named file exports two things:

1. A handler function. It takes the request facts and returns the response. It uses no network.
2. A start function. It makes the server, calls `listen` with the host `127.0.0.1`, and returns the server.

B2 to B5 call the handler function. B1 calls the start function and reads the address. No dashboard test imports a network module.

Ground: NFR-01 reads test files too. PROVEN: `src/cli.ts:268-280` walks each source file, and `src/checkers/intent.ts:111` reads each one. A test that imports an HTTP client makes NFR-01 read FAIL. The amendment names one file only.

The limit of this shape: no test sends bytes over a real connection. The tests do not prove how Node reads a bad request. READ.

### What watches the binding

DECIDED: no check in P7 watches the listen address. P5 proof B1 watches it. B1 reads the real address of a real listener. Q1 asks if P7 adds a text check as well.

The import form of section 1 watches a different thing. With only `createServer` imported, the named file has no `request` or `get` function from `node:http`. It does not prove that the file opens no connection by some other path.

### Do the proofs exist at P7 time?

DECIDED: P7 does not check that the tests of B1 to B5 exist. Ground: P5 makes them, and P5 comes after P7. A test for the presence of a file does not prove what the file tests.

DECIDED: P7 comes before P5. Ground: if P5 lands first, NFR-01 reads FAIL on this repo.

**The stated limit.** From P7 until P5 passes, the exemption has no proof. It also has no effect, because the file does not exist. After P5, the trust rests on B1 to B5. If a later change removes one of these tests, no check in this design sees it. The suite count of that lane shows it.

## 3. The control tests

DECIDED. The P7 build adds nine tests to `src/checkers/intent.checks.ts`. They run in the suite file `dist/checkers/intent.checks.js`.

### How each plant is made

The tests use the method of the current tests. Each test makes a temporary folder with `temporary()` and `write()`. PROVEN: `src/checkers/intent.checks.ts:18-22`. The temporary folder holds a `package.json` and the planted source files.

- An NFR-01 control calls `evaluateIntent` with the temporary folder, the list of planted files and the NFR-01 record only. The record comes from `parseIntentFiles` on the real `SRS.md`.
- An FR-PLY-07 control calls `absenceCheck("FR-PLY-07", context(root))` with no planted rows. The inventory then reads the planted files. Each folder holds a small `src/play/cli.ts`.

The test source builds each planted import from joined parts, for example `"node:" + "http"`. Test T6 does the same. PROVEN: `src/play/checks.ts:124`. The planted text is test data. It is not an import. Without the join, the self audit reads the test data as an import. No import of real code is hidden from a check.

### The controls

| Test | Plant | Expected verdict |
|---|---|---|
| P7-a | The covered import in the named file | NFR-01 PASS. The evidence names the file and says "Bounded search." |
| P7-b | The same import in `src/other.ts`, with and without the named file | NFR-01 FAIL |
| P7-c | In the named file, one case at a time: `node:https`; `node:net`; `{ request }` from `node:http`; a default import of `node:http`; `import("node:http")` | NFR-01 FAIL in each case |
| P7-d | First the covered import in the named file. Then the named file imports `./page.js`, and `page.ts` imports `node:net` | FR-PLY-07 PASS, then FAIL |
| P7-e | No `src/dashboard/` folder. A clean `cli.ts`, then a `cli.ts` that imports `node:net` | FR-PLY-07 PASS, then FAIL, as at the pin |
| P7-f | The covered import in the named file, with the old NFR-01 text. Then with a different package name | NFR-01 FAIL in both cases |
| P7-g | `src/dashboard/page.ts` exists. The named file does not | FR-PLY-07 INDETERMINATE |
| P7-i | In `src/checkers/intent.checks.ts`. The named file imports `./extra.js`. The clean `extra.ts` holds no write call. The planted `extra.ts` holds a `writeFile` call, which the FR-PLY-02 search reads (PROVEN: `src/checkers/absence-checks.ts:222`) | FR-PLY-02 PASS clean. INDETERMINATE planted (PROVEN: `:175`). The plant changes the verdict, so the search reaches the dashboard |
| P7-j | In `src/checkers/intent.checks.ts`. `cli.ts` imports `progress.ts`, which holds a points write. The named file imports `./extra.js`. The planted `extra.ts` holds a second points write, which the FR-PLY-05 search reads (PROVEN: `src/checkers/absence-checks.ts:214-215`) | FR-PLY-05 PASS clean. INDETERMINATE planted (PROVEN: `:215`). The plant changes the verdict, so the search reaches the dashboard |

**Limit:** the FAIL line of the FR-PLY-02 source search is set only by the hand-made control fixture. No reading of real source sets it. So a real stray write reads INDETERMINATE in both checks, as they are built. PROVEN: `src/checkers/absence-checks.ts:148,174`.

P7-d also starts an agent program in a dashboard file, with a small `src/cli.ts` and `src/mcp.ts` in the folder. FR-META-03 then reads FAIL. This part of P7-d depends on the recommended answer to Q3.

The current tests for the absence checks stay as they are. PROVEN: `src/checkers/intent.checks.ts:142-158`. They show that the verdicts of the CLI set do not change.

## 4. FR-PLY-07 and FR-META-03

### The facts at the pin

- FR-PLY-07 and FR-PLY-02 use the entry list `src/play/cli.ts`. PROVEN: `src/checkers/absence-checks.ts:107,222`.
- The check follows each relative import from that entry. PROVEN: `src/checkers/absence-checks.ts:94-97`.
- FR-PLY-07 reads FAIL for a network module or `node:child_process`. PROVEN: `src/checkers/absence-checks.ts:105,161-162`. It reads INDETERMINATE for a different module that is not in its short list, or for a process start. PROVEN: `:163`.
- FR-META-03 uses `src/cli.ts` and `src/mcp.ts`. PROVEN: `src/checkers/absence-checks.ts:108,222`.

### The entry point

DECIDED: the dashboard entry point is the named file itself. It has the start guard that `src/play/cli.ts:117` has. Ground: the D1 design has one new module for the write shape. A second entry file adds a name and no coverage.

### The same exemption

DECIDED: FR-PLY-07 accepts the covered form in the named file. Without this, FR-PLY-07 reads FAIL on the server. Ground: ruling Q2 says that a loopback listener is not a network call (READ: D1 section 3).

Both checks use one function to find the covered form. It is in `src/checkers/absence-checks.ts`. The inventory marks a row only when each reference to `node:http` in the named file has the covered form.

This exemption does not use the SRS fingerprint. Its ground is the Q2 ruling, and the FR-PLY-07 text does not change.

### How the two sets combine

DECIDED:

1. The CLI set stays `src/play/cli.ts`.
2. The dashboard set is `src/dashboard/server.ts`.
3. FR-PLY-07 searches the union of the two closures. It gives one verdict. One prohibited construct in either closure reads FAIL.
4. FR-PLY-02 gets its own list at line 222. It stays on the CLI set. Q4 asks if it must grow.

| State of the repo | FR-PLY-07 | Evidence says |
|---|---|---|
| No `.ts` file in `src/dashboard/` | The verdict of the CLI set | "No dashboard entry file exists. The search did not cover a dashboard." |
| The named file exists | One verdict over both closures | The search covered the CLI and the dashboard. |
| `.ts` files exist in `src/dashboard/`, and the named file does not | INDETERMINATE | The dashboard entry file is absent. |

A combined PASS means: the two closures hold no prohibited construct, inside the stated bound. It does not mean that the server binds to the loopback address. It does not mean that a dashboard file outside the closure is clean. Section 5 covers that file.

### A limit on the dashboard code

The closure of the named file may import `node:fs`, `node:path`, `node:url`, `node:crypto` and the covered form only. A different package reads INDETERMINATE. PROVEN: `src/checkers/absence-checks.ts:163`. P5 and P6 must keep to this list.

### FR-META-03

This design recommends that the dashboard entry point joins the FR-META-03 set. The evidence supports both answers. It is Q3 in section 8.

### A fault at the pin

The FR-META-03 evidence says that the check searched "the three entry point source closures and the fixture agent programs". PROVEN: `src/checkers/absence-checks.ts:184`. The list holds two entry points (`:108`). The fixture code for the agent programs is at `:270-283`. The code returns before that point, at `:256`, for FR-META-03. So the fixture does not run. The statement reads PASS with a bound that names a search that did not happen.

This fault is not in the scope of P7. It needs its own repair. P7 must not copy the false words into new evidence. If Q3 is answered (a), P7 writes the FR-META-03 bound as: "the audit CLI, MCP and dashboard entry source closures".

## 5. T6 and the dashboard side

### The gap

T6 bars network imports in `src/play/` only. PROVEN: `src/play/checks.ts:122-126`. The server is outside that folder. FR-PLY-07 reads only the files that the two entry points reach.

### The decision

DECIDED: the dashboard gets its own check. Ground: a new file that no entry point reaches is outside FR-PLY-07. NFR-01 does not read `node:net` in it.

- **Place:** `src/dashboard/dashboard.checks.ts`. It is a test, as T6 is.
- **What it reads:** each `.ts` file in `src/dashboard/`, with its test files. It does not read itself.
- **What it forbids:** each network module of section 1, rule 3, `fetch(`, `http.request` and `https.request`. It also forbids model client names, as T6 does.
- **The one exception:** the covered form in the named file.
- **Its control:** the same function reads a planted text with `node:net` and must refuse it.

DECIDED: part P5 builds it. Ground: P5 makes the folder. At P7 time the folder does not exist, and a check over no files passes with nothing to prove. The size is Small. P5 stays Medium. P5 adds its test file to the suite command.

## 6. The SRS amendment, exact texts and count effects

### One lane

DECIDED: the two requirement texts and one history line land in one amendment lane. It is the part P1 lane, extended. Ground: the audit counts then move once.

### Text 1: replace the NFR-01 line in section 4

> - NFR-01: Local first. A run shall need no network access and shall send no code or data to any server. One file, src/dashboard/server.ts, may import createServer and types from node:http, to listen on the loopback address 127.0.0.1 only. That listener shall open no connection. This is the only exception to this rule. (Decision D2; owner ruling on Q3, Dec 25, 2026.)

### Text 2: add after the FR-PLY-07 line in section 3

> - FR-PLY-08: The local web dashboard is a surface of the companion and is in scope. FR-PLY-01 to FR-PLY-07 shall apply to it. (Owner ruling on Q7, Dec 25, 2026.)

DECIDED: the dashboard line is a counted scope statement with an ID. Ground:

- Ruling Q7 (a) says to add the dashboard to the scope. A history line alone does not add to the scope.
- A counted line with no ID gets an `INT-` number. The numbers run in file order. PROVEN: `src/intent/registry.ts:75-78`. A new line in section 2 changes the numbers of later lines. Registered checks use some of these numbers. PROVEN: `src/checkers/intent-checks.ts` holds checks for `INT-003` (line 7 of the SRS) and `INT-006` (line 16). A new line above one of them moves its number, and its check no longer finds its statement.

### Text 3: add as the first line of the first excluded block in section 7

The block starts with `<!-- intent-excluded: revision history -->`.

> - 2026-12-25 — NFR-01 amended to allow one loopback listener in src/dashboard/server.ts. FR-PLY-08 added for the local web dashboard. Source: owner rulings on Q3 and Q7 in docs/DASHBOARD-DESIGN.md.

If the amendment lane runs on a later date, it writes that date.

### Count effects

PROVEN by test: the three texts were put in a scratch copy of the pin. Both audits ran with the code of the pin.

| Count | Before | After |
|---|---|---|
| Statement total | 84 | 85 |
| Lines with a requirement ID | 78 | 79 |
| Excluded lines | 9 | 10 |
| Decided share, plain | 51 of 84 | 51 of 85 |
| Decided share, sample | 54 of 84 | 54 of 85 |
| Plain PASS, FAIL, INDETERMINATE | 40, 11, 33 | 40, 11, 34 |
| Sample PASS, FAIL, INDETERMINATE | 43, 11, 30 | 43, 11, 31 |

| Text | Statement total | Excluded lines | Denominator |
|---|---|---|---|
| Text 1 | No change | No change | No change |
| Text 2 | +1 | No change | +1 |
| Text 3 | No change | +1 | No change |

The only difference in verdicts is the new FR-PLY-08, which reads INDETERMINATE. No check exists for it. Each of the other 84 statements keeps its verdict.

Text 2 applies FR-PLY-01 to FR-PLY-07 to the dashboard. Not each of those checks reads the dashboard after P7. Q4 asks about this.

### The order

DECIDED: the texts land first. P7 lands second. Ground: the check must not allow what the rule text forbids. The fingerprint condition of section 1 makes the exemption depend on the new text. Between the two lanes, no server exists, so NFR-01 stays PASS.

### The baseline rule after the amendment

DECIDED: each later lane records its own baseline at its own pin, with both audits. Its branch must match that baseline verdict for verdict, on all 85 statements. A difference is a stop. The counts in the table above are a reference. They are not the gate.

## 7. The P7 build, specified

Needs: the amendment lane of section 6 is merged. Q1 to Q4 are ruled.

### The files

| File | Change | Size |
|---|---|---|
| `src/checkers/absence-checks.ts` | The function for the covered form. The row mark in the inventory. The dashboard entry set. A separate list for FR-PLY-02. The new verdict rows and evidence. | Small (about 35 to 45 lines) |
| `src/checkers/intent.ts` | The three conditions, the stricter rule for the named file and the evidence text. | Small (about 20 lines) |
| `src/checkers/intent.checks.ts` | The nine tests of section 3. | Tests, not counted |

No other file changes. P5 adds the file of section 5, not P7.

The total is about 55 to 65 source lines. These are estimates and are not measured. The D1 price for P7 is Medium (60 to 250 lines). The price holds as an upper limit.

New code in `intent.ts` must not hold the text that its own pattern finds. The patterns stay as regular expressions, as at line 110.

### Pass lines

1. The controls P7-a to P7-g pass. This includes the five planted cases: the named file (a), a different file (b), an import that is not covered (c), the dashboard entry (d) and the CLI set (e).
2. The suite reads 144 tests, 143 passed, 0 failed, 1 skipped. The only new tests are P7-a to P7-g, P7-i and P7-j. P7-i and P7-j are the two controls of ruling Q4: one for the FR-PLY-02 search and one for the FR-PLY-05 search.
3. Both self audits run on this repo, with the amendment merged and no server. NFR-01 reads PASS with the same evidence form as before the amendment. The exemption is not used, because the named file does not exist.
4. Each of the 85 verdicts matches the baseline of the build lane at its own pin.
5. FR-PLY-07 reads PASS. Its evidence says that no dashboard entry file exists.
6. No package is added. No file outside the three files above changes.

## 8. Questions for the owner

### Rulings

The owner accepted each recommended answer on Dec 25, 2026. The questions below stay as the record of the options.

| Question | Ruling |
|---|---|
| Q1 | (a). No. P7 adds no text check of the listen address. The P5 test of the real address proves it. |
| Q2 | (a). Not in this work. A separate design lane decides if NFR-01 reads `node:net` and similar modules. GitHub issue #60 holds that lane. It is open, behind the current D2 order. Its timing is not ruled. |
| Q3 | (a). Yes. The dashboard joins the FR-META-03 entry points. Caveat: the fixture fault of section 4 is open as GitHub issue #59. Until that repair is ruled and built, the join gives entry list coverage. It does not give fixture coverage. |
| Q4 | (a). Yes, in P7. The FR-PLY-02 and FR-PLY-05 searches also follow the dashboard. This adds the controls P7-i and P7-j. The expected suite after the P7 build is 144 tests, 143 passed, 0 failed, 1 skipped. |

No SRS text and no code is changed by these rulings.

### The questions

**Q1. Does P7 also check the listen address in the text?**
(a) No. P5 proof B1 reads the real address. Recommended.
(b) Yes. Each `.listen(` call in the named file must hold the text `"127.0.0.1"`. The check gives a signal from P7 on. It can be passed by a different form of the call, and it cannot see the value of a name. It adds a small part and one control.

**Q2. Does NFR-01 read `node:net` and the other modules in all files?**
(a) Not in this work. A separate lane decides it. Recommended. It changes the verdict for other repos, so it needs its own baselines.
(b) Yes, in P7.
(c) No. The limit of section 1 stays.

**Q3. Does the dashboard join the FR-META-03 entry points?**
(a) Yes. Recommended. The statement says "The tool", and the dashboard is a part of the tool. The dashboard also makes prompt files, which is the action that this rule limits.
(b) No. FR-PLY-07 already forbids an agent run, and FR-PLY-08 applies it to the dashboard. Then FR-META-03 does not cover the dashboard, and its evidence must say so.

With (a), the dashboard entry joins the FR-META-03 list when the named file exists, with the exemption of section 4. With (b), P7 does not change FR-META-03.

**Q4. Do the FR-PLY-02 and FR-PLY-05 searches also follow the dashboard?**
Ruling Q7 applies FR-PLY-01 to FR-PLY-07 to the dashboard. FR-PLY-02 searches the CLI set for write calls. PROVEN: `src/checkers/absence-checks.ts:222`. FR-PLY-05 searches the CLI set for points writes. PROVEN: `:214-215`. A PASS does not cover the dashboard.
(a) Yes, in P7. Both use the entry rule of section 4. Recommended. The change is small. It needs one control for each.
(b) Later, in a separate lane. The evidence of both checks must then say that the dashboard was not searched.
