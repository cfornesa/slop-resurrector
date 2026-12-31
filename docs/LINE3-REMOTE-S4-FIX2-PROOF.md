# Line 3 remote S4 second fix proof

## Gate 0

PASS. git ls-remote and the clone both printed ed42c839c7d12d14feb21e6324730acdac38158d.
The clean build gave 338 tests, 337 pass, 0 fail and 1 skipped.
The tool reports 0.38.0, schema 1.2 and rules 8.
The base self audit used SRS.md and own-code no. It gave Unclear, 135 parts and 25 unread entries.

## Reproduction before code changes

I read the Node reference from /Users/Fornesus/Code/slop-resurrector-line3-remote-s4/runs/line3-s4/node-fixture/licence.json.
I loaded the recorded tree and blob bytes from /Users/Fornesus/Code/slop-resurrector-line3-s4-inputs/slop-resurrector-parity-fixture into the remote engine harness.
The remote notRead entries were broken-link, loop-a and loop-b.
The Node entries were broken-link, loop-a, loop-b and outside-link.
All four Node entries have reason file could not be opened.
The remote kind for outside-link returned file. Its realPath returned /slopres/outside.txt.
The Node statSync and realpathSync on the recorded outside-link both threw ENOENT.

## Diagnosis

At src/collectors/licence.ts:432 the walk calls statSync(outside-link).
The Node export at src/node-file-layer.ts calls fs.statSync. It throws ENOENT on this fixture.
The browser export at src/browser-file-layer.ts:103 calls kind.
At src/remote-file-layer.ts:86 kind returns file for an outside target.
The browser stat returns a file result. The walk then skips the directory test and does not read this name as source.
The Node catch records file could not be opened.

The S2 adapter case calls realPath at src/web/repo-host.checks.ts:86.
The remote real function at src/remote-file-layer.ts:68 returns the outside path when reportOutside is true.
The licence inside check at src/collectors/licence.ts:358 compares that path to the repo.
For an outside path it returns false, and the read check at line 363 records link leaves the repo.
The first trial treated the outside target as missing. The S2 read needs the resolved outside path to distinguish a link that leaves the repo. If realPath throws, the inside check returns false without that path. A stat check that first requires realPath would also throw.
The S2 direct realPath result must stay available. The fixture stat result must be none when the outside target cannot be inspected.

## Fix files

src/remote-file-layer.ts no longer reports a file for an unknown outside target.
It retains the outside path for realPath.
The optional recorded target kinds allow the test host to represent an existing outside target.
The live host cannot inspect files outside the Git tree.

src/browser-file-layer.ts calls the remote realPath without a prior kind check.
The remote real function still throws for missing and looped targets.
The Node adapter and engine did not change.

src/web/remote-parity.mjs records target kinds for links that leave a local fixture.
The first parity run gave one difference in limits/links because its outside target exists.
The second run supplied the observed target kind and gave zero differences.

src/web/remote-engine-check.mjs adds the engine check for all four unread entries.
src/web/remote-engine.checks.ts runs that check and adds the outside stat and realPath check.
The engine check uses the link names and expected records from the recorded fixture.
The adapter check also retains the broken directory entry check.

## Checks and re-proof

Remote engine matches the recorded link unread entries failed on the base code and passed on the fix.
Remote outside link has no stat target and retains its resolved path failed on the base code and passed on the fix.
The existing broken link check passed on both.
The recorded full fixture run matched all four Node unread entries after the fix.
The S2 adapter check passed for inside, outside, looped and broken links.
The recorded parity set gave 119 cases and 0 differences.
The clean suite gave 339 tests, 338 pass, 0 fail and 1 skipped.
The base gave 338 tests, 337 pass, 0 fail and 1 skipped.

## Live fixture

One anonymous Chrome attempt stopped at Read repo.
The page reported GitHub's hourly limit and reset time 2026-12-31T03:35:52.000Z.
No live report was produced. The recorded fixture proof stands in its place.
No second attempt was made.

## Record correction

The S4 fix starter used a truncated 38-character pin.
The earlier fix proof's Gate 0 match statement was wrong as written.
The full S4 tip is 05a294858830062453b89521a67c92debe5ded92.
Git printed that full hash as the parent of ed42c839c7d12d14feb21e6324730acdac38158d.
The earlier proof remains unchanged.

## Pass lines

P1 PASS. The remote and checkout pins and base counts matched.
P2 PASS. The reproduction and this proof section were recorded before code changes.
P3 PASS. The calls and the S2 distinction are recorded above.
P4 PASS. Only the remote host behavior changed.
P5 PASS. The checks failed before the fix and passed after it. The recorded parity set and clean suite passed.
P6 PASS. The anonymous rate limit blocked the live run. The recorded proof stands in its place.
No merge or issue closure was requested.

## Self audit and file account

The branch self audit used SRS.md and own-code no.
It gave Unclear, 135 parts, 33 development parts and 25 unread entries.
docs/LICENCE-BUILD-PROOF.md:1 decided the answer.
The full part comparison gave 0 added, 0 removed and 0 changed parts.
The unread records also matched the base.

| File | Added | Removed | Changed |
| --- | ---: | ---: | ---: |
| src/remote-file-layer.ts | 0 | 0 | 0 |
| src/browser-file-layer.ts | 0 | 0 | 0 |
| src/web/remote-engine-check.mjs | 0 | 0 | 0 |
| src/web/remote-engine.checks.ts | 0 | 0 | 0 |
| src/web/remote-parity.mjs | 0 | 0 | 0 |
| docs/LINE3-REMOTE-S4-FIX2-PROOF.md | 0 | 0 | 0 |

The engine check also ran with SLOPRES_RECORDED_FIXTURE set to the recorded fixture checkout.
Both engine checks passed.
The default suite uses the link records from that fixture without a local checkout.

S4 may now re-run from this branch.
