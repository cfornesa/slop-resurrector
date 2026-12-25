# Repair proof for #47

Pin `76e02a2de0df0dd977fc72fa6495087ca0a86e0d`. Branch `codex/repair-47-display`. This lane does not merge or change the issue.

## Environment baseline

Gate 0 passed under the revised ruling. The audit gate uses the verdicts from this environment. The Mac counts do not apply to this lane.

- OS: Darwin 27.2.0 arm64. Node: v24.15.0.
- AugmentrART checkout exists at `/Users/Fornesus/Code/augmentrart`.
- My Own Making checkout exists at `/Users/Fornesus/Code/my-own-making-release-merge`.
- Plain baseline: 18 PASS, 2 FAIL, 64 INDETERMINATE. 84 statements. 9 excluded lines.
- Sample baseline: 21 PASS, 2 FAIL, 61 INDETERMINATE. 84 statements. 9 excluded lines.
- Pin verdict lists: `/tmp/repair47.PTUfYU/A/gap-table.json` and `/tmp/repair47.PTUfYU/C/gap-table.json`. Plain run B is in `/tmp/repair47.PTUfYU/B`.
- Both audit modes exited 2. jscpd, opengrep and scip-typescript were absent.
- Origin matched the requested repo. HEAD and remote main matched the pin. The tree was clean. The remote branch did not exist.
- `npm ci` and `npm run build` passed. The pin suite gave 97 tests, 96 passed, 0 failed and 1 skipped.

## Build

1. The status line names the total disputed findings and the disputed intent statements. The item screen uses the same dispute function.
2. The per-pair resolved list excludes disputes. The import line and class totals use that list. Health keeps the R15 class scope. Class totals retain the all-run history.
3. The QUALITY resolved count uses the track confirmation record.
4. The import line and Health use import ordinals. The stored event sequences do not change.

## Changed files

- `src/cli.ts` — both version literals are 0.18.0.
- `src/play/progress.ts` — shared dispute counts, resolved lists and confirmation filter.
- `src/play/cli.ts` — status, import and Health text.
- `src/play/campaign.ts` — item dispute text.
- `src/play/checks.ts` — P1 to P5 checks.
- `docs/REPAIR-47-PROOF.md` — this record.

## Display text

- `Disputed findings in total: N. Disputed intent statements: N.`
- `Disputed findings of this rule in the newest run: X of Y.`
- `Imported run N (folder NAME).`
- `Run A to B. Spaghetti code and potential bugs only: N resolved, M new.`

The import delta keeps `Since the last run: N resolved, M open, K new, U unknown.` Its resolved count and resolved detail lines use the shared list. The class lines keep their text. The QUALITY label remains `QUALITY, confirmed by you`.

## Pass lines

- P1 PASS. The session disputed one SPG-PARAMS finding. Status showed 1 finding and 0 intent statements. The item showed 1 of 4 findings of the rule. After an intent dispute, status showed 2 findings and 1 intent statement.
- P2 PASS. The session fixed two SPG-PARAMS findings and one QUALITY finding. The import showed 3 resolved. The spaghetti line showed 2 resolved. In the second session, one SPG-PARAMS finding was disputed. The import showed 2 resolved and the spaghetti line showed 1.
- P3 PASS. Health showed 2 resolved in the first session and 1 in the disputed session. It named spaghetti code and potential bugs as its only classes. The fixed QUALITY finding was outside those classes.
- P4 PASS. The unconfirmed QUALITY fix gave 0 on the quality line. The confirmed QUALITY fix gave 1. Both imports counted the fix.
- P5 PASS. The build announced run 1 with folder final-run1 and run 2 with folder final-run2. Health named runs 1 and 2. The pin session stored the second import at seq 7. The build replay of the same six events stored seq 7. Both logs had 7 events.
- P6 PASS. The pin play build wrote the old event file. The new build loaded it and printed status with the new text.
- P7 PASS. The full suite gave 102 tests, 101 passed, 0 failed and 1 skipped. T5 R9, R14, R15, R16, T9 and T13 passed without revision. T11 skipped because proof inputs were absent.
- P8 PASS under the revised gate. The build plain runs are G and H. The sample run is I in the same scratch folder. A versus G and C versus I each had 84 verdicts and 0 differences. All audits exited 2 for the same absent collectors.
- P9 PASS. Both literals in `src/cli.ts` read 0.18.0.

## Session record

The probe fixture shape was used in scratch repositories. All play homes were in the scratch folder. The final session output is at `/tmp/repair47.PTUfYU/final-session.log`. The old state is under `/tmp/repair47.PTUfYU/final-home-old`. The build replay is under `/tmp/repair47.PTUfYU/replay-home`.

No test revision was needed. Rule R15 and the stored event model did not change.
