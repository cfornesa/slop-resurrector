# Repair 53 proof

## Scope and assumptions

Build from 8c45fa89039fac568a1511dde2bf8657488e4cc2. Use shape d4 from the owner ruling in the probe, section 7. Keep item identity unchanged. Compare audit verdicts with the local Gate 0 baseline.

## Change by file

- `src/evidence/source-lines.ts` records a SHA-256 hash of the source line and up to two lines on each side in the SARIF properties.
- `src/play/import.ts` reads the recorded hash from SARIF. It does not read the source tree for this hash.
- `src/play/types.ts` adds the optional context field.
- `src/play/progress.ts` pairs shared keys by unique context. It keeps the count guard for items without context. It carries judgments through the paired item when the ordinal changes. It retains a resolved item when another item takes its ordinal.
- `src/play/checks.ts` adds four checks.
- `src/cli.ts` changes both version literals to 0.23.0.

The hash uses the lines available at the file boundaries. A comment edit inside the window can drop a judgment. An unclear pair remains Unknown. A single-item key uses the existing rules.

## P1 Gate 0

PASS. Fresh clone, clean at the pin. Origin is cfornesa/slop-resurrector. Remote main matched the pin and the repair branch was absent. Darwin 27.2.0 arm64, Node v24.15.0. The AugmentrART and My Own Making checkout directories exist. The suite read 118 tests, 117 passed, 0 failed, 1 skipped. Plain and sample audits each had 84 statements.

| Mode | PASS | FAIL | INDETERMINATE |
| --- | ---: | ---: | ---: |
| Plain | 18 | 2 | 64 |
| Sample | 21 | 2 | 61 |

The audits exited 2. The local collector coverage is incomplete. The sample used two distinct plain runs and its own output.

## P2 Suite

PASS. The full suite read 122 tests, 121 passed, 0 failed, 1 skipped. T11 remains skipped because the optional proof inputs are absent. No existing check changed.

- T53.1 slide does not move a judgment or resolve the survivor
- T53.2 separate removal keeps the survivor judgment
- T53.3 changed context reads Unknown
- T53.4 old shared state drops judgments when count changes

## P3 Proof sessions

PASS. Each session used its own fixture repo and scratch play home. The sessions used the audit CLI and play CLI.

- P1 slide: confirmed each member in separate sessions. Both old items read Unknown. No judgment moved, no survivor read Resolved, and points stayed at 1.
- P2 control: the same ids stayed Open. The confirmation and 1 point stayed. The pair was comparable.
- P3 line move: two lines were added above the members. Both stayed Open with their confirmation and dispute. Points stayed at 2.
- P4 same-line pair: after removing x.length, both old items read Unknown. The x.size survivor had no judgment and did not read Resolved. Points stayed at 1.
- P5 old state: the pin saved two imports and a judgment. The pin computed 7 points. The new build loaded the same events and recomputed 1 point. The old pair read Unknown. A new import loaded without error and carried no judgment to the survivor. The event log was retained.
- P6 separate removal: the first item read Resolved. The survivor kept its confirmation and read Open. The pair was comparable.
- P7 one out, one in: the survivor kept its dispute. The new item had no judgment. For copied blocks, both old items read Unknown and no judgment moved.

## P4 Audit comparison

PASS. Both modes matched the Gate 0 verdict for each of the 84 statements. Plain remained 18 PASS, 2 FAIL, 64 INDETERMINATE. Sample remained 21 PASS, 2 FAIL, 61 INDETERMINATE. No verdict moved. Each audit exited 2.

## P5 Price guard

PASS. Source additions outside checks and this record total 40 lines. The added lines by file are 3 in source-lines, 1 in import, 1 in types, 33 in progress and 2 in cli. This is within 55.

## P6 Version

PASS. Both version literals in `src/cli.ts` read 0.23.0.

## P7 Commit and branch

The build is one commit over the pin on `codex/repair-53-ordinal-slide`. Verify the pushed tip and main with `git ls-remote`. No merge or issue change is part of this lane.
