# Design: C3, lines with no testable claim

Status: RULED. The owner accepted all eight recommendations in section 10 on Dec 24, 2026. No code is changed. No SRS text is changed. Pin: `main` at `7e3a9b59b0cda4ae5fe07cbb2e27e3ec1b98be4f`. Based on [INTENT-DIAGNOSIS.md](INTENT-DIAGNOSIS.md), [INTENT-C1-DESIGN.md](INTENT-C1-DESIGN.md), [INTENT-C4-DESIGN.md](INTENT-C4-DESIGN.md) and [INTENT-C4-PROOF.md](INTENT-C4-PROOF.md).

## 1. Result first

Of the 16 C3 lines, move 7 out of the counted set, rewrite 1, and leave 8 undecided.

| Run | Decided | PASS | FAIL | INDETERMINATE | Alignment |
| --- | --- | --- | --- | --- | --- |
| Today, plain | 48 of 91 | 36 | 12 | 43 | 75% |
| Today, sample | 51 of 91 | 39 | 12 | 40 | 76% |
| Proposed, plain | **49 of 84** | 36 | 13 | 35 | 73% |
| Proposed, sample | **52 of 84** | 39 | 13 | 32 | 75% |

The "Proposed" rows are predictions. The plain "Today" row was reproduced at the pin. The sample "Today" row is from the C4 proof.

**Only one statement becomes decided, as a FAIL.** The rest of the change in the share comes from a smaller total. A smaller total is not progress. 48 of 84 is 57% with no new check at all, against 53% for 48 of 91.

A reader should hold **84** as the size of the requirement set, and should see beside it that 7 lines of the named file are excluded. The figure of 91 stays the one to use against earlier runs.

## 2. Assumptions

1. A statement is judged by its own words. A rewrite that demands less is a failure of this design, even if it decides more.
2. The verdict rule of C2 applies. FAIL if one tested clause is false. PASS if every clause about the tool's code or output is true. INDETERMINATE if one such clause cannot be tested.
3. All rulings in force stay in force. A purpose or mission clause may not PASS unchecked. INT-005 and NFR-03 stay undecided. FR-IF-04, FR-REP-07, FR-EXT-04 and FR-QUAL-01 stay undecided on their recorded grounds. An absence PASSes only inside a complete bound with a control. The FR-PLY-02 repair and the FAIL-only checks for FR-EXT-03 and FR-PSE-03 are separate steps and are not counted here.
4. No check in this design needs a network call, a model call or an agent run.
5. INDETERMINATE never counts as a pass.

## 3. The one test for leaving the set

A line may leave the counted set only when it demands nothing of the tool, of its output, or of the judging of it.

"No check can decide it" is **not** a reason to leave. FR-REP-05 says that INDETERMINATE is never discounted. A test based on the verdict would discount it.

## 4. The 16 statements

| ID | SRS line | Kind | Recommended path |
| --- | --- | --- | --- |
| INT-001 | 3 | Document metadata | Reclassify |
| INT-002 | 4 | Document metadata | Reclassify |
| INT-004 | 9 | Purpose and mission text | Stay |
| FR-INT-07 | 45 | Quality hope with no pass line | Stay |
| FR-REP-10 | 64 | Process rule | Stay |
| INT-008 | 78 | Timing and scope note | Reclassify |
| INT-009 | 89 | Timing and process note | Reclassify |
| NFR-05 | 117 | Quality hope with no full pass line | Rewrite |
| ACC-01 | 122 | Acceptance line | Stay |
| ACC-02 | 123 | Acceptance line | Stay |
| ACC-03 | 124 | Acceptance line | Stay |
| ACC-04 | 125 | Acceptance line | Stay |
| KILL-01 | 129 | Kill line | Stay |
| INT-010 | 141 | Revision history | Reclassify |
| INT-011 | 142 | Revision history | Reclassify |
| INT-012 | 146 | Revision history | Reclassify |

Totals: reclassify 7, rewrite 1, stay 8. 7 + 1 + 8 = 16.

"Candidate" below means a rewrite that was weighed. A rejected candidate is **not** proposed. Its predicted verdict is formed by reading the code, not by running a check.

### 4.1 Document metadata

**INT-001**

> Version 0.1, 2026-11-24. Status: prototype scope only.

It states the version and status of the document. It demands nothing. **Reclassify.**

Candidate, rejected: "The package version shall be 0.1." Check form: a manifest read. Predicted PASS, because `package.json` says 0.1.0. This is the temptation in its plainest form. The line is about the document, and the running tool calls itself 0.4.0. The PASS would rest on a stale field. It adds a demand the owner did not make, and it loses the date and the status.

**INT-002**

> Authority: decisions D1 to D7 in the exploration report at ~/workspace/research_notes/intent-gap-verifier-tam-sam-som-20261124/report.md.

It names the source of the decisions. The source is outside the repo. It demands nothing. **Reclassify.**

Candidate, rejected: "The exploration report shall be in the repo." Check form: a file test. Predicted FAIL. It replaces a statement of authority with a new demand.

### 4.2 Purpose and mission

**INT-004**

> The tool reads a codebase and its explicitly identified markdown intent. It shows, in plain English, where the code and the intent differ, where the code can break, and what each function does. The mission is interpretability: the vibes work with the intent, and the intent is evaluated as code.

The first two sentences name what the tool does. The third names the mission. **Stay.**

It demands something of the tool, so it does not pass the test in section 3. The mission is the point of the product. It should show as unchecked, not disappear.

Candidate, rejected: "The tool shall read a codebase and its named markdown intent files, and shall write a gap table, potential bug findings, and pseudocode." Check form: fixture run in the audit. Predicted PASS. It loses the mission sentence and "in plain English". It repeats FR-INT-01, FR-REP-02 and FR-PSE-01, so one behaviour would count twice. Dropping the mission to reach PASS goes round the ruling that a mission clause may not pass unchecked.

### 4.3 Quality hopes

**FR-INT-07**

> Intent gap findings must be human-readable, interpretable and directly actionable. (Owner addition, Nov 24, 2026.)

"Human-readable", "interpretable" and "directly actionable" are claims about a reader. **Stay.**

Candidate, rejected: "Each intent gap finding shall state the requirement ID, the verdict, the evidence, and one next step, at a file and line anchor." Check form: a check of this run's output. Predicted PASS. It loses all three quality words. A next step that is present is not a next step that a reader can act on. FR-REP-07 already demands the next step, and it is undecided for a related reason.

**NFR-05**

> Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms.

One clause, "short sentences", can carry a number. The other clauses cannot. **Rewrite.**

Proposed wording. All old words stay, and two sentences are added:

> Plain English. All user-facing text the tool writes follows ASD-STE100: short sentences, one idea per sentence, simple words, no idioms. No sentence that the tool writes shall have more than 25 words. A sentence ends at a full stop, a question mark or an exclamation mark.

| Point | Value |
| --- | --- |
| Check form | A check of this run's output: count the words in each sentence of `report.html`, without quoted repo text and quoted statement text |
| Possible verdicts | FAIL or INDETERMINATE. It cannot PASS while "one idea per sentence" and "no idioms" have no test. |
| Predicted verdict | **FAIL** |
| Basis | A probe of a plain self audit found a tool sentence of 38 words: the "Spaghetti coverage" line (`src/render/report.ts:359`). It is a list joined by semicolons. |
| Loses | Nothing from the old text |
| Adds | A hard limit that did not exist. The words "shall", which the classifier needs to class the line STATIC. |
| Narrows | The limit is checked in `report.html` only. Command line text, prompt files and the verification file are not searched. The check must say so in its evidence. |

Three facts limit the value of this rewrite:

- The FAIL rests on a thin basis. If a semicolon ended a sentence, the probe would find no clear case over 25 words, and the verdict would be INDETERMINATE.
- When the long text is repaired, the verdict goes from FAIL to INDETERMINATE. The decided count then falls back by one. The gain is a defect report, not a lasting decided line.
- This is a check that can FAIL and never PASS. The C4 ruling 3 put that form in a separate later step for FR-EXT-03 and FR-PSE-03. The owner must allow the form here (ruling R6).

The number 25 is the ASD-STE100 limit for descriptive text in secondary sources ([example](https://mail.techscribe.co.uk/techw/asd-simplified-technical-english.htm)). The official text was not checked. The limit for instructions is 20 words. A limit of 20 is stricter, but the tool would first need to tell instructions from descriptions.

### 4.4 Process rule

**FR-REP-10**

> The hand check sample may be marked by a person, or by a verifying agent under FR-REP-09. An agent mark is valid only when its evidence field quotes the code or fact that decides the item. The owner may accept the record or name items in dispute. A disputed item is re-marked by a person or by a second, different agent, and the re-mark stands. An agent mark of INDETERMINATE counts as not correct in the sample count. (Owner addition, Nov 24, 2026.)

It rules how people and agents mark a sample and how the owner accepts it. It demands something of the judging, so it stays in the set. No code shows what a person or an agent did. **Stay.**

Candidate, rejected: "The verification file shall state that an agent mark is valid only when its evidence field quotes the code or fact that decides the item, and that an INDETERMINATE mark counts as not correct." Check form: sample evidence. Predicted INDETERMINATE plain, FAIL with a sample, because the instructions in `src/adapters/verification-file.ts` state neither rule. It loses the marking permissions, the owner's acceptance and the re-mark rule. It turns a rule for people into a rule about file text. A later lane may add those two rules to the instructions on their own merit.

### 4.5 Timing and scope notes

**INT-008**

> Timing: post-prototype. This section is not part of the prototype scope in section 2, the acceptance lines in section 5, or the kill line in section 6. It is implemented after the prototype verdict is read.

**INT-009**

> Timing: this set is future work. It was ruled into the requirement set by the owner on Nov 25, 2026, so that later work is read against it. It enters no Spaghetti issue (S1 to S8, issues #24 to #31). Each part is designed and filed as its own batch when its turn comes, and its open design values are settled at that design. No code editor is required for any part of this set; the local report is the reading surface (Decision D2).

Both say how to read a section. INT-009 also says how work is filed, and that no code editor is required. A permission not to build something is not a demand. Neither line demands anything of the tool. **Reclassify** both.

Candidate, rejected, for both: a check that the named sections have no registry entry, or that the named features are absent. Predicted FAIL for INT-008, because the Spaghetti features are built. It would report a finished plan as a defect. No honest rewrite was found.

### 4.6 Acceptance and kill lines

**ACC-01**

> The tool runs end to end on all three test subjects and writes a complete report for each.

**ACC-02**

> A hand checked sample of findings, drawn from all three reports, is at least 80% correct. Correct means: the verdict or finding matches the code and the intent text when read by a person, or when verified by an agent under FR-REP-09 with quoted evidence.

**ACC-03**

> Every Level 1 pseudocode line in the sample carries a correct file and line anchor.

**ACC-04**

> Every unresolvable item in the sample is marked UNRESOLVED or INDETERMINATE. None is stated as fact.

**KILL-01**

> The prototype fails, and the idea returns to a report, if the hand checked sample is under 50% correct, or if any test subject needs manual repair per repo for its run to finish.

These lines judged the prototype. [VERDICT.md](../VERDICT.md) records the reading of Nov 24, 2026: ACC-01, ACC-03 and ACC-04 met, ACC-02 not met (14 of 30), KILL-01 triggered. **Stay**, all five.

Candidates, all rejected:

| ID | Candidate wording | Check form | Predicted | Loses or narrows |
| --- | --- | --- | --- | --- |
| ACC-01 | "The tool runs end to end on all three test subjects. A run folder for each subject shall hold run.json, findings.sarif, and report.html." | Sample evidence | INDETERMINATE plain. With a sample: INDETERMINATE unless the run folders are of the three named subjects. | "Complete report" becomes "three files exist". |
| ACC-02 | "The first hand checked sample recorded in VERDICT.md shall be at least 80% correct." | A read of a record file | FAIL | It judges one old sample, not a hand check. The audit reads a document and does not test code. |
| ACC-03 | "Every Level 1 pseudocode line the tool writes shall carry a file and line anchor." | A check of this run's output | PASS | Loses "correct" and "in the sample". It repeats FR-PSE-02. |
| ACC-04 | "Each INDETERMINATE item in the sample shall carry a reason mark field." | Sample evidence | INDETERMINATE plain, PASS with a sample | Loses "every unresolvable item" and "none is stated as fact". |
| KILL-01 | "The first hand checked sample recorded in VERDICT.md shall be at least 50% correct." | A read of a record file | FAIL | Loses the repair clause and the consequence. |

**The record risk.** VERDICT.md names these lines by ID. It does not quote the full text of all of them. A rewrite would leave the record unchanged while the IDs came to name other demands. A reader would then check the Nov 24 reading against words that did not exist. Git history keeps the old text, but the record does not point to it.

**The sample risk.** Later samples are recorded in [GAMIFIED-DESIGN.md](GAMIFIED-DESIGN.md) section 6: 26 of 30, 36 of 40, and 25 of 43. Two of them are over 80% and one is under. A check that reads "the latest sample", or one that the user picks, would let the verdict on ACC-02 change with the choice of sample. That is a PASS bought by weakening the line.

The recommendation accepts no cost to the record. The price is five lines that stay undecided for good.

### 4.7 Revision history

**INT-010**

> 2026-11-25 — Scope ruling corrected and recorded: CAND-01 is ruled into scope for implementation, and CAND-07 (apply step) and CAND-08 (diff context document) are added to the candidate set and ruled into scope with it, in the form the owner ruled on Nov 25, 2026. The three form a later batch after the Spaghetti set and enter no S1 to S8 scope. CAND-02 to CAND-06 stay unruled. This line corrects the candidate set line below, which held the whole set as unruled. Source: owner ruling, stated in the main chat on Nov 25, 2026 and confirmed in the side chat the same day after a record check.

**INT-011**

> 2026-11-25 — Candidate set CAND-01 to CAND-06 recorded as UNRULED under its own heading, with the editor note. No requirement text changed. Source: owner ideas of Nov 25, 2026; feasibility notes by Muse, accepted for recording only.

**INT-012**

> 2026-11-24 — Form change only: the narrative note in section 3 was removed. Its scope fact moved under the Spaghetti code findings heading, and its history moved to this section. No requirement text changed. Source: owner direction, for standard SRS form.

They record what changed. They demand nothing. **Reclassify** all three. No rewrite is honest for a history line.

Section 7 holds 18 history bullets. Only these 3 are counted. The other 15 name a requirement ID, so the parser drops them as repeats (`src/intent/registry.ts`). The count of 3 is an accident of the parser, not a choice of the owner.

## 5. How a line leaves the set

| Form | How the audit knows | Problem |
| --- | --- | --- |
| (a) Markers in the intent file | A pair of comment lines around the block, each opening marker with a reason | A comment does not show in rendered Markdown, so the report must list what it removed |
| (b) Heading rule | All lines under a heading such as "Revision history" | A heading name decides in silence, in any repo. It does not reach lines 3, 4, 78 and 89. |
| (c) List in the checker | Fingerprints of excluded lines | The SRS reader cannot see the choice. The tool marks its own lines out. |

**Recommendation: (a).** For example:

```
<!-- intent-excluded: revision history -->
...lines...
<!-- intent-included -->
```

Rules for the build:

1. `run.json` and the report list each excluded line with its file, line number and reason. The first screen shows the count. This applies to every audited repo, so no repo can hide lines in silence.
2. A bullet that starts with a requirement ID is never excluded. The report states that the marker was ignored for it.
3. A block with no closing marker excludes nothing, and the run records that.
4. The parser gives INT numbers **before** it removes lines. INT IDs are positions. A probe with the 7 lines blanked renumbered INT-003 to INT-001. INT-003 and INT-006 would then lose their checks, and two PASS verdicts with them.

With this form the total goes from 91 to 84. The decided share then means: decided statements of the requirement set, not of all lines in the file. FR-INT-02 (one ID for each statement) is not affected.

A new history line must go inside the block. A history line with no ID outside it raises the total by one.

## 6. Count arithmetic

| Path | Lines | Decided before | Decided after |
| --- | --- | --- | --- |
| Reclassify | 7 | 0 | Not counted |
| Rewrite | 1 (NFR-05) | 0 | 1 FAIL |
| Stay | 8 | 0 | 0 |

- Total: 91 − 7 = 84.
- Plain: 48 + 1 = 49 decided. PASS 36. FAIL 12 + 1 = 13. 84 − 49 = 35 undecided.
- Sample: 51 + 1 = 52 decided. PASS 39. FAIL 12 + 1 = 13. 84 − 52 = 32 undecided.
- Alignment: 36 of 49 is 73%. 39 of 52 is 75%.
- Undecided C3 lines: 16 − 7 − 1 = 8.

**New ceiling: 52 of 84**, against the diagnosis figure of 58 of 91. From 58, take 6 held C1 lines and NFR-03, which gives 51. Add NFR-05, which gives 52. The plain run reaches 49. The ceiling holds only under the rulings in force. It does not count the separate FAIL-only step.

**Other rulings give other numbers:**

| If the owner | Plain | Sample |
| --- | --- | --- |
| Accepts all recommendations | 49 of 84 | 52 of 84 |
| Rejects the NFR-05 rewrite or its check | 48 of 84 | 51 of 84 |
| Keeps INT-008 and INT-009 in the set | 49 of 86 | 52 of 86 |
| Excludes no line | 49 of 91 | 52 of 91 |

## 7. Interplay with landed work

**Registry.** None of the 16 has an entry in `intentChecks`. No rewrite breaks a fingerprint. The NFR-05 check gets a new entry with the fingerprint of the new text. A later word change gives INDETERMINATE, as for other entries. A rewrite must stay on one line and keep its ID, or INT numbers move.

**Play layer.** This is from reading the code. It was not probed. The match key of an intent item holds the statement text (`src/play/import.ts`). The rewritten NFR-05 is a new item. A dispute or deferral on the old item does not carry over. The old item was INDETERMINATE, so no points follow. Excluded lines leave the statement list, so the "could not decide" line of `status` shows a smaller total. Each build step changes the tool version, so `compare` in `src/play/progress.ts` marks the runs as not comparable and pays nothing.

**Decided share.** The share stands next to the alignment number: "73%, on 49 of 84 statements decided (7 lines excluded)". The excluded count belongs in that line. `run.json` today adds other INDETERMINATE findings to its verdict counts (diagnosis, run fact 2). The figures here are intent statements only.

**SRS amendment route.** A later lane edits `SRS.md` under its own starter, and only for the changes the owner accepts. It adds a revision history line inside the excluded block.

## 8. Cost and order

| Step | Lane | Files | Size (estimate) | Plain self audit after it |
| --- | --- | --- | --- | --- |
| 1 | Parser exclusion. Tool version 0.5.0. | `src/intent/registry.ts`, `src/cli.ts`, `src/render/report.ts`, `src/checkers/intent.checks.ts`, `DESIGN.md` | Small. 5 files. | 48 of 91 |
| 2 | SRS amendment: markers, NFR-05 text, history line | `SRS.md` | Very small. 1 file, under 15 lines. | 48 of 84 |
| 3 | NFR-05 output check. Tool version 0.6.0. | `src/checkers/intent-checks.ts`, `src/cli.ts`, `src/checkers/intent.checks.ts` | Small. 1 check. | 49 of 84 |

The order keeps the change of total (step 2) apart from the new decided line (step 3). Without markers, step 1 changes no verdict.

Check builds by form: one check of run output (NFR-05). No registry fixture, bounded absence, run comparison or sample evidence check is proposed.

Acceptance lines for step 1 should include: 91 statements before the SRS change; INT-003 and INT-006 still PASS after it; each excluded line listed; a marked requirement bullet still counted; an open block excludes nothing.

## 9. Facts found on the way

1. The diagnosis says that no code evidence could decide these lines. That is right for the words as they stand, with one limit: ACC-01 is a claim about runs, and run records of the three subjects could decide it. No rewrite is needed for that. It is not proposed here, because the evidence is outside this repo and a new run would judge today's tool, not the prototype.
2. VERDICT.md says the runs record `completedEndToEnd: true`. The code at the pin has no such field. A later ACC-01 check could not rest on it.

## 10. Rulings

All eight were ruled on Dec 24, 2026. The record stands below the table.

| No. | Choice | Options | Recommendation |
| --- | --- | --- | --- |
| R1 | Metadata and history lines: INT-001, INT-002, INT-010, INT-011, INT-012 | (a) Reclassify. (b) Stay. | (a). With (b) each stays in the total for good. |
| R2 | Timing and scope notes: INT-008, INT-009 | (a) Reclassify. (b) Stay. | (a). Weaker ground than R1, because these notes shape how other lines are read. |
| R3 | How a line leaves the set (only if R1 or R2 is (a)) | (a) Markers in the intent file. (b) Heading rule. (c) List in the checker. | (a), with the four rules of section 5. |
| R4 | Where the exclusion behaviour is written down | (a) `DESIGN.md` only. (b) A new SRS requirement line. | (a). It is a parsing rule. With (b) the total is 85 and the new line is undecided until it has a check. AGENTS.md says the SRS sets scope, so the owner may prefer (b). |
| R5 | INT-004, the purpose text | (a) Stay. (b) Reclassify as purpose text. (c) Rewrite as a capability claim. | (a). |
| R6 | NFR-05 | (a) Rewrite with 25 words and a check that can only FAIL. (b) The same with 20 words. (c) Stay. | (a). (c) is also honest, because the gain is thin (section 4.3). |
| R7 | FR-INT-07 and FR-REP-10 | (a) Stay. (b) Rewrite as shown in section 4. | (a). |
| R8 | ACC-01 to ACC-04 and KILL-01 | (a) Stay. (b) Rewrite. (c) Reclassify as a closed record. | (a). They demand things of the judging, so (c) fails the test in section 3. |

### Ruling record

> Ruling, Dec 24, 2026: all eight recommendations in section 10 are accepted, as recommended.

1. R1: the metadata and history lines (INT-001, INT-002, INT-010, INT-011, INT-012) are reclassified out of the counted set.
2. R2: the timing and scope notes (INT-008, INT-009) are reclassified out of the counted set.
3. R3: a line leaves the set by markers in `SRS.md`, with each excluded line listed in the report, under the four rules of section 5.
4. R4: the exclusion behaviour is written down in `DESIGN.md` only. No new SRS requirement line is added.
5. R5: INT-004 stays in the set and stays INDETERMINATE.
6. R6: NFR-05 is rewritten with the 25-word sentence limit, with a check that can only FAIL.
7. R7: FR-INT-07 and FR-REP-10 stay in the set and stay INDETERMINATE.
8. R8: ACC-01 to ACC-04 and KILL-01 stay in the set and stay INDETERMINATE.
