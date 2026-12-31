# Line 3 remote S5 fix 3 proof

This lane tests source selection and development requirements. The full S5 evaluation was not run.

## Gate 0

PASS. `git ls-remote` returned `3cb6af306a96bacc75cd908b9f6a94ba3b89060e` for `codex/line3-remote-s5-rerun2`. The fresh clone HEAD matched the pin. The clean build gave 347 tests, 346 pass, 0 fail and 1 skipped. The suite excluded the three named checker files. The self run gave Unclear, 135 parts. Tool 0.38.0, schema 1.2, rules 8.

The subjects were fresh clones at the pins below. No packages were installed in them. Git status was clean before and after each run.

| Subject | Pin |
|---|---|
| six | c8e394065cd541a16c040515dc0afb85cf22a7c3 |
| hasown | 65c9fc9cabca2f10170a5d037d2f7f9f6380e80f |
| requests | c2b307dbefe21177af03f9feb37181a89a799fcc |

## Base reproductions

The exact part records follow.

### six

```json
[
  {
    "partialFingerprints": {
      "licencePart/v1": "f5747a85efda203bb571315d4a4f7535b8a4ae861385545bbd856049c0fa643e"
    },
    "evidenceHash": null,
    "concern": "not-read",
    "kind": "dependency",
    "name": "pytest",
    "path": "./pytest",
    "version": null,
    "dev": true,
    "foundIn": "none",
    "declaredLicenceId": null,
    "licenceId": null,
    "chosen": null,
    "file": "setup.cfg",
    "line": 11,
    "answer": "Unclear",
    "conditions": [],
    "reason": "not installed"
  }
]
```

### hasown

```json
[
  {
    "partialFingerprints": {
      "licencePart/v1": "39d3af8af7941bee33b7b647d682d42127f7c42e3d964f3bb0b5b1417924f5ff"
    },
    "evidenceHash": null,
    "concern": "not-read",
    "kind": "dependency",
    "name": "safe-publish-latest",
    "path": "node_modules/safe-publish-latest",
    "version": null,
    "dev": true,
    "foundIn": "none",
    "declaredLicenceId": null,
    "licenceId": null,
    "chosen": null,
    "file": "package.json",
    "line": 15,
    "answer": "Unclear",
    "conditions": [],
    "reason": "not installed"
  }
]
```

### requests

```json
[
  {
    "partialFingerprints": {
      "licencePart/v1": "83c048afe9ad5c230f02cedc587809a11ef19e875375e44636e48e7a4aa8f0e4"
    },
    "evidenceHash": null,
    "concern": "not-read",
    "kind": "dependency",
    "name": "httpbin",
    "path": "./httpbin",
    "version": null,
    "dev": false,
    "foundIn": "none",
    "declaredLicenceId": null,
    "licenceId": null,
    "chosen": null,
    "file": "requirements-dev.txt",
    "line": 5,
    "answer": "Unclear",
    "conditions": [],
    "reason": "not installed"
  },
  {
    "partialFingerprints": {
      "licencePart/v1": "8f1c30fc74f09ab91837065c89360877efcb7626a05cc9efc799bdb2cb24acde"
    },
    "evidenceHash": null,
    "concern": "not-read",
    "kind": "dependency",
    "name": "wheel",
    "path": "./wheel",
    "version": null,
    "dev": false,
    "foundIn": "none",
    "declaredLicenceId": null,
    "licenceId": null,
    "chosen": null,
    "file": "requirements-dev.txt",
    "line": 6,
    "answer": "Unclear",
    "conditions": [],
    "reason": "not installed"
  }
]
```

## Changes

P1. The Python name reader already ignores a standalone tool section. The source reader no longer lets a config mention replace the setup test declaration.

P2. The collector uses the setup declaration or the existing requirements entry for Python source selection. The package source reader looks in the dependency sections for the key. Existing setup precedence within setup.py remains. A displaced config mention has declaration evidence.

P3. The collector reads the line of each requirements entry. The requirements-dev.txt entries are development parts.

The code and checks changed in src/collectors/licence.ts and src/collectors/licence.checks.ts.

## New checks

| Check | Base | Fix |
|---|---|---|
| Config section is not a dependency | PASS | PASS |
| Tests declaration wins over config | FAIL | PASS |
| Dev declaration wins over script | FAIL | PASS |
| Development requirements are development | FAIL | PASS |

The first check passed on the base. The base already ignores the section when it collects names. The second check exposes the source error when a declaration is present.

## Regression

| Measure | Base | Fix |
|---|---:|---:|
| Tests | 347 | 351 |
| Pass | 346 | 350 |
| Fail | 0 | 0 |
| Skipped | 1 | 1 |
| Self answer | Unclear | Unclear |
| Self parts | 135 | 135 |

Self parts added 0, removed 0, changed 0. The recorded remote parity harness gave 119 cases and 0 differences.

## Spot runs

All three totals were Unclear. six pytest is development and Unclear at setup.py:51. Its evidence hash is present. hasown safe-publish-latest is development at package.json:67. requests httpbin and wheel are development at requirements-dev.txt:5 and :6. No other part record changed in these subjects.

The lists below give each part name, kind, development flag, answer and source.

### six

| Name | Kind | Dev | Answer | Source |
|---|---|---|---|---|
| . | root | false | Allowed with conditions | LICENSE:1 |
| setup.py notice | bundled | false | Allowed with conditions | setup.py:1 |
| pytest | dependency | true | Unclear | setup.py:51 |

### hasown

| Name | Kind | Dev | Answer | Source |
|---|---|---|---|---|
| . | root | false | Allowed with conditions | package.json:45 |
| @arethetypeswrong/cli | dependency | true | Unclear | package.json:54 |
| @ljharb/eslint-config | dependency | true | Unclear | package.json:55 |
| @ljharb/tsconfig | dependency | true | Unclear | package.json:56 |
| @types/function-bind | dependency | true | Unclear | package.json:57 |
| @types/tape | dependency | true | Unclear | package.json:58 |
| auto-changelog | dependency | true | Unclear | package.json:59 |
| eslint | dependency | true | Unclear | package.json:60 |
| evalmd | dependency | true | Unclear | package.json:61 |
| function-bind | dependency | false | Unclear | package.json:51 |
| in-publish | dependency | true | Unclear | package.json:62 |
| jiti | dependency | true | Unclear | package.json:63 |
| mock-property | dependency | true | Unclear | package.json:64 |
| npmignore | dependency | true | Unclear | package.json:65 |
| nyc | dependency | true | Unclear | package.json:66 |
| safe-publish-latest | dependency | true | Unclear | package.json:67 |
| tape | dependency | true | Unclear | package.json:68 |
| typescript | dependency | true | Unclear | package.json:69 |

### requests

| Name | Kind | Dev | Answer | Source |
|---|---|---|---|---|
| . | root | false | Allowed with conditions | LICENSE:3 |
| docs/_themes | bundled | false | Unclear | docs/_themes/LICENSE:1 |
| ext | bundled | false | Unclear | ext/LICENSE:1 |
| certifi | dependency | false | Unclear | setup.py:48 |
| chardet | dependency | false | Unclear | setup.py:45 |
| cryptography | dependency | true | Unclear | setup.py:104 |
| httpbin | dependency | true | Unclear | requirements-dev.txt:5 |
| idna | dependency | false | Unclear | setup.py:46 |
| pyopenssl | dependency | true | Unclear | setup.py:104 |
| pysocks | dependency | true | Unclear | setup.py:105 |
| pytest | dependency | true | Unclear | requirements-dev.txt:1 |
| pytest-cov | dependency | true | Unclear | requirements-dev.txt:2 |
| pytest-httpbin | dependency | true | Unclear | requirements-dev.txt:3 |
| pytest-mock | dependency | true | Unclear | requirements-dev.txt:4 |
| pytest-xdist | dependency | true | Unclear | setup.py:55 |
| urllib3 | dependency | false | Unclear | setup.py:47 |
| wheel | dependency | true | Unclear | requirements-dev.txt:6 |
| win-inet-pton | dependency | true | Unclear | setup.py:106 |

## Landing

The diff contains only these files.

- src/collectors/licence.ts
- src/collectors/licence.checks.ts
- docs/LINE3-REMOTE-S5-FIX3-PROOF.md

No merge or issue closure was performed.
