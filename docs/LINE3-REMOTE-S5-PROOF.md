# Line 3 remote S5 licence test

**Gate verdict: FAIL.** The page keeps its current sentence: “This version does not show a licence answer. Its licence test has not passed.”

## Gate 0

PASS. `git ls-remote` returned `f77a3fb3e5f11ed01e5f7ce956989b29466db71b` for `codex/line3-remote-s4-rerun`. It matched the requested pin. The fresh tool clone used that commit. Main was `a9837cc8abd807084f338a951cb65e0114b11fa7`. The ten pins below came from `docs/LINE3-EVAL-RERUN4.md` at that commit. Repository URLs came from `docs/LINE3-EVAL-GATE.md` at the same commit.

The tool build used its own installed dependencies. No evaluation repo received packages. The clean build removed dist and ran npm run build. The suite selected all *checks.js files except dist/checkers/absence-checks.js, dist/checkers/evidence-checks.js and dist/checkers/intent-checks.js.

| Check | Before | After | Delta |
|---|---|---|---|
| Tests | 339 | 339 | 0 |
| Pass | 338 | 338 | 0 |
| Fail | 0 | 0 | 0 |
| Skipped | 1 | 1 | 0 |
| Self answer | Unclear | Unclear | 0 |
| Self parts | 135 | 135 | 0 |
| Tool / schema / rules | 0.38.0 / 1.2 / 8 | 0.38.0 / 1.2 / 8 | 0 |

The self check used `licence --repo . --own-code no --json`.

## P1 Clean clones

Each clone was detached at its pin. Git status was clean before and after the run and at the final check. No packages were installed. No submodule contents were filled. The paths below are under `/Users/Fornesus/Code/slop-resurrector-line3-s5-records/clones/`.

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

The httpie run used the folder name `httpie`. GitHub redirected the old URL to `httpie/cli`. The folder was renamed to `cli` after the run. This did not change its Git contents. The canonical folder name was therefore not in use during that run.

## P2 Frozen labels

The labels used the root licence files, source notices, bundled licence files, package files and Python project and requirement files in the clean clones. No installed metadata was available or read. A dependency without a licence in the clone was labelled Unclear. Development parts were recorded separately. The use was “You change this code, then give it, sell it, or host it for others.” Root code was not ours. The worst non-development answer determines the total. Section 3.2 also requires Unclear when indirect packages are not listed. All ten hand totals were Unclear.

Frozen labels JSON SHA-256 `ae75a175af3c97887bb47462b9b96c7c79479d6f629edb124fb080bf8c1dff6c`. The JSON and full run answers remain in the separate lane records folder. The JSON was not changed after the runs.

Label errors found after the freeze were recorded here. The underscore labels omitted the separate notice at test/vendor/qunit.js:1996. The tool returned it as Unclear. It is an extra row caused by the label omission. The httpie label marked colorama as development only. setup.py:29 lists it for Windows use. It is a conditional runtime part. The counts below retain the frozen labels.

## P3 and P4 Results

The tool ran once per clone with `node dist/cli.js licence --repo <path> --json`. All ten totals were Unclear. No product code was changed.

| Repo | Right | Wrong | Missed | Extra | Wrong evidence | Dev right / missed | Total |
|---|---:|---:|---:|---:|---:|---:|---|
| escape-string-regexp | 4 | 0 | 0 | 0 | 0 | 3 / 0 | Unclear |
| hasown | 18 | 0 | 0 | 0 | 0 | 16 / 0 | Unclear |
| underscore | 9 | 0 | 0 | 1 | 0 | 6 / 0 | Unclear |
| node-tutorial | 8 | 0 | 0 | 0 | 1 | 0 / 0 | Unclear |
| six | 2 | 0 | 0 | 0 | 0 | 0 / 0 | Unclear |
| idna | 1 | 0 | 0 | 0 | 0 | 0 / 0 | Unclear |
| chardet | 3 | 0 | 0 | 0 | 0 | 0 / 0 | Unclear |
| requests | 13 | 0 | 4 | 0 | 0 | 10 / 0 | Unclear |
| httpie | 2 | 0 | 21 | 0 | 0 | 0 / 15 | Unclear |
| packaging | 2 | 0 | 0 | 0 | 0 | 0 / 0 | Unclear |
| Total | 62 | 0 | 25 | 1 | 1 | 35 / 15 | Unclear in all ten |

The raw other-wrong count is 27 of 88 labelled parts (30.7%). Excluding the extra row caused by the label omission gives 26 of 88 (29.5%). Development counts use the frozen kind. The colorama kind error does not change the missed count. A wrong answer takes priority over wrong evidence.

- E1 PASS. Zero wrong Allowed parts.
- E2 PASS. Zero wrong Allowed totals.
- E3 FAIL. The other-wrong rate exceeds 1 in 10.
- E4 FAIL. The tutorial root has no source location. The 25 missed parts have no tool evidence. The 63 other emitted parts have a file and line in the clone.
- E5 PASS for pins, unchanged Git contents and suite counts. All ten stayed at their pins. The canonical folder exception is recorded in P1.

### Part evidence

Each row gives the frozen answer and evidence, then the tool answer and evidence. A dash means the tool returned no part or no source location. The full JSON answers remain in the lane records.

#### escape-string-regexp

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| ava | dependency (dev) | Unclear (no readable licence), `package.json:38` “"ava": "^3.15.0",” | Unclear, `package.json:38` | right |
| tsd | dependency (dev) | Unclear (no readable licence), `package.json:39` “"tsd": "^0.14.0",” | Unclear, `package.json:39` | right |
| xo | dependency (dev) | Unclear (no readable licence), `package.json:40` “"xo": "^0.38.2"” | Unclear, `package.json:40` | right |
| . | root | Allowed with conditions (MIT), `license:1` “MIT License” | Allowed with conditions, `package.json:5` | right |

#### hasown

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| function-bind | dependency | Unclear (no readable licence), `package.json:51` “"function-bind": "^1.1.2"” | Unclear, `package.json:51` | right |
| @arethetypeswrong/cli | dependency (dev) | Unclear (no readable licence), `package.json:54` “"@arethetypeswrong/cli": "^0.18.5",” | Unclear, `package.json:54` | right |
| @ljharb/eslint-config | dependency (dev) | Unclear (no readable licence), `package.json:55` “"@ljharb/eslint-config": "^22.2.4",” | Unclear, `package.json:55` | right |
| @ljharb/tsconfig | dependency (dev) | Unclear (no readable licence), `package.json:56` “"@ljharb/tsconfig": "^0.3.2",” | Unclear, `package.json:56` | right |
| @types/function-bind | dependency (dev) | Unclear (no readable licence), `package.json:57` “"@types/function-bind": "^1.1.10",” | Unclear, `package.json:57` | right |
| @types/tape | dependency (dev) | Unclear (no readable licence), `package.json:58` “"@types/tape": "^5.8.1",” | Unclear, `package.json:58` | right |
| auto-changelog | dependency (dev) | Unclear (no readable licence), `package.json:59` “"auto-changelog": "^2.6.1",” | Unclear, `package.json:59` | right |
| eslint | dependency (dev) | Unclear (no readable licence), `package.json:60` “"eslint": "^10.10.0",” | Unclear, `package.json:60` | right |
| evalmd | dependency (dev) | Unclear (no readable licence), `package.json:61` “"evalmd": "^0.0.22",” | Unclear, `package.json:61` | right |
| in-publish | dependency (dev) | Unclear (no readable licence), `package.json:62` “"in-publish": "^2.0.1",” | Unclear, `package.json:62` | right |
| jiti | dependency (dev) | Unclear (no readable licence), `package.json:63` “"jiti": "^0.0.0",” | Unclear, `package.json:63` | right |
| mock-property | dependency (dev) | Unclear (no readable licence), `package.json:64` “"mock-property": "^1.1.2",” | Unclear, `package.json:64` | right |
| npmignore | dependency (dev) | Unclear (no readable licence), `package.json:65` “"npmignore": "^0.3.5",” | Unclear, `package.json:65` | right |
| nyc | dependency (dev) | Unclear (no readable licence), `package.json:66` “"nyc": "^10.3.2",” | Unclear, `package.json:66` | right |
| safe-publish-latest | dependency (dev) | Unclear (no readable licence), `package.json:15` “"prepublishOnly": "safe-publish-latest",” | Unclear, `package.json:15` | right |
| tape | dependency (dev) | Unclear (no readable licence), `package.json:68` “"tape": "^5.10.2",” | Unclear, `package.json:68` | right |
| typescript | dependency (dev) | Unclear (no readable licence), `package.json:69` “"typescript": "next"” | Unclear, `package.json:69` | right |
| . | root | Allowed with conditions (MIT), `LICENSE:1` “MIT License” | Allowed with conditions, `package.json:45` | right |

#### underscore

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| QUnit | bundled | Allowed with conditions (MIT), `test/vendor/qunit.js:6` “* Released under the MIT license” | Allowed with conditions, `test/vendor/qunit.js:6` | right |
| QUnit Extras | bundled | Allowed with conditions (MIT), `test/vendor/qunit-extras.js:5` “* Available under MIT license <http://mths.be/mit>” | Allowed with conditions, `test/vendor/qunit-extras.js:5` | right |
| docco | dependency (dev) | Unclear (no readable licence), `package.json:20` “"docco": "*",” | Unclear, `package.json:20` | right |
| eslint | dependency (dev) | Unclear (no readable licence), `package.json:21` “"eslint": "0.6.x",” | Unclear, `package.json:21` | right |
| karma | dependency (dev) | Unclear (no readable licence), `package.json:22` “"karma": "~0.12.31",” | Unclear, `package.json:22` | right |
| karma-qunit | dependency (dev) | Unclear (no readable licence), `package.json:23` “"karma-qunit": "~0.1.4",” | Unclear, `package.json:23` | right |
| qunit-cli | dependency (dev) | Unclear (no readable licence), `package.json:24` “"qunit-cli": "~0.2.0",” | Unclear, `package.json:24` | right |
| uglify-js | dependency (dev) | Unclear (no readable licence), `package.json:25` “"uglify-js": "2.4.x"” | Unclear, `package.json:25` | right |
| . | root | Allowed with conditions (MIT), `LICENSE:4` “Permission is hereby granted, free of charge, to any person” | Allowed with conditions, `package.json:35` | right |
| test/vendor/qunit.js notice | bundled | No frozen label | Unclear, `test/vendor/qunit.js:1996` | extra |

#### node-tutorial

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| cookie-parser | dependency | Unclear (no readable licence), `package.json:9` “"cookie-parser": "~1.4.4",” | Unclear, `package.json:9` | right |
| debug | dependency | Unclear (no readable licence), `package.json:10` “"debug": "~2.6.9",” | Unclear, `package.json:10` | right |
| ejs | dependency | Unclear (no readable licence), `package.json:11` “"ejs": "~2.6.1",” | Unclear, `package.json:11` | right |
| express | dependency | Unclear (no readable licence), `package.json:12` “"express": "~4.16.1",” | Unclear, `package.json:12` | right |
| http-errors | dependency | Unclear (no readable licence), `package.json:13` “"http-errors": "~1.6.3",” | Unclear, `package.json:13` | right |
| mongodb | dependency | Unclear (no readable licence), `package.json:14` “"mongodb": "^3.5.4",” | Unclear, `package.json:14` | right |
| monk | dependency | Unclear (no readable licence), `package.json:15` “"monk": "^7.1.2",” | Unclear, `package.json:15` | right |
| morgan | dependency | Unclear (no readable licence), `package.json:16` “"morgan": "~1.9.1"” | Unclear, `package.json:16` | right |
| . | root | Unclear (no readable licence), `package.json:1` “{” | Unclear — no source location | wrong evidence |

#### six

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| six source licence | bundled | Allowed with conditions (MIT), `setup.py:3` “# Permission is hereby granted, free of charge, to any person obtaining a copy” | Allowed with conditions, `setup.py:1` | right |
| . | root | Allowed with conditions (MIT), `LICENSE:3` “Permission is hereby granted, free of charge, to any person obtaining a copy of” | Allowed with conditions, `LICENSE:1` | right |

#### idna

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| . | root | Allowed with conditions (BSD-3-Clause), `LICENSE.md:1` “BSD 3-Clause License” | Allowed with conditions, `LICENSE.md:1` | right |

#### chardet

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| sphinx | dependency | Unclear (no readable licence), `docs/requirements.txt:1` “sphinx” | Unclear, `docs/requirements.txt:1` | right |
| sphinx-rtd-theme | dependency | Unclear (no readable licence), `docs/requirements.txt:2` “sphinx_rtd_theme>=1.0.0,<2” | Unclear, `docs/requirements.txt:2` | right |
| . | root | Unclear (LGPL-2.1-or-later), `LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” | Unclear, `LICENSE:1` | right |

#### requests

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| ext | bundled | Unclear (no readable licence), `ext/LICENSE:1` “Copyright 2019 Kenneth Reitz. All rights reserved.” | Unclear, `ext/LICENSE:1` | right |
| theme | bundled | Unclear (no readable licence), `docs/_themes/LICENSE:13` “Redistribution and use in source and binary forms of the theme, with or” | Unclear, `docs/_themes/LICENSE:1` | right |
| certifi | dependency | Unclear (no readable licence), `setup.py:48` “'certifi>=2017.4.17'” | — | missed |
| chardet | dependency | Unclear (no readable licence), `setup.py:45` “'chardet>=3.0.2,<5',” | — | missed |
| idna | dependency | Unclear (no readable licence), `setup.py:46` “'idna>=2.5,<3',” | — | missed |
| urllib3 | dependency | Unclear (no readable licence), `setup.py:47` “'urllib3>=1.21.1,<1.27',” | — | missed |
| cryptography | dependency (dev) | Unclear (no readable licence), `setup.py:104` “'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'],” | Unclear, `setup.py:104` | right |
| httpbin | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:3` “pytest-httpbin<1.0” | Unclear, `requirements-dev.txt:5` | right |
| pyopenssl | dependency (dev) | Unclear (no readable licence), `setup.py:104` “'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'],” | Unclear, `setup.py:104` | right |
| pysocks | dependency (dev) | Unclear (no readable licence), `setup.py:56` “'PySocks>=1.5.6, !=1.5.7',” | Unclear, `setup.py:105` | right |
| pytest | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:1` “pytest>=2.8.0,<=3.10.1” | Unclear, `requirements-dev.txt:1` | right |
| pytest-cov | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:2` “pytest-cov” | Unclear, `requirements-dev.txt:2` | right |
| pytest-httpbin | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:3` “pytest-httpbin<1.0” | Unclear, `requirements-dev.txt:3` | right |
| pytest-mock | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:4` “pytest-mock==2.0.0” | Unclear, `requirements-dev.txt:4` | right |
| wheel | dependency (dev) | Unclear (no readable licence), `requirements-dev.txt:6` “wheel” | Unclear, `requirements-dev.txt:6` | right |
| win-inet-pton | dependency (dev) | Unclear (no readable licence), `setup.py:106` “'socks:sys_platform == "win32" and python_version == "2.7"': ['win_inet_pton'],” | Unclear, `setup.py:106` | right |
| . | root | Allowed with conditions (Apache-2.0), `LICENSE:3` “Version 2.0, January 2004” | Allowed with conditions, `LICENSE:3` | right |

#### httpie

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| Spack recipe | bundled | Allowed with conditions (Apache-2.0 OR MIT), `docs/packaging/spack/package.py:4` “# SPDX-License-Identifier: (Apache-2.0 OR MIT)” | Allowed with conditions, `docs/packaging/spack/package.py:4` | right |
| charset-normalizer | dependency | Unclear (no readable licence), `setup.py:31` “'charset_normalizer>=2.0.0',” | — | missed |
| defusedxml | dependency | Unclear (no readable licence), `setup.py:32` “'defusedxml>=0.6.0',” | — | missed |
| pygments | dependency | Unclear (no readable licence), `setup.py:34` “'Pygments>=2.5.2',” | — | missed |
| requests | dependency | Unclear (no readable licence), `setup.py:33` “'requests[socks]>=2.22.0',” | — | missed |
| requests-toolbelt | dependency | Unclear (no readable licence), `setup.py:35` “'requests-toolbelt>=0.9.1',” | — | missed |
| setuptools | dependency | Unclear (no readable licence), `setup.py:36` “'setuptools',” | — | missed |
| colorama | dependency (dev) | Unclear (no readable licence), `setup.py:39` “'colorama>=0.2.4',” | — | missed |
| flake8 | dependency (dev) | Unclear (no readable licence), `setup.py:18` “'flake8',” | — | missed |
| flake8-comprehensions | dependency (dev) | Unclear (no readable licence), `setup.py:19` “'flake8-comprehensions',” | — | missed |
| flake8-deprecated | dependency (dev) | Unclear (no readable licence), `setup.py:20` “'flake8-deprecated',” | — | missed |
| flake8-mutable | dependency (dev) | Unclear (no readable licence), `setup.py:21` “'flake8-mutable',” | — | missed |
| flake8-tuple | dependency (dev) | Unclear (no readable licence), `setup.py:22` “'flake8-tuple',” | — | missed |
| jinja2 | dependency (dev) | Unclear (no readable licence), `setup.py:28` “'Jinja2'” | — | missed |
| pyopenssl | dependency (dev) | Unclear (no readable licence), `setup.py:23` “'pyopenssl',” | — | missed |
| pytest | dependency (dev) | Unclear (no readable licence), `setup.py:12` “'pytest',” | — | missed |
| pytest-cov | dependency (dev) | Unclear (no readable licence), `setup.py:24` “'pytest-cov',” | — | missed |
| pytest-httpbin | dependency (dev) | Unclear (no readable licence), `setup.py:13` “'pytest-httpbin>=0.0.6',” | — | missed |
| pyyaml | dependency (dev) | Unclear (no readable licence), `setup.py:25` “'pyyaml',” | — | missed |
| responses | dependency (dev) | Unclear (no readable licence), `setup.py:14` “'responses',” | — | missed |
| twine | dependency (dev) | Unclear (no readable licence), `setup.py:26` “'twine',” | — | missed |
| wheel | dependency (dev) | Unclear (no readable licence), `setup.py:27` “'wheel',” | — | missed |
| . | root | Allowed with conditions (BSD-3-Clause), `LICENSE:3` “Redistribution and use in source and binary forms, with or without” | Allowed with conditions, `LICENSE:1` | right |

#### packaging

| Part | Kind | Hand answer and evidence | Tool answer and source | Result |
|---|---|---|---|---|
| hatch licence parser | bundled | Allowed with conditions (MIT), `src/packaging/licenses/__init__.py:10` “# Permission is hereby granted, free of charge, to any person obtaining a copy of this” | Allowed with conditions, `src/packaging/licenses/__init__.py:1` | right |
| . | root | Allowed with conditions (Apache-2.0 OR BSD-2-Clause), `LICENSE:1` “This software is made available under the terms of *either* of the licenses” | Allowed with conditions, `LICENSE:1` | right |

### Failure detail

The requests run missed certifi, chardet, idna and urllib3. The install_requires field refers to a variable in setup.py. The source lines are listed in the table. The tool read the literal extras and the development requirements.

The httpie run missed charset-normalizer, defusedxml, pygments, requests, requests-toolbelt, setuptools and colorama. It also missed the 15 frozen development parts listed above. The setup.py file refers to variables for install_requires and extras_require. The tool returned the root and the Spack notice only.

The tutorial root returned Unclear with no file or line. The hand label used package.json and the absence of a root licence file.

The page must keep the current sentence stated at the top. The page has no change in this stage. If a later stage shows licence answers, R4 requires both sentences below. The page must never print the 79 of 79 number. No merge or issue closure was performed.

> Licence coverage: this run read the files in the repo only. Installed packages were not read.
>
> A local run with installed packages can give a different answer, including Not allowed.
