# Line 3 remote S5 fix proof

## Gate 0

PASS. git ls-remote returned `1d0814fa232700e2a9e62d88023a6d8427a5642c` for `codex/line3-remote-s5-licence-test`. The fresh clone used that tip. The proof at docs/LINE3-REMOTE-S5-PROOF.md was read in full.

The clean build removed dist and ran npm run build. The suite selected all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js. The base had 339 tests, 338 pass, 0 fail and 1 skipped. Tool 0.38.0, schema 1.2, rules 8. The self run used `licence --repo . --own-code no --json`. It returned Unclear with 135 parts.

## Base reproductions and fix checks

The four new checks ran against the base collector before the fix and against the fixed collector. The base output was as follows.

```text
✖ Licence Setup variable requirements
✖ Licence Setup variable extras
✔ Licence Setup unresolved variable
✖ Licence Root package without licence file
tests 4, pass 1, fail 3
```

The first two checks found no source for the expected parts. The root check found null for the file. The unresolved name produced no dependency.

| Check | Base | Fix |
|---|---|---|
| Setup variable requirements | FAIL | PASS |
| Setup variable extras | FAIL | PASS |
| Setup unresolved variable | PASS | PASS |
| Root package without licence file | FAIL | PASS |

The fixed run gave 4 pass and 0 fail. The existing L3 case 8b root check now expects package.json:1.

## Changes

- src/collectors/licence.ts reads simple literal lists and dictionaries and resolves names in the same file. It also reads a starred reference to a literal list. This is needed for the httpie development list. It records the line of each string. Conditional extra keys that start with a colon identify runtime parts. Named extras identify development parts. No Python code runs. Unresolved expressions stay unresolved.
- The root collector keeps the licence evidence when present. When no licence source exists, it uses the readable package or project file at line 1.
- src/collectors/licence.checks.ts contains the four checks and the updated root assertion.

The assumption is that named extras represent development or optional parts, consistent with the existing licence checks. A leading colon identifies an environment condition. The collector does not evaluate Python expressions or execute setup.py.

## Regression results

| Check | Base | Fix |
|---|---|---|
| Tests | 339 | 343 |
| Pass | 338 | 342 |
| Fail | 0 | 0 |
| Skipped | 1 | 1 |
| Self answer | Unclear | Unclear |
| Self parts | 135 | 135 |

The self JSON parts were equal. Added 0, removed 0, changed 0. The recorded parity harness returned 119 cases and 0 differences. The full S5 test was not run.

## Pinned spot checks

Fresh clones used the canonical folder names requests and cli. No packages were installed in either clone. Both Git working trees were clean after the runs.

### requests

Pin `c2b307dbefe21177af03f9feb37181a89a799fcc`. Total Unclear, 17 parts.

| Part | Kind | Answer | Source |
|---|---|---|---|
| certifi | runtime | Unclear | `setup.py:48` |
| chardet | runtime | Unclear | `setup.py:45` |
| cryptography | development | Unclear | `setup.py:104` |
| idna | runtime | Unclear | `setup.py:46` |
| pyopenssl | development | Unclear | `setup.py:104` |
| pysocks | development | Unclear | `setup.py:105` |
| urllib3 | runtime | Unclear | `setup.py:47` |
| win-inet-pton | development | Unclear | `setup.py:106` |

### httpie

Pin `42af2f786f4e3bf005636aca02e4442128f0115e`. Total Unclear, 23 parts.

| Part | Kind | Answer | Source |
|---|---|---|---|
| charset-normalizer | runtime | Unclear | `setup.py:31` |
| colorama | conditional runtime | Unclear | `setup.py:39` |
| defusedxml | runtime | Unclear | `setup.py:32` |
| flake8 | development | Unclear | `setup.py:18` |
| flake8-comprehensions | development | Unclear | `setup.py:19` |
| flake8-deprecated | development | Unclear | `setup.py:20` |
| flake8-mutable | development | Unclear | `setup.py:21` |
| flake8-tuple | development | Unclear | `setup.py:22` |
| jinja2 | development | Unclear | `setup.py:28` |
| pygments | runtime | Unclear | `setup.py:34` |
| pyopenssl | development | Unclear | `setup.py:23` |
| pytest | development | Unclear | `setup.py:12` |
| pytest-cov | development | Unclear | `setup.py:24` |
| pytest-httpbin | development | Unclear | `setup.py:13` |
| pyyaml | development | Unclear | `setup.py:25` |
| requests | runtime | Unclear | `setup.py:33` |
| requests-toolbelt | runtime | Unclear | `setup.py:35` |
| responses | development | Unclear | `setup.py:14` |
| setuptools | runtime | Unclear | `setup.py:36` |
| twine | development | Unclear | `setup.py:26` |
| wheel | development | Unclear | `setup.py:27` |

## Landing

The diff contains only the following files.

- src/collectors/licence.ts
- src/collectors/licence.checks.ts
- docs/LINE3-REMOTE-S5-FIX-PROOF.md

Branch `codex/line3-remote-s5-setuppy-fix`. No merge or issue closure was performed.
