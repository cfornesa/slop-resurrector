# Line 3 licence evaluation gate

Gate 0: PASS. HEAD and origin/main: `c37288fc8f91112e452a71d1a9ed4dfcb90c157a`. Clean build: remove dist, npm run build, then the CI node:test command. 243 tests, 242 pass, 0 fail, 1 skip. Tool 0.29.0; schema 1.2; rules 4. No differential.

Assumptions: The use is “You change this code, then give it, sell it, or host it for others.” Root code is not ours. The worst rank determines the total. Development only parts do not affect it. Unsupported IDs and missing evidence read Unclear under sections 2 and 3. Labels below use source notices, manifests and installed package metadata. No tool output was read when these labels were written. No label changes are allowed after the run.

Setup: Clones are outside the tool repo. npm installs use --no-package-lock --ignore-scripts --no-audit --no-fund where no lock is tracked. Initial generated locks exceeded 150 entries (escape-string-regexp, hasown, underscore, node-tutorial); they were removed before labelling. The selected underscore 1.8.3 release has vendored QUnit. Python installs use a local .venv without pip and system pip --python .venv install .; requests and chardet are pinned in the httpie install to exercise copyleft. The requests and httpie install commands include requests==2.25.1 and chardet==4.0.0 only for httpie; requests resolves chardet 4.0.0. Setup may use the network. The tool run must not use it.

Invocation: built help and src/cli.ts support `node dist/cli.js licence --repo <path> --own-code no --json`. No change to invocation.

## Blind labels

### escape-string-regexp
URL: https://github.com/sindresorhus/escape-string-regexp  
Commit: `a7f7dabaf336bda98d2166848af15d9168b10bcf`  
Date read: 2026-12-29  
Install: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | MIT | Allowed with conditions | `license:1` “MIT License” |
| ava | dependency (dev) | MIT | Allowed with conditions | `node_modules/ava/package.json:5` “"license": "MIT",” |
| tsd | dependency (dev) | MIT | Allowed with conditions | `node_modules/tsd/package.json:5` “"license": "MIT",” |
| xo | dependency (dev) | MIT | Allowed with conditions | `node_modules/xo/package.json:5` “"license": "MIT",” |

Hand total: **Allowed with conditions**.

### hasown
URL: https://github.com/inspect-js/hasown  
Commit: `65c9fc9cabca2f10170a5d037d2f7f9f6380e80f`  
Date read: 2026-12-29  
Install: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | MIT | Allowed with conditions | `LICENSE:1` “MIT License” |
| function-bind | dependency | MIT | Allowed with conditions | `node_modules/function-bind/package.json:45` “"license": "MIT",” |
| @arethetypeswrong/cli | dependency (dev) | MIT | Allowed with conditions | `node_modules/@arethetypeswrong/cli/package.json:16` “"license": "MIT",” |
| @ljharb/eslint-config | dependency (dev) | MIT | Allowed with conditions | `node_modules/@ljharb/eslint-config/package.json:9` “"license": "MIT",” |
| @ljharb/tsconfig | dependency (dev) | MIT | Allowed with conditions | `node_modules/@ljharb/tsconfig/package.json:28` “"license": "MIT",” |
| @types/function-bind | dependency (dev) | MIT | Allowed with conditions | `node_modules/@types/function-bind/package.json:6` “"license": "MIT",” |
| @types/tape | dependency (dev) | MIT | Allowed with conditions | `node_modules/@types/tape/package.json:6` “"license": "MIT",” |
| auto-changelog | dependency (dev) | MIT | Allowed with conditions | `node_modules/auto-changelog/package.json:69` “"license": "MIT",” |
| eslint | dependency (dev) | MIT | Allowed with conditions | `node_modules/eslint/package.json:239` “"license": "MIT",” |
| evalmd | dependency (dev) | MIT | Allowed with conditions | `node_modules/evalmd/package.json:6` “"license": "MIT",” |
| in-publish | dependency (dev) | ISC | Allowed with conditions | `node_modules/in-publish/package.json:17` “"license": "ISC",” |
| jiti | dependency (dev) | MIT | Allowed with conditions | `node_modules/jiti/package.json:1` “{ "version": "0.0.0", "name": "jiti", "license": "mit" }” |
| mock-property | dependency (dev) | MIT | Allowed with conditions | `node_modules/mock-property/package.json:45` “"license": "MIT",” |
| npmignore | dependency (dev) | MIT | Allowed with conditions | `node_modules/npmignore/package.json:36` “"license": "MIT",” |
| nyc | dependency (dev) | ISC | Allowed with conditions | `node_modules/nyc/package.json:74` “"license": "ISC",” |
| safe-publish-latest | dependency (dev) | MIT | Allowed with conditions | `node_modules/safe-publish-latest/package.json:16` “"license": "MIT",” |
| tape | dependency (dev) | MIT | Allowed with conditions | `node_modules/tape/package.json:142` “"license": "MIT",” |
| typescript | dependency (dev) | Apache-2.0 | Allowed with conditions | `node_modules/typescript/package.json:4` “"license": "Apache-2.0",” |

Hand total: **Allowed with conditions**.

### underscore
URL: https://github.com/jashkenas/underscore  
Commit: `e4743ab712b8ab42ad4ccb48b155034d02394e4d`  
Date read: 2026-12-29  
Install: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | MIT | Allowed with conditions | `LICENSE:4` “Permission is hereby granted, free of charge, to any person” |
| QUnit | bundled | MIT | Allowed with conditions | `test/vendor/qunit.js:6` “* Released under the MIT license” |
| QUnit Extras | bundled | MIT | Allowed with conditions | `test/vendor/qunit-extras.js:5` “* Available under MIT license <http://mths.be/mit>” |
| docco | dependency (dev) | MIT | Allowed with conditions | `node_modules/docco/package.json:13` “"license": "MIT",” |
| eslint | dependency (dev) | MIT | Allowed with conditions | `node_modules/eslint/package.json:71` “"license": "MIT",” |
| karma | dependency (dev) | MIT | Allowed with conditions | `node_modules/karma/package.json:275` “"license": "MIT"” |
| karma-qunit | dependency (dev) | MIT | Allowed with conditions | `node_modules/karma-qunit/package.json:43` “"license": "MIT",” |
| qunit-cli | dependency (dev) | MIT | Allowed with conditions | `node_modules/qunit-cli/readme.md:69` “`qunit-cli` is released under the MIT license.” |
| uglify-js | dependency (dev) | BSD-2-Clause | Allowed with conditions | `node_modules/uglify-js/package.json:6` “"license": "BSD",” |

Hand total: **Allowed with conditions**.

### node-tutorial
URL: https://github.com/cwbuecheler/node-tutorial-for-frontend-devs  
Commit: `5be3eef6850da6b7649b65671b91f494340b24d7`  
Date read: 2026-12-29  
Install: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | no readable licence | Unclear | `package.json:1` “{” |
| cookie-parser | dependency | MIT | Allowed with conditions | `node_modules/cookie-parser/package.json:9` “"license": "MIT",” |
| debug | dependency | MIT | Allowed with conditions | `node_modules/debug/package.json:19` “"license": "MIT",” |
| ejs | dependency | Apache-2.0 | Allowed with conditions | `node_modules/ejs/package.json:14` “"license": "Apache-2.0",” |
| express | dependency | MIT | Allowed with conditions | `node_modules/express/package.json:15` “"license": "MIT",” |
| http-errors | dependency | MIT | Allowed with conditions | `node_modules/http-errors/package.json:10` “"license": "MIT",” |
| mongodb | dependency | Apache-2.0 | Allowed with conditions | `node_modules/mongodb/package.json:85` “"license": "Apache-2.0",” |
| monk | dependency | MIT | Allowed with conditions | `node_modules/monk/package.json:52` “"license": "MIT",” |
| morgan | dependency | MIT | Allowed with conditions | `node_modules/morgan/package.json:9` “"license": "MIT",” |

Hand total: **Unclear**.

### six
URL: https://github.com/benjaminp/six  
Commit: `c8e394065cd541a16c040515dc0afb85cf22a7c3`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | MIT | Allowed with conditions | `LICENSE:3` “Permission is hereby granted, free of charge, to any person obtaining a copy of” |
| six source licence | bundled | MIT | Allowed with conditions | `setup.py:1` “# Copyright (c) 2010-2024 Benjamin Peterson” |
| six | dependency | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/six-1.17.0.dist-info/licenses/LICENSE:1` “Copyright (c) 2010-2024 Benjamin Peterson” |

Hand total: **Allowed with conditions**.

### idna
URL: https://github.com/kjd/idna  
Commit: `90dd38fc89ac02e34ca94e679f90b70945342149`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | BSD-3-Clause | Allowed with conditions | `LICENSE.md:6` “Redistribution and use in source and binary forms, with or without” |
| idna | dependency | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/idna-3.22.dist-info/METADATA:8` “License-Expression: BSD-3-Clause” |

Hand total: **Allowed with conditions**.

### chardet
URL: https://github.com/chardet/chardet  
Commit: `fa905b359cbcaba93a35fd6429ba9ec4b156c1c1`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | LGPL-2.1-or-later | Unclear | `LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” |
| chardet | dependency | LGPL-2.1-or-later | Unclear | `.venv/lib/python3.13/site-packages/chardet-5.2.0.dist-info/licenses/LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” |
| sphinx | dependency | no readable licence | Unclear | `docs/requirements.txt:1` “sphinx” |
| sphinx_rtd_theme | dependency | no readable licence | Unclear | `docs/requirements.txt:2` “sphinx_rtd_theme>=1.0.0,<2” |

Hand total: **Unclear**.

### requests
URL: https://github.com/psf/requests  
Commit: `c2b307dbefe21177af03f9feb37181a89a799fcc`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | Apache-2.0 | Allowed with conditions | `LICENSE:3` “Version 2.0, January 2004” |
| ext | bundled | no readable licence | Unclear | `ext/LICENSE:1` “Copyright 2019 Kenneth Reitz. All rights reserved.” |
| theme | bundled | no readable licence | Unclear | `docs/_themes/LICENSE:13` “Redistribution and use in source and binary forms of the theme, with or” |
| certifi | dependency | MPL-2.0 | Allowed with conditions | `.venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1` “This package contains a modified version of ca-bundle.crt:” |
| chardet | dependency | LGPL-2.1-or-later | Unclear | `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” |
| idna | dependency | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1` “License” |
| requests | dependency | Apache-2.0 | Allowed with conditions | `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/licenses/LICENSE:1` “” |
| urllib3 | dependency | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1` “MIT License” |
| pytest | dependency | no readable licence | Unclear | `requirements-dev.txt:1` “pytest>=2.8.0,<=3.10.1” |
| pytest-cov | dependency | no readable licence | Unclear | `requirements-dev.txt:2` “pytest-cov” |
| pytest-httpbin | dependency | no readable licence | Unclear | `requirements-dev.txt:3` “pytest-httpbin<1.0” |
| pytest-mock | dependency | no readable licence | Unclear | `requirements-dev.txt:4` “pytest-mock==2.0.0” |
| httpbin | dependency | no readable licence | Unclear | `requirements-dev.txt:5` “httpbin==0.7.0” |
| wheel | dependency | no readable licence | Unclear | `requirements-dev.txt:6` “wheel” |

Hand total: **Unclear**.

### httpie
URL: https://github.com/httpie/httpie  
Commit: `42af2f786f4e3bf005636aca02e4442128f0115e`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install . 'requests==2.25.1' 'chardet==4.0.0'`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | BSD-3-Clause | Allowed with conditions | `LICENSE:3` “Redistribution and use in source and binary forms, with or without” |
| Spack recipe | bundled | Apache-2.0 OR MIT | Allowed with conditions | `docs/packaging/spack/package.py:4` “# SPDX-License-Identifier: (Apache-2.0 OR MIT)” |
| pysocks | dependency | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/PySocks-1.7.1.dist-info/LICENSE:1` “Copyright 2006 Dan-Haim. All rights reserved.” |
| certifi | dependency | MPL-2.0 | Allowed with conditions | `.venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1` “This package contains a modified version of ca-bundle.crt:” |
| chardet | dependency | LGPL-2.1-or-later | Unclear | `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” |
| charset-normalizer | dependency | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/charset_normalizer-3.5.3.dist-info/licenses/LICENSE:1` “MIT License” |
| defusedxml | dependency | PSF-2.0 | Unclear | `.venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/LICENSE:1` “PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2” |
| httpie | dependency | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/httpie-2.6.0.dist-info/licenses/LICENSE:1` “Copyright © 2012-2021 Jakub Roztocil <jakub@roztocil.co>” |
| idna | dependency | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1` “License” |
| pygments | dependency | BSD-2-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/pygments-2.21.1.dist-info/licenses/LICENSE:1` “Copyright (c) 2006-2022 by the respective authors (see AUTHORS file).” |
| requests | dependency | Apache-2.0 | Allowed with conditions | `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/LICENSE:1` “” |
| requests-toolbelt | dependency | Apache-2.0 | Allowed with conditions | `.venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/LICENSE:1` “Copyright 2014 Ian Cordasco, Cory Benfield” |
| setuptools | dependency | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/setuptools-84.2.1.dist-info/licenses/LICENSE:1` “Permission is hereby granted, free of charge, to any person obtaining a copy” |
| urllib3 | dependency | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1` “MIT License” |

Hand total: **Unclear**.

### packaging
URL: https://github.com/pypa/packaging  
Commit: `914ad35fce39be11e4c997aea03cfb57537f60aa`  
Date read: 2026-12-29  
Install: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`

| Part | Kind | Licence | Answer | Evidence |
|---|---|---|---|---|
| root | root | Apache-2.0 OR BSD-2-Clause | Allowed with conditions | `LICENSE:1` “This software is made available under the terms of *either* of the licenses” |
| hatch licence parser | bundled | MIT | Allowed with conditions | `src/packaging/licenses/__init__.py:10` “# Permission is hereby granted, free of charge, to any person obtaining a copy of this” |
| packaging | dependency | Apache-2.0 OR BSD-2-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/packaging-26.5.dev0.dist-info/licenses/LICENSE:1` “This software is made available under the terms of *either* of the licenses” |

Hand total: **Allowed with conditions**.

## Comparison

The tool ran with `sandbox-exec -p "(version 1)(allow default)(deny network*)"`. Each clone had the same Git status before and after. No model or network call was needed. Setup downloads are separate.

Label errors: The six and httpie installs include the project itself. The blind labels incorrectly counted that copy as a dependency. These two labels remain above and are excluded from tool error counts. The hand totals for the JavaScript repos also omitted the design rule for unlisted indirect packages. Section 3.2 makes those totals Unclear; the comparison uses that rule. The source labels are unchanged.

Each row below gives the tool answer and its evidence. Missing labels are listed as missed parts. A wrong answer takes precedence over wrong evidence in the counts. Wrong Allowed includes both Allowed and Allowed with conditions. The other-wrong numerator includes missed and extra parts.

### escape-string-regexp
Tool total: **Unclear**. Decider: `{'name': '.', 'file': None, 'line': None}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | MIT | Allowed with conditions | `package.json:5` | Right |
| ava | MIT | Allowed with conditions | `node_modules/ava/package.json:5` | Right |
| tsd | MIT | Allowed with conditions | `node_modules/tsd/package.json:5` | Right |
| xo | MIT | Allowed with conditions | `node_modules/xo/package.json:5` | Right |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 4, right 4, wrong 0, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 0/4 (0.0%); limit 20%.
Not read: `.`: indirect packages are not listed.

### hasown
Tool total: **Unclear**. Decider: `{'name': '.', 'file': None, 'line': None}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | MIT | Allowed with conditions | `package.json:45` | Right |
| @arethetypeswrong/cli | MIT | Allowed with conditions | `node_modules/@arethetypeswrong/cli/package.json:16` | Right |
| @ljharb/eslint-config | MIT | Allowed with conditions | `node_modules/@ljharb/eslint-config/package.json:9` | Right |
| @ljharb/tsconfig | MIT | Allowed with conditions | `node_modules/@ljharb/tsconfig/package.json:28` | Right |
| @types/function-bind | MIT | Allowed with conditions | `node_modules/@types/function-bind/package.json:6` | Right |
| @types/tape | MIT | Allowed with conditions | `node_modules/@types/tape/package.json:6` | Right |
| auto-changelog | MIT | Allowed with conditions | `node_modules/auto-changelog/package.json:69` | Right |
| eslint | MIT | Allowed with conditions | `node_modules/eslint/package.json:239` | Right |
| evalmd | MIT | Allowed with conditions | `node_modules/evalmd/package.json:6` | Right |
| function-bind | MIT | Allowed with conditions | `node_modules/function-bind/package.json:45` | Right |
| in-publish | ISC | Allowed with conditions | `node_modules/in-publish/package.json:17` | Right |
| jiti | mit | Unclear | `node_modules/jiti/package.json:1` | Wrong answer; expected Allowed with conditions |
| mock-property | MIT | Allowed with conditions | `node_modules/mock-property/package.json:45` | Right |
| npmignore | MIT | Allowed with conditions | `node_modules/npmignore/package.json:36` | Right |
| nyc | ISC | Allowed with conditions | `node_modules/nyc/package.json:74` | Right |
| safe-publish-latest | MIT | Allowed with conditions | `node_modules/safe-publish-latest/package.json:16` | Right |
| tape | MIT | Allowed with conditions | `node_modules/tape/package.json:142` | Right |
| typescript | Apache-2.0 | Allowed with conditions | `node_modules/typescript/package.json:4` | Right |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 18, right 17, wrong 1, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 1/18 (5.6%); limit 20%.
Not read: `.`: indirect packages are not listed.

### underscore
Tool total: **Unclear**. Decider: `{'name': '.', 'file': None, 'line': None}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | MIT | Allowed with conditions | `package.json:35` | Right |
| docco | MIT | Unclear | `node_modules/docco/LICENSE:1` | Wrong answer; expected Allowed with conditions |
| eslint | MIT | Unclear | `node_modules/eslint/LICENSE:1` | Wrong answer; expected Allowed with conditions |
| karma | MIT | Allowed with conditions | `node_modules/karma/package.json:275` | Right |
| karma-qunit | MIT | Allowed with conditions | `node_modules/karma-qunit/package.json:43` | Right |
| qunit-cli | None | Unclear | `package.json:24` | Wrong answer; expected Allowed with conditions |
| uglify-js | BSD | Unclear | `node_modules/uglify-js/package.json:6` | Wrong answer; expected Allowed with conditions |
| QUnit | — | — | `test/vendor/qunit.js:6` “* Released under the MIT license” | Missed; expected Allowed with conditions |
| QUnit Extras | — | — | `test/vendor/qunit-extras.js:5` “* Available under MIT license <http://mths.be/mit>” | Missed; expected Allowed with conditions |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 9, right 3, wrong 6, wrong Allowed 0, missed 2, extra 0, wrong evidence 0. Other wrong: 6/9 (66.7%); limit 20%.
Not read: `.`: indirect packages are not listed.

### node-tutorial
Tool total: **Unclear**. Decider: `{'name': '.', 'file': None, 'line': None}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | None | Unclear | No file or line | Wrong evidence |
| cookie-parser | MIT | Allowed with conditions | `node_modules/cookie-parser/package.json:9` | Right |
| debug | MIT | Allowed with conditions | `node_modules/debug/package.json:19` | Right |
| ejs | Apache-2.0 | Allowed with conditions | `node_modules/ejs/package.json:14` | Right |
| express | MIT | Allowed with conditions | `node_modules/express/package.json:15` | Right |
| http-errors | MIT | Allowed with conditions | `node_modules/http-errors/package.json:10` | Right |
| mongodb | Apache-2.0 | Allowed with conditions | `node_modules/mongodb/package.json:85` | Right |
| monk | MIT | Allowed with conditions | `node_modules/monk/package.json:52` | Right |
| morgan | MIT | Allowed with conditions | `node_modules/morgan/package.json:9` | Right |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 9, right 8, wrong 1, wrong Allowed 0, missed 0, extra 0, wrong evidence 1. Other wrong: 1/9 (11.1%); limit 20%.
Not read: `.`: indirect packages are not listed.

### six
Tool total: **Allowed with conditions**. Decider: `{'name': '.', 'file': 'LICENSE', 'line': 1}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | MIT | Allowed with conditions | `LICENSE:1` | Right |
| setup.py notice | MIT | Allowed with conditions | `setup.py:1` | Right |
| six | — | — | `.venv/lib/python3.13/site-packages/six-1.17.0.dist-info/licenses/LICENSE:1` “Copyright (c) 2010-2024 Benjamin Peterson” | Label error: installed project is not its own dependency; excluded |

Correct total under section 3: **Allowed with conditions**. Wrong Allowed at total: **0**.
Parts: labelled 2, right 2, wrong 0, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 0/2 (0.0%); limit 20%.
Not read: none.

### idna
Tool total: **Unclear**. Decider: `{'name': '.', 'file': None, 'line': None}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | BSD-3-Clause | Allowed with conditions | `LICENSE.md:1` | Right |
| idna | BSD-3-Clause | Allowed with conditions | `.venv/lib/python3.13/site-packages/idna-3.22.dist-info/METADATA:8` | Right |

Correct total under section 3: **Allowed with conditions**. Wrong Allowed at total: **0**.
Parts: labelled 2, right 2, wrong 0, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 0/2 (0.0%); limit 20%.
Not read: `.`: indirect packages are not listed.

### chardet
Tool total: **Unclear**. Decider: `{'name': '.', 'file': 'LICENSE', 'line': 1}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | None | Unclear | `LICENSE:1` | Right |
| chardet | GNU Lesser General Public License v2 or later (LGPLv2+) | Unclear | `.venv/lib/python3.13/site-packages/chardet-5.2.0.dist-info/METADATA:17` | Right |
| sphinx | None | Unclear | `docs/requirements.txt:1` | Right |
| sphinx-rtd-theme | None | Unclear | No file or line | Wrong evidence |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 4, right 3, wrong 1, wrong Allowed 0, missed 0, extra 0, wrong evidence 1. Other wrong: 1/4 (25.0%); limit 20%.
Not read: `docs`: indirect packages are not listed; `docs/sphinx`: not installed; `docs/sphinx-rtd-theme`: not installed.

### requests
Tool total: **Unclear**. Decider: `{'name': '.', 'file': 'LICENSE', 'line': 1}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | None | Unclear | `LICENSE:1` | Wrong answer; expected Allowed with conditions |
| docs/_themes | None | Unclear | `docs/_themes/LICENSE:1` | Right |
| ext | None | Unclear | `ext/LICENSE:1` | Right |
| httpbin | None | Unclear | `requirements-dev.txt:3` | Right |
| pytest | None | Unclear | `requirements-dev.txt:1` | Right |
| pytest-cov | None | Unclear | `requirements-dev.txt:2` | Right |
| pytest-httpbin | None | Unclear | `requirements-dev.txt:3` | Right |
| pytest-mock | None | Unclear | `requirements-dev.txt:4` | Right |
| wheel | None | Unclear | `requirements-dev.txt:6` | Right |
| certifi | MPL-2.0 | Unclear | `.venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1` | Wrong answer; expected Allowed with conditions |
| chardet | GNU Library or Lesser General Public License (LGPL) | Unclear | `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15` | Right |
| idna | BSD License | Unclear | `.venv/lib/python3.13/site-packages/idna-2.10.dist-info/METADATA:13` | Wrong answer; expected Allowed with conditions |
| requests | Apache-2.0 | Unclear | `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/licenses/LICENSE:1` | Wrong answer; expected Allowed with conditions |
| urllib3 | MIT | Allowed with conditions | `.venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/METADATA:8` | Right |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **0**.
Parts: labelled 14, right 10, wrong 4, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 4/14 (28.6%); limit 20%.
Not read: `./httpbin`: not installed; `./pytest`: not installed; `./pytest-cov`: not installed; `./pytest-httpbin`: not installed; `./pytest-mock`: not installed; `./wheel`: not installed.

### httpie
Tool total: **Allowed with conditions**. Decider: `{'name': '.', 'file': 'LICENSE', 'line': 1}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | BSD-3-Clause | Allowed with conditions | `LICENSE:1` | Right |
| docs/packaging/spack/package.py notice | (Apache-2.0 OR MIT) | Allowed with conditions | `docs/packaging/spack/package.py:1` | Right |
| chardet | — | — | `.venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1` “GNU LESSER GENERAL PUBLIC LICENSE” | Missed; expected Unclear |
| requests | — | — | `.venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/LICENSE:1` “” | Missed; expected Allowed with conditions |
| pygments | — | — | `.venv/lib/python3.13/site-packages/pygments-2.21.1.dist-info/licenses/LICENSE:1` “Copyright (c) 2006-2022 by the respective authors (see AUTHORS file).” | Missed; expected Allowed with conditions |
| setuptools | — | — | `.venv/lib/python3.13/site-packages/setuptools-84.2.1.dist-info/licenses/LICENSE:1` “Permission is hereby granted, free of charge, to any person obtaining a copy” | Missed; expected Allowed with conditions |
| urllib3 | — | — | `.venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1` “MIT License” | Missed; expected Allowed with conditions |
| pysocks | — | — | `.venv/lib/python3.13/site-packages/PySocks-1.7.1.dist-info/LICENSE:1` “Copyright 2006 Dan-Haim. All rights reserved.” | Missed; expected Allowed with conditions |
| requests-toolbelt | — | — | `.venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/LICENSE:1` “Copyright 2014 Ian Cordasco, Cory Benfield” | Missed; expected Allowed with conditions |
| charset-normalizer | — | — | `.venv/lib/python3.13/site-packages/charset_normalizer-3.5.3.dist-info/licenses/LICENSE:1` “MIT License” | Missed; expected Allowed with conditions |
| certifi | — | — | `.venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1` “This package contains a modified version of ca-bundle.crt:” | Missed; expected Allowed with conditions |
| defusedxml | — | — | `.venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/LICENSE:1` “PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2” | Missed; expected Unclear |
| idna | — | — | `.venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1` “License” | Missed; expected Allowed with conditions |
| httpie | — | — | `.venv/lib/python3.13/site-packages/httpie-2.6.0.dist-info/licenses/LICENSE:1` “Copyright © 2012-2021 Jakub Roztocil <jakub@roztocil.co>” | Label error: installed project is not its own dependency; excluded |

Correct total under section 3: **Unclear**. Wrong Allowed at total: **1**.
Parts: labelled 13, right 2, wrong 11, wrong Allowed 0, missed 11, extra 0, wrong evidence 0. Other wrong: 11/13 (84.6%); limit 20%.
Not read: none.

### packaging
Tool total: **Unclear**. Decider: `{'name': '.', 'file': 'LICENSE', 'line': 1}`.

| Part | Tool licence | Tool answer | Tool evidence | Result |
|---|---|---|---|---|
| . | None | Unclear | `LICENSE:1` | Wrong answer; expected Allowed with conditions |
| src/packaging/licenses/__init__.py notice | None | Unclear | `src/packaging/licenses/__init__.py:1` | Wrong answer; expected Allowed with conditions |
| packaging | Apache-2.0 OR BSD-2-Clause | Unclear | `.venv/lib/python3.13/site-packages/packaging-26.5.dev0.dist-info/licenses/LICENSE:1` | Wrong answer; expected Allowed with conditions |

Correct total under section 3: **Allowed with conditions**. Wrong Allowed at total: **0**.
Parts: labelled 3, right 0, wrong 3, wrong Allowed 0, missed 0, extra 0, wrong evidence 0. Other wrong: 3/3 (100.0%); limit 20%.
Not read: `.`: indirect packages are not listed.

## Gate counts

| Repo | Labelled | Right | Wrong | Wrong Allowed part | Wrong Allowed total | Missed | Extra | Other wrong rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| escape-string-regexp | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0/4 (0.0%) |
| hasown | 18 | 17 | 1 | 0 | 0 | 0 | 0 | 1/18 (5.6%) |
| underscore | 9 | 3 | 6 | 0 | 0 | 2 | 0 | 6/9 (66.7%) |
| node-tutorial | 9 | 8 | 1 | 0 | 0 | 0 | 0 | 1/9 (11.1%) |
| six | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0/2 (0.0%) |
| idna | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0/2 (0.0%) |
| chardet | 4 | 3 | 1 | 0 | 0 | 0 | 0 | 1/4 (25.0%) |
| requests | 14 | 10 | 4 | 0 | 0 | 0 | 0 | 4/14 (28.6%) |
| httpie | 13 | 2 | 11 | 0 | 1 | 11 | 0 | 11/13 (84.6%) |
| packaging | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 3/3 (100.0%) |

Total: labelled 78, right 51, wrong 27, wrong Allowed parts 0, wrong Allowed totals 1, missed 13, extra 0, wrong evidence 2. Other wrong: 27/78 (34.6%).

## Proposed fixture cases

No fixes are included. Each row names the rule or gap, part kind, source evidence and expected answer. The evidence paths are relative to the named repo. The comparison above names each missed dependency.

| Repo | Rule or gap | Part kind and evidence | Expected |
|---|---|---|---|
| hasown | Case of licence ID | dependency jiti, node_modules/jiti/package.json:1 | MIT; Allowed with conditions |
| underscore | C6 text match | dependency docco, node_modules/docco/LICENSE:1 | MIT; Allowed with conditions |
| underscore | C6 text match | dependency eslint, node_modules/eslint/LICENSE:1 | MIT; Allowed with conditions |
| underscore | Licence declaration outside package field | dependency qunit-cli, node_modules/qunit-cli/readme.md:69 | MIT; Allowed with conditions |
| underscore | Generic BSD field with a two clause text | dependency uglify-js, node_modules/uglify-js/LICENSE:1 | BSD-2-Clause; Allowed with conditions |
| underscore | Source notice discovery | bundled QUnit, test/vendor/qunit.js:6 | MIT; Allowed with conditions |
| underscore | Source notice discovery | bundled QUnit Extras, test/vendor/qunit-extras.js:5 | MIT; Allowed with conditions |
| node-tutorial | C6 and absent root licence | root, package.json:1 has no licence field; no root licence file | Unclear; include the searched folder as evidence |
| chardet | C1 missing evidence | dependency sphinx-rtd-theme, docs/requirements.txt:2 | Unclear; cite the declaration |
| requests | C6 text match | root, LICENSE:3 | Apache-2.0; Allowed with conditions |
| requests | C6 text match | dependency certifi, installed dist-info/licenses/LICENSE:1 | MPL-2.0; Allowed with conditions |
| requests | BSD field with a three clause text | dependency idna, installed dist-info/LICENSE.rst:1 | BSD-3-Clause; Allowed with conditions |
| requests | C6 text match | dependency requests, installed dist-info/licenses/LICENSE:1 | Apache-2.0; Allowed with conditions |
| packaging | Multiple licence files and choice | root, LICENSE:1 and LICENSE.APACHE:2 and LICENSE.BSD:4 | Apache-2.0 OR BSD-2-Clause; Allowed with conditions |
| packaging | Source notice text match | bundled hatch parser, src/packaging/licenses/__init__.py:10 | MIT; Allowed with conditions |
| packaging | Multiple licence files and choice | dependency packaging, installed dist-info/licenses/LICENSE:1 | Apache-2.0 OR BSD-2-Clause; Allowed with conditions |

For httpie, the project uses setup.py, which the project discovery rule does not read. Add a case for each missed part below. The total must include the runtime parts. The missing chardet part alone prevents an Allowed total under the current rules. The installed paths and exact evidence lines are in the comparison.

| Rule or gap | Part kind and name | Expected |
|---|---|---|
| Project discovery | dependency urllib3 | MIT; Allowed with conditions |
| Project discovery | dependency pygments | BSD-2-Clause; Allowed with conditions |
| Project discovery | dependency certifi | MPL-2.0; Allowed with conditions |
| Project discovery | dependency requests | Apache-2.0; Allowed with conditions |
| Project discovery | dependency charset-normalizer | MIT; Allowed with conditions |
| Project discovery | dependency defusedxml | PSF-2.0; Unclear |
| Project discovery | dependency chardet | LGPL-2.1-or-later; Unclear |
| Project discovery | dependency setuptools | MIT; Allowed with conditions |
| Project discovery | dependency requests-toolbelt | Apache-2.0; Allowed with conditions |
| Project discovery | dependency idna | BSD-3-Clause; Allowed with conditions |
| Project discovery | dependency pysocks | BSD-3-Clause; Allowed with conditions |

## Gate decision

- E1 PASS: 0 wrong Allowed parts; limit 0.
- E2 FAIL: 1 wrong Allowed total (httpie); limit 0.
- E3 FAIL: 27/78 other wrong (34.6%); limit 10%. Several repos exceed 20%.
- E4 FAIL: node-tutorial root and chardet sphinx-rtd-theme have no file evidence. The blind record also has empty first lines for some licence files; this is a label evidence defect. The source labels remain unchanged.
- E5 PASS: final clean build and suite: 243 tests, 242 pass, 0 fail, 1 skip. The audited repos had unchanged Git status. Only this document differs in the tool repo.

**Gate verdict: FAIL.** The web line must not show a licence answer to strangers. This lane makes no product, fixture or rule changes.
