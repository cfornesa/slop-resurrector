# Line 3 remote S4 rerun proof

## Verdict

PASS for P1 to P7 within the stage scope. The real phone browsers remain unproven. No product code changed. This stage publishes nothing. No merge or issue closure took place.

## Rules and scope

The owner selected Q1 A, Q7 A, Q8 A, Q9 A, Q10 A, Q12 A, Q13 A and Q14 A on December 30, 2026. R5 in docs/LINE3-REMOTE-DESIGN.md at a9837cc8abd807084f338a951cb65e0114b11fa7 defines this stage. A1 to A6 stand. A4 includes the additive R4 coverage and R3 submodule and large file sentences. A7 and the link gap are retired. The build stays on the Stage 3 line. Accounts follow S6 and gate S7.

The prior records were docs/LINE3-REMOTE-S4-PROOF.md, docs/LINE3-REMOTE-S4-FIX-PROOF.md and docs/LINE3-REMOTE-S4-FIX2-PROOF.md. The last record corrects the truncated pin in the first fix proof. The two fixture repos remain immutable.

## Gate 0

PASS. Git printed the following remote and checkout hashes.

```text
21d89413d38d5f5468410c17635977fa8e4d503b  refs/heads/codex/line3-remote-s4-outside-link-fix
21d89413d38d5f5468410c17635977fa8e4d503b
```

The fresh durable clone is /Users/Fornesus/Code/slop-resurrector-line3-remote-s4-rerun. The branch is codex/line3-remote-s4-rerun. The clean build gave 339 tests, 338 pass, 0 fail and 1 skipped. The tool reported 0.38.0, licence schema 1.2 and rules 8.

The base self audit used SRS.md and own-code no. Its answer was Unclear. It had 135 parts and 25 unread entries. docs/LICENCE-BUILD-PROOF.md:1 decided the answer.

Git ls-remote returned these fixture heads. Both match the approved pins. No remote fixture was changed.

| Repo | HEAD |
| --- | --- |
| cfornesa/slop-resurrector-parity-submodule | aa67542508ae4335e4ac9e58530bd11761aa702b |
| cfornesa/slop-resurrector-parity-fixture | ffca5dc4f87e8655d07457074a6360a249462835 |

The ten pins came from origin/main:docs/LINE3-EVAL-RERUN4.md at a9837cc8abd807084f338a951cb65e0114b11fa7. No evaluation setup steps ran.

## Reference inputs and tree checks

The reference used the Node tool at the base pin. Each clean clone lies outside the tool package root. No dependencies or submodule contents were installed in the reference clones. The fixture reference used a case-sensitive APFS volume at /Volumes/slopres-s4-reference. Its local Git attributes preserve stored bytes for converted.txt. Its index and working tree have no content changes.

| Repo | Pin | Git tree entries |
| --- | --- | ---: |
| sindresorhus/escape-string-regexp | a7f7dabaf336bda98d2166848af15d9168b10bcf | 15 |
| inspect-js/hasOwn | 65c9fc9cabca2f10170a5d037d2f7f9f6380e80f | 23 |
| jashkenas/underscore | e4743ab712b8ab42ad4ccb48b155034d02394e4d | 51 |
| cwbuecheler/node-tutorial-for-frontend-devs | 5be3eef6850da6b7649b65671b91f494340b24d7 | 20 |
| benjaminp/six | c8e394065cd541a16c040515dc0afb85cf22a7c3 | 19 |
| kjd/idna | 90dd38fc89ac02e34ca94e679f90b70945342149 | 47 |
| chardet/chardet | fa905b359cbcaba93a35fd6429ba9ec4b156c1c1 | 564 |
| psf/requests | c2b307dbefe21177af03f9feb37181a89a799fcc | 108 |
| httpie/cli | 42af2f786f4e3bf005636aca02e4442128f0115e | 215 |
| pypa/packaging | 914ad35fce39be11e4c997aea03cfb57537f60aa | 165 |
| cfornesa/slop-resurrector | 21d89413d38d5f5468410c17635977fa8e4d503b | 270 |
| cfornesa/slop-resurrector-parity-fixture | ffca5dc4f87e8655d07457074a6360a249462835 | 25 |

The live GitHub recursive tree at each pin was complete. The path, mode, type and SHA comparison with git ls-tree found 0 different and 0 missing entries for every repo. The Chrome self capture also contained all 270 browser tree entries. They matched the live tree. The page checks each fetched blob against its Git SHA. The earlier browser captures did not save their tree lists. The separate live API comparison above provides the tree evidence for those inputs.

The checkout blob check found no mismatch in the ten evaluation repos or the self repo. The default fixture checkout had these two expected differences.

| File | Stored blob | Reason |
| --- | --- | --- |
| converted.txt | afe9cecd8182c842c3aac8b33198c08cada15661 | The default checkout changed LF to CRLF because of .gitattributes. The reference used the stored LF bytes. |
| case/Name.txt | 9c8e732f90c34080e430cba554dfe716ff4fe445 | The default case-insensitive volume collided with case/name.txt. The reference preserved both names on the case-sensitive volume. |

There were no new entries.

## Browser results

Each PASS below includes the D4 files, every prompt file, and the run-imported event. The event was made with the same import reader from the captured records and source bytes. The Node reference used SRS.md only for the self repo. Other inputs used no intent file. All runs used own-code no.

| Input | Chrome | Firefox engine build | WebKit engine build | Real Safari |
| --- | --- | --- | --- | --- |
| escape-string-regexp | PASS | Outside set | Outside set | Outside set |
| hasOwn | PASS | Outside set | Outside set | Outside set |
| underscore | PASS | Outside set | Outside set | Outside set |
| node-tutorial-for-frontend-devs | PASS | Outside set | Outside set | Outside set |
| six | PASS | Outside set | Outside set | Outside set |
| idna | PASS | Outside set | Outside set | Outside set |
| chardet | PASS | Outside set | Outside set | Outside set |
| requests | PASS | Outside set | Outside set | Outside set |
| httpie/cli | PASS | Outside set | Outside set | Outside set |
| packaging | PASS | Outside set | Outside set | Outside set |
| slop-resurrector | PASS | PASS | PASS | PASS |
| parity fixture | PASS | PASS | PASS | PASS |

The Chrome and Safari columns used the real desktop browsers. The Firefox and WebKit columns used Playwright engine builds. The iOS Safari and Android Chrome coverage in this stage is engine coverage only. Real phone runs remain unproven.

The fixture matched for inside-link, outside-link, loop-a, loop-b and broken-link. The licence unread list contains broken-link, loop-a, loop-b and outside-link with reason file could not be opened. The inside link resolves to src/index.js. The complete fixture records matched on all four desktop browser runs.

## Differences and licence answers

The following are the observed allowed differences. There were 0 differences outside A1 to A6 after the stated comparison rules.

| Rule | Records and difference |
| --- | --- |
| A1 | run.json, report and import event paths use the browser virtual root and run folder. The reference uses the local clone and output paths. |
| A2 | run.json, report and import event dates use the time of each run. The import event has its own import time. |
| A3 | run.json and findings evidence use browser wording for absent jscpd, opengrep and scip-typescript. |
| A4 | run.json adds host browser and notRun entries for graph.db and MCP. The report adds the browser coverage line. The R4 and R3 coverage sentences remain additive. |
| A5 | Licence summary, report and prompt instructions use browser wording in place of command line instructions. |
| A6 | No separate system error wording difference was observed. |

The comparison preserved source quotations and source match lines. The first self event comparison changed quoted text in the checker. The corrected comparison preserved those lines and found no difference. Earlier captures with extra intent selections were rerun with the reference selections. The initial hasOwn reference folder used lowercase letters. The reference was rerun with the canonical name.

All licence.json records matched after path and date rules. The comparison found 0 better page answers and 0 changed verdicts for parts and totals. The rank was Allowed, Allowed with conditions, Unclear, Not allowed. No A7 or link gap exception was used.

## Timing and rate sessions

The Chrome self run took 10,012 ms from Run to report. Read repo took 2,428 ms. The sum was 12,439 ms, below 60 seconds. This excludes the owner's wait between buttons. The first self capture included that wait in its read-to-report time. The second capture measured read duration and run duration separately.

The owner used a fine-grained token restricted to the selected repo. GitHub grants fine-grained tokens read access to public repos. The owner entered the token in each page. The harness did not read, store or print it. The selected-repo scope differs from the requested All repositories token setting. The token permissions and expiry were not independently inspected. No private repo was tested.

All authenticated responses in the saved rate records had status 200. The table gives the number of responses and the lowest remaining count in each final capture. The first Chrome fixture and the two engine fixture captures predate rate-header capture. Their status was successful. Reset values are Unix seconds from the response headers.

| Session | Responses | Minimum remaining | Reset |
| --- | ---: | ---: | ---: |
| chrome / benjaminp--six | 19 | 4882 | 1798691359 |
| chrome / cfornesa--slop-resurrector | 242 | 3668 | 1798691359 |
| chrome / chardet--chardet | 508 | 4335 | 1798691359 |
| chrome / cwbuecheler--node-tutorial-for-frontend-devs | 18 | 4900 | 1798691359 |
| chrome / httpie--cli | 181 | 4056 | 1798691359 |
| chrome / inspect-js--hasown | 23 | 4974 | 1798691359 |
| chrome / jashkenas--underscore | 47 | 4921 | 1798691359 |
| chrome / kjd--idna | 44 | 4840 | 1798691359 |
| chrome / psf--requests | 96 | 4237 | 1798691359 |
| chrome / pypa--packaging | 151 | 3908 | 1798691359 |
| chrome / sindresorhus--escape-string-regexp | 16 | 4916 | 1798687756 |
| firefox-engine / cfornesa--slop-resurrector | 242 | 3187 | 1798691359 |
| webkit-engine / cfornesa--slop-resurrector | 242 | 2946 | 1798691359 |
| safari / cfornesa--slop-resurrector | 242 | 3427 | 1798691359 |
| safari / cfornesa--slop-resurrector-parity-fixture | 21 | 27 | 1798691879 |

The anonymous Chrome fixture completed on the live host in 63 ms from Run to report. The later attempt to capture rate headers hit the hourly limit with reset 2026-12-31T04:17:35Z. It was not counted as a pass. The real Safari anonymous fixture completed in 60 ms and recorded 21 responses with a minimum remaining count of 27. The Firefox and WebKit engine fixture runs also completed without a token.

## Harness change

Only tools/line3-s4-live-parity.mjs changed. It pins the self repo to the base commit. It adds an owner-operated local capture page, reference selections, a next-repo control, rate headers, tree and blob hash lists, and separate read and run timing. The capture uses the built page and its worker result. It downloads comparison records on the owner's click. It does not read token values. The Playwright mode records rate headers and supports headed engine runs. The product files and the build inputs are unchanged.

## Closing checks

The closing clean build deleted dist and ran npm run build. The test selection included all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js.

| Suite | Tests | Pass | Fail | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Gate 0 | 339 | 338 | 0 | 1 |
| Closing | 339 | 338 | 0 | 1 |

The branch self audit used SRS.md and own-code no. The answer was Unclear, with 135 parts and 25 unread entries. The full part comparison against Gate 0 found 0 added, 0 removed and 0 changed parts. The file account is below.

| File | Added | Removed | Changed |
| --- | ---: | ---: | ---: |
| tools/line3-s4-live-parity.mjs | 0 | 0 | 0 |
| docs/LINE3-REMOTE-S4-RERUN-PROOF.md | 0 | 0 | 0 |

The diff against the base names only the two files in this account. The proof and harness are the only stage files. No run output, database or environment file is committed.

## Pass lines

- P1 PASS. The base pin, suite, fixture pins and ten evaluation pins match.
- P2 PASS. All required browser and input records match after A1 to A6 rules. The two expected checkout conversions are listed above.
- P3 PASS. No better licence answer or changed verdict was found.
- P4 PASS. Fetch and run took 12.44 seconds on the real Chrome self run.
- P5 PASS. The live anonymous fixture completed. The later rate-blocked attempt is recorded above.
- P6 PASS. The live fixture link family matches the Node records.
- P7 PASS. The clean suite and self licence account match. The branch contains only the two named stage files. The branch is pushed without a merge or issue closure.

## S5 reliance

S5 may rely on the pinned clean references, the stored-byte checks, the live desktop parity records, the licence comparison and the closing suite. The real iOS Safari and Android Chrome runs remain unproven. The selected-repo token does not prove access to private repos outside that selection. S5 must run its own licence test on clean clones. S7 remains gated on the accounts stage after S6.
