# Line 3 licence purpose build proof

## Gate 0

PASS. Both remote tips matched character for character.

- Base: 53220ff0c298362c5e5737537ee294ad0ed3a590
- Design: 14252360bee0bfe8bc4950939e2add0d378d40a4
- The fresh clone is in the requested durable folder. The base clean build gave 351 tests, 350 pass, 0 fail and 1 skipped.
- Tool 0.38.0, schema 1.2, rules 8. Self licence was Unclear with 135 parts.
- Browser suites passed. Screens 7/7, redesign 9/9, repo-search 4/4, walk-fixes 6/6 and nav-intent 5/5.
- Governing record commit 9b7def3 contains only SRS.md and docs/LINE3-LICENCE-PURPOSE-DESIGN.md.
- The SRS diff changed FR-LIC-01 to the picked-purpose wording and added the 2026-12-31 revision history entry. No code changed in that commit.

## Engine

The build keeps evidence reading unchanged. Purpose decisions run after the reader returns its parts.

- src/collectors/licence-rules.json stores rules 9 and the act, source and ban fields.
- src/collectors/licence-purpose.ts holds the seven choices, assumption lines and pure decision functions. The shared function evaluates evidence, bans, binding conditions, conflicts and expressions.
- src/collectors/licence.ts applies the purpose, prints the choice and distinguishes conflicts from bans. The tool version is 0.39.0 and the licence schema is 1.3.
- src/collectors/licence-score.ts and licence-baseline.ts settle points only for comparable purposes, rules and own-code answers.
- src/collectors/licence-summary.ts and licence-worked.ts replace the old assumed use in summaries.
- src/cli.ts supplies the default and records the purpose. The CLI has no new flag.
- src/play/campaign.ts and import.ts print and carry the selected purpose.
- src/collectors/licence-score.checks.ts and licence.checks.ts update the changed output expectations.

Assumptions follow the design. The default is open. A missing legacy purpose uses the old acts. Notice evidence remains independent of purpose.

## Worked examples

The checks are in src/collectors/licence-purpose.checks.ts. The S5 fixture retains licence facts from the recorded answers.

1. Self, all seven purposes. Unclear, 100/102 clear, 4 points. 135 parts.
2. Packaging, product and study among all seven purposes. Unclear, 2/2 clear, 0 points.
3. All seven purposes preserve each recorded part answer and all ten Unclear totals.

| Repo | Clear | Repo | Clear |
| --- | --- | --- | --- |
| chardet | 0/3 | node-tutorial | 0/9 |
| cli | 2/9 | packaging | 2/2 |
| escape-string-regexp | 1/1 | requests | 1/7 |
| hasown | 1/2 | six | 2/2 |
| idna | 1/1 | underscore | 4/4 |

4. GPL-3.0. Open gives three conditions. Closed gives Not allowed and 5 points. Host gives two conditions.
5. AGPL-3.0. Closed gives Not allowed. Host gives three conditions.
6. PolyForm. Product gives Not allowed and 5 points. Study gives Unclear.
7. Elastic. Host gives Not allowed. Company gives Unclear.
8. MIT OR GPL, MPL and LGPL. All purposes give Allowed with conditions, 3/3 clear.

The checks use installed local packages for examples 4 to 8. Separate checks cover evidence faults and action rewards.

## Web and points

- src/web/page.html and start.ts ask purpose first, restore it on Run again and reset it on a fresh pick.
- src/web/report-format.ts prints the purpose and saves its internal name in the last run-summary field. The saved report holds no licence answer.
- src/web/probe-worker.ts recomputes stored parts without a fetch. Only the selected record changes.
- src/web/licence-view.ts remains the card renderer. The page adds Change purpose only for stored parts with current rules.
- src/adapters/group-prompts.ts builds ordered groups of up to 25. meta-prompts.ts shares the template writer. The page keeps the single prompt.
- src/play/types.ts and progress.ts add item-opened and prompt-made events. The weights version is 2. Each kind earns each point once per repo.
- The score card shows one next step and a closed list. Quality and spaghetti items have no new repair prompts.
- docs/GAMIFIED-DESIGN.md amends R17 with the date and owner ruling.

## Browser checks

src/web/purpose.checks.mjs covers the default, order, assumption, saved field, Run again, offline recompute, fresh-run equality, group and single prompts, repeated actions and legacy fallback.

The base build lacks the new controls and fields. All new browser checks failed on that build. The build passes at desktop and phone widths. The new web checks use the same stubbed repo as the screenshot script.

Two earlier suites changed for this design.

- redesign.checks.mjs, two-run score check. Opening the item adds one point, so the first total is 2 and the second is 32. The saved-summary check now checks the purpose field and its picked words.
- nav-intent.checks.mjs, after-judgment check. The opened item and judgment give 2 points.

The other three earlier suites are unedited.

## Screenshots

Each pair uses the same stubbed repo. Before images use the base commit. The base has no purpose selector or group prompt.

- docs/s6-redesign-shots/purpose-before-1280-before.png and purpose-before-1280-after.png
- docs/s6-redesign-shots/purpose-before-390-before.png and purpose-before-390-after.png
- docs/s6-redesign-shots/purpose-licence-open-1280-before.png and purpose-licence-open-1280-after.png
- docs/s6-redesign-shots/purpose-licence-closed-1280-before.png and purpose-licence-closed-1280-after.png
- docs/s6-redesign-shots/purpose-group-prompt-1280-before.png and purpose-group-prompt-1280-after.png

## Regression

- Clean suite: 357 tests, 356 pass, 0 fail, 1 skipped. Six new tests.
- Earlier browser suites: screens 7/7, redesign 9/9, repo-search 4/4, walk-fixes 6/6 and nav-intent 5/5.
- Recorded parity: 119 cases, 0 differences.
- Self at default: Unclear, 135 parts. Base and build comparison by part fingerprint gave 0 added, 0 removed and 0 changed.
- Tool 0.39.0, rules 9, licence schema 1.3.
- Browser checks cover the token fence, storage, saved report, history and absence of file input.
- The dashboard is unchanged. No CLI purpose flag, notice act values or new PolyForm and Elastic permissions were added.

## Bundle sizes

| File | Bytes |
| --- | ---: |
| dist/web/index.html | 15744 |
| dist/web/start.js | 9001932 |
| dist/web/style.css | 56058 |
| Total | 9073734 |

The first baseline command wrote transient logs to /private/tmp. The clone and builds stayed in the requested durable folder.

## Owner walk

INDETERMINATE until the owner walks real browsers and a phone. The feel of the purpose question and action list remains for that walk.

## Changed files

- docs/GAMIFIED-DESIGN.md
- docs/LINE3-LICENCE-PURPOSE-BUILD-PROOF.md
- docs/LINE3-LICENCE-PURPOSE-DESIGN.md
- docs/s6-redesign-shots/purpose-before-1280-after.png
- docs/s6-redesign-shots/purpose-before-1280-before.png
- docs/s6-redesign-shots/purpose-before-390-after.png
- docs/s6-redesign-shots/purpose-before-390-before.png
- docs/s6-redesign-shots/purpose-group-prompt-1280-after.png
- docs/s6-redesign-shots/purpose-group-prompt-1280-before.png
- docs/s6-redesign-shots/purpose-licence-closed-1280-after.png
- docs/s6-redesign-shots/purpose-licence-closed-1280-before.png
- docs/s6-redesign-shots/purpose-licence-open-1280-after.png
- docs/s6-redesign-shots/purpose-licence-open-1280-before.png
- src/adapters/group-prompts.ts
- src/adapters/meta-prompts.ts
- src/cli.ts
- src/collectors/licence-baseline.ts
- src/collectors/licence-purpose.checks.ts
- src/collectors/licence-purpose.ts
- src/collectors/licence-rules.json
- src/collectors/licence-score.checks.ts
- src/collectors/licence-score.ts
- src/collectors/licence-summary.ts
- src/collectors/licence-worked.ts
- src/collectors/licence.checks.ts
- src/collectors/licence.ts
- src/play/campaign.ts
- src/play/import.ts
- src/play/progress.ts
- src/play/types.ts
- src/web/nav-intent.checks.mjs
- src/web/page.html
- src/web/probe-worker.ts
- src/web/purpose.checks.mjs
- src/web/redesign.checks.mjs
- src/web/report-format.ts
- src/web/start.ts
- src/web/style.css
