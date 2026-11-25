# SPG-CYCLE-CALL

## Pattern

Report one strongly connected group of 2 or more function symbols across 2 or more files when resolved call relations link the functions in a cycle. Direct recursion and mutual recursion within one file are not findings.

## Numbers

Show the number of functions and files, each function and its file and line, and the resolved call relations used.

## Reason

A change to one function can affect other functions in the cycle. This makes the flow harder to follow and test. Unparsed files or unresolved calls create one INDETERMINATE coverage finding for this rule.
