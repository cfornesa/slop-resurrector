# Line 3 remote S4 proof

## Verdict

FAIL. The live Chrome run stopped on the fixture's broken link. The Node reference completed. The page produced no report. The stage stopped at this defect. No product code changed. No merge or issue closure took place.

## Rulings and scope

The owner selected Q1 A, Q7 A, Q8 A, Q9 A, Q10 A, Q12 A, Q13 A and Q14 A on December 30, 2026. The page reads remote repos with permission. The token stays in memory. The bounds are 2,000 files, 50 MiB, no truncated tree and 50 files without a token. The fence runs on each load. Stored bytes are the reference. The fixture repos are immutable after creation. The build stays on the Stage 3 line. Accounts follow S6 and gate the S7 release. This stage publishes nothing.

R5 in docs/LINE3-REMOTE-DESIGN.md at a9837cc8abd807084f338a951cb65e0114b11fa7 defines the comparison. The starter widens A4 to include the R4 coverage and R3 submodule and large file sentences. A7 and the link gap are retired. The starter governs this stage. The S3 proof reports that the tested browsers ignored the webrtc directive. This stage does not change it.

## Gate 0

PASS. The fresh durable clone at /Users/Fornesus/Code/slop-resurrector-line3-remote-s4 matched fe78ba7a2817063d81477d3a361b23610ae5ec6e. The clean build gave 336 tests, 335 pass, 0 fail and 1 skipped. The tool reported 0.38.0, licence schema 1.2 and rules 8. The installed tool ran on the working clone with SRS.md and own-code no. The licence result was Unclear, 135 parts, 25 unread entries. docs/LICENCE-BUILD-PROOF.md:1 decided the answer. The audit gave 16 PASS, 2 FAIL and 99 INDETERMINATE.

The ten pins came from docs/LINE3-EVAL-RERUN4.md at a9837cc8abd807084f338a951cb65e0114b11fa7. The clean reference clones had no setup steps or submodule contents installed.

| Repo | Pin |
| --- | --- |
| escape-string-regexp | a7f7dabaf336bda98d2166848af15d9168b10bcf |
| hasown | 65c9fc9cabca2f10170a5d037d2f7f9f6380e80f |
| underscore | e4743ab712b8ab42ad4ccb48b155034d02394e4d |
| node-tutorial-for-frontend-devs | 5be3eef6850da6b7649b65671b91f494340b24d7 |
| six | c8e394065cd541a16c040515dc0afb85cf22a7c3 |
| idna | 90dd38fc89ac02e34ca94e679f90b70945342149 |
| chardet | fa905b359cbcaba93a35fd6429ba9ec4b156c1c1 |
| requests | c2b307dbefe21177af03f9feb37181a89a799fcc |
| httpie/cli | 42af2f786f4e3bf005636aca02e4442128f0115e |
| packaging | 914ad35fce39be11e4c997aea03cfb57537f60aa |

## Fixtures

The signed-in gh CLI created both public repos. Git hash-object and update-index set the exact bytes and modes before one commit and one push per repo. The case pair was added to the index by name. No repo was changed after the push.

- cfornesa/slop-resurrector-parity-submodule at aa67542508ae4335e4ac9e58530bd11761aa702b holds README.md and src/code.js.
- cfornesa/slop-resurrector-parity-fixture at ffca5dc4f87e8655d07457074a6360a249462835 holds the entries below. Both public visibility and the remote trees were checked.

| Entry | Mode | Content |
| --- | --- | --- |
| README.md | 100644 | Line 3 parity fixture |
| src/index.js | 100644 | Small add function |
| package.json | 100644 | Named private package, no dependencies |
| inside-link | 120000 | src/index.js |
| outside-link | 120000 | ../outside.txt |
| loop-a | 120000 | loop-b |
| loop-b | 120000 | loop-a |
| broken-link | 120000 | no-such-file.txt |
| vendor/sub | 160000 | Submodule pin above |
| bom.txt | 100644 | EF BB BF followed by ASCII lines with LF |
| crlf.txt | 100644 | ASCII lines with CRLF |
| converted.txt | 100644 | ASCII lines with LF |
| .gitattributes | 100644 | converted.txt text eol=crlf and crlf.txt -text |
| nonutf8.bin | 100644 | 48 65 6C 6C 6F 20 FF FE 80 81 0A |
| big.bin | 100644 | 3,145,728 bytes, repeated bytes 00 through 3F |
| node_modules/some-pkg/package.json | 100644 | Package name and version |
| node_modules/some-pkg/index.js | 100644 | Small export |
| case/Name.txt | 100644 | Upper name |
| case/name.txt | 100644 | Lower name |
| LICENSE | 100644 | Apache License 2.0 |

## Stored byte checks

The blob hash check covered every clean clone. The ten evaluation repos and self repo had no mismatches. The default fixture checkout had these mismatches.

- converted.txt changed from LF to CRLF due to .gitattributes.
- case/Name.txt collided with case/name.txt on the case-insensitive volume.

The reference used a case-sensitive APFS volume for the fixture. Its Git info attributes disabled conversion for converted.txt. Both case names and the stored LF bytes were present. The reference clone held no installed dependencies or submodule contents.

## Live comparison and failure

Chrome loaded the fixture from api.github.com without a token at the pinned commit. The fence opened the controls. Read repo completed. Run returned `Error: The path was not found: /slopres/slop-resurrector-parity-fixture/broken-link`. The Node reference completed and wrote run.json, licence.json and the other audit files. Its run.json lists src/index.js as the one parsed file. Its licence.json lists broken-link as an unread entry. The page failed before it produced any comparison records. This is outside A1 to A6. No licence verdict or answer comparison can be made for this run.

The harness in tools/line3-s4-live-parity.mjs pins the live commit request and captures worker results without reading the token. Run `node tools/line3-s4-live-parity.mjs chrome fixture` with the S3 page served on 127.0.0.1:41739. The failure occurred twice. The owner also completed an interactive Chrome run after the local server was restored. Its commit and timing were not recorded. It does not prove the pinned self run.

| Input | Chrome | Safari | Firefox engine build | WebKit engine build |
| --- | --- | --- | --- | --- |
| Ten evaluation repos | Not run | Not run | Not run | Not run |
| Self at base pin | Not run at pin | Not run | Not run | Not run |
| Public fixture | FAIL, broken-link | Not run | Not run | Not run |

The real Safari, iOS Safari and Android Chrome runs remain unproven. The Firefox and WebKit engine builds were available but were not run after the failure. The Stage 3 recorded fixtures were not rerun. No token was collected or saved. The pinned token timing is unmeasured.

## Pass lines

- P1 PASS. Gate 0 matched.
- P2 PASS. Both public fixture trees match the approved list.
- P3 FAIL. The broken-link run failed. The remaining comparisons are unproven.
- P4 FAIL. No complete page licence result exists. Zero better answers and zero changed verdicts remain unproven.
- P5 FAIL. The pinned token run did not yield a measured time.
- P6 FAIL. The no-token fixture run did not complete a report.
- P7 PASS. The clean closing suite gave 336 tests, 335 pass, 0 fail and 1 skipped. The branch licence result remained Unclear with 135 parts. The branch was pushed without a merge or issue closure.

## Close checks

The only stage files are docs/LINE3-REMOTE-S4-PROOF.md and tools/line3-s4-live-parity.mjs. The harness is a test tool. The proof records the stopped run. The clean suite matched Gate 0. The branch self run used the installed tool, SRS.md and own-code no. It gave 16 PASS, 2 FAIL and 99 INDETERMINATE. The licence result was Unclear, with 135 parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md:1 decided the answer. The part fingerprint and full record comparison found 0 added, 0 removed and 0 changed parts. Both stage files account for 0 added, removed or changed parts. All other files are unchanged.

## S5 reliance

S5 may rely on the Gate 0 baseline, the fixture pins and stored byte checks. It may use the recorded Chrome failure to reproduce the defect. Live parity, licence parity, the timing limit and the other browsers remain unproven. A separate fix lane is required before this parity stage can pass.
