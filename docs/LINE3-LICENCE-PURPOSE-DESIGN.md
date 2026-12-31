# Line 3 licence purpose design

Status: design only. No code changed. Date: Dec 31, 2026.
Base: `antigravity/line3-remote-s6-nav-intent-fix` at `53220ff0c298362c5e5737537ee294ad0ed3a590`.
This is information, not legal advice.

## 0. Ruling, baseline and assumptions

**Owner ruling (Dec 31, 2026).** The licence check gains a purpose. The user states why they check. The answer is computed against that purpose. The owner named the root fault: the single-purpose assumption is why the idea looked right and did not make sense when built.

**Baseline.** Gate 0 passed. Clean build: 351 tests, 350 pass, 0 fail, 1 skipped. Tool 0.38.0, licence schema 1.2, rules 8. Self licence with own-code no: Unclear, 135 parts.

**Assumptions.** Each one is used below.

- A1. A purpose changes which conditions bind. It never changes what the tool read.
- A2. Fail closed. A purpose drops or relaxes something only when the rules data says so.
- A3. The own-code question stays separate. It asks who wrote the code. The purpose asks what you will do with it.
- A4. A purpose is not a fact the tool checks. It is the user's word, and the page prints it.

### 0.1 The main finding

The rules data today holds, for each licence, one answer and a list of condition sentences. It holds no field that says when a condition starts. So a purpose can change an answer only where a sentence itself names an act (give, sell, host), names commercial use, or asks for source code.

The result is plain. **For permissive parts (MIT, ISC, BSD, Apache-2.0, 0BSD, Unlicense), every purpose gives the same answer.** Purposes differ only for GPL, AGPL, PolyForm-Noncommercial and Elastic parts. This repo and the ten S5 repos hold no such part that was read. For them, the new thing the user sees is the printed purpose, not a new verdict.

## 1. The purposes set

### 1.1 What the data gets

The rules file moves to rules version 9. Each condition gains two fields, and each licence gains one. A build may fill them **only** from the words of the stored condition sentence.

| Field | Values | Meaning |
| --- | --- | --- |
| condition `on` | `any`, or a list of `give`, `sell`, `host` | The condition starts on these acts. `any` when the sentence names no act. |
| condition `source` | `none`, `part`, `program` | The sentence asks for no source, the part's source, or the full program's source. |
| licence `forbids` | empty, `commercial`, `hosting-service` | What the forbidding sentence names. |

The complete list of non-default values. Every other condition is `on: any`, `source: none`.

| Licence | Stored sentence | Value |
| --- | --- | --- |
| GPL-2.0, GPL-3.0 | "If you give or sell the program, give its full source code under GPL-x." | `on: give, sell`; `source: program` |
| AGPL-3.0 | "Give the full source code under AGPL-3.0." | `source: program` |
| MPL-2.0 | "Make their source code available." | `source: part` |
| LGPL-3.0 | "Share the source code of your changes to this library." | `source: part` |
| PolyForm-Noncommercial-1.0.0 | "This licence forbids commercial use." | `forbids: commercial` |
| Elastic-2.0 | "This licence forbids hosting the software for others as a service." | `forbids: hosting-service` |

### 1.2 The seven purposes

The words in the second column are the exact words the user picks. The first column is an internal name and is never printed. The order is the order on screen.

| Name | Words the user picks | What the user really asks | Acts | Source kept private |
| --- | --- | --- | --- | --- |
| `open` | Use it in my own open source app. | May I build on this and publish my code? | change, give, sell, host | no |
| `closed` | Use it in my own app. I keep my code private. | May I build on this and not show my code? | change, give, sell, host | yes |
| `product` | Give away or sell a product that contains it. | May I ship this to other people? | change, give, sell | not stated |
| `host` | Run it as an online service for other people. | May others use this over a network? | change, host | not stated |
| `company` | Use it only inside my company. | May we use this and give it to no one outside? | change, run inside | not stated |
| `study` | Study it. I will not share or ship it. | May I read and try this to learn? | read, change | not stated |
| `adopt` | Check a repo that I may use or help with. | What would I take on if I depend on this? | change, give, sell, host | not stated |

The owner's two examples map so: "for my application" is `open` or `closed`. "For someone else's application" is `adopt`.

### 1.3 What decides each purpose

The rules data carries these kinds of thing: notices and licence text, say what you changed, no endorsement, source disclosure, network use, a commercial ban and a hosting ban.

| Purpose | Decides the answer | Does not bear on it |
| --- | --- | --- |
| `open` | Every condition. The commercial ban. The hosting ban. | Nothing that the data can show. Source can be shared, so it causes no conflict. |
| `closed` | Every condition. Both bans. Full-program source (a conflict). | Part-only source (MPL, LGPL) causes no conflict. It still binds. |
| `product` | Notices, changes, endorsement, GPL, AGPL, MPL and LGPL source, the commercial ban. | The hosting ban. |
| `host` | Notices, changes, endorsement, AGPL, MPL and LGPL source, both bans. | GPL's give or sell source sentence. |
| `company` | Notices, changes, endorsement, AGPL, MPL and LGPL source, the commercial ban. | GPL's give or sell source sentence. The hosting ban. |
| `study` | Every condition with `on: any`. | GPL's give or sell source sentence. The hosting ban. |
| `adopt` | Every condition. Both bans. | Nothing that the data can show. |

### 1.4 What the data cannot answer

No rules data is invented here. Each gap below is printed or left Unclear.

| Question | Missing data | Effect now |
| --- | --- | --- |
| Do notice conditions start when nobody gets a copy (`company`, `study`)? | An `on` value for notice conditions, cited from each licence text | They are listed. The page says the tool does not hold when they start. |
| What does PolyForm permit for non-commercial study? | The non-commercial grant and its conditions | `study` reads Unclear. |
| What does Elastic-2.0 permit when you do not host? | Its grant, its conditions and its text (the data holds no Elastic text) | Unclear. |
| Is a private app commercial? Is a free give-away commercial? | A definition per licence, and a question to the user | Treated as commercial, except `study`. |
| Do your code and a GPL part form one program? | Linking and combination rules | Not decided. The page says so. |
| May two licences be combined? | A compatibility table | Not checked. The existing limit line stays. |
| Patent grants | No patent field exists | Not answered for any purpose. |
| Trademarks, beyond the BSD endorsement sentence | No field | Not answered. |
| What must you sign to contribute (`adopt`)? | Contributor terms. The tool does not read them. | Not answered. The page says so. |
| Are company staff "people who use it over a network"? | A reading of AGPL section 13 | Treated as yes. |

## 2. The answer per purpose

### 2.1 One part

Input: the part's licence expression, its evidence reason, its NOTICE condition and the purpose. The function is pure. The steps run in this order.

1. **Evidence comes first.** A part that is Unclear because of what the tool read stays Unclear: no licence, unknown name, changed text, two licences that disagree. A purpose never repairs evidence.
2. **A part that was not read** keeps the worse of Unclear and its purpose answer. This is today's rule.
3. `UNLICENSED` reads Not allowed for every purpose.
4. **A ban.** `commercial` reads Not allowed for every purpose except `study`, where it reads Unclear. `hosting-service` reads Not allowed when the acts hold `host`, and Unclear when they do not.
5. **Binding conditions** are those with `on: any`, or with an `on` act that the purpose holds. The NOTICE condition is `on: any`.
6. **A conflict.** The purpose keeps source private and a binding condition has `source: program`. The part reads Not allowed.
7. Otherwise: Allowed with conditions when one or more conditions bind, else Allowed.
8. **OR** takes the branch with the best answer. **AND** takes the worst answer and joins the conditions. This is today's rule, applied after steps 3 to 7.

A purpose can turn Not allowed into Unclear. It can never turn Not allowed or Unclear into Allowed.

A conflict is not a ban. The licence does not forbid the use. It asks for something the user said they will not do. The words must say that:

> A licence asks you to share your source code. You picked: keep it private.
>
> The tool does not check whether this part and your code count as one program.

Today's sentence "A licence that the tool read forbids this use" stays for real bans only.

### 2.2 The repo verdict, the clear rate and open points

The formulas do not change. Only the part answers that feed them change.

- Verdict: the worst judged part, in the order Not allowed, Unclear, Allowed with conditions, Allowed. Development parts stay out. The own-code rule stays. An unread entry still caps a good total at Unclear.
- Condition list: the binding conditions of the judged parts, with no repeats.
- Clear rate: judged parts that read Allowed or Allowed with conditions, over judged parts.
- Open points: the same weights. A conflict uses the `forbidden` class and its weight of 5. Its "what would change the answer" line is: "Remove or replace this part, or share your source code as the licence asks."
- Pass mark and badge: the same rules, applied to the purpose answers.
- Baseline: points settle only between runs with the same purpose, rules version and own-code answer. The sentence becomes: "Points are not settled between these runs, because the rules, the purpose or the own-code answer changed."

### 2.3 Worked examples

All numbers below were computed on Dec 31, 2026. Today's answers come from the engine at the base commit. The purpose answers apply section 2.1 to those parts with a throwaway script that is not committed. So they are predictions for the build to reproduce, not product output. For the `adopt` rules, the script reproduced the recorded verdict, clear count, total and open points on all eleven real inputs.

**Example 1. This repo, own-code no.** 135 parts.

| Purpose | Verdict | Clear | Open points |
| --- | --- | --- | ---: |
| `open` | Unclear | 100 of 102 | 4 |
| `closed` | Unclear | 100 of 102 | 4 |

No difference. The two open parts are evidence faults: the `docs` bundled part (text not known) and `fast-uri` (licence file not known). Step 1 keeps them Unclear. The other parts are permissive. All seven purposes give this result.

**Example 2. S5 repo `packaging`.** Root `Apache-2.0 OR BSD-2-Clause`, plus one MIT part. Inputs are the recorded S5 rerun 3 answers, with the root judged.

| Purpose | Verdict | Clear | Open points |
| --- | --- | --- | ---: |
| `product` | Unclear | 2 of 2 | 0 |
| `study` | Unclear | 2 of 2 | 0 |

No difference. Both licence choices are permissive. The verdict is Unclear because indirect packages are not listed, and no purpose changes that.

**Example 3. All ten S5 repos.** For each of the seven purposes, no part answer differs from the recorded answer, and all ten totals stay Unclear. The clear and total counts are:

| Repo | Clear | Repo | Clear |
| --- | --- | --- | --- |
| chardet | 0 of 3 | node-tutorial | 0 of 9 |
| cli (httpie) | 2 of 9 | packaging | 2 of 2 |
| escape-string-regexp | 1 of 1 | requests | 1 of 7 |
| hasown | 1 of 2 | six | 2 of 2 |
| idna | 1 of 1 | underscore | 4 of 4 |

The examples that differ are **constructed part sets**, not real repos. Each is a small local project with a package file, a lock file and installed metadata that names a licence. The base engine read them (own-code yes). The S5 repos hold no readable part with these licences.

**Example 4. One GPL-3.0 package.**

| Purpose | Verdict | Clear | Open points | Why |
| --- | --- | --- | ---: | --- |
| `open` | Allowed with conditions (3 conditions) | 1 of 1 | 0 | You can share the source. |
| `closed` | Not allowed | 0 of 1 | 5 | Conflict: full source, and you keep yours private. |
| `host` | Allowed with conditions (2 conditions) | 1 of 1 | 0 | The source sentence starts on give or sell. You do neither. |

**Example 5. One AGPL-3.0 package.** `closed` reads Not allowed, 0 of 1. `host` reads Allowed with conditions, 1 of 1, with all 3 conditions. Unlike GPL, the network sentence binds a service.

**Example 6. One PolyForm-Noncommercial package.** `product` reads Not allowed, 0 of 1, 5 points. `study` reads Unclear, 0 of 1. The data holds the commercial ban and no permission for anything else.

**Example 7. One Elastic-2.0 package.** `host` reads Not allowed. `company` reads Unclear.

**Example 8. `MIT OR GPL-3.0`, `MPL-2.0`, `LGPL-3.0`.** All seven purposes read Allowed with conditions, 3 of 3. The OR takes MIT, so `closed` has no conflict. MPL and LGPL ask for the part's source only.

### 2.4 The licence card sentence

The fixed assumed use is retired. The card prints the chosen purpose in the picked words, directly beside the answer. One line states what the tool assumed.

> You picked: Use it in my own open source app.
>
> {assumption line}

| Purpose | Assumption line |
| --- | --- |
| `open` | The tool assumes that you change the code, give it, sell it or host it. You share your source code. |
| `closed` | The tool assumes that you change the code, give it, sell it or host it. You keep your source code private. |
| `product` | The tool assumes that you change the code, then give it or sell it. |
| `host` | The tool assumes that you change the code and run it for other people. You give no copy to them. |
| `company` | The tool assumes that only your company runs the code. No copy leaves the company. |
| `study` | The tool assumes that you read and try the code. You do not share it, sell it or host it. |
| `adopt` | The tool does not know your plan. It assumes that you change the code, give it, sell it or host it. |

"This is information, not legal advice." stays on every answer.

Every place that prints or holds the old sentence must change in a build:

- `src/collectors/licence-rules.json`: the `use` field.
- `src/collectors/licence.ts`: `licenceScreen`, and the `use` field of the licence record.
- `src/collectors/licence-summary.ts` and `licence-worked.ts`: the three summary depths.
- `src/cli.ts`: the fallback record when the reading fails.
- `src/play/campaign.ts`: the licence line.
- `SRS.md` FR-LIC-01, which requires one stated use. **This line conflicts with the ruling.** Amend it before any build. Proposed text: "The tool shall report, for the purpose the user picks, one of four answers: Allowed, Allowed with conditions, Not allowed, or Unclear."

## 3. Where the purpose is asked

**Screen.** Before the run holds the run's three intent questions, in this order:

1. "Why are you checking the licences?" A select with the seven choices. Id `purpose`.
2. "Did you write this code?" The existing question, unchanged.
3. Intent files. The existing list, unchanged.

The purpose is first because it frames the other two. One line under the select shows the assumption line of the current choice. No other new text appears. A select shows one line, so the screen stays short.

**Default: "Use it in my own open source app."** Reasons:

- The owner's first example was "Open Source check for my application".
- The owner's common case is his own repos and his own applications. This repo is open core (NFR-03).
- It gives the same answers as the old assumed use, on every input. The default changes no verdict.

The risk: it is the most open choice for copyleft. A person who keeps code private and does not change the select sees "Allowed with conditions" for a GPL part. The printed purpose beside the answer is the guard. Question 1 asks the owner.

**Run record.** The record stores `purpose`. It prints:

- in the run line on Report, as `Purpose: {picked words}`;
- in the saved report, as one new last `<dd data-field="purpose">` in `run-summary`, with the internal name in `data-value`;
- on the licence card, as in section 2.4.

The saved report still holds no licence answer (ruling on brief question 4).

**Run again** pre-fills the stored purpose and lets the user change it, like the other two questions. A fresh repo pick resets it to the default.

**Change without a new run.** The answer recomputes from the stored parts. It needs no new fetch, because the purpose changes no file that is read. The licence card gets one select, "Change purpose".

Two conditions:

- The record must hold the licence parts. Today the web history keeps only the answer, the score, one flag and a breakdown. The build must also store the parts. Parts hold names, paths, licence names and reasons, and no source code.
- The stored rules version must equal the current one.

When a condition fails, the control is not shown. The card says: "To check another purpose, run the tool again."

A change rewrites the licence answer, score and purpose of that one record. It rewrites no other record and earns no points. To keep this exact, the recompute must use the same function as a fresh run. A check must show that both give the same licence record.

## 4. Systemic prompts

### 4.1 The size of the problem

A self audit at the base commit, with `SRS.md` as intent, gave 821 items. 498 are not INDETERMINATE. Only FAIL and POTENTIAL items have a repair prompt today: 154 items, in 5 rules. One rule, `BUG-THROW-WITHOUT-HANDLER`, holds 129 of them. Quality and spaghetti items have no prompt. So one prompt per item means 154 prompts here.

### 4.2 Grouping key

The key is the **rule**. Items of one rule share the problem, the meaning and the kind of fix. A narrower key is **rule and file**.

Not used: the class (rules inside one class need different fixes) and the file alone (mixed problems invite a large rewrite).

A group holds only items that have a single prompt today. It holds no INDETERMINATE item and no disputed item. It holds at most 25 items, the same step as the work list. A larger group splits into numbered parts, in file then line order.

On the self audit: 154 items become 10 prompts by rule, or 33 groups by rule and file (the largest, 36 items, splits in two).

### 4.3 What a group prompt holds

| Part | Single | Group |
| --- | --- | --- |
| Rule and what it means | one item | once, at the top |
| Item list: number, finding ID, anchors, evidence, message | one | one block per item |
| Part number and count ("Part 2 of 6. 129 items in all.") | no | yes |
| Order of work | no | yes |
| A required result table | no | yes |
| Safety rules below | partly | all |

The wording, for each tool template:

```text
You will check {count} findings of one kind. Each finding is POTENTIAL. It can be wrong.
Do one finding at a time, in the order shown.
Read the code at the anchor before you change anything.
If the finding is wrong, do not change the code. Say why.
If you cannot decide, do not change the code. Say what is missing.
Change only the files that this list names.
Do not change behaviour that the finding does not name.
Do not use one blanket change for all findings.
Run the checks of the project after each file. Stop if a check fails.
If one fix changes another finding in this list, stop and say so.
At the end, give one line for each finding ID: fixed, not a problem, or not decided.
```

For intent items, the first lines say that the intent file and the check can each be wrong. The tool still only writes text. It runs no agent (Decision D5).

The prompt is built by the same writer as today (`src/adapters/meta-prompts.ts`), so the CLI and the page give the same text.

### 4.4 How the user picks

- On Report, an open class in the work list groups its items under the rule. Each rule heading has one button: "Make one prompt for these {n}".
- On Item, two buttons: "Make a prompt" (as today) and "Make a prompt for all {n} of this kind".
- On Prompt, a group choice adds one select: "All files" or "Only this file". A split group adds "Part {i} of {p}".
- The single prompt stays.

A group prompt judges nothing. It does not confirm its items.

## 5. Gamified actions

### 5.1 The list

The to-do list is one row of four steps for each **kind** of problem (rule). It is not one row for each item. With 498 decided items, a row for each item would be a second dense report.

| Step | Done when | Record |
| --- | --- | --- |
| Look | You opened one item of this kind. | `item-opened` event |
| Judge | You confirmed or disputed one item of this kind. | `judged` event (exists) |
| Make a prompt | You made a single or group prompt for this kind. | `prompt-made` event |
| Fix | A later comparable run proved one confirmed item resolved. | computed (exists) |

A kind with no repair prompt has no prompt step. The word is "opened", not "read". The tool can prove that a screen opened. It cannot prove that a person read it.

Other actions that the records support: make a group prompt (counts as Make a prompt), and clear a concept (exists). Copy, save, import and run again earn nothing, because they show no understanding.

### 5.2 Points

| Action | Points | Argument against the current table |
| --- | ---: | --- |
| First open of a kind, per repo | 1 | The same as one judgment, the smallest unit. Paid per kind, so clicking through items earns nothing more. |
| First prompt of a kind, per repo | 1 | A first step to act. A group prompt earns the same 1, so neither choice is pushed. |
| Judgment | 1 per item | Unchanged. |
| Resolved | 10, 6, 4 or 2 | Unchanged. Proven work stays the main reward. |
| Concept cleared | 20 | Unchanged. |
| INDETERMINATE item | 0 | R8 and FR-PLY-05 stand. |
| QUALITY item | 0 to open or prompt | FR-PLY-05 gives no points for an unconfirmed quality finding. Its row shows with no coin. |

The bound, on the self audit: 13 kinds can earn an open point, and 5 of them have prompts. So the new actions add at most 18 points in that repo. One confirmed and proven spaghetti fix gives 11. Looking cannot outrun fixing by much, and it cannot be farmed.

No random bonus, no streak, no timer. Events are append only, so the same events give the same points. The weights version becomes `2`. Old records hold no new events, so their points do not change.

**This needs an owner amendment.** Rule R17 of `docs/GAMIFIED-DESIGN.md` says that to read a card adds 0 points. The new open point changes that rule.

### 5.3 On the Report, without density

The owner has twice stopped a walk over a dense report. So the Report gains at most one visible line and one closed toggle, both inside the score card:

- Line: "Next: look at Item {n}." (or judge, or make a prompt for).
- Toggle, closed: "Your list: {done} of {all} steps done." It holds one row per kind with four marks, first 3 rows then "Show {n} more".

The next step is chosen by a fixed rule: campaign order, then the first step not done.

**Shows:** the next line, the step counts, the points.
**Quiet record:** each event, its time, and the points ledger. Status may list totals by action. No new banner and no pop-up.

## 6. Surfaces and the reporting scheme

Standards for any later report:

1. Ask the purpose. Print it beside the answer.
2. Group repeated problems by rule. Keep the single action.
3. Reward looking and acting once per kind. Reward proven fixes most.
4. Show one next step. Keep the rest closed or quiet.

| Surface | This design | To match later | Cost |
| --- | --- | --- | --- |
| Engine (shared) | Purpose function, rules 9, licence schema 1.3, a new tool version | Needed by every surface | Medium. The rules data, one pure function, score, summaries, baseline and their checks. |
| Web page | Applies now: sections 3, 4.4 and 5.3 | | Medium. Before, Report, Item and Prompt screens, history fields, worker messages. |
| Points engine (`src/play/`) | Two new events | Shared by web, CLI and dashboard | Small in code. It needs the R17 amendment. The redesign brief barred web lanes from this folder, so the build brief must allow it. |
| CLI | Nothing yet | `--purpose <name>`, default `open`; the purpose in the run record; group prompt files; events for open and prompt | Small to medium. The CLI cannot prompt the user to pick, so the printed default matters. |
| Dashboard | Nothing yet. It shows no licence answer today. | Group button and to-do list; a purpose control only if it ever shows licences | Medium. New pages and event writes. |

Web only by nature: the select beside the answer, the closed toggles, the recompute control and the phone layout. Everything else is data or text that any surface can print.

## 7. What does not change

**Old records.** A stored run with no purpose is read as **legacy**, not as a purpose the user picked. It computes with: change, give, sell, host, and source not stated. That is the old use, and the same as `adopt`. It gives the same verdict as before. The page labels it:

> Purpose: not asked. This run used the old use: change the code, then give it, sell it, or host it for others.

The old stored text is shown as it was. "Run again" on a legacy record pre-fills the default purpose. A baseline with no purpose settles points with `open` or `adopt` runs only, because those two compute the same answers.

**The earned claim.** "The licence check passed a test on ten repos, read without installed packages." The test used the old use. So the claim covers the legacy reading, `open` and `adopt`, which compute exactly as that use does. It does **not** cover `closed`, `product`, `host`, `company` or `study`. Section 2.3 shows the same answers on those ten repos, but no one hand-labelled them for these purposes, and they hold no licence that would differ. For the five uncovered purposes, the card adds under the claim:

> That test did not check the purpose you picked.

A build must show that `open` and `adopt` reproduce the S5 results part for part before the claim stays.

**Also unchanged:** the reading of files, text matching, the four answer words, the weights, the pass mark, the two coverage sentences, the limit lines, the network and token rules, and the exit codes.

**Checks a build must pass.**

1. Legacy, `open` and `adopt` give the base results: 119 parity cases, the ten S5 repos, self licence 135 parts.
2. The constructed sets of examples 4 to 8 give the verdicts in section 2.3.
3. For every licence in the rules and every purpose, no Not allowed or Unclear turns into Allowed.
4. A recompute equals a fresh run for the same purpose.
5. Each new user sentence has 25 words or fewer (NFR-05).

## 8. Settled from the record

| Question | Settled | By |
| --- | --- | --- |
| Is purpose part of the own-code question? | No. Two questions. | His examples name whose app. The own-code question names who wrote the code. Those differ. |
| Does Run again keep the purpose? | Yes, pre-filled and changeable. | The nav fix he had built for the other questions. |
| Do new answers need a fetch? | No. | A purpose changes no file that is read. |
| May a purpose make an answer easier without data? | No. | "No claim the evidence does not carry." |
| Do group prompts replace single prompts? | No. | His words: a per-problem prompt stays available. |

## 9. Open questions for the owner

All ten were ruled by the owner on Dec 31, 2026. This section stays as the record. The owner ran an intentions check on these defaults before ruling, and confirmed them against his stated intentions.

1. Which purpose is picked at first? Default: "Use it in my own open source app."
   **Ruled Dec 31, 2026:** the default stands. The first-picked purpose is "Use it in my own open source app."
2. For private code with a GPL or AGPL part, is the answer Not allowed? Default: yes, with the conflict words of section 2.1.
   **Ruled Dec 31, 2026:** the default stands. The answer is Not allowed, with the conflict words of section 2.1.
3. Should a later lane add act values for notice conditions, read and cited from each licence text? Default: not in the first build.
   **Ruled Dec 31, 2026:** the default stands. Act values for notice conditions are not in the first build.
4. Should a later lane add the PolyForm and Elastic permissions, so that study reads better than Unclear? Default: no.
   **Ruled Dec 31, 2026:** the default stands. The PolyForm and Elastic permissions are not added.
5. For staff who use an AGPL part over the company network, do the source conditions bind? Default: yes.
   **Ruled Dec 31, 2026:** the default stands. The source conditions bind.
6. Does the claim sentence stay on the card for the five uncovered purposes, with the added sentence? Default: yes.
   **Ruled Dec 31, 2026:** the default stands. The claim sentence stays, with the added sentence of section 7.
7. May opening and prompting earn points, amending rule R17? Default: yes, once per kind per repo.
   **Ruled Dec 31, 2026:** the default stands. Opening and prompting may earn points, once per kind per repo. This amends rule R17. Its text in `docs/GAMIFIED-DESIGN.md` is not yet changed.
8. Is opening an item enough, with no "I read it" button? Default: yes, and the page says "opened".
   **Ruled Dec 31, 2026:** the default stands. Opening an item is enough, and the page says "opened".
9. Should quality and spaghetti items also get prompts, so that groups cover them? Default: no, a separate lane.
   **Ruled Dec 31, 2026:** the default stands. Quality and spaghetti items gain no prompts here. That work is a separate lane.
10. May FR-LIC-01 be amended with the text in section 2.4 before the build? Default: yes.
   **Ruled Dec 31, 2026:** the default stands. FR-LIC-01 is amended with the text of section 2.4, before the build.
