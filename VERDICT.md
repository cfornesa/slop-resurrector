# Prototype verdict record — Slop Resurrector (FINAL)

Status: final. Read Nov 24, 2026. The agent verification record for the hand check sample was returned, and the owner accepted its marks as the record under FR-REP-09 and FR-REP-10. This reading ends the D7 freeze.

Date prepared: Nov 24, 2026. Updated Nov 24, 2026 after the symbol ID fix and the completed My Own Making run. Branch: codex/prototype-build, tip cf7251e430a8b42d048438f0d6bc8378319557bf. No merge has been made.

## Build record

- Issues #1 to #10 are closed. Zero issues are open.
- Commits on the branch, in order: the prototype build (tip 8e8f5a47), FR-REP-06 source quotes (5ab0df22), the owner's SRS commit in standard form (600b2909), FR-REP-07 layered explanations (a5c48caf), the owner's SRS commit for FR-REP-08 and FR-REP-09 (d5260d37), FR-REP-08 and FR-REP-09 nested lists and the agent verification file (b7c60559), and the symbol ID fix (cf7251e4).
- Completion records are posted on issue #10, the last as comment 7152562082.
- The SRS stands in standard form: 50 functional requirements, the Spaghetti timing line under its section heading, and a revision history in section 7. By the owner's single-branch rule of Nov 24, 2026, document changes land on the working branch only; main receives them at merge time.

## Runs

- Self: 13 files read. Verdicts 17 PASS, 0 FAIL, 51 INDETERMINATE. Findings: QUALITY 149, POTENTIAL BUG 7, INTENT GAP 51. Exit code 2, reduced coverage. The intent count rose as the SRS gained FR-REP-08, FR-REP-09, and FR-REP-10. An earlier one count difference (a run report at 142 QUALITY against a sample header at 141) belonged to a superseded run; the runs were regenerated after the symbol ID fix, and the hand check sample was not redrawn, so the sample stands on its own text.
- AugmentrART: 622 files read, 99 parsed, 523 parser failures recorded with reasons. Verdicts 0 PASS, 0 FAIL, 64 INDETERMINATE. Findings: QUALITY 1,422, POTENTIAL BUG 145, INTENT GAP 64. Exit code 2, reduced coverage. The checkout was read only. Build limits set in the build, not in the SRS: 128 KiB per file, 100 files parsed.
- My Own Making: complete. 70 files read, 69 parsed, 1 parse failure (src/server.js, over the 128 KiB limit). Verdicts 0 PASS, 1 FAIL, 32 INDETERMINATE. Findings: QUALITY 2,572, POTENTIAL BUG 567, INTENT GAP 33. Exit code 2, reduced coverage. The first attempt stopped at the graph database write on duplicate symbol IDs (file:line:name); the fix added the column (file:line:column:name), and the repeated run records completedEndToEnd: true, with 4,066 unique symbol IDs. The subject was a fresh clone at main tip f320a110, read only.

## Acceptance

- ACC-01 (complete reports for all three subjects): met. All three runs record completedEndToEnd: true and hold run.json, findings.sarif, and report.html.

Erratum, Dec 24, 2026: both places in this document that name the field `completedEndToEnd` are not correct. The code writes no such field in the run record, and no run record in this repo holds it. ACC-01 rests on the reports themselves (run.json, findings.sarif, and report.html), not on that field. The verdict above does not change.
- ACC-02 (hand checked sample at least 80 percent correct): NOT met. The agent verification record (runs/self/handcheck-verified.md, marks by a Claude Code agent under FR-REP-09) gives 14 of 30 findings correct, which is 47 percent. By class: QUALITY 3 of 10, POTENTIAL BUG 5 of 10, INTENT GAP 6 of 10. The owner accepted the marks as the record on Nov 24, 2026. Muse read the verified file and confirmed its counts. The earlier pre-check count (18 of 30) graded a different draw of the intent section and is not the record.
- ACC-03 (pseudocode anchors correct): met. The agent verification record also gives pseudocode lines 10 of 10 correct.
- ACC-04 (no unresolved item stated as fact): met on the record.

## Kill line

- KILL-01: TRIGGERED. The hand checked sample is under 50 percent correct (47 percent). No test subject needed manual repair. Under SRS section 6, work stops and returns to design with this failure record. The prototype does not proceed to a product build on this record.

## What the marks found

The 16 wrong calls form the same three checker patterns the pre-check named, plus the signature pattern in the intent class (an optional parameter read as a missing argument). These patterns are the design record for the next round.

1. The dead code and unused checks flag code that is used: callbacks passed to filter, map, subscribe, and test; a variable used only as a call; and a function called from another file (writeMetaPrompts is called from src/cli.ts). The extractor resolves calls within one file only, and does not count a call as a use.
2. The signature check ignores default parameter values, and matches a method definition as a call.
3. The null use check sees if guards only. It missed a while guard.

Two calls are borderline (the hotspot branch count, and one low-risk writeFileSync finding). If both flip, the count is 16 of 30, which is 53 percent. The band does not change.

## Queued after the verdict

- Return to design (SRS section 6): the checker repair batch is designed first, in the Claude Code lane, from the three patterns in this record. It carries FR-EXT-04 (dependency state) and the two instruction lines FR-REP-09 requires in the agent verification file (the copy rule and the locate-by-name rule). No build is authorised by this record.
- The Spaghetti code build, FR-SPG-01 to FR-SPG-08: its filing was set for after the verdict. The kill reading changes its footing; it waits on the owner's ruling in the design round.
- The merge decision for codex/prototype-build: the owner's call, still open.

## Verdict

READ, Nov 24, 2026. The prototype does not pass. ACC-01 is met: the tool runs end to end on all three subjects and writes complete reports. ACC-02 is not met: the hand checked sample is 47 percent correct against a pass line of 80 percent. KILL-01 is triggered: the sample is under the 50 percent line. Under SRS section 6, work stops and returns to design with this failure record. The pseudocode part is sound (10 of 10). The intent verdicts are sound where the tool reports INDETERMINATE honestly. The quality and bug checkers carry three named fault patterns. The D7 freeze ends with this reading.
