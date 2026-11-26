# SPG-VERBOSE-DUPLICATE

Report a function when 10 or more non-blank lines are measured and more than 50 percent of those lines sit in repeated blocks.

A duplicate is a block of code that appears in more than one place. A later change may need matching edits in each place to keep the code aligned.

Measure: duplicated lines (D) divided by non-blank lines (B). Limit: more than 0.5. Method: hash windows of 6 trimmed, non-blank, non-comment lines longer than 3 characters. Count only non-overlapping occurrences.
