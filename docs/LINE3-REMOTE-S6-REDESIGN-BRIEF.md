# Line 3 remote S6 redesign brief

Status: design only. No code changed. Date: Dec 31, 2026. Base: `codex/line3-remote-s6-screens` at `8a56b63f0853620c3e87bac6e510d6c83975ad03`. The builder is a later Antigravity lane. The owner judges the result.

## 0. Read this first

The owner's ruling, in substance:

- Fix the formatting before more browser or form factor tests. The basics are proven.
- The report is dense and hard to read. An AI agent must also read it well.
- The page must look warmer and friendlier, with graphics of game quality, and stay useful. The value is in the reports and prompts as much as in the screens.
- Gamification must be visible: points, progress, and a game played across runs.
- Redesign Choice B (Dec 31, 2026): run points, repo total, change since the last run, and the pass badge.

Words in this brief: **must** is a check. **Default** is what to build if the builder has no better way. **Builder's choice** is marked; any other rule is not open.

Source files: `docs/LINE3-REMOTE-S6-PROOF.md`, `docs/GAMIFIED-DESIGN.md`, `docs/REPORT-DESIGN.md`, and sections R4 and R7 of `docs/LINE3-REMOTE-DESIGN.md`. The last file is not on the base branch. Read it with `git show origin/main:docs/LINE3-REMOTE-DESIGN.md`.

## 1. What the page looks like today

The page was built from the base with a clean build. It ran in headless Chrome with a stubbed GitHub that served 82 files of this repo. No real GitHub request was made. No real phone, Firefox or Safari was used.

| Viewed | Width x height |
| --- | --- |
| All 11 screens: Grant, Repo, Commit, Before the run, Running, Report, Item, Show, Prompt, Status, Import | 1280 x 800 |
| Report, Running, Before the run | 390 x 844 |
| Empty and error states: no repo, no markdown, stopped, bad item number, no history, Report before a run | 1280 x 800 |
| Grant in dark colours | 1280 x 800 |
| The report frame and its gap table, opened alone | 1100 x 800 and 340 x 590 |

Measured facts that drive this brief:

| Fact | Number |
| --- | --- |
| Report page height, desktop | 47,333 px (59 screens) |
| Report page height, phone width | 55,008 px (65 screens) |
| Licence box: separate paragraphs, all the same style | 1,154 |
| Distance from the top to Save report, desktop | 46,699 px |
| Height of the report inside its frame, desktop | about 1,100,000 px |
| Pseudocode share of that height | about 600,000 px |
| Gap table width at a 340 px viewport | 1,235 px |
| Screen content starts, desktop, below header, links and buttons | about 310 px |
| Grant token field, desktop | below the first screen |

Also seen:

- Every screen looks the same: one tint, one blue, equal buttons. No button reads as the main one.
- Item and Status are long runs of plain lines with no grouping.
- Before a run, Report shows two empty boxes, a Save report button and an empty frame.
- The licence sentences that limit the answer sit at the very end of the licence box.
- There is no progress, no points and no badge that a person can see. Points show only as the text `Points: 0.` on Status.

## 2. Scope

### Files the build may change

- `src/web/page.html`
- `src/web/style.css` (add below the existing rules; do not edit the Simple.css block)
- `src/web/start.ts`
- `src/web/probe-worker.ts` (page messages only)
- new files under `src/web/` for page code, checks and screenshots
- one new proof file under `docs/`

`src/web/` code may import from `src/play/`. It must not edit `src/play/`.

### Fixed list: must not change

- No screen's function, order or control set.
- These words: the licence claim sentence, the two R4 coverage sentences, the fence sentence, the INDETERMINATE explanation, the bound and error sentences named in the S6 proof, and the Status history sentences.
- No file input anywhere. No local folder pick. The token stays in memory only.
- The engine, its records and its scoring. This includes `src/render/report.ts` and the `report.html` the engine writes.
- The dashboard (`src/dashboard/`).
- The Content Security Policy in `page.html`. No new network call.

### A limit set by that policy

`default-src 'none'` blocks every image load, including `data:` images in CSS. All graphics must be **inline SVG elements** or **CSS shapes and gradients**. No image files, web fonts or icon fonts. Do not use `assets/`.

### Ids the current checks use

Keep these ids and their jobs: `token`, `grant`, `repos`, `load`, `commit`, `before-screen`, `intents`, `no-intent`, `select-all`, `deselect-all`, `run`, `report-screen`, `licence`, `intent-reason`, `again`, `save-history`, `clear-history`, `history`, `status`, and the `href="#...-screen"` links.

### One ruled fix (question 7, Dec 31, 2026)

This is the only item of section 11 in the build scope.

- Today: `If you wrote it, Answer Yes if you wrote this code. to the command.`
- Must read: `Answer Yes if you wrote this code.`
- Cause: the engine writes `If you wrote it, add --own-code yes to the command.` (`src/collectors/licence.ts`). The host replaces only `add --own-code yes` inside it.
- Change the host sentence code, not the engine: in `write()` of `src/remote-file-layer.ts`, replace the whole engine sentence with the host sentence before the shorter replacement runs.
- In `src/web/remote-parity.mjs`, map `Answer Yes if you wrote this code.` back to the whole engine sentence. Without this, parity shows a difference.
- These two files join the list of files the build may change, for this fix only.
- This line is the one exception to the text check of 4.2, block 1.

## 3. Feel

| Quality | In practice on this page | It rules out |
| --- | --- | --- |
| Warm | Warm paper background, rounded cards, amber used for things the user earned, and sentences that speak to "you". | Cold grey on grey, and red used for anything that is only unknown. |
| Friendly | Each screen opens with one clear heading, one main message and one obvious next button. | Walls of equal paragraphs and rows of equal buttons. |
| Game-like | Points, a progress bar and a badge slot are drawn graphics with numbers, and they change after real work. | Mascots, streaks, timers, confetti, sounds, ranks against other people, and any number the run did not produce. |
| Professional | Aligned grid, one type scale, one icon style, and file paths and numbers set so they can be compared. | Gradients as decoration, mixed icon styles, emoji as icons, and motion that repeats. |
| Honest | Not proven, not read and not decided look different from passed, in shape and in words. | Green ticks, stars or reward colour on any INDETERMINATE, Unclear or unread thing. |

## 4. Readability rules

### 4.1 Rules for all screens

1. Heading levels: `h1` is the product name only. `h2` is the screen name. `h3` is a block in a screen. `h4` is a group in a block. Do not skip a level.
2. Type sizes: body 1rem; small text 0.875rem (labels and sources only); `h2` 1.6rem; `h3` 1.25rem; `h4` 1rem bold; one large number style at 2.5rem for points and rates. Line height 1.5 for text, 1.1 for large numbers.
3. Spacing: use only `--space-1` to `--space-5` (0.25, 0.5, 1, 1.5, 2rem). Inside a card: `--space-3`. Between cards: `--space-4`. Between a heading and its text: `--space-2`.
4. Line length: prose blocks have `max-width: 65ch`. The main column is at most 52rem. The Report may use up to 68rem.
5. One paragraph holds one idea. Lines that belong together (a source, a reason, a next step for one part) sit in one card with no gap larger than `--space-2`.
6. A list longer than 5 entries shows the first 3, then a native `<details>` with a summary `Show {n} more`. Nothing is removed from the page.
7. Paths, hashes, rule IDs and item numbers use the existing mono font. Paths wrap with `overflow-wrap: anywhere`.
8. The header is one row, at most 72px high at desktop width. The product name is 1.25rem. The sentence `The checks run in your browser.` stays.
9. Desktop: the four links and the two buttons `Choose a repo` and `Change token` share one bar. Their document order does not change. The current screen's link has `aria-current="page"` and a filled style.
10. At 1280 x 800, the screen heading is within the top 180px.
11. `#status` is a notice bar with a 4px left edge and an icon. When empty it takes no space. `message()` sets `data-kind="error"` for errors and `data-kind="info"` for other text.
12. Each screen has one **primary** button (filled). Every other button is **secondary** (outlined, accent text). `Clear history` and `Dispute` are **danger** buttons (outlined red).

### 4.2 Report rules

The Report holds four blocks in this document order. This keeps the R7 order: licence answer with its sentences, coverage, then the report. Existing elements keep their document order (`#licence`, `#intent-reason`, `#families-report`, `#save`, `#report`). New blocks may be inserted between them as below.

```text
h2  Report
[1] Licence card      #licence
[2] Score card        #score      (new)
    intent notice     #intent-reason
    family chips      #families-report
[3] What needs work   #worklist   (new)
[4] Full report       #save, then #report
```

At 1000px width and more, the licence card and the score card sit side by side: licence left (about 60%), score right. The intent notice, the family chips, block 3 and block 4 span the full width below them. Below 1000px all of it is one column in document order. Document order does not change with width.

Each block is a `<section>` or `<article>` with `data-block` equal to `licence`, `score`, `worklist` or `record`, and one `h3`: `Licence`, `Your score`, `What needs work`, `Full report`.

**First screen.** At 1280 x 800, with no scroll, the user sees: the licence answer, the claim sentence, both coverage sentences, and at least the top of the score card. At 390 x 844 the user sees the answer and both coverage sentences. There, the score card starts within 3 screens.

**Block 1, licence card.** Build it from the same lines the page reads today. Do not write new licence words and do not drop a line. In order:

1. The claim sentence, small.
2. The answer (`Unclear.` and so on) at 2.5rem, with a shape: tick circle for Allowed, tick with a list mark for Allowed with conditions, cross octagon for Not allowed, question mark in a dashed circle for Unclear.
3. The use assumption, the reason, the source, and `This is information, not legal advice.`
4. The two coverage sentences, in a bordered note with an "i" icon. Always visible.
5. The own-code lines.
6. `h4` `What needs your eye`: one card for each concern (name and version as the title; Why, Source, What would change the answer and Points as a `<dl>`). Forbidden entries come first, as the engine orders them. Apply rule 4.1.6.
7. `h4` `All parts`: a closed `<details>` with the part blocks, grouped under Not allowed, Unclear, Allowed with conditions, Allowed. Inside a group, keep the engine order.
8. `h4` `Limits of this check`: a closed `<details>` with the remaining lines.

The clear rate, pass mark, badge lines, `Open points` and the points rows are part of the engine's lines. Put them at the top of item 6 under `h4` `Licence score`.

Check: every paragraph text that `#licence` holds at the base is still in `#licence.textContent` after the redesign, for the same input. With every `<details>` closed, `#licence` is at most 1,600px high at 1280px width for the test repo.

**Block 2, score card.** See section 7.

**Block 3, what needs work.** Counts from the findings the page already holds (`current.sarif`). One row for each class in this fixed order: INTENT GAP, POTENTIAL BUG, SPAGHETTI CODE, QUALITY. Each row shows: an icon, the class name, `{n} decided`, `{m} not decided`. INDETERMINATE items count only as "not decided", in a neutral dashed chip. Below the rows: `Open Item to judge one.` Do not add buttons or item links. Builder's choice: also list the first 5 decided items as text, each as `Item {number}. {rule}. {file}`, in the order of the findings file.

**Block 4, full report.** `Save report` first, then the frame inside a closed `<details>` with the summary `Open the full report`.

Inside the frame, the page may change only the copy it shows and saves (`srcdoc`), as it already does for the licence section:

- Add one `<style>` with the palette of section 5.
- Wrap each engine section (`gap-table`, `quality-findings`, `potential-bug-findings`, `spaghetti-code-findings`, `pseudocode`) in a closed `<details>`. The summary is the engine heading plus its entry count.
- Each finding is a bordered card. Its title is bold. Class, anchors and evidence are compact lines. The four layers are visible; quoted source is in a mono box.
- Gap table below 720px: each row becomes a card (`display: block` on rows and cells), with the column name before each cell from CSS `::before`. No horizontal scroll at 340px.
- Keep every engine `id`, every finding ID, every word and every order.
- Use no script and no `#fragment` links. The frame stays `sandbox=""`.

Frame height: 70vh desktop, 80vh phone.

### 4.3 The same report for an AI agent

- The saved file gets one new first section, `<section id="run-summary">`, holding one `<dl>`. Each `<dd>` has a `data-field` attribute and the raw value in `data-value`. Fields, in this fixed order: `repo`, `commit`, `run-date`, `tool-version`, `intent-files`, `files-read`, `intent-fail-decided`, `intent-fail-not-decided`, `potential-bug-decided`, `potential-bug-not-decided`, `spaghetti-decided`, `spaghetti-not-decided`, `quality-decided`, `quality-not-decided`.
- A field with no value reads `NOT RESOLVED`.
- The summary holds no points, no badge, no history and no token. Those belong to this browser, not to the repo.
- The order of sections and findings is the engine's order. Two runs on the same input give the same order.
- On the screen, every number in the score card and work list also has `data-field` and `data-value`. No fact is shown by colour or picture alone.

## 5. Visual system

Base: the Simple.css rules and the dashboard additions that `src/web/style.css` carries. **Keep:** the system font stacks, `--accent`, `--text`, `--text-light`, `--border`, `--danger`, the focus outlines, the 2.75rem control size, and light and dark by `prefers-color-scheme`. **Extend:** the tokens below, cards, chips, bars, icons and the badge.

### 5.1 Palette

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#212121` | Dashboard value, kept. Inputs. |
| `--paper` | `#fffaf0` | `#212121` | Page background (warm). |
| `--card` | `#ffffff` | `#2b2b2b` | Cards. |
| `--accent-bg` | `#f5f7ff` | `#2b2b2b` | Dashboard value, kept. Information notes. |
| `--accent` | `#0d47a1` | `#ffb300` | Dashboard values. Links and primary buttons. |
| `--text` / `--text-light` | `#212121` / `#585858` | `#dcdcdc` / `#ababab` | Dashboard values. |
| `--reward-bg` | `#fff3c4` | `#3a3220` | Score card and badge panel. |
| `--reward-ink` | `#7a4b00` | `#ffe099` | Points numbers and badge text. |
| `--reward-line` | `#b26a00` | `#ffe099` | Bar fill and badge outline. Graphics only, never text. |
| `--pass` | `#176b36` | `#7fd69a` | Resolved and passed. From the report's `.pass`. |
| `--danger` | `#a4161a` | `#ff9a9a` | Dashboard values. Fail and not allowed. |
| `--unsure` | `#585858` | `#ababab` | Not decided. Always with a dashed border and a question mark. |

Computed contrast: every text pair above is at least 4.5:1 on `--paper`, `--card` and `--reward-bg` (lowest light pair 5.8:1 or more). `--reward-line` is 3.8:1 or more against light backgrounds, which meets 3:1 for graphics. The builder must recheck any pair it adds.

### 5.2 Parts

- **Card:** `--card`, 1px `--border`, radius 12px, padding `--space-3`. A card may have a 4px top edge in one role colour.
- **Button:** radius 8px, at least 2.75rem high. Primary filled, secondary outlined, danger outlined in `--danger`. Disabled keeps the dashboard disabled style.
- **Chip:** pill shape, small text, 1px border, icon plus word. Used for class, verdict and family names.
- **Stat tile:** large number, small label under it, in a grid of equal tiles.
- **Progress bar:** 12px high, rounded, filled with `--reward-line` or `--pass`, with a 1px `--border` outline. The numbers are always written beside it. Use `<progress>` or `role="img"` with an `aria-label` that says the same numbers.
- **Icons:** one inline SVG set, 20px, 2px stroke, `currentColor`, `aria-hidden="true"`. Needed: key, repo, branch, checklist, run, report, item, number, prompt, status, history, coin (points), shield (badge), tick, cross, question, info.
- **Motion:** default, one bar or number fill of at most 300ms, only under `prefers-reduced-motion: no-preference`. Builder's choice to leave it out. Nothing loops.

## 6. Screens, in order

In each: **Layout**, **Main** (the one message or action), **Game**, **Empty and error**. Words named as fixed do not change.

| # | Screen | Layout | Main | Game | Empty and error look |
| --- | --- | --- | --- | --- | --- |
| 1 | Grant | Desktop: two cards side by side. Left: the claim sentences as a short icon list (where code goes, account, AI model, token). Right: token steps, link, field, both buttons. Reading order is unchanged. | Primary `Use token`. `Public repo, no token` is secondary. The token field is on the first screen at 1280 x 800. | None. | Fence failure and 401 sentences show in the `#status` error bar above the cards. Controls stay disabled until the fence passes. |
| 2 | Repo | One card, at most 40rem, with the list, then `owner/name`. | Primary `Continue`. | If this browser has history for the chosen repo, nothing is added here; the score shows on Report. | `This token shows no repo.` in a dashed card with a repo icon. Host errors in the error bar. |
| 3 | Commit | Repo name as a card title with the repo icon, then branch and hash. | Primary `Continue`. | None. | `This repo has no commit.` in the error bar. |
| 4 | Before the run | Three stat tiles: files, bytes, requests (the `#cost` sentence stays as the accessible text). Then commit line. Then the intent list in its fieldset, with `Select all` and `Deselect all` as small secondary buttons on one row. Then the code author question. | Primary `Run`, at least 12rem wide. | One line under Run: `This run can add to your score.` | `No markdown file was found. You can run without one.` and `You can run without an intent file.` in an info note. Bound sentences in the error bar. |
| 5 | Running | A centred card: three steps drawn as circles (Fetch, Check, Report), the current one filled. A progress bar for fetched files. `Keep this page open until the run ends.` | The `#progress` sentence in large text. `Stop` is secondary. | The step track is the game element. It shows only real stages. No fake percent after the fetch: the bar is replaced by the step track. | After Stop, `The run stopped. Nothing was saved. Your repo was not changed.` in an info bar on Before the run. |
| 6 | Report | Section 4.2. | The licence answer, then the score. | Section 7, in full. | Before a run: hide `#licence`, `#families-report`, the new blocks, `Save report` and the frame. Show a dashed card with a report icon and `Run the tool to start.` |
| 7 | Item | Card header: `Item {n}`, rule chip, location. Then the source line in a mono box (it stays first). Then the finding sentences as short groups: what was seen, how sure, why, question to ask. Resource as a link-style block, not opened by the page. Then family chip, reason box, call buttons, `Make a prompt`, and the number link. | Primary `Confirm`. `Dispute` danger, `Defer` and `Note` secondary. When the item is not decided, `Note` is primary. | A small coin line above the call buttons: `Confirm or Dispute adds 1 point.` Show it only for items that can give points. Show `This item gives no points.` for the others. | No items: the current `No items yet. Run the tool to start.` in a dashed card on Show. A not decided item has a dashed card border and the INDETERMINATE explanation. |
| 8 | Show | One small card: number field and button on one row. | Primary `Show`. | None. | `Give a valid item number.` in an error note next to the field, with a cross icon. |
| 9 | Prompt | Tool list and `Make the prompt file` on one row. Below, the prompt in a mono box, at least 20rem high, with `Copy` and `Save prompt` under it. | Before making: `Make the prompt file` is primary. After: `Copy` is primary. | None. | `This item has no repair prompt.` shows in the box. |
| 10 | Status | The fixed history sentences in an info note. Then one card with the run count, intent alignment with a bar (PASS against FAIL only), the undecided sentence, points and mode. All lines from `#history-status` stay. | The intent alignment number. | Points tile with a coin icon, the same total as the Report. | Before a run: `No history yet. Run the tool to start.` in a dashed card. |
| 11 | Import | A card with the comparison sentence. Then the three buttons. | Primary `Run again`. `Save history` secondary, `Clear history` danger. | The change bar of section 7.3 above the sentence, when the runs compare. | `No history yet. Run the tool to start.` in a dashed card. A `Gap:` sentence shows in a dashed `--unsure` note, never as progress. |

## 7. The game layer

All numbers come from `compute()` and `metrics()` in `src/play/progress.ts`, and from `licence.json` of the run. No new rule, weight or formula. Points stay deterministic. Bonus points are a named open question for the accounts stage and are not part of this build.

Score card layout: a `--reward-bg` panel with four tiles. Desktop: one row. Phone: two by two.

### 7.1 How to compute totals

The stored rows are each made as run number 1. Passing them to `compute()` as they are gives wrong totals. In one test, a stream with one confirmed and fixed finding gave 31 points when numbered in order, and 1 point with the stored numbers.

The builder must:

1. Make one event list from the history rows in order: for each row, its `run` event, then its `judgments`.
2. Give every event a new `seq`: 1, 2, 3 and so on.
3. Set each judgment's `runSeq` to the new `seq` of its own row's run.
4. Do this on copies. Do not rewrite stored records.
5. Call `compute()` in the worker on the copy. This needs one new page message.

- **Repo total** = `compute(all).points`.
- **This run** = repo total minus `compute(all events before the newest run event).points`. It therefore holds resolved and concept points that this run proved, and judgment points made on this run.

Compute again after each call on Item, after each run and after `Clear history`.

### 7.2 The four elements

| Element | Words (exact) | Visual |
| --- | --- | --- |
| This run | `This run: {n} points.` (`1 point` for one) | Large number, coin icon. When 0, add `Confirm or dispute a decided item to earn a point.` |
| Repo total | `This repo: {n} points.` then `This total lives in this browser.` | Large number, stack of coins icon. |
| Change | See 7.3. | Bar and counts. |
| Badge | See 7.4. | Shield. |

If history cannot be read or saved, show `History is not available. This score covers this run only.` Do not show a repo total.

### 7.3 Change since the last run

Source: the last entry of `compute(all).health` for resolved and new, and `metrics()` for open. It counts decided SPAGHETTI CODE and POTENTIAL BUG items only (rules R15 and R16).

- One run: `A second run is needed.` with an empty outlined bar.
- Comparable: `Code problems since the last run: {r} resolved, {o} open, {n} new.` A bar filled with `--pass` to `r / (r + o)`. New items are a separate chip. When `r + o` is 0, show no bar.
- Not comparable: `Gap: {reason}` in a dashed note. No bar and no number.

The Import sentence counts all classes, so its numbers can differ. The label `Code problems` marks the difference.

Expect the gap often. In the test, two runs of the same files gave `Gap: The tool cannot tell for one or more earlier items.` The gap state must look calm and finished, not broken.

### 7.4 Badge

Source: `score` in `licence.json`. The worker already returns that file. Keep `answer` and `score` with the history row in a new page field, so a stored run can show it. Rows with no field show no badge slot.

| State | Words (the engine's sentences) | Visual |
| --- | --- | --- |
| Passed | `This report passes and has badge level {L} of 3.` then `The badge does not change the answer. The answer is still {answer}.` | Filled shield in `--reward-line`, with `L` of 3 pips. Both sentences sit under it, always. |
| Not passed | `This report does not pass. {n} more clear parts would pass.` | Dashed empty shield. A bar of clear parts with a mark at the pass mark. |
| Incomplete | `The tool could not read everything. This rate covers only the listed parts, and no badge is given.` | Dashed empty shield. No bar toward a badge. |
| A part is Not allowed | `This report does not pass, because a part reads Not allowed.` | Dashed shield with a cross. |
| No part | `There is no part to judge, so there is no rate.` | No shield. |

Also show the clear rate line with its fixed warning: `This is a clear rate, not an accuracy rate. It does not say how often the tool is right.`

On this web host, installed packages are not read, so many repos will show the Incomplete or Not passed state. That is correct. Do not make those states look like a reward or a fault of the user.

### 7.5 Two kinds of points

Licence `Open points` count work left in licence parts. Game points count work done. Never add them. The score card shows game points only. Licence points stay in the licence card under `Licence score`.

### 7.6 A conflict in the record

`docs/REPORT-DESIGN.md` says points stay a quiet tally and the concerns list has no art. `docs/SCOPING-DEC28.md` says there are no badge pictures. `docs/GAMIFIED-DESIGN.md` says metrics are the main reward. Choice B is a later owner ruling and makes points and the pass badge visible on this web page. It does not change the CLI, the dashboard or any scoring rule. The concerns list still gets no reward art. Open question 1 asks the owner to confirm this.

## 8. Phone width (at most 720px)

The screens, order, words, engine, records and claims do not change.

- One column. Side by side cards stack in document order. On Report the score card follows the licence card.
- Header: name and sentence in at most 72px. Links wrap in one row. `Choose a repo` and `Change token` share one row, half width each.
- All other buttons are full width. Controls are at least 2.75rem high.
- Score tiles are two by two. Stat tiles on Before the run are three in a row with small labels; stack them below 340px.
- Lists and `<details>` follow rule 4.1.6. Summaries are at least 2.75rem high.
- Long paths and code wrap inside their own box.
- The frame scrolls inside the page, 80vh. The gap table is stacked cards.
- Check: at 390px and 340px, `document.documentElement.scrollWidth` is not more than the viewport width, on every screen and inside the frame.
- Check: at 390 x 844, `Run`, `Stop` and the progress sentence are reachable as follows: `Stop` and the sentence on the first screen; `Run` within two screens for a repo with 4 markdown files.

## 9. Plain English and access

- New text follows ASD-STE100: short sentences, one action each, simple words. Use the exact words in this brief. Any other new text must be listed in the proof file.
- Text contrast at least 4.5:1; graphics and focus 3:1.
- Keep the dashboard focus outlines on every control, including `summary`.
- Icons are hidden from screen readers. The words beside them carry the meaning.
- Never use colour alone. Each state has a shape and a word.
- `forced-colors` mode keeps borders, bar outlines and shield outlines visible.
- Keep `role="status"` on `#status`. A change of score does not move focus.

## 10. How the build lane proves it

1. Clean build, then the suite with the method in the base: delete `dist`, build, run every `*checks.js` except `dist/checkers/absence-checks.js`, `evidence-checks.js` and `intent-checks.js`. Expected at the base: 351 tests, 350 pass, 0 fail, 1 skipped.
2. `npm run build:web`, then `node src/web/screens.checks.mjs dist/web`. All 7 checks pass. The check file is **not** edited.
3. Recorded parity: 119 cases, 0 differences. Self licence with own-code no: Unclear, 135 parts, tool 0.38.0, schema 1.2, rules 8.
4. New checks, in a new file, each shown to fail on the base and pass on the change where the base can run it:
   - the licence text is complete (4.2, block 1);
   - no horizontal scroll at 390px and 340px;
   - the first screen rule of 4.2;
   - totals with two runs, one confirmed and fixed finding, equal a hand count;
   - a gap shows no number;
   - no badge when the run is incomplete or not passed;
   - `run-summary` fields are present and in order;
   - no token in any storage, in the saved report or in the history file.
5. Screenshot pairs, before and after: each of the 11 screens at 1280 x 800, and Report, Running and Before the run at 390 x 844. "Before" comes from the base commit. Both sides use the same stubbed repo and the same script. Capture the first screen, and for Report also the full page. Include one dark pair of the Report.
6. Builder's choice: where the pictures live. Default: `docs/s6-redesign-shots/`, PNG, so the owner can judge from the branch. Do not commit `runs/`, `*.db` or `.env`.
7. What stays INDETERMINATE until the owner walks it: real Chrome, Firefox, Safari and phone results, and whether the page feels warm and game-like.
8. The ruled fix of section 2: with the code author answer `Not sure`, `#licence` holds `Answer Yes if you wrote this code.` and does not hold `If you wrote it, Answer`. The check fails on the base. Add a before and after screenshot of that line on Report.

## 11. Seen, but outside this redesign

Report these to the owner. Do not fix them in this build unless ruled.

- The licence line reads `If you wrote it, Answer Yes if you wrote this code. to the command.` The host replaces one phrase inside a longer sentence.
- `1 runs in this browser.`
- The intent notice shows when any statement is INDETERMINATE, also for this repo, which has the requirement IDs.
- After a repo is picked again, the Report link opens an empty screen although history holds a run.
- The saved report holds no licence answer. The page replaces that section with the claim and coverage sentences.
- Two runs of the same files can give a gap (7.3).

## 12. Open questions for the owner

All ruled by the owner on Dec 31, 2026. This section stays as the record.

1. Confirm that Choice B overrides "quiet tally" and "no badge pictures" for this web page only. Default: yes.
   **Ruled Dec 31, 2026:** default stands. The CLI, the dashboard and the scoring rules are unchanged.
2. May the page use native `<details>` toggles, given that control sets must not change? Default: yes.
   **Ruled Dec 31, 2026:** default stands. Native toggles may be used.
3. Status shows newest-run points today; may it show the same repo total as the Report? Default: yes.
   **Ruled Dec 31, 2026:** default stands. Status shows the same repo total as the Report.
4. Should the saved report also hold the licence answer beside the claim and coverage sentences? Default: no change.
   **Ruled Dec 31, 2026:** default stands. No change to the saved report. The owner then ruled that this covers the licence answer only. The run summary and restyle of 4.2 and 4.3 stay in scope.
5. Should the Report link show the newest stored run after a repo is picked again? Default: no change.
   **Ruled Dec 31, 2026:** default stands. No change to the Report link.
6. Should levels (rule R12) or family levels show on the web page? Default: no.
   **Ruled Dec 31, 2026:** default stands. No levels and no family levels.
7. Which fixes from section 11 should a build lane take? Default: none.
   **Ruled Dec 31, 2026:** default stands with one exception, the garbled licence line (section 2). The other five items stay out of this build.
8. Bonus points: an open question for the accounts stage, not specified here.
   **Dec 31, 2026:** no ruling needed today. It stays open for the accounts stage.
