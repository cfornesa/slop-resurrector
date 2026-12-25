# FR-PSE-03 PASS proof

Pin: `9847431d89c176ef266e75931d085d8d5c0d5f6a`. Branch: `codex/passform-pse03-build`. Tool version: 0.14.0.

## Gate 0 and assumptions

The fresh clone matched the pin. The remote branch was absent. The plain and sample audits matched the recorded baseline. FR-EXT-03 was PASS and FR-PSE-03 was INDETERMINATE under the FAIL-only check.
The corrected inline-body reproduction gave `Check condition id === "FR-IF-02") return interfaces(.` The generic form gave `Check condition x) return foo(.`
The split return gave `Return alpha + beta.` and dropped the condition. The split call gave `NOT RESOLVED`. Both inline forms now give `NOT RESOLVED`.
The fixture check uses the existing renderer and a fixed set of local files. It compares ordered name and number tokens, including quoted literals. It removes language keywords and sentence templates. The condition rule folds whitespace runs to one space and removes one pair of outer parentheses only when it wraps the whole condition.

## P1 — Plain self audit

PASS. 51 of 84 decided. 40 PASS, 11 FAIL, 33 INDETERMINATE. 9 lines excluded. FR-PSE-03 and FR-EXT-03 are PASS.

## P2 — Sample self audit

PASS. 54 decided. 43 PASS, 11 FAIL, 30 INDETERMINATE. FR-PSE-03 and FR-EXT-03 are PASS. The sample used two copies of the pin plain run.

## P3 — Verdict comparison

PASS. Each statement is compared below. P means PASS, F means FAIL, and I means INDETERMINATE.

| Statement | Plain pin | Plain branch | Sample pin | Sample branch |
|---|---|---|---|---|
| INT-003 | P | P | P | P |
| INT-004 | I | I | I | I |
| INT-005 | I | I | I | I |
| INT-006 | P | P | P | P |
| INT-007 | I | I | I | I |
| FR-EXT-01 | F | F | F | F |
| FR-EXT-02 | P | P | P | P |
| FR-EXT-03 | P | P | P | P |
| FR-EXT-04 | I | I | I | I |
| FR-QUAL-01 | I | I | I | I |
| FR-QUAL-02 | F | F | F | F |
| FR-QUAL-03 | P | P | P | P |
| FR-QUAL-04 | P | P | P | P |
| FR-BUG-01 | F | F | F | F |
| FR-BUG-02 | F | F | F | F |
| FR-BUG-03 | F | F | F | F |
| FR-BUG-04 | F | F | F | F |
| FR-BUG-05 | P | P | P | P |
| FR-INT-01 | P | P | P | P |
| FR-INT-02 | P | P | P | P |
| FR-INT-03 | P | P | P | P |
| FR-INT-04 | P | P | P | P |
| FR-INT-05 | P | P | P | P |
| FR-INT-06 | I | I | I | I |
| FR-INT-07 | I | I | I | I |
| FR-PSE-01 | P | P | P | P |
| FR-PSE-02 | P | P | P | P |
| FR-PSE-03 | I | P | I | P |
| FR-PSE-04 | P | P | P | P |
| FR-PSE-05 | F | F | F | F |
| FR-REP-01 | P | P | P | P |
| FR-REP-02 | P | P | P | P |
| FR-REP-03 | P | P | P | P |
| FR-REP-04 | P | P | P | P |
| FR-REP-05 | P | P | P | P |
| FR-REP-06 | I | I | P | P |
| FR-REP-07 | I | I | I | I |
| FR-REP-08 | I | I | P | P |
| FR-REP-09 | I | I | P | P |
| FR-REP-10 | I | I | I | I |
| FR-META-01 | P | P | P | P |
| FR-META-02 | P | P | P | P |
| FR-META-03 | P | P | P | P |
| FR-IF-01 | P | P | P | P |
| FR-IF-02 | P | P | P | P |
| FR-IF-03 | P | P | P | P |
| FR-IF-04 | I | I | I | I |
| FR-SPG-01 | P | P | P | P |
| FR-SPG-02 | P | P | P | P |
| FR-SPG-03 | P | P | P | P |
| FR-SPG-04 | F | F | F | F |
| FR-SPG-05 | F | F | F | F |
| FR-SPG-06 | P | P | P | P |
| FR-SPG-07 | I | I | I | I |
| FR-SPG-08 | I | I | I | I |
| FR-ARC-01 | I | I | I | I |
| FR-ARC-02 | I | I | I | I |
| FR-MD-01 | I | I | I | I |
| FR-MD-02 | I | I | I | I |
| FR-DOC-01 | I | I | I | I |
| FR-PSE-06 | I | I | I | I |
| FR-INT-08 | I | I | I | I |
| FR-REP-11 | I | I | I | I |
| FR-APL-01 | I | I | I | I |
| FR-APL-02 | I | I | I | I |
| FR-APL-03 | I | I | I | I |
| FR-PLY-01 | P | P | P | P |
| FR-PLY-02 | P | P | P | P |
| FR-PLY-03 | P | P | P | P |
| FR-PLY-04 | P | P | P | P |
| FR-PLY-05 | P | P | P | P |
| FR-PLY-06 | F | F | F | F |
| FR-PLY-07 | P | P | P | P |
| NFR-01 | P | P | P | P |
| NFR-02 | P | P | P | P |
| NFR-03 | I | I | I | I |
| NFR-04 | P | P | P | P |
| NFR-05 | F | F | F | F |
| NFR-06 | I | I | I | I |
| ACC-01 | I | I | I | I |
| ACC-02 | I | I | I | I |
| ACC-03 | I | I | I | I |
| ACC-04 | I | I | I | I |
| KILL-01 | I | I | I | I |

Only FR-PSE-03 moved in either run. FR-PSE-02 and FR-PSE-04 stay PASS. FR-PSE-05 and NFR-05 stay FAIL.

## P4 — Fixture cases

PASS. Each row shows the source, rendered text, and ordered source and sentence tokens. A dash means no sentence tokens were required because the result was NOT RESOLVED. Conditions use the rule above. The required full sentence for the set form is `Set total to alpha + beta.`

| Case | Language | Source | Rendered text | Source tokens | Sentence tokens | Condition | Result |
|---|---|---|---|---|---|---|---|
| trailing operator | TypeScript | <code>const total = alpha + ↵  beta;</code> | <code>Set total to alpha + beta.</code> | <code>total, alpha, beta</code> | <code>total, alpha, beta</code> | <code>—</code> | PASS |
| leading operator | TypeScript | <code>const total = alpha ↵  + 42;</code> | <code>Set total to alpha + 42.</code> | <code>total, alpha, 42</code> | <code>total, alpha, 42</code> | <code>—</code> | PASS |
| return operator | TypeScript | <code>return alpha &amp;&amp; ↵  beta;</code> | <code>Return alpha &amp;&amp; beta.</code> | <code>alpha, beta</code> | <code>alpha, beta</code> | <code>—</code> | PASS |
| ternary | TypeScript | <code>const total = alpha &gt; 1 ↵  ? 3 : 4;</code> | <code>Set total to alpha &gt; 1 ? 3 : 4.</code> | <code>total, alpha, 1, 3, 4</code> | <code>total, alpha, 1, 3, 4</code> | <code>—</code> | PASS |
| member chain | TypeScript | <code>const total = alpha ↵  .beta;</code> | <code>Set total to alpha.beta.</code> | <code>total, alpha, beta</code> | <code>total, alpha, beta</code> | <code>—</code> | PASS |
| callback chain | TypeScript | <code>const names = items ↵  .map(x =&gt; x.name);</code> | <code>NOT RESOLVED</code> | <code>names, items, map, x, x, name</code> | — | <code>—</code> | PASS |
| return parentheses | TypeScript | <code>return ( ↵  alpha + beta ↵ );</code> | <code>Return (alpha + beta).</code> | <code>alpha, beta</code> | <code>alpha, beta</code> | <code>—</code> | PASS |
| Python continuation | Python | <code>total = alpha + \ ↵  beta</code> | <code>Set total to alpha + beta.</code> | <code>total, alpha, beta</code> | <code>total, alpha, beta</code> | <code>—</code> | PASS |
| comment after operator | TypeScript | <code>const total = alpha + // first ↵  beta;</code> | <code>Set total to alpha + beta.</code> | <code>total, alpha, beta</code> | <code>total, alpha, beta</code> | <code>—</code> | PASS |
| split arguments | TypeScript | <code>send( ↵  alpha, ↵  beta ↵ );</code> | <code>Call send with alpha, beta.</code> | <code>send, alpha, beta</code> | <code>send, alpha, beta</code> | <code>—</code> | PASS |
| split condition | TypeScript | <code>if (alpha &gt; 1 &amp;&amp; ↵  beta &gt; 2) { ↵ }</code> | <code>Check condition alpha &gt; 1 &amp;&amp; beta &gt; 2.</code> | <code>alpha, 1, beta, 2</code> | <code>alpha, 1, beta, 2</code> | <code>alpha &gt; 1 &amp;&amp; beta &gt; 2</code> | PASS |
| value on next line | TypeScript | <code>const total = ↵  alpha;</code> | <code>Set total to alpha.</code> | <code>total, alpha</code> | <code>total, alpha</code> | <code>—</code> | PASS |
| Python parentheses | Python | <code>total = (alpha + ↵  beta)</code> | <code>NOT RESOLVED</code> | <code>total, alpha, beta</code> | — | <code>—</code> | PASS |
| split for header | TypeScript | <code>for (const item of ↵  items) { ↵ }</code> | <code>NOT RESOLVED</code> | <code>item, items</code> | — | <code>—</code> | PASS |
| split throw | TypeScript | <code>throw ( ↵  error ↵ );</code> | <code>NOT RESOLVED</code> | <code>error</code> | — | <code>—</code> | PASS |
| return newline | TypeScript | <code>return</code> | <code>Return.</code> | <code></code> | <code></code> | <code>—</code> | PASS |
| inline body | TypeScript | <code>if (id === "FR-IF-02") return interfaces();</code> | <code>NOT RESOLVED</code> | <code>id, "FR-IF-02", interfaces</code> | — | <code>id === "FR-IF-02"</code> | PASS |
| inline split return | TypeScript | <code>if (x) return alpha + ↵  beta;</code> | <code>NOT RESOLVED</code> | <code>x, alpha, beta</code> | — | <code>x</code> | PASS |
| inline split call control | TypeScript | <code>if (x) return foo( ↵  beta);</code> | <code>NOT RESOLVED</code> | <code>x, foo, beta</code> | — | <code>x</code> | PASS |
| start | TypeScript | <code>function begin() { ↵ }</code> | <code>Start begin.</code> | <code>begin</code> | <code>begin</code> | <code>—</code> | PASS |
| condition | TypeScript | <code>if (alpha &gt; 2) { ↵ }</code> | <code>Check condition alpha &gt; 2.</code> | <code>alpha, 2</code> | <code>alpha, 2</code> | <code>alpha &gt; 2</code> | PASS |
| for each | TypeScript | <code>for (const item of items) { ↵ }</code> | <code>For each item in items, repeat the following actions.</code> | <code>item, items</code> | <code>item, items</code> | <code>—</code> | PASS |
| while | TypeScript | <code>while (alpha &gt; 2) { ↵ }</code> | <code>Repeat the actions while alpha &gt; 2.</code> | <code>alpha, 2</code> | <code>alpha, 2</code> | <code>—</code> | PASS |
| catch | TypeScript | <code>catch (error) { ↵ }</code> | <code>If an error occurs, handle error error.</code> | <code>error</code> | <code>error</code> | <code>—</code> | PASS |
| else | TypeScript | <code>else { ↵ }</code> | <code>Use the alternate path.</code> | <code></code> | <code></code> | <code>—</code> | PASS |
| return | TypeScript | <code>return alpha;</code> | <code>Return alpha.</code> | <code>alpha</code> | <code>alpha</code> | <code>—</code> | PASS |
| set | TypeScript | <code>const total = alpha + beta;</code> | <code>Set total to alpha + beta.</code> | <code>total, alpha, beta</code> | <code>total, alpha, beta</code> | <code>—</code> | PASS |
| call | TypeScript | <code>send(alpha, 42);</code> | <code>Call send with alpha, 42.</code> | <code>send, alpha, 42</code> | <code>send, alpha, 42</code> | <code>—</code> | PASS |
| JavaScript one line | JavaScript | <code>const total = alpha + 42;</code> | <code>Set total to alpha + 42.</code> | <code>total, alpha, 42</code> | <code>total, alpha, 42</code> | <code>—</code> | PASS |
| Python one line | Python | <code>total = alpha + 42</code> | <code>Set total to alpha + 42.</code> | <code>total, alpha, 42</code> | <code>total, alpha, 42</code> | <code>—</code> | PASS |
| Python condition | Python | <code>if alpha &gt; 2: ↵     return alpha</code> | <code>Check condition alpha &gt; 2.</code> | <code>alpha, 2</code> | <code>alpha, 2</code> | <code>alpha &gt; 2</code> | PASS |

The named full-sentence case is set. All nine sentence forms and all three languages appear. The inline-body and split inline-body cases give NOT RESOLVED. The split call is the control.

## P5 — Evidence text

PASS. The check returned the following text in both runs.

Bounded check. Checked: split trailing and leading operators, ternaries, member chains, callback chains, return parentheses, Python continuations, comments, split arguments, split conditions, values on the next line, Python parentheses, split for headers, split throws, return operators, return newline, one-line statements, inline bodies, split inline bodies, start, check condition, for each, while, catch, else, return, set, call, JavaScript, TypeScript, Python. Not checked: TSX and JSX text, files with CRLF line endings, files with syntax errors, and code forms outside the fixture set. A PASS holds inside this bound only.

## P6 — Check construction

PASS. The live set returns PASS. Missing and added token stand-ins, a wrong condition, and a required sentence replaced by NOT RESOLVED return FAIL. One outer pair of parentheses passes the condition test. Two pairs fail it. Changed wording, a foreign root, an empty set, and a thrown error return INDETERMINATE. Repeated checks returned identical evidence. See the bounded fixture and fingerprint tests in `src/checkers/intent.checks.ts`.

## P7 — Renderer effect

PASS. The pin had 5,202 rendered lines and 788 folded continuation lines. The branch had 5,188 rendered lines and 815 folded continuation lines. The longest sentence had 16 words in both runs.
Counts include each function’s lines, including nested functions where the renderer counts them again. Fold counts sum the skipped continuation lines in each function. The branch renderer also ran on the pin source and pin symbols. Comparison by file and line found 0 changed correct sentences. The 44 unique changed sentences with text were garbled condition sentences. The other 21 changed anchors were NOT RESOLVED. The recorded sentence at `src/checkers/evidence-checks.ts:265` now reads NOT RESOLVED on the pin source. The same statement reads NOT RESOLVED on the branch.
New findings by rule in each run: QUAL-HOTSPOT 103 to 105. The two additional findings are in `src/checkers/evidence-checks.ts` for `pseudoCaseResult` and `pseudoCases`. The new checker and fixture list contain branch markers. Other hotspot messages change with source edits and line numbers. The hotspot count in each other file stays the same. INTENT-INDETERMINATE falls by one in each run because FR-PSE-03 passes. No other rule count increases.

## B1 — Version and play

PASS. The tool reports 0.14.0. Comparing the same imported run with versions 0.13.0 and 0.14.0 returned “The tool version changed.” The play computation paid 0 points. The existing version test also passed.

## B2 — File scope

PASS. Only these seven files differ from the pin.

- `src/render/pseudocode.ts`
- `src/checkers/evidence-checks.ts`
- `src/checkers/intent-checks.ts`
- `src/checkers/intent.checks.ts`
- `src/render/pseudocode.checks.ts`
- `src/cli.ts`
- `docs/PASSFORM-PSE03-PROOF.md`

## B3 — Build and tests

PASS. `npm run build` passed. All three test files ran. 82 tests passed, 0 failed, 0 skipped. The updated tests are “FR-PSE-03 bounded fixture outcomes and defect stand-ins” and “bounded fingerprints, changed wording and repeat evidence”. The new renderer test is “PSE-03 inline body and split inline body”. The play proof test ran with local test data and one removed spaghetti finding.

## B4 — Audit write boundary

PASS. The git status and tracked diff hash were identical before and after the plain and sample audits. Audit outputs were outside the clone.

## B5 — Work outside this build

PASS. No repair beyond the inline-body and split inline-body forms was made. The FR-EXT-03 check, collectors, and SRS were unchanged. The 38-word sentence was not fixed. NFR-05 stays FAIL. No merge, deploy, publication, or GitHub issue change was made.

## Install

`npm ci` reported 4 vulnerabilities, 2 low and 2 critical. Dependencies were unchanged.
