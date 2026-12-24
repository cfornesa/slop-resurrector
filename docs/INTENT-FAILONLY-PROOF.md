# FAIL-only build proof

## Result

STOP. The Python case in FR-EXT-03 was missed by the check.

The plain audit has the expected counts. Its evidence says "Fixture a.py gave target no relation." A direct collector probe found a calls relation at line 7 to a.py:1:0:f. Its source is module:a.py. The check only looks for sources in the symbol list.

## P1 Plain self audit

84 counted, 51 decided, 38 PASS, 13 FAIL, 33 INDETERMINATE. Nine lines excluded. FR-EXT-03 and FR-PSE-03 changed from INDETERMINATE to FAIL.

## P2 Sample self audit

Not run on the build. The pin sample gave 41 PASS, 11 FAIL, and 32 INDETERMINATE.

## P3 Verdict stability

The plain run changed only FR-EXT-03 and FR-PSE-03. The sample comparison was not run.

## P4 Check cases

The combined definition check gave FAIL through the JavaScript case. It missed the Python case. The sum evidence showed both missing tokens. The full stand-in tests were not run.

## Gate and build

The pin matched 75d37c53dd82037df9ae7c711088052c13784bc0. The design status and SRS text matched. The remote branch was absent. npm ci passed with four vulnerabilities, two low and two critical. The build passed. The plain audit left git status unchanged.

The stop rule prevents further changes to the check or a push.

## Completion after the P4 stop

The collector recorded the Python source as `module:a.py`. The check now accepts that source and the file's symbol sources. It reads only calls to the fixture's definitions on the specified line. It flags only the first definition when there are exactly two.

The earlier stop remains part of this record. The fix changes the check only. The collector and renderer remain unchanged.

### P1 Plain self audit

84 counted, 51 decided, 38 PASS, 13 FAIL, 33 INDETERMINATE. Nine lines excluded. Both target statements changed from INDETERMINATE to FAIL. The evidence names the first definition in each fixture.

### P2 Sample self audit

84 counted, 54 decided, 41 PASS, 13 FAIL, 30 INDETERMINATE. Nine lines excluded. Both target statements gave FAIL. The sample used two copies of the pin's plain run as prior input folders.

### P3 Verdict stability

The plain and sample runs each changed only FR-EXT-03 and FR-PSE-03. The other 82 statements kept their verdicts in each comparison.

### P4 Check cases

The stand-in cases and the live fixtures passed their tests.

| Case | Result |
| --- | --- |
| Python duplicate definition | FAIL |
| JavaScript duplicate definition | FAIL |
| Sound last definition | INDETERMINATE |
| UNRESOLVED target | INDETERMINATE |
| Missing relation | INDETERMINATE |
| Single definition, with collector | INDETERMINATE |
| TypeScript overload, with collector | INDETERMINATE |
| Missing definition output | INDETERMINATE |
| Definition extraction error | INDETERMINATE |
| Missing beta | FAIL |
| Missing 42, followed by NOT RESOLVED | FAIL |
| Statement line NOT RESOLVED | INDETERMINATE |
| Name present on one line | INDETERMINATE |
| Number present on one line | INDETERMINATE |
| Token on the next line | INDETERMINATE |
| Missing line or function | INDETERMINATE |
| Sum extraction error | INDETERMINATE |

### Pass lines

- B1 PASS. P1 matches the plain counts.
- B2 PASS. P2 matches the sample counts.
- B3 PASS. P3 found no other verdict changes.
- B4 PASS. P4 covers both defects and the controls.
- B5 PASS. Both check return types allow only FAIL and INDETERMINATE. Tests assign each result to that type and reject PASS for every stand-in case.
- B6 PASS. Both fingerprints match. Changed wording gives INDETERMINATE for each.
- B7 PASS. The 0.8.0 and 0.9.0 imports give zero points.
- B8 PASS. The build and all 31 tests passed. Git status stayed the same across the audits.
- B9 PASS. Two plain audits and two sample audits each gave equal evidence for both statements.

The build used the existing dependencies. npm ci reported two low and two critical vulnerabilities.
