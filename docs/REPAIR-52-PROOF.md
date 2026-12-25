# Repair 52 proof

Pin: 0a8e32f942e64c5a8074b889ecbd0319f336a750. Version: 0.22.0.

## Changes

- src/play/types.ts holds the shared intent key calculation and the Removed state.
- src/play/import.ts stores statement IDs and text with verdicts.
- src/play/progress.ts pairs statements and checks the permitted differences.
- src/play/cli.ts shows the Removed count. Removed items earn no points.
- src/cli.ts updates both version literals.
- src/play/checks.ts adds I1 through I7.

The shared key calculation lives in types.ts. Importing import.ts from progress.ts made the audit inventory reach its clock. That changed NFR-02 to INDETERMINATE. The shared calculation has no clock call.

## Statement identity

- B3 uses the source file and ID. A text change reads Changed and earns no points.
- Legacy events use their saved text keys. When the new text cannot be linked safely, the result remains Unknown.
- Unlabelled statements match by text. Renumbering or writing an ID does not orphan the statement.

Intent resolution ignores only the dependency state and intent file list differences. Other differences still block resolution. Missing or failed intent files cannot resolve or remove a finding.

## Checks

- I1 fixed markdown intent resolves and pays once
- I2 missing or unreadable intent stays unknown
- I3 edits change and removals do not resolve
- I4 a new failing statement does not replace a fixed one
- I5 unchanged failing intent stays open
- I6 saved text keys read fixes, edits and removals safely
- I7 unlabelled text survives renumbering and a written ID

The suite reads 118 tests, 117 passed, 0 failed, 1 skipped. T11 remains skipped because optional proof inputs are absent.

## Sessions

- a1: Resolved. The import reads 1 resolved. The confirmed finding earns 4 resolution points once.
- a2, a4, a5: Resolved after the dependency or intent file list change.
- a3: The fixed finding reads Resolved. The new failing statement reads New.
- b1, b3: Changed. No resolution points.
- b2: Changed. The failing finding stays open in the new run. No resolution points.
- c1, c2: Removed. No resolution points. Neither counts as resolved or unknown.
- c3: Unknown. No resolution or removal.
- k1, k2: Open. The judgment stays. No resolution points.
- f1: The disputed finding reads Resolved in the pair. It earns no points and is excluded from the resolved count.
- I7 checks both unlabelled cases.

The fixture sessions used separate repositories and play homes. Audit exit 2 is expected when optional collectors are absent.

## Legacy replay

A separate pin build produced both audits and saved each session with its own play home. The new build loaded the saved events and recomputed them.

- Fixed: Resolved. 4 resolution points.
- Edited: Unknown. 0 resolution points.
- Removed: Unknown. 0 resolution points.

## Self audits and price

The baseline used macOS ARM64 and Node v24.15.0. Both external subject checkouts existed. The two plain runs each gave 40 PASS, 11 FAIL and 33 INDETERMINATE. The sample gave 43 PASS, 11 FAIL and 30 INDETERMINATE.

The branch produced the same counts. All 84 statement verdicts matched in each plain run and in the sample. NFR-02 remained PASS.

The source diff adds 45 lines outside checks and this record. The price guard counts added lines. The source diff also deletes 18 lines.
