# Line 3 Q12 proof

The owner chose Q12 Choice A on Dec 30, 2026. This lane records the proposed texts and the wider A4. It changes no runtime behaviour.

## Text comparison

A Python script extracted each proposed text from docs/LINE3-REMOTE-DESIGN.md and each enacted text from its destination. It compared the strings with `==`. The SRS comparison covers the added paragraph. The A4 comparison covers the proposed R5 reason text after the existing D7 sentence.

### SRS NFR-01

Proposed

> The web page is the one other exception. It may request files from the named repo hosts only: api.github.com. It does so only after the user asks. It sends the user's token to that host only, and it keeps the token in memory only. It sends no code and no result to any server. One file, src/web/repo-host.ts, may call fetch for this. A second file, src/web/start-test.ts, may call fetch for the fence check only.

Enacted

> The web page is the one other exception. It may request files from the named repo hosts only: api.github.com. It does so only after the user asks. It sends the user's token to that host only, and it keeps the token in memory only. It sends no code and no result to any server. One file, src/web/repo-host.ts, may call fetch for this. A second file, src/web/start-test.ts, may call fetch for the fence check only.

Result PASS. The extracted strings match.

### AGENTS.md hard rule

Proposed

> No network calls during a command line run. The web page fetches the named repo from its host, under the user's permission, before a run. No model calls.

Enacted

> No network calls during a command line run. The web page fetches the named repo from its host, under the user's permission, before a run. No model calls.

Result PASS. The extracted strings match.

### DESIGN.md section 6

Proposed

> Browser: a static page. The user names a GitHub repo and a commit. The page fetches its files and runs the same checks. docs/LINE3-REMOTE-DESIGN.md holds its claims and rules.

Enacted

> Browser: a static page. The user names a GitHub repo and a commit. The page fetches its files and runs the same checks. docs/LINE3-REMOTE-DESIGN.md holds its claims and rules.

Result PASS. The extracted strings match.

### docs/LINE3-DESIGN.md header

Proposed

> For the web page, docs/LINE3-REMOTE-DESIGN.md replaces D1 claims C2, C3 and C5, D4 and the D2 folder pick. It also replaces the blocking rule, the start test and the D3 browser adapter.

Enacted

> For the web page, docs/LINE3-REMOTE-DESIGN.md replaces D1 claims C2, C3 and C5, D4 and the D2 folder pick. It also replaces the blocking rule, the start test and the D3 browser adapter.

Result PASS. The extracted strings match.

### D4 A4

Proposed

> `host` stays "browser". The report also gains the R4 coverage sentences and the R3 submodule and large file sentences. All are additive.

Enacted

> `host` stays "browser". The report also gains the R4 coverage sentences and the R3 submodule and large file sentences. All are additive.

Result PASS. The extracted strings match.

## Fingerprint

The checker uses SHA-256 after it replaces whitespace runs with one space and trims the text. The old value was `cf544a350d25be035416f2fc63ccf4714b7a03bf096735b6ee4f23d736ca1731`. The new value is `5240f8497972b3077eddf092602e44da079fe8131daf654d5da4572aa0fe35b2`. The only code change is this value.

## Suite and self audit

The clean build removed dist and ran npm run build. The suite ran all dist *checks.js files except checkers/absence-checks.js, checkers/evidence-checks.js and checkers/intent-checks.js. Result 321 tests, 320 pass, 0 fail, 1 skipped.

The installed self audit ran with SRS.md as intent and no own-code flag. NFR-01 read PASS. The licence total read Unclear with 106 parts. docs/LICENCE-BUILD-PROOF.md records the licence decision. The audit exited 2 and wrote its reports. Tool version 0.37.0, licence schema 1.2, rules 8.
