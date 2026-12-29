# Line 3, Package 3 proof

## Gate 0 — PASS

Fresh clone: /Users/Fornesus/Code/slop-resurrector-line3-package3.
HEAD and origin/main both equalled d5abf316ab4519be1579dc0ab5a57510846ef888.
The parents were 10a0e4241db5a3d3457efe38bf38fdd5f20599f2 and
86841f32cbbc6a146496f2f3924465f7ef8e94f0, in that order.
The branch codex/line3-package3-build was created from the pin.
Node 24.15.0 ran npm ci, a clean build and the CI test command.
The baseline was 274 tests, 273 pass, 0 fail and 1 skipped.
Tool: 0.31.0. Schema: 1.2. Rules: 6.

## Audit baseline

Both audits used installed packages and --own-code no. Plain had no
intent file. Sample used samples/first-run-intent.md.

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain | 0 | 0 | 106 | Unclear | 105 |
| Sample | 1 | 1 | 106 | Unclear | 105 |

Both totals were decided by fast-uri. Both had 4 development parts and
0 notRead entries. Both exited 2. The optional collectors were absent.

## Work and fixtures

Assumptions: Choice B governs the reason text. Paths are relative to the
audited repo. For Python listings, an exact name takes priority over a
name at the end of a compound name. The latter covers pytest-httpbin.

- W1 — PASS. Case 8b root and installed fixtures both give Unclear.
  File and line are null. The reasons name the root and distribution
  folders respectively. Section 3.1 records the Dec 29, 2026 ruling.
- W2 — PASS. Case 9 gives Allowed with conditions for sphinx_rtd_theme.
  The evidence cites requirements-dev.txt:2, which names sphinx-rtd-theme.
- W3 — PASS. O1 gives Allowed with conditions for httpbin and cites
  requirements-dev.txt:2, which names pytest-httpbin. W2 covers this
  shape through the same search.

## Versions and suite

The tool rose from 0.31.0 to 0.32.0 because reason and evidence text
changed. Schema remains 1.2 and rules remain 6. The version pins in
licence checks and score checks were updated. Historical proofs retain
their recorded versions.

The clean build gave 278 tests, 277 pass, 0 fail and 1 skipped. The four
new tests are Licence L3 case 8b root, Licence L3 case 8b installed,
Licence L3 case 9 and Licence L3 O1.

## Spot re-checks

- Self: own-code no and yes both gave Unclear, decided by fast-uri,
  with 105 parts. The root has a LICENSE file and its reason did not change.
- Underscore at e4743ab712b8ab42ad4ccb48b155034d02394e4d:
  Unclear, 10 parts. No sphinx-rtd-theme part exists in this clone.
  Every part answer matched the pin run. The requested evidence
  expectation cannot be met on this clone.
- Requests at c2b307dbefe21177af03f9feb37181a89a799fcc:
  Unclear, 18 parts. httpbin moved from requirements-dev.txt:3 to :5.
  Every part answer matched the pin run.
- The diagnosis subject chardet was also present. Its sphinx-rtd-theme
  was not installed. Its citation moved from null to docs/requirements.txt:2.
  All three part answers and the Unclear total matched the pin run.

## Audit differential

| Audit | PASS | FAIL | INDETERMINATE | Licence | Parts |
| --- | ---: | ---: | ---: | --- | ---: |
| Plain after | 0 | 0 | 106 | Unclear | 105 |
| Sample after | 1 | 1 | 106 | Unclear | 105 |

Both retained fast-uri as the deciding part, 4 development parts and
0 notRead entries. Both retained the baseline part answers. Statement
verdicts did not change. Finding totals stayed at 450 and 451 for plain
and sample respectively. Both exited 2.

For the repeat self licence run, the tree hash excluding .git was
efc8d03cc710a4096f1c632616a7fc9c22279c6fe1ca44e15a85363e8c40e6f5
before and after. The two JSON outputs were byte identical. Outputs
were written outside the audited repo.

## Pass lines

- B1 — PASS. All four fixtures passed with the stated evidence or reason.
- B2 — FAIL. The underscore clone has no sphinx-rtd-theme part. The
  chardet check and requests check gave the stated citation changes.
- B3 — PASS. Both self totals stayed Unclear, decided by fast-uri.
- B4 — PASS. The self and spot part answers matched the baseline.
- B5 — PASS. Four named fixtures were added. No failures occurred.
- B6 — PASS. Neither audit changed a statement verdict or licence answer.
- B7 — PASS. The tree hash and repeat JSON matched.
- B8 — PASS. Tool 0.32.0, rules 6, and the one ruled design sentence.
- B9 — PASS. Only Package 3 work was changed. No A5 or O3 change was made.
