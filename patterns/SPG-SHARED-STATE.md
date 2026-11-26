# SPG-SHARED-STATE

## Pattern

A module-level variable has resolved `writes` relations from 3 or more distinct function symbols.

## Measure

Count distinct function symbols that write to a variable declared outside every function range in its file. List the declaration line and each writer function with its line. A write through a member is not counted.

## Limit

3 or more function writers.

## Reason

Changes from many functions make it harder to know which value a later step will read.
