# CI proof

The clone HEAD matched 2c31186cb9610b1f548849e9069dbc5e4474b51b.
The local baseline used Node 24.15.0. The run deleted dist, built the project,
and ran the suite from docs/SCOPING-DEC28.md.

| Run | Conclusion | Tests | Pass | Fail | Skipped |
| --- | --- | ---: | ---: | ---: | ---: |
| Local | success | 243 | 242 | 0 | 1 |

## Workflow

```yaml
name: CI

on: [push, pull_request]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm run build
      - run: grep -l "node:test" $(find dist -name '*.js') | sort | xargs node --test
```

## First branch run

[Run 52461926124](https://github.com/cfornesa/slop-resurrector/actions/runs/52461926124)
concluded failure.

| Tests | Pass | Fail | Skipped |
| ---: | ---: | ---: | ---: |
| 243 | 240 | 2 | 1 |

- P7 marks, P8 full coverage, P9 CLI names, P10 play import and modes
  failed because git archive could not find tree object
  5fbf315afd4c1dca7607f6acefb95861ce3e1af5. The default checkout used
  shallow history.
- T8 commands run in zsh and bash failed with spawnSync zsh ENOENT.

## Standing result

The standing result is the CI run fired by the tip commit. The workflow
now fetches full history and installs zsh before the suite. The lane
report records the result and counts for that run.
