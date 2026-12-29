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
