# Line 3 design: the remote repo web app

Status: DESIGN ONLY. No code changes. Nothing here is a build go. Date: Dec 30, 2026. Read at `main` `dc51de4da66c0dce52b66f3f3459bc8a1f9bec22`.

## How to read this document

- "Source:" names the file, record, ruling or host page behind a point.
- "ASSUMPTION" marks a point with no source. A build must prove it or report it.
- "Observed" means a live response header read on Dec 30, 2026. A request with an outside `Origin` header was sent without a credential. A header can change, so a build reads it again.
- "Ruling" means the owner's ruling of Dec 30, 2026, quoted below.
- "Old design" means `docs/LINE3-DESIGN.md`. "Stage 3" means branch `codex/line3-stage3-browser-engine` at `88c951c8966cf98defeb3838f71e932a6b0a1d9a`.
- "Q1" to "Q14" point to the open questions at the end.
- Quoted screen text is proposed text. No quoted screen sentence has more than 25 words (SRS NFR-05).

The ruling, as the Starter carries it: web and mobile experiences are GitHub repo (and maybe GitLab repo) only, no full site uploads, only processing with permissions. The desktop app is the local-processing surface. It supersedes the Dec 28 Shape B ruling for the web experience. The folder pick is retired. The owner's Dec 24 direction stands behind it: a hosted web experience that uses GitHub permissions.

## Gate 0

| Check | Result |
| --- | --- |
| Fresh clone from the remote, in a durable folder | Done, `/Users/Fornesus/Code/slop-resurrector-line3-remote-design` |
| HEAD and `origin/main` equal the pin | Yes, both `dc51de4da66c0dce52b66f3f3459bc8a1f9bec22` |
| Branch | `claude/line3-remote-design`, made from the pin |
| Clean build (remove `dist`, then build) | Passed |
| Suite, all `*checks.js` except the three named helpers | 321 tests, 320 pass, 0 fail, 1 skipped |
| Tool version, licence schema, rules | 0.37.0, 1.2, 8 |
| Machine | macOS arm64, Node 24.15.0 |

### Where the record and the Starter differ

The record governs. These points are reported, not fixed here.

1. **A7 is not on `main`.** The Starter says the D4 parity rule was amended with A7. At the pin, `docs/LINE3-DESIGN.md` lists A1 to A6 only. The A7 row exists on the Stage 3 branch.
2. **The amended NFR-01 is not on `main`.** At the pin, NFR-01 allows one loopback listener only. The browser text and the harness exception exist on the Stage 3 branch.
3. **Two of the three engines were test builds.** The 135 inputs ran on Chrome desktop and on Playwright builds of Firefox and WebKit. No Safari or Firefox application was tested. The three hand picks were not done (Source: `docs/LINE3-STAGE3-PROOF.md`).
4. **Ruling R-4 said no accounts.** `docs/SCOPING-DEC28.md` recommended shape B with no accounts. This shape needs a GitHub account for private repos. The new ruling governs.
5. **D5 and the upload ban meet at one button.** D5 lets the user load a history file. The Starter says no screen offers a file upload in any form. R7 follows the Starter. See Q6.

---

## R1. The permission model

### GitHub: the facts that decide

- The REST API accepts cross-origin requests from any origin, with an `Authorization` header. Source: [GitHub, using CORS](https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests). Observed on `api.github.com`.
- The OAuth web flow needs `client_secret` to exchange the code for a token. This holds for OAuth apps and GitHub Apps. Source: [authorizing OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), [user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app).
- PKCE is supported and recommended. It does not remove the secret from the parameter list. Source: the same two pages; [GitHub changelog, July 14, 2025](https://github.blog/changelog/2025-07-14-pkce-support-for-oauth-and-github-app-authentication/).
- GitHub says a single-page app cannot keep a client secret and would have to ship it. Source: [GitHub App best practices](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app).
- The device flow needs no secret. Source: the authorizing page above.
- The token endpoints on `github.com` returned no cross-origin header. So a page cannot read their answer. Observed on `/login/oauth/access_token` and `/login/device/code`, with requests that carried no parameters. The docs state that preflight requests are not supported on the OAuth authorization step.

So neither the web flow nor the device flow can finish inside a static page today.

### The candidates

| Model | Reads | Works from a static page | SRS line | Verdict |
| --- | --- | --- | --- | --- |
| No credential | Public repos only. No repo list of the user. 60 requests each hour. | Yes | Fits | Kept for small public repos. See Q3. |
| Fine-grained personal access token | The repos the user selects, plus all public repos | Yes | Fits | **Recommended for the first build** |
| Classic personal access token | With `repo` scope, read and write on every repo the user can reach | Yes | Fits | Set aside. It grants far more than a read needs. |
| OAuth app, web flow | Scopes only. Private code needs `repo`, which includes write. | No. Needs a helper for the secret. | See below | Set aside |
| OAuth app, device flow | Same scopes | No. Needs a helper to pass the token calls. | See below | Set aside |
| GitHub App, user access token | Only repos that both the user and the app can reach. Read-only permission is possible. | No. Needs a helper. | See below | Best later model. See Q2. |
| GitHub App, installation token | The installed repos | No. Needs the app's private key on a server. | A server would fetch and hold access to the code | Set aside |
| Git over HTTPS with any token | Whole repo | No. `github.com` sends no cross-origin header (observed). A relay would carry the code. | **Against the line.** A project server would receive the code. | Set aside |
| Deploy keys and SSH | One repo | No. A page cannot speak SSH. | Not reachable | Set aside |
| Actions `GITHUB_TOKEN` | The repo of one workflow | No. It exists inside a workflow only. | Not reachable | Set aside |

Sources for the reads: [scopes for OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps), [personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens), [installation authentication](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation). Any server that receives or runs the user's code is out of scope (SRS section 2). No model in this design uses one.

**What a minimal helper would have to do** (for either GitHub App or OAuth): hold the client secret; take the one-time code and the PKCE verifier; call GitHub; return the token to the page; store nothing; log nothing. It never receives code. It does receive a token that can read code. So it is a hosted service that could read the user's code, even though it does not. Whether that fits the SRS line is the owner's call (Q2).

### Recommendation: the fine-grained personal access token

Reasons.

1. It works from a static page today. No server of this project exists.
2. The user can limit it to chosen repos and to read-only `Contents`. `Metadata` read comes with it. Every endpoint this design calls accepts it (Source: [permissions for fine-grained tokens](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens)).
3. The user can set an expiry date.
4. GitHub supports a link that fills in the token form (`contents=read`, `expires_in`). The page offers that link.

Costs, stated plainly.

- The user must make a token and paste it. This is harder than a sign-in button, and harder still on a phone.
- One token covers one resource owner. An organization can require approval or block these tokens. It cannot reach repos where the user is only an outside collaborator. Source: the personal access token page.
- A token pasted into a web page is trusted to that page's code. A bad release could misuse it.

**What the user sees at grant.** GitHub's token form, with the name, the owner, the repo choice, the permissions and the expiry. Then GitHub shows the token once. The user pastes it into the page.

**What the user sees at revoke.** In GitHub settings: Developer settings, Personal access tokens, Fine-grained tokens, Delete (Source: the same page). The page cannot delete the token. Its "Forget token" button only drops the copy in the page.

**Where the token lives.** In the memory of the page and its worker, while the tab is open. The page passes it to the worker and clears the field. It is never written to browser storage, an address, a history file, a report or a run record. A reload asks for it again. No screen offers to remember it.

### GitLab, in short form

| Model | Works from a static page | Note |
| --- | --- | --- |
| No credential | Yes for public projects (observed: tree, file and archive answer with `Access-Control-Allow-Origin: *`) | |
| OAuth with PKCE | Yes. No client secret is needed, and `/oauth/token` accepts cross-origin requests. Source: [GitLab OAuth 2.0](https://docs.gitlab.com/api/oauth2/). | A real sign-in button with no helper |
| Personal, project or group access token | Yes | |

All three work from a static page with no server of this project, so all three fit the SRS line.

The scope is the open point. `read_repository` covers Git over HTTPS and the repository files API. `read_api` reads the whole API, including every group and project of the user (Source: [GitLab OAuth provider](https://docs.gitlab.com/integration/oauth_provider/)). ASSUMPTION: the tree endpoint needs `read_api`. A build proves it.

**GitLab joins a later stage, not the first build.** The ruling says "maybe". It is a second adapter, a second set of limits and a second parity run. Its sign-in is better than GitHub's, so it is worth doing (Q4).

---

## R2. The fetch

### Endpoints against archive

| Way | Can a page read it? | Result |
| --- | --- | --- |
| Whole-archive download (`zipball`) | The API answers 302 to `codeload.github.com`. That host allows only `https://render.githubusercontent.com` (observed). | No |
| `github.com/.../archive/` | Redirects with no cross-origin header (observed) | No |
| `raw.githubusercontent.com` | Public files yes. A request with a token fails its preflight with 403 (observed). Its rate limits have no published number. | Not used |
| Trees and blobs on `api.github.com` | Yes, with or without a token | **Used** |

### The steps

1. `GET /repos/{owner}/{repo}`: the canonical name, the repo number and the default branch.
2. `GET /repos/{owner}/{repo}/commits/{ref}`: one commit hash. All later requests use the hash. A branch that moves during a run changes nothing.
3. `GET /repos/{owner}/{repo}/git/trees/{hash}?recursive=1`: every path, mode, blob hash and size.
4. The page checks the bounds. Nothing else is fetched if a bound is passed.
5. `GET /repos/{owner}/{repo}/git/blobs/{blob}` with `Accept: application/vnd.github.raw+json`: the stored bytes of each file up to 2 MiB.
6. The page computes each file's Git blob hash and compares it with the tree. A mismatch stops the run.

The engine starts only when every file is in memory. The engine reads synchronously (Source: old design D3), so no read waits for the network.

### Documented limits

| Limit | Value | Source |
| --- | --- | --- |
| Requests without a credential | 60 each hour | [REST rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) |
| Requests with a token | 5,000 each hour, shared with all the user's tokens and apps | Same |
| Concurrent requests | No more than 100 | Same |
| Points each minute for one REST endpoint | 900. A GET usually costs 1. | Same |
| Recursive tree | 100,000 entries or 7 MB, then `truncated` is true | [Get a tree](https://docs.github.com/en/rest/git/trees#get-a-tree) |
| One blob | Up to 100 MB | [Get a blob](https://docs.github.com/en/rest/git/blobs#get-a-blob) |

The page runs at most 8 requests at once and at most 800 each minute (ASSUMPTION: this stays under the secondary limits).

### The bound

The page takes a repo only if all of these hold:

- at most **2,000 files**;
- at most **50 MiB** of file content to fetch;
- `truncated` is false;
- with no token, at most **50 files**, and enough requests left this hour.

Basis. One request is needed for each file. So 2,000 files leave room for two runs in one hour. At 800 requests each minute the fetch takes about three minutes. The largest repo of the parity set has 505 files and 8.2 MB (read from the trees API at the pins). The engine parses at most 1000 source files. ASSUMPTION: a phone and a desktop browser hold 50 MiB without failing. Stage 1 measures it (Q7).

A file over 2 MiB is not fetched. The adapter reports its size, so the engine's own size limits answer as they do in Node. If the engine asks for its bytes, the read fails with a named error and the run record shows it (SRS NFR-06). `psf/requests` holds one such file, a logo, at the pin.

### Failure behaviour

A run is complete or it does not happen. The page never audits a part of a tree, because a missing file would change results without a sign.

| Event | Screen sentence |
| --- | --- |
| Over the file or byte bound | "This repo is too large for the web page. It has {n} files. The command line tool can read it." |
| `truncated` is true | "GitHub did not list every file. No run started. The command line tool can read this repo." |
| No token and over 50 files | "Without a token this page can read 50 files. This repo has {n}. Add a token." |
| 401 | "GitHub did not accept the token. It may be expired or deleted." |
| 404 | "GitHub shows no repo here. It may be private, or the token may not include it." |
| 403 or 429 with no requests left | "GitHub's hourly limit is used up. Try again after {time}." |
| Secondary limit | The page waits for `retry-after`, then goes on. "GitHub asked the page to slow down. Waiting {n} seconds." |
| Organization single sign-on refusal (`X-GitHub-SSO`) | "Your organization has not allowed this token. Allow it in GitHub, then try again." |
| Hash mismatch or lost network | "A file did not arrive whole. No run started. Try again." |
| Empty repo | "This repo has no commit." (ASSUMPTION: the error code is proved in Stage 1.) |

A renamed or moved repo answers with a redirect to its new address. `httpie/httpie` now redirects to `httpie/cli` (observed). The page follows it and shows the new name.

---

## R3. The remote adapter

The Stage 2 file layer (`src/file-layer.ts`) gains a third adapter beside `node-file-layer.ts` and the Stage 3 `browser-file-layer.ts`. The interface does not change. The adapter replaces the folder pick inside the browser host.

### How each operation is served

| Operation | Served from |
| --- | --- |
| `list`, `kind` | The tree. Folders come from `tree` entries. |
| `size` | The `size` field of the tree entry |
| `readBytes` | The fetched blob, held in memory |
| `realPath` | Link resolution inside the tree (below) |
| `write`, `makeFolder` | Memory only, under `/slopres-run/`, as in Stage 3 |
| `asset`, `sha256`, path operations | The Stage 3 code, unchanged |
| `readEvents`, `append`, `lock` | Browser storage (D5) |
| `writePrompt` | Text on screen |

The fetch is a separate module. It runs before the adapter. The adapter itself makes no request.

### The project path

The virtual path of D5 stands: `/slopres/<project name>`. The name is the repo name as GitHub returns it, with its capitals. For `inspect-js/hasown` GitHub returns `hasOwn` (observed).

Two owners can have a repo with one name. So history is keyed by host and repo number, not by path. The first run stores the project name, and later runs use the stored name. A renamed repo then keeps its history and stays comparable.

### Links

A Git tree lists a link with mode `120000`. Its blob holds the target path (Source: [Git trees](https://docs.github.com/en/rest/git/trees)). So the Q3 gap of the old design, "a browser shows no links", does not exist on this host.

- The adapter marks the entry as a link, as a Node directory entry does.
- `realPath` follows the target inside the tree. A loop or a missing target fails, as in Node.
- A target that leaves the repo, or an absolute target, gives the engine's own "link leaves the repo".

ASSUMPTION: Node and the adapter word every link case alike. No repo of the core set holds a link, so fixtures must prove it.

### Folders

A Git tree holds no empty folder. A clean clone holds none either, with one exception. A submodule is a `commit` entry in the tree, and a clone without submodules shows an empty folder there. The adapter adds that empty folder. So the A7 case does not arise on this host, and **A7 is not needed**.

The page does not fetch submodule contents. The report says: "This repo has {n} submodules. Their files were not read."

Large File Storage files arrive as their small pointer text. A clone without the storage extension holds the same text. The report says so when it finds one.

### No `.git` folder and no installed packages

No `.git` folder exists, except one item. The licence record holds the commit hash, read from `.git/HEAD` (Source: `repoCommit` in `src/collectors/licence.ts`). The adapter serves one virtual file, `.git/HEAD`, with the picked hash. The engine skips `.git` in its source and licence walks. ASSUMPTION: no other walk reads it. Parity proves it.

No `node_modules`, `.venv` or `venv` folder exists unless it is committed. A committed one is served like any folder, and Node treats it the same way.

### Line endings

The blob endpoint returns stored bytes. A clone can rewrite bytes on checkout when `.gitattributes` asks for it. R5 handles this on the reference side.

### The intent file

The user ticks zero or more markdown files from the tree of the picked commit. No file is ticked first (SRS FR-INT-01). A run with none stays valid (SRS FR-IF-01). A markdown file over 2 MiB cannot be ticked.

---

## R4. Licence scope on a remote repo

### What the check can and cannot read

| Source | Local tool with installed packages | Remote repo |
| --- | --- | --- |
| Root licence and notice files | Read | Read |
| Bundled folders and source file notices | Read | Read |
| `package.json`, Python project files, requirement files | Read | Read |
| Licence fields in `package-lock.json` | Read | Read |
| Licence files and metadata of installed packages | Read | **Not read**, unless committed |
| `yarn.lock` or `pnpm-lock.yaml` package list | Not read | Not read |

Source: `src/collectors/licence.ts`.

### What the engine does today with no installed tree

Read from the code, and run at the pin on clean folders with `slopres licence --json`:

| Input | Answer | Why |
| --- | --- | --- |
| A clean clone of this repo (has a lock file) | Unclear. 106 parts, 103 not installed. | "not installed" |
| A Python project with an empty dependency list and no lock file | Unclear | "indirect packages are not listed" |
| A JavaScript project with one development package and no lock file | Unclear | "indirect packages are not listed" |
| A JavaScript project with no dependencies | Allowed with conditions | Nothing is missing |

So on this host, most repos with a dependency read Unclear. This is correct and honest. It is also much less than the local tool says.

It can hide a worse answer. A local run reads installed licence files, and it can find "Not allowed" where the remote run says Unclear. The page must say so.

### The coverage sentences

The report and the licence screen carry these on this host:

> "Licence coverage: this run read the files in the repo only. Installed packages were not read."
>
> "A local run with installed packages can give a different answer, including Not allowed."

They are added by the host, as Stage 3 adds its report line. The engine's own words and records do not change.

### Claim C5

C5 says the licence check passed a test on ten named projects, with 79 of 79 parts right. That test ran on **installed** trees (Source: `docs/LINE3-EVAL-RERUN4.md`). **C5 does not carry to this host.** Parity on clean clones shows that the page equals the Node engine. It does not show that either is right on a clean clone.

Proposed. The page never prints the 79 of 79 number. A new labelled test on clean clones of the ten repos runs first (Stage 5). The page shows a licence answer only after it passes. Its claim then reads:

> "The licence check passed a test on ten repos, read without installed packages."

Q5 holds the other choices.

### The dependency state with nothing installed

The engine's states cover it with no change (Source: `src/collectors/dependency-state.ts`):

| Repo | State |
| --- | --- |
| No package file | NO-PACKAGE-FILE |
| Declared packages, none committed | NOT-INSTALLED, 0 of n |
| Some committed | PARTIAL |
| A package file that declares none | INSTALLED, 0 of 0 |
| Names the tool cannot read | UNKNOWN |

Checks that rest on unresolved library code read INDETERMINATE, with this state as the reason (SRS FR-EXT-04). The page adds: "No packages are installed here. Some checks could not decide for this reason."

"INSTALLED, 0 of 0" is odd wording on a remote host. It stays, so records match.

---

## R5. The parity rule for the remote host

### Reference

The Node engine at the same tool commit, on a clean clone of the same repo at the same commit.

- The clone lies outside the tool package root.
- Nothing is installed in it. No submodule is filled.
- Its folder has the repo's canonical name.
- The three outside collectors are absent on the reference machine.
- Each cloned file's blob hash equals the tree's hash. A checkout conversion breaks this. The reference then holds the stored bytes, and the proof lists each such file (Q10).
- The file system tells capitals apart, or the input holds no two names that differ only in capitals. ASSUMPTION: the default macOS file system can otherwise hide a difference.

"The same hour" in D4 is replaced by "the same commit". A commit hash fixes the input.

### Records compared

D4's list stands: `symbols.json`, `relations.json`, `pseudocode.json`, `intent.json`, `gap-table.json`, `findings.sarif`, `suggestions.json`, `licence.json`, `licence-summary.md`, `run.json`, `report.html`, each prompt file, and the run event that `import` makes. One record is added: the list of files and blob hashes, against the clone.

### Allowed differences, re-judged

| No. | Difference | Ruling here | Reason |
| --- | --- | --- | --- |
| A1 | Repo root path and run folder path | Kept | The virtual path stands. |
| A2 | Run date and import time | Kept | Two runs, two times. |
| A3 | Error text of the three outside collectors, and copied evidence | Kept | A page starts no program. |
| A4 | `run.json` fields `host` and `notRun`, and one report line | **Widened (proposed)** | `host` stays "browser". The report also gains the R4 coverage sentences and the R3 submodule and large file sentences. All are additive. |
| A5 | Command line instructions | Kept | A browser has no command line. |
| A6 | The system's own words in an error message | Kept | Hosts word errors differently. |
| A7 | Folders that hold no files | **Retired** | A Git tree has none, and the adapter adds the submodule folders. |
| Link gap (old Q3) | Links unseen | **Retired** | The tree names links. |

The widening of A4 is the one change to the list. It needs an owner ruling, like a new entry (Q12).

### The parity set

**Core: the ten evaluation repos**, each at its pin in `docs/LINE3-EVAL-RERUN4.md`: escape-string-regexp, hasown, underscore, node-tutorial-for-frontend-devs, six, idna, chardet, requests, httpie (now `httpie/cli`) and packaging. The clone is clean, so the setup steps of that record are **not** run.

Additions:

| Addition | Reason |
| --- | --- |
| This repo at a named commit, with `SRS.md` as intent | It has a lock file, a `.gitattributes` file and the self checks. |
| A small public fixture repo with links (inside, outside, looped, broken), a submodule, a byte order mark, CRLF lines, a `.gitattributes` conversion, a non UTF-8 file, a file over 2 MiB, a committed `node_modules`, and two names that differ in capitals | No core repo holds a link or a submodule (read from their trees). Who creates it is Q14. |
| The Stage 3 licence, limit and repo fixtures, served through the remote adapter from a recorded tree | They test the adapter with no network. |

### Pass lines

- Zero differences outside A1 to A6, on every input, on every named browser (Q8).
- Zero cases where the page's licence answer is better than the Node answer, for any part or total. "Better" means earlier in: Allowed, Allowed with conditions, Unclear, Not allowed.
- Zero changed verdicts.
- This repo at a named commit finishes in under 60 seconds, from Run to report, with a token, fetch included. ASSUMPTION: the owner's network. Stage 3 audit times were 10 to 11 seconds.

---

## R6. Claims and the network rule

### Claims

| Old | New claim on screen | Proof | Limit |
| --- | --- | --- | --- |
| C1 | "The checks run in your browser." | Stage 3 parity, then R5 | Only for a release that passed. |
| C2 | "Your code goes from GitHub to your browser. No server of this project receives it." | Static files, the allow list, the network record | GitHub already holds the code and sees each request. |
| C3 | "This page has no account of its own. Private repos need a GitHub token that you make." | No project server exists. | Public repos need none (Q3). |
| C4 | "No AI model reads your code." | No model call in the engine | A later model feature ends it. |
| C5 | See R4 | Stage 5 test | Not the old number. |
| C6 | "This is information, not legal advice." | SRS FR-LIC-09 | None. |
| New | "Your token stays in this tab. This page does not save it." | Code check and storage record | A browser add-on can read a page. |

Sentences shown when a claim stops being true:

| Moment | Screen sentence |
| --- | --- |
| The fence check fails | "This browser did not apply the network limit. Do not enter a token." |
| Beside the token field | "Make a read-only token. Choose only the repos you want checked." |
| Beside an outside lesson link | "This link opens another site. Your code is not sent with it." |
| Beside the copy button of a prompt | "This text holds parts of your code. Where you paste it, it goes." |
| Beside "Save history" | "This file holds lines of your code. Keep it as you keep your code." |
| No licence test passed | "This version does not show a licence answer. Its licence test has not passed." |

The page must still never claim the items in the old design's D1 list. It must also never say "Your code never leaves your computer" or "You can turn off your network now".

### What replaces the blocking rule and the start test

**The allow list.** The page carries this policy:

```text
default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:;
style-src 'self' 'unsafe-inline'; connect-src https://api.github.com; form-action 'none';
base-uri 'none'; webrtc 'block'
```

Only `connect-src` changes from Stage 3. A build for GitLab adds `https://gitlab.com` and nothing more. A self-hosted GitLab address is out. The worker is still made from a `blob:`, so it takes the same policy (Source: old design D1).

**The grant.** The page sends no request before the user acts. It calls a host only after the user enters a token, or names a public repo and presses the button.

**One door.** One source file may call `fetch` for the repo host. It builds every address from a fixed host and a path. It uses GET only. It adds the token to `api.github.com` only.

**The checks.**

| Check | When |
| --- | --- |
| A suite check: one file calls `fetch`, with one host and GET only | Every build |
| A suite check: the policy in the page holds exactly this list | Every build |
| Fence check: the page asks for one address on its own host, and the browser must refuse | Each page load, before the token field opens (Q9) |
| Network record of one full run on each named browser: after page load, only `api.github.com` | Each release |
| Storage record: no token in browser storage after a run | Each release |

**What the limit does not stop.** A bad release can change the policy. A script can move the whole page to another address. A browser add-on can read the page. The policy limits hosts, not paths: injected code could use the allowed host. All repo text stays escaped, and the report frame runs no script (old design D2). A read-only token keeps the harm to reading.

### SRS section 2

**This shape fits SRS section 2 as it stands.** Line 17 puts out of scope "any hosted service that receives or runs the user's code". Line 20 puts in scope "one static web page that runs the same engine in the visitor's browser, on the visitor's own machine, with no server holding the visitor's code". The engine runs in the visitor's browser. No server of this project receives, runs or holds code. This reading takes "no server" to mean no server of this project. GitHub holds the repo because the user put it there. No section 2 amendment is needed. A helper for sign-in (Q2) would need a new reading.

**It does not fit NFR-01.** NFR-01 says a run needs no network and sends no data. This shape needs both a fetch and a token.

### Proposed texts, for the owner's ruling, not enacted here

**SRS NFR-01.** Replace with the pin text, plus:

> PROPOSED: The web page is the one other exception. It may request files from the named repo hosts only: api.github.com. It does so only after the user asks. It sends the user's token to that host only, and it keeps the token in memory only. It sends no code and no result to any server. One file, src/web/repo-host.ts, may call fetch for this. A second file, src/web/start-test.ts, may call fetch for the fence check only.

The Stage 3 harness exception (the four `src/web` parity files) is kept as that branch words it. `src/checkers/intent.ts` holds a fingerprint of the NFR-01 words, so both change together.

**AGENTS.md, hard rules.** PROPOSED: "No network calls during a command line run. The web page fetches the named repo from its host, under the user's permission, before a run. No model calls."

**DESIGN.md section 6.** PROPOSED: "Browser: a static page. The user names a GitHub repo and a commit. The page fetches its files and runs the same checks. docs/LINE3-REMOTE-DESIGN.md holds its claims and rules."

**`docs/LINE3-DESIGN.md`.** PROPOSED: add at the top: "For the web page, docs/LINE3-REMOTE-DESIGN.md replaces D1 claims C2, C3 and C5, D4 and the D2 folder pick. It also replaces the blocking rule, the start test and the D3 browser adapter."

**FR-PLY-07** needs no change. The play commands still make no network call.

---

## R7. Screens and the mobile form

No screen offers a local folder or a file upload, in any form (Source: ruling; Starter).

```text
Grant -> Repo -> Commit -> Before the run -> Running -> Report -> Item <-> Prompt
                                             Top links: Report, Item, Status, Import
                                             Show: reached by item number
```

| Screen | User does | Shows | Empty state and errors |
| --- | --- | --- | --- |
| Grant | Pastes a token, or chooses "Public repo, no token" | Claims, the token link, steps to delete the token | R2 401 sentence |
| Repo | Picks from the list, or types `owner/name` | `GET /user/repos` for the token. ASSUMPTION: the list may also hold public repos the token does not select. | "This token shows no repo." R2 404 and single sign-on sentences |
| Commit | Keeps the default branch, picks another, or types a commit hash | Branch names, then the short hash and date | "This repo has no commit." |
| Before the run | Ticks intent files. Answers "Did you write this code?" Presses Run. | Repo, commit, file count, size, request cost, markdown files from the tree | "No markdown file was found. You can run without one." R2 bound sentences |
| Running | Waits, or presses Stop | "Fetched {n} of {total} files.", then licence, parsing, checks, report | "The run stopped. Nothing was saved. Your repo was not changed." |
| Report | Reads or saves it | Licence answer with the R4 sentences, coverage, then `report.html` in a frame with no script | As in the old design |
| Item, Show, Prompt, Status | As in the old design | Unchanged | Status replaces "Choose the same folder each time" with "Pick the same repo each time." |
| Import | Reads changes. Presses "Run again", "Save history" or "Clear history". | As in the old design | "No history yet. Run the tool to start." |

- **Run again** fetches the same repo at the newest commit of the same branch. No new pick is needed while the token is in memory.
- **History** stays in the browser (D5 stands), keyed by host and repo number. Two runs at different commits compare, as two local runs do.
- **Save history** stays. It is a download.
- **Load history is retired.** It is a file upload. So history cannot move to another browser, or come back after the browser deletes it (Q6).

### Phone width

The same page is the mobile experience (Source: ruling; Starter).

What changes: one column; full width buttons; long paths and code lines wrap or scroll inside their own box; the report frame scrolls inside the page; the top links become one row that wraps; each control is large enough to touch. The token step says: "You can make the token on another device. Then paste it here."

What does not change: the screens, the order, the words, the engine, the records and the claims.

ASSUMPTION: the engine runs within a phone browser's memory. A phone browser can also stop a tab in the background, which loses the token and the run. The page says: "Keep this page open until the run ends." Stage 1 proves both. Named phone browsers are Q8.

---

## R8. What survives, what retires, and the stages

### Stage 3 contributes unchanged

| Item | Where |
| --- | --- |
| The engine bundle and its build plugin: module swaps, packed grammars, rules, texts, templates | `esbuild.web.mjs` (the bundling part) |
| The worker form: a `blob:` worker that holds the engine | `src/web/start.ts`, `probe-worker.ts` (form, not messages) |
| Path, hash and crypto code | `src/web/posix.ts`, `sha256.ts`, `crypto.ts` |
| Memory run folder, host sentences, byte order mark handling, history operations | `src/browser-file-layer.ts` |
| Family data | `src/play/families.json` |
| Host records: `host`, `notRun`, absent collectors, report line | `src/cli.ts` |
| The licence limit and fixture proofs | `docs/LINE3-STAGE3-PROOF.md` |

### Retired

| Item | Why |
| --- | --- |
| The folder pick: `webkitdirectory`, `pickFiles`, `FileReaderSync` reads of picked files | Ruling |
| The blocking rule `connect-src 'none'` | A fetch is needed. |
| The start test as written (every request refused) | Replaced by the fence check |
| Claims C2 and C3 as worded, and "You can turn off your network now" | No longer true |
| The sentence about the browser word "upload" | No picker |
| A7 and the link gap | R5 |
| "Load history" | Upload |
| The three real folder picks at the Stage 3 merge gate | No picker |

The parity harness stays. Its way of loading inputs changes. Stage 3 is not merged. Q13 asks what becomes of the branch.

### Stage plan

All sizes are estimates in runner hours, as `docs/SCOPING-DEC28.md` defines them. They do not count owner time.

Basis. The whole old web line was estimated at 30 to 55 hours (`docs/SCOPING-DEC28.md` 5.1). The Stage 3 commits span about 1.3 hours, from the pin commit to the branch tip. That is a lower bound, because its proof names a prior build. Stage 2 and Stage 3 work is done, so this plan is smaller than the old line.

| Stage | Work | Proof shape | Hours | Needs |
| --- | --- | --- | --- | --- |
| S1 Prove first | A throwaway page on a test host. The owner enters his own token. Prove: preflight with a token, raw blob bytes and hashes, the tree, the repo list, a moved repo, each error code, the request pace, memory at the bound, a phone browser. | Network records and a written result for each item | 2 to 4 | Q1, Q8 |
| S2 Adapter and fetch | The remote adapter, the fetch module, the bounds | All fixtures through a recorded tree: zero differences. A test for each failure row. | 4 to 7 | S1, Q13 |
| S3 Page and network rule | Rebuild the Stage 3 page on S2. Allow list, fence check, NFR-01 in code and text. | Suite checks, self audit NFR-01 PASS, network record | 2 to 4 | S2, Q12 |
| S4 Real host parity | Ten repos, this repo and the fixture repo, on each named browser | R5 pass lines | 2 to 4 | S3, Q14 |
| S5 Licence test on clean clones | Label first, freeze, then run | A record in the form of the earlier evaluations | 3 to 6 | S2, Q5 |
| S6 Screens and history | R7 screens, phone width, history, family lines on the web | Screen run on each browser and on a phone; history round trip | 8 to 14 | S3, Q6 |
| S7 Release | Host, address, release checks, hand runs | Network and storage records, one hand run on each named browser and phone | 2 to 4 | S4, S5, S6, Q11 |

**Seven stages. 23 to 43 runner hours (ASSUMPTION).** Outside this total: GitLab as a later stage, about 4 to 8 hours; a GitHub App with a helper, about 3 to 6 hours plus hosting; AI family content, which the earlier designs already split off.

---

## Open questions

The open questions of the old design and of `docs/LINE3-COMPLETENESS-DESIGN.md` that this document does not answer still stand. They are not repeated or counted here.

| No. | Question | Choice it blocks |
| --- | --- | --- |
| Q1 | Accept the fine-grained token for the first build? | The Grant screen, S1 to S3. |
| Q2 | May a later stage run a small helper that only exchanges a sign-in code for a token? It receives no code, but its token could read code. | A GitHub App sign-in button, and the SRS section 2 reading. |
| Q3 | Is reading a public repo with no token "processing with permissions"? Proposed: yes. | The "no token" path on the Grant and Repo screens. |
| Q4 | Does GitLab follow the first release, and only `gitlab.com`? Proposed: yes to both. | The GitLab stage and the allow list. |
| Q5 | Licence answers on the web: run a new test on clean clones first (proposed), show answers with the coverage sentences only, or show none? | S5 and the licence screen. |
| Q6 | "Load history" is retired as an upload. Confirm, or except a history file from the ban? | The Import screen in S6. |
| Q7 | Accept the bound of 2,000 files and 50 MiB, and 50 files with no token? | The bound checks in S2 and their screen text. |
| Q8 | Which browsers are named? Proposed: current Chrome, Firefox and Safari on a desktop, Safari on iOS and Chrome on Android. | The parity runs and release checks. |
| Q9 | Keep a fence check at page load as the replacement of the start test? It makes one refused request to the page's own host. Proposed: yes. | S3, and one NFR-01 exception. |
| Q10 | When a checkout rewrites bytes, is the reference built from stored bytes? Proposed: yes. | The reference rule in S4. |
| Q11 | Which host, which web address and which public name? The page needs its own origin (old design Q2 and Q11). | S7. |
| Q12 | Enact the proposed NFR-01, AGENTS.md and DESIGN.md texts, and the wider A4? | S3, because SRS wins over this design. |
| Q13 | Stage 3 is unmerged. Build S2 on that branch and remove retired parts before one merge (proposed), or merge it first? | The base commit of S2. |
| Q14 | Who creates the public fixture repo on GitHub? | The link and submodule proofs in S4. |
