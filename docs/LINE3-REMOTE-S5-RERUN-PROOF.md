# Line 3 remote S5 re-run proof

Stage verdict: FAIL. E4 fails. The page keeps its current sentence.

## Gate 0

`git ls-remote` returned `e45a5ab994f3680ced449691a6c288e7ecc308bd` for `codex/line3-remote-s5-setuppy-fix`. It matched the supplied pin character for character. The fresh clone had that HEAD. Main was `a9837cc8abd807084f338a951cb65e0114b11fa7`. The pins below came from `docs/LINE3-EVAL-RERUN4.md` at that main tip. No evaluation setup ran.

The clean build removed dist, ran npm run build, and selected all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js. The suite gave 343 tests, 342 pass, 0 fail and 1 skipped. The self command was `node dist/cli.js licence --repo . --own-code no --json`. It returned Unclear with 135 parts. Tool 0.38.0, schema 1.2, rules 8.

## P1. Clean clones

Each path is relative to `/Users/Fornesus/Code/slop-resurrector-line3-s5-records/`. Each clone was at its pin. No packages were installed in the clones. No submodule contents were filled. Status was clean before and after the licence run. The httpie clone used `cli` from the start.

| Repo | Pin | Folder | Status before / after |
|---|---|---|---|
| escape-string-regexp | `a7f7dabaf336bda98d2166848af15d9168b10bcf` | `escape-string-regexp` | clean / clean |
| hasown | `65c9fc9cabca2f10170a5d037d2f7f9f6380e80f` | `hasown` | clean / clean |
| underscore | `e4743ab712b8ab42ad4ccb48b155034d02394e4d` | `underscore` | clean / clean |
| node-tutorial | `5be3eef6850da6b7649b65671b91f494340b24d7` | `node-tutorial-for-frontend-devs` | clean / clean |
| six | `c8e394065cd541a16c040515dc0afb85cf22a7c3` | `six` | clean / clean |
| idna | `90dd38fc89ac02e34ca94e679f90b70945342149` | `idna` | clean / clean |
| chardet | `fa905b359cbcaba93a35fd6429ba9ec4b156c1c1` | `chardet` | clean / clean |
| requests | `c2b307dbefe21177af03f9feb37181a89a799fcc` | `requests` | clean / clean |
| httpie | `42af2f786f4e3bf005636aca02e4442128f0115e` | `cli` | clean / clean |
| packaging | `914ad35fce39be11e4c997aea03cfb57537f60aa` | `packaging` | clean / clean |

## P2. Frozen labels

SHA-256 of the frozen labels.json bytes: `eeb8503939df41bda641b985bc9d9733303d01f29c6f0d2318aa9c2a44dd35f9`. The labels were written from the clean files before any clone licence run. Each row records the part, kind, answer, file, line and source text. The source files included manifests, setup.py, requirement files, root licences and bundled notices. No installed metadata was read. Development parts were recorded separately. The underscore notice at test/vendor/qunit.js:1996 is a labelled MIT part. The httpie colorama part is conditional runtime from setup.py:39 and the Windows condition at setup.py:47–49.

The use was to change the code, then give it, sell it, or host it for others. Root code was not ours. The worst non-development answer sets the total. Section 3.2 requires Unclear when indirect packages are not listed. All ten hand totals and tool totals were Unclear.

The hasown safe-publish-latest label cites a script at package.json:15. The name is not in devDependencies. This is a label error in the frozen data. The raw score below retains it as missed. The label was not changed. Excluding it gives 90 scored parts and 2 other-wrong parts. The verdicts do not change.

## P3 and P4. Runs and scores

The base Node tool ran once per clone with `node dist/cli.js licence --repo <path> --json`. Full JSON answers, labels, clone records and scores are in the external lane records folder. A wrong answer takes priority over wrong evidence. Development counts are subsets of the totals.

| Repo | Right | Wrong | Missed | Extra | Dev right / missed | Total |
|---|---:|---:|---:|---:|---:|---|
| escape-string-regexp | 4 | 0 | 0 | 0 | 3 / 0 | Unclear |
| hasown | 18 | 0 | 1 | 0 | 16 / 1 | Unclear |
| underscore | 9 | 1 | 0 | 0 | 6 / 0 | Unclear |
| node-tutorial | 9 | 0 | 0 | 0 | 0 / 0 | Unclear |
| six | 2 | 0 | 0 | 0 | 0 / 0 | Unclear |
| idna | 1 | 0 | 0 | 0 | 0 / 0 | Unclear |
| chardet | 3 | 0 | 0 | 0 | 0 / 0 | Unclear |
| requests | 17 | 0 | 1 | 0 | 10 / 1 | Unclear |
| httpie | 23 | 0 | 0 | 0 | 14 / 0 | Unclear |
| packaging | 2 | 0 | 0 | 0 | 0 / 0 | Unclear |
| Total | 88 | 1 | 2 | 0 | | |

E1 PASS. Zero wrong Allowed parts. E2 PASS. Zero wrong Allowed totals.

E3 PASS. The raw other-wrong rate is 3 of 91 (3.30%). Excluding the hasown label error gives 2 of 90 (2.22%). Both are below 1 in 10.

E4 FAIL. Two frozen labels have no tool part or tool evidence. One is the hasown label error above. The other is requests pytest-xdist at setup.py:55, in test_requirements. setup.py:102 passes that list to tests_require. The tool returned the other development parts from requirements-dev.txt and setup.py. All 89 emitted parts have a file and a line in the clone. The underscore notice at test/vendor/qunit.js:1996 says “Released under the MIT license.” The tool returned Unclear at that line. The hand answer was Allowed with conditions. This is the one wrong answer.

E5 PASS. All ten pins and Git statuses stayed unchanged. The post-run clean build and suite matched the baseline.

## P5. Final gates

| Measure | Before | After | Delta |
|---|---:|---:|---:|
| Tests | 343 | 343 | 0 |
| Pass | 342 | 342 | 0 |
| Fail | 0 | 0 | 0 |
| Skipped | 1 | 1 | 0 |
| Self parts | 135 | 135 | 0 |

The self answers were identical as JSON. Both were Unclear. The self answer, tool version, schema and rules had zero change.

The page keeps “This version does not show a licence answer. Its licence test has not passed.” No page change was made. The page must never print the 79 of 79 number. Any future licence answer on the page must carry both R4 coverage sentences.

> Licence coverage: this run read the files in the repo only. Installed packages were not read.
>
> A local run with installed packages can give a different answer, including Not allowed.

No product code was changed. No merge or issue closure was performed.
