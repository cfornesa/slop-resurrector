# Line 3 remote S3 proof

## Rulings and assumptions

The owner chose remote-only web processing, a memory-only fine-grained read token and a public path. Q7 sets the limits at 2,000 files, 50 MiB and 50 files without a token. Q8 names Chrome, Firefox and Safari on desktop, Safari on iOS and Chrome on Android. Engine builds do not stand for the named applications. Q9 requires a fence on each load. Q12 permits the two named fetch files. Q13 keeps the work on the Stage 3 line for one later merge. Accounts and a web licence verdict are outside this stage.

The page uses recorded host responses for these proofs. Live host behaviour belongs to S4. The bound test uses a simulated rate-limit clock. The worker receives the complete tree and bytes before the engine starts.

## Gate 0

The fresh durable clone matched origin/codex/line3-remote-s2-adapter at 2f2762e9454dfa90875787d5ee94a898bc2ac90a. The clean build and suite gave 336 tests, 335 pass, 0 fail and 1 skipped. The installed tool reported 0.38.0, schema 1.2 and rules 8. The installed self audit used own-code no. The base snapshot gave 17 PASS, 3 FAIL and 308 INDETERMINATE. The installed self licence run used own-code no. It reported Unclear, 135 parts and the decision in docs/LICENCE-BUILD-PROOF.md.

## Changes and removals

The page reads a named repo only after the user presses Read repo. It clears the token field before the fetch. The token stays in memory during the fetch. The worker receives the verified tree and bytes. The user can select no intent files. Markdown files over 2 MiB have disabled checkboxes. The report frame has an empty sandbox. The page hides the licence section in its display and saved view. The full run files retain the licence answer.

| File | Change |
| --- | --- |
| AGENTS.md | State the approved command line and web network rules. |
| DESIGN.md | Describe the remote page. |
| SRS.md | Add the approved NFR-01 exception. |
| docs/LINE3-DESIGN.md | Name the remote design as the replacement for the old web rules. |
| esbuild.web.mjs | Build the HTML, script and style sheet. Set the exact policy. Keep licence notices in the style sheet. |
| package.json | Exclude the new page proof harness from the package. |
| src/browser-file-layer.ts | Remove the folder reader. Keep path, asset, hash and run memory operations. Delegate to the remote layer during a run. Match Node link entries. |
| src/checkers/intent.ts | Update the NFR-01 fingerprint and named exceptions. |
| src/remote-file-layer.ts | Index directory entries and use the shared browser operations. |
| src/render/report.ts | Mark the licence section so the page can hide it. Keep the full section in the run report. |
| src/web/browser.checks.ts | Remove the folder reader check. Check the built policy and page text. |
| src/web/page.checks.mjs | Drive Chrome and the WebKit engine build with recorded responses. Inspect storage and block engine network APIs. |
| src/web/probe-worker.ts | Install the remote layer and prepare the display report. Keep the full run files. |
| src/web/remote-parity.mjs | Use the shared layer switch and retain the parity checks. |
| src/web/repo-host.checks.ts | Scan the source tree for the two permitted callers. Check the fixed host and GET method. |
| src/web/start-test.ts | Require a connect-src violation after the same-host request. |
| src/web/start.ts | Remove the folder input wiring. Add repo, token, intent and report controls. |
| docs/LINE3-REMOTE-S3-PROOF.md | Record this proof. |

The starter asks for the network rule on the build branch and no merge. The design places the ruling on main. This branch carries the text for the later merge. The starter asks for a full run record and a hidden page answer. The report section remains in the full record.

## Fence and page results

- Chrome refused the same-host request under the policy. The token field opened after the refusal.
- Without the policy, the same request succeeded. The token field stayed closed and the page showed the required failure sentence.
- Chrome read the pinned repo through 234 recorded GET requests and completed the report. A small public fixture completed with no token and 6 GET requests.
- Chrome completed the 2,000-file, exactly 50 MiB fixture with 2,003 GET requests. The test clock advanced the rate-limit waits. The page remained responsive.
- The WebKit engine build completed the pinned repo run. The report hash matched Chrome after the run date was normalized. This is an engine build result. Safari was not tested.
- The worker ran with failing fetch, XMLHttpRequest and WebSocket stubs. The runs completed without a call to those stubs.
- The storage records after the runs contained no test token in local storage, session storage, cookies or IndexedDB.
- The browsers reported that they did not recognize the webrtc directive. The page carries the exact policy in R6. The fence proves connect-src enforcement for the tested request.

The built files were index.html, 1,891 bytes, start.js, 8,858,086 bytes, and style.css, 14,238 bytes. The page proof uses local browser request interception. It does not prove live GitHub behaviour.

## Suite and self audit

The clean suite gave 336 tests, 335 pass, 0 fail and 1 skipped before and after the changes. One folder reader check was removed and one built page check was added. The retained remote parity harness passed 119 inputs with zero differences.

The installed branch self audit used SRS.md and own-code no. The nested package install gave the parser access to its grammar files. The audit reported 17 PASS, 3 FAIL and 314 INDETERMINATE. The licence answer was Unclear, with 135 parts, 33 development parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md decided the answer at line 1.

The comparison of licence part fingerprints found 0 added, 0 removed and 0 changed parts. Every file in the change table above accounts for 0 added, removed or changed parts. The total remained 135.

## S4 reliance and limits

S4 may use the page controls, verified remote tree, worker adapter and recorded-response proofs. The page keeps full run files and hides the licence answer in its display.

S4 must prove live host behaviour and parity on the named browsers. Firefox, Safari, iOS and Android were not tested here. The browser storage record covers the tested runs only. The web licence test belongs to S5. No release network record or live token grant was proved in this stage.
