# Line 3 remote S5 third re-run proof

Stage verdict: PASS. E1 to E5 pass.

## Gate 0

PASS. `git ls-remote` returned `12c2a9af893caf1a5e536d37d427ed0df05d0997` for `codex/line3-remote-s5-fix3`. The fresh clone HEAD matched character for character. Main was `a9837cc8abd807084f338a951cb65e0114b11fa7`. The ten pins came from `docs/LINE3-EVAL-RERUN4.md` at that commit. No evaluation setup ran.

The clean build removed dist and ran `npm run build`. The suite selected all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js. The self command `node dist/cli.js licence --repo . --own-code no --json` returned Unclear with 135 parts. Tool 0.38.0, schema 1.2, rules 8.

## P1. Clean clones

Paths are relative to `/Users/Fornesus/Code/slop-resurrector-line3-s5-rerun3-records/`. Each clone was detached at its pin. No packages were installed and no submodule contents were filled. The httpie folder was named cli from the start. Git status was clean before and after each run and at the final check.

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

SHA-256 of the frozen labels.json bytes was `e97652d1b8ad0bbd59dd887822e790b1ee6cae9b48607f9c7a5afd9deec30f50`. The labels were written before any subject licence run. Each row records the repo, part, kind, development flag, answer, file, line and source text. The labels used the clean files and the earlier hand records. Development parts were recorded separately. No installed metadata was read.

The underscore notice at test/vendor/qunit.js:1996 is Allowed with conditions under MIT. Httpie colorama is conditional runtime from setup.py:39 and the Windows condition at lines 47–49. Requests pytest-xdist is development from setup.py:55 and tests_require. Requests httpbin and wheel are development from requirements-dev.txt:5–6.

The six pytest label is development from setup.py:51, tests_require=["pytest"]. The second re-run omitted this label as the earlier records had. The hasown safe-publish-latest label is development from package.json:67. The name also appears in a script at line 15. The declaration is the evidence. The earlier script-only rationale was incorrect. No labels changed after the freeze.

The use was to change the code, then give it, sell it, or host it for others. Root code was not ours. The worst non-development answer sets the total. Section 3.2 requires Unclear when indirect packages are not listed. All ten hand totals and tool totals were Unclear.

## P3 and P4. Runs and scores

The base Node tool ran once per clone with `node dist/cli.js licence --repo <path> --json`. Full JSON answers, labels, scores and clone status records are in the external records folder. A wrong answer takes priority over wrong evidence. Development counts are subsets of the totals.

| Repo | Right | Wrong | Missed | Extra | Dev right / missed | Total |
|---|---:|---:|---:|---:|---:|---|
| escape-string-regexp | 4 | 0 | 0 | 0 | 3 / 0 | Unclear |
| hasown | 18 | 0 | 0 | 0 | 16 / 0 | Unclear |
| underscore | 10 | 0 | 0 | 0 | 6 / 0 | Unclear |
| node-tutorial | 9 | 0 | 0 | 0 | 0 / 0 | Unclear |
| six | 3 | 0 | 0 | 0 | 1 / 0 | Unclear |
| idna | 1 | 0 | 0 | 0 | 0 / 0 | Unclear |
| chardet | 3 | 0 | 0 | 0 | 0 / 0 | Unclear |
| requests | 18 | 0 | 0 | 0 | 11 / 0 | Unclear |
| httpie | 23 | 0 | 0 | 0 | 14 / 0 | Unclear |
| packaging | 2 | 0 | 0 | 0 | 0 / 0 | Unclear |
| Total | 91 | 0 | 0 | 0 | 51 / 0 | Unclear |

- E1 PASS. Zero wrong Allowed parts.
- E2 PASS. Zero wrong Allowed totals.
- E3 PASS. Zero other-wrong parts out of 91 scored parts.
- E4 PASS. All 91 scored parts have valid evidence. The six pytest source is setup.py:51. The hasown safe-publish-latest source is package.json:67. Requests httpbin and wheel cite requirements-dev.txt:5–6. The underscore notice cites test/vendor/qunit.js:1996. The node-tutorial root is Unclear because no licence was found. Its package.json location does not assert a licence.
- E5 PASS. All ten repos stayed at their pins with clean Git status. The post-run clean build and suite matched the baseline.

## P5. Final gates

| Measure | Before | After | Delta |
|---|---:|---:|---:|
| Tests | 351 | 351 | 0 |
| Pass | 350 | 350 | 0 |
| Fail | 0 | 0 | 0 |
| Skipped | 1 | 1 | 0 |
| Self parts | 135 | 135 | 0 |

The self answer was Unclear before and after. The complete self JSON files were identical. Parts added 0, removed 0, changed 0. Tool, schema and rules had zero change.

The page may carry this sentence from S6 on.

> The licence check passed a test on ten repos, read without installed packages.

The page must never print the 79 of 79 number. Licence answers on the page must always carry both R4 coverage sentences.

> Licence coverage: this run read the files in the repo only. Installed packages were not read.
>
> A local run with installed packages can give a different answer, including Not allowed.

No page or product code was changed. No merge or issue closure was performed.
