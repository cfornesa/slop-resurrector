# BUG-NULL-USE

Read each property or call use in the syntax tree. Read this guard set at that use site:

- Truthiness (`x`), `x != null`, `x !== null`, `x !== undefined`, `typeof x !== "undefined"`, and `x instanceof T` in the true branch of `if` or `else if`, in the true arm of a ternary, or on the left of `&&` before the use.
- The same tests in a `while` condition or a `for` condition guard the loop body. A `do`-`while` condition does not guard its body.
- An earlier `if` statement in the same or an enclosing block that exits when `x` is null guards later statements in that block.
- `x?.y`, `x?.()`, and `x ?? value` guard that use.
- A non-null assignment to `x` in the same block guards later uses in that block.

The guard must dominate the use. A guard in a sibling block does not count. An assignment to `x` inside a guarded loop body before a use removes that loop guard for that use. A use inside a nested function is INDETERMINATE because the name can change before the callback runs. An unplaced construct is INDETERMINATE and names the construct. Do not raise a finding from an unplaced use.

When no guard in this set dominates a placed use, report a POTENTIAL finding. Cite the declaration and use lines. State the guard set that was read. Never state a potential finding as a proven bug.
