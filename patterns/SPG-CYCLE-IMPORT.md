# SPG-CYCLE-IMPORT

## Pattern

Report one strongly connected group of 2 or more parsed files when resolved import edges make each file reachable from every other file in the group. Show the anchors from one shortest cycle. An import edge uses its source import line (`callLine`). Report type-only cycles and label them as type-only.

## Numbers

Show the number of files in the group, the number of edges in the shortest cycle, each cycle file and import line, and the resolved graph edges used.

## Reason

A change to one file can affect other files in the cycle. This makes the files harder to change and check separately. Unparsed files or unresolved imports create one INDETERMINATE coverage finding for this rule.
