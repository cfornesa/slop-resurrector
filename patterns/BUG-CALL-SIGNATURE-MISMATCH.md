# BUG-CALL-SIGNATURE-MISMATCH

Start from each resolved `calls` relation. Read required, maximum, and rest parameter data from the syntax tree. Do not scan source text for calls. Report POTENTIAL when the argument count is below required or above maximum. Cite the call line, target line, given count, and required range. Return INDETERMINATE with the reason for a spread argument, overloaded target, or decorated target. Name this pattern in the evidence.
