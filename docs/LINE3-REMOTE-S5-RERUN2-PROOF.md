# Line 3 remote S5 second re-run proof

Stage verdict: FAIL. E4 fails. The page keeps its current sentence.

## Gate 0

PASS. `git ls-remote` returned `b7a0bab86bab7ececc06f4d5bf6e589abcab8296` for `codex/line3-remote-s5-fix2`. The fresh clone HEAD matched character for character. Main was `a9837cc8abd807084f338a951cb65e0114b11fa7`. The ten pins came from `docs/LINE3-EVAL-RERUN4.md` at that commit. No evaluation setup ran.

The clean build removed dist, ran `npm run build`, and ran all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js. The self command `node dist/cli.js licence --repo . --own-code no --json` returned Unclear with 135 parts. Tool 0.38.0, schema 1.2, rules 8.

## P1. Clean clones

Paths are relative to `/Users/Fornesus/Code/slop-resurrector-line3-s5-rerun2-records/`. Each clone was detached at its pin. No packages were installed and no submodule contents were filled. The httpie folder was named cli from the start. Status was clean before and after the runs and at the final check.

| Repo | Pin | Folder | Status before / after |
|---|---|---|---|
| escape-string-regexp | `a7f7dabaf336bda98d2166848af15d9168b10bcf` | escape-string-regexp | clean / clean |
| hasown | `65c9fc9cabca2f10170a5d037d2f7f9f6380e80f` | hasown | clean / clean |
| underscore | `e4743ab712b8ab42ad4ccb48b155034d02394e4d` | underscore | clean / clean |
| node-tutorial | `5be3eef6850da6b7649b65671b91f494340b24d7` | node-tutorial-for-frontend-devs | clean / clean |
| six | `c8e394065cd541a16c040515dc0afb85cf22a7c3` | six | clean / clean |
| idna | `90dd38fc89ac02e34ca94e679f90b70945342149` | idna | clean / clean |
| chardet | `fa905b359cbcaba93a35fd6429ba9ec4b156c1c1` | chardet | clean / clean |
| requests | `c2b307dbefe21177af03f9feb37181a89a799fcc` | requests | clean / clean |
| httpie | `42af2f786f4e3bf005636aca02e4442128f0115e` | cli | clean / clean |
| packaging | `914ad35fce39be11e4c997aea03cfb57537f60aa` | packaging | clean / clean |

## P2. Frozen labels

SHA-256 of the frozen labels.json bytes was `08b52d47ab820098adb91821bfeed783cca08af705245f31b225242400ea4493`. The labels were written before the first evaluation licence run. The data records the part, kind, development flag, answer, file, line and source text. The earlier hand evidence and the clean files supplied the labels. No installed metadata was read. The underscore notice at test/vendor/qunit.js:1996 is Allowed with conditions (MIT). Httpie colorama is conditional runtime. Requests pytest-xdist is development at setup.py:55 through tests_require at line 102.

The use was to change the code, then give it, sell it, or host it for others. Root code was not ours. The worst non-development answer sets the total. Section 3.2 requires Unclear when indirect packages are not listed. All ten hand totals and tool totals were Unclear. Development counts are recorded separately.

The hasown safe-publish-latest label was excluded as requested. The earlier proof called it a script-only name at package.json:15. The pinned file also lists it in devDependencies at line 67. This conflicts with the earlier label rationale. It was not labelled or scored. The tool cited the script at line 15. No frozen label was changed.

After the freeze, the six pytest label omission was found. setup.py:51 declares tests_require=["pytest"]. The frozen labels contain no pytest part, as in the earlier records. The tool emitted pytest with the wrong source. It is counted as an extra row. The label data was not changed.

## P3 and P4. Runs and scores

The base Node tool ran once per clone with `node dist/cli.js licence --repo <path> --json`. Full JSON answers, labels, clone records and scores are in the external lane records folder. A wrong answer takes priority over wrong evidence. Development right and missed counts use the frozen labels.

| Repo | Right | Wrong | Missed | Extra | Dev right / missed | Total |
|---|---:|---:|---:|---:|---:|---|
| escape-string-regexp | 4 | 0 | 0 | 0 | 3 / 0 | Unclear |
| hasown | 17 | 0 | 0 | 0 | 15 / 0 | Unclear |
| underscore | 10 | 0 | 0 | 0 | 6 / 0 | Unclear |
| node-tutorial | 9 | 0 | 0 | 0 | 0 / 0 | Unclear |
| six | 2 | 0 | 0 | 1 | 0 / 0 | Unclear |
| idna | 1 | 0 | 0 | 0 | 0 / 0 | Unclear |
| chardet | 3 | 0 | 0 | 0 | 0 / 0 | Unclear |
| requests | 18 | 0 | 0 | 0 | 11 / 0 | Unclear |
| httpie | 23 | 0 | 0 | 0 | 14 / 0 | Unclear |
| packaging | 2 | 0 | 0 | 0 | 0 / 0 | Unclear |
| Total | 89 | 0 | 0 | 1 | 49 / 0 | Unclear |

Requests httpbin and wheel are development in the frozen hand labels. The tool marks both as runtime from requirements-dev.txt:5–6. Their answers are Unclear. The answer counts above retain the hand labels for the development subset.

- E1 PASS. Zero wrong Allowed parts.
- E2 PASS. Zero wrong Allowed totals.
- E3 PASS. One other-wrong row out of 90 scored parts, 1.11%.
- E4 FAIL. The six pytest row cites setup.cfg:11, which reads [tool:pytest]. That line configures pytest and does not declare a dependency. The declaration is setup.py:51, tests_require=["pytest"]. The tool returned Unclear, foundIn none, and no evidence hash. The other scored rows have valid source locations. The excluded hasown row is outside the score.
- E5 PASS. All ten repos stayed at their pins with clean Git status. The post-run clean build and suite matched the baseline.

The page keeps “This version does not show a licence answer. Its licence test has not passed.” No page change was made. The page must never print the 79 of 79 number. Any future licence answer on the page must carry both R4 coverage sentences.

> Licence coverage: this run read the files in the repo only. Installed packages were not read.
>
> A local run with installed packages can give a different answer, including Not allowed.

## P5. Final gates

| Measure | Before | After | Delta |
|---|---:|---:|---:|
| Tests | 347 | 347 | 0 |
| Pass | 346 | 346 | 0 |
| Fail | 0 | 0 | 0 |
| Skipped | 1 | 1 | 0 |
| Self parts | 135 | 135 | 0 |

The self answer was Unclear before and after, with zero change. The complete self JSON files were identical. Parts added 0, removed 0, changed 0. Tool, schema and rules had zero change.

No product code was changed. No merge or issue closure was performed.
