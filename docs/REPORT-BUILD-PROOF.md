# Report build, part 1

Gate 0: remote main matched `5c248a48867251693d8e8407ecd02bbf2662cab9`.
The branch started at that pin in a fresh clone. The owner ruling in
REPORT-DESIGN.md section 7 accepts O1, O18, O19 and O20. This build ships
section 5.2 item 1 only.

## Changes

- Section 1: the collector hashes the JSON array of kind, place, name and
  ordinal with SHA-256. Python places use the project folder and normalized
  name. The ordinal follows evidence line order within the same identity.
- Section 1.4: the collector hashes sorted relative paths and text for
  licence files, comment blocks and NOTICE files. It normalizes line ends.
  It excludes package fields, lock files and METADATA. No text gives null.
- Section 4: each part has a concern class or null. No score or points
  are printed. The rules version remains 3.
- Section 2: only a named baseline is read. The tool compares the named
  fields and evidence hash. It keeps gone and unsure parts outside parts.
  An unread path prevents a gone state. The run record holds delta counts.
  The CLI rejects an unreadable baseline and the output folder with exit 2.
  A baseline without fingerprints gives no delta.
- Section 5: licence schema is 1.1. Run schema stays 1.0. The CLI uses
  tool version 0.28.0. The failed reading keeps rules version 3.
- Section 1.4 records the dated O1 ruling. No other design text changed.

## Delta fixture

The two-run fixture passed. Screen terms changed and gone correspond to
the data states updated and absent. Settled points belong to part 2;
these rows check states only.

| Part | Change | Expected state | State as run |
| --- | --- | --- | --- |
| P1 | MIT package, no change | unchanged | unchanged |
| P2 | MIT package, new version | updated | updated |
| P3 | MIT package, removed | absent | absent |
| P4 | ISC package, added | new | new |
| P5 | No licence, then MIT | updated | updated |
| P6 | Another unknown text | updated | updated |
| P7 | Ten lines above notice | unchanged | unchanged |
| P8 | Folder becomes an external link | unsure | unsure |
| P9 | Package moves to development | updated | updated |
| P10 | Python version and dist-info path change | updated | updated |

## Determinism and coverage

The fixture compared the same input and baseline twice. It also compared
a copy of the baseline at another path. The JSON bytes matched. A run
without a baseline had no baseline key. The self licence run repeated
these checks with 105 parts. A legacy baseline gave no delta.

The file listing included SHA-256 hashes and link targets. The build
clone had 4,360 entries before and after both audits. The listings matched.
The pin clone had 4,354 entries and also matched.

The source search found the existing node:http createServer import in
src/dashboard/server.ts. It was present at the pin. No network import
was added. The literal no-network-import line in B3 does not pass because
of this existing server import. The report build needs no network or
model call.

## Suite and audits

Each suite used a full removal of dist, npm run build, and the documented
suite file selection. The pin gave 229 / 228 / 0 / 1. The build gave
230 / 229 / 0 / 1 (total / passed / failed / skipped). Licence checks
went from 44 to 45. The new test covers P1 to P10.

| Audit | Pin PASS / FAIL / INDETERMINATE | Build PASS / FAIL / INDETERMINATE |
| --- | --- | --- |
| Plain | 40 / 11 / 48 | 40 / 11 / 48 |
| Sample | 43 / 11 / 45 | 43 / 11 / 45 |

Each audit counted 99 statements and exited 2 for reduced coverage.
The sample used two copies of the plain run and the current run.
Comparison by statement ID found zero previous verdict changes.

## Self licence

After npm ci and build, the self licence command exited 0. The answer
was Unclear, decided by fast-uri. Both versions had 105 parts. All
existing part fields matched the pin, including answers and evidence
locations. The existing licence checks passed. All 105 parts had a
fingerprint. A named baseline gave 105 unchanged and no other states.
The baseline copy gave identical bytes. Missing and output folder
baselines each exited 2.

## Pass lines

- B1: PASS. All ten fixture states matched.
- B2: PASS. Repeated and copied baseline bytes matched.
- B3: File hashes matched. The literal import line fails for the existing
  dashboard server import. No new network import was found.
- B4: PASS. The suite and audit figures matched. No prior verdict changed.
  Self licence answers, decidedBy and exit codes matched the pin.
