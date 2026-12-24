# VERDICT erratum proof

Date: Dec 24, 2026. Branch: codex/verdict-erratum. Pin: 183896f4a73cfc9553eef9bfb2df9c8d50993ffb.

## P1 Evidence

- A fresh clone of https://github.com/cfornesa/slop-resurrector.git had HEAD 183896f4a73cfc9553eef9bfb2df9c8d50993ffb on main. The remote branch search for refs/heads/codex/verdict-erratum returned no rows. The branch was created from the pin.
- Before the edit, `rg -n 'completedEndToEnd' VERDICT.md` returned two lines. Line 18 is the My Own Making repeated run narrative. Line 22 is ACC-01 in Acceptance.
- `rg -n --hidden 'completedEndToEnd' src` returned no matches (exit 1).
- `find . -type f -name run.json -not -path './.git/*' -print` returned no files. `git ls-files '*run.json'` also returned no files. Surviving run records read: none. No surviving record held the field.

## P2 Diff

The diff against the pin adds the dated erratum paragraph directly after ACC-01. One blank line separates the paragraph from the list item. No other VERDICT.md line changed. The two original lines remain as written.

## P3 Counts

The self audit used SRS.md as the intent file. Command: `node dist/cli.js audit --repo "$PWD" --intent SRS.md --out /private/tmp/verdict-erratum-audit`. The command exited 2 and wrote the reports.

The intent.json statements count was 84. Of these, 49 were decided (37 PASS and 12 FAIL). The other 35 were INDETERMINATE. run.json listed 8 excluded lines. Each count matches the pin counts in the lane instructions. No difference was found.

The run.json verdictCounts also includes non-intent checks. The counts above use the intent statements, as required for this comparison.

## P4 Build

`npm run build` passed. The compiled test file found by `find dist -name '*.checks.js' -print` was dist/checkers/intent.checks.js. `node --test dist/checkers/intent.checks.js` passed all 25 tests, with 0 failures.
