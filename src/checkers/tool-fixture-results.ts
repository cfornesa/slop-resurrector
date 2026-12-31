// Results of the local tool fixtures for hosts without a build define.
export const toolFixtureResults: Record<string, { verdict: "PASS" | "FAIL" | "INDETERMINATE"; evidence: string }> = {
  "FR-EXT-03": {
    "verdict": "PASS",
    "evidence": "Bounded check. Checked: duplicate definitions and variables, method collisions, def then lambda, if and else definitions, unknown receivers, computed calls, library imports, missing modules, unparsed targets, scope lookup, export lists, export default, re-exports, Python module exports, this methods, namespace imports, single definitions, overloads, sibling scopes, calls, reads, writes, imports, JavaScript, TypeScript, TSX, Python. Not checked: .jsx, .cjs, .mts, .cts, and code forms outside the fixture set. A PASS holds inside this bound only."
  },
  "FR-PSE-03": {
    "verdict": "PASS",
    "evidence": "Bounded check. Checked: split trailing and leading operators, ternaries, member chains, callback chains, return parentheses, Python continuations, comments, split arguments, split conditions, values on the next line, Python parentheses, split for headers, split throws, return operators, return newline, one-line statements, inline bodies, split inline bodies, start, check condition, for each, while, catch, else, return, set, call, JavaScript, TypeScript, Python. Not checked: TSX and JSX text, files with CRLF line endings, files with syntax errors, and code forms outside the fixture set. A PASS holds inside this bound only."
  },
  "FR-EXT-01": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. sample gave function a.ts:1-4 (expected). item gave variable a.ts:2-2 (expected). err gave variable a.ts:3-3 (expected). Box gave class a.ts:5-8 (expected). field gave no definition (failed). method gave function a.ts:7-7 (expected). Shape gave structure a.ts:9-9 (expected). value gave variable a.ts:10-10 (expected)."
  },
  "FR-EXT-02": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. calls gave 1 resolved relations (expected). reads gave 4 resolved relations (expected). writes gave 1 resolved relations (expected). imports gave 2 resolved relations (expected)."
  },
  "FR-QUAL-02": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. no incoming call gave a finding (expected). entry point gave no finding (expected). reference without call gave no finding (failed)."
  },
  "FR-QUAL-03": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. no read gave a finding (expected). read gave no finding (expected)."
  },
  "FR-QUAL-04": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. 51 lines gave a finding (expected). 50 lines gave no finding (expected). 11 branches gave a finding (expected). 10 branches gave no finding (expected)."
  },
  "FR-BUG-01": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. declared unchecked gave a finding (expected). inferred unchecked gave no finding (failed). checked gave no finding (expected)."
  },
  "FR-BUG-02": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. file open gave a finding (expected). handle open gave a finding (expected). connection open gave a finding (expected). file closed gave a finding (failed). close on one path gave no finding (failed)."
  },
  "FR-BUG-03": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. count mismatch gave a finding (expected). named mismatch gave no finding (failed). correct call gave no finding (expected)."
  },
  "FR-BUG-04": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. inside handler gave no finding (expected). no handler gave a finding (expected). after unrelated handler gave no finding (failed)."
  },
  "FR-META-01": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. codex gave a prompt file (expected). claude-code gave a prompt file (expected). opencode gave a prompt file (expected). vibe gave a prompt file (expected)."
  },
  "FR-META-02": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. codex gave a prompt file (expected). claude-code gave a prompt file (expected). opencode gave a prompt file (expected). vibe gave a prompt file (expected)."
  },
  "FR-SPG-01": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. import cycle gave import cycle graph facts (expected). call cycle gave call cycle graph facts (expected). same file control gave same file cycle count 0 (expected)."
  },
  "FR-SPG-02": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. SPG-VERBOSE-LENGTH gave 2 findings with limits (expected). SPG-VERBOSE-BRANCHES gave 1 findings with limits (expected). SPG-VERBOSE-NESTING gave 1 findings with limits (expected). SPG-VERBOSE-DUPLICATE gave 3 findings with limits (expected)."
  },
  "FR-SPG-03": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. SPG-PARAMS gave 1 findings (expected). SPG-SHARED-STATE gave 1 findings (expected)."
  },
  "FR-SPG-04": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. SPG-CYCLE-IMPORT call-two/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: call-two/a.ts -> call-two/b.ts. call-two/a.ts -> call-two/b.ts removed. Cycle remains: no. (expected). SPG-CYCLE-IMPORT cycles/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: cycles/a.ts -> cycles/b.ts. cycles/a.ts -> cycles/b.ts removed. Cycle remains: yes. (failed). SPG-CYCLE-IMPORT import-two/a.ts gave Remove one import edge from the shortest cycle. Recheck the same file group. Selected edge: import-two/a.ts -> import-two/b.ts. import-two/a.ts -> import-two/b.ts removed. Cycle remains: no. (expected). SPG-CYCLE-CALL call-two/a.ts gave Move one call edge from the shortest cycle behind a new function boundary. Recheck the same function group. Selected edge: a -> b. a -> b removed. Cycle remains: no. (expected). SPG-CYCLE-CALL cycles/a.ts gave Move one call edge from the shortest cycle behind a new function boundary. Recheck the same function group. Selected edge: a -> b. a -> b removed. Cycle remains: yes. (failed)."
  },
  "FR-SPG-05": {
    "verdict": "FAIL",
    "evidence": "Fixture grade D. SPG-VERBOSE-LENGTH single gave Move the selected top-level block to a helper function. Selected block: single.ts:103-103. lines change: 104 to 104. (failed). SPG-VERBOSE-LENGTH lengthOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:100-100. lines change: 101 to 101. (failed). SPG-VERBOSE-BRANCHES branchesOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:205-205. branches change: 21 to 20. (expected). SPG-VERBOSE-NESTING nestingOver gave Move the selected top-level block to a helper function. Selected block: verbose.ts:254-254. The selected top-level block contains all measured nesting. The change moves the depth into a helper function. (expected). SPG-VERBOSE-DUPLICATE duplicateOver gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 12 to 6. (expected). SPG-VERBOSE-DUPLICATE branchesOver gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 20 to 14. (expected). SPG-VERBOSE-DUPLICATE branchesAt gave Move the longest repeated run to one shared function. The selected repeated window has 6 lines. The measured repeated line count changes from 20 to 14. (expected)."
  },
  "FR-SPG-06": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. SPG-PARAMS seven gave Group the selected parameters in one options object. Group 3 parameters. Parameter count changes from 7 to 5. (expected). SPG-SHARED-STATE shared gave Add one setter for this shared value. Route each write through the setter. Writers: writeOne, writeTwo, writeThree. (expected)."
  },
  "FR-IF-02": {
    "verdict": "PASS",
    "evidence": "Fixture grade D. run audit gave a run folder (expected). list findings gave a finding list (expected). get gap table gave gap table (expected). get pseudocode gave a function (expected)."
  },
  "FR-PLY-05": {
    "verdict": "PASS",
    "evidence": "5000 event sequences were checked. 0 violations. The control gave points. Bounded search. Searched: compute, 5000 sequences of three runs, and the CLI and dashboard points assignments. Not searched: longer histories and edited event logs. A PASS holds inside this bound only."
  },
  "FR-PLY-07": {
    "verdict": "PASS",
    "evidence": "The search covered the CLI and the dashboard. Bounded search. Searched: the companion CLI and dashboard entry source closures and their calls. Not searched: Node module internals, changed build files and links printed for a person. A PASS holds inside this bound only."
  },
  "FR-META-03": {
    "verdict": "PASS",
    "evidence": "The source inventory found no prohibited construct. The control found the planted instance. Bounded search. Searched: the audit CLI, MCP and dashboard entry source closures. Not searched: dependency code, PATH program identity and person actions. A PASS holds inside this bound only."
  },
  "FR-PLY-02": {
    "verdict": "PASS",
    "evidence": "The source inventory found no prohibited construct. The control found the planted instance. Bounded search. Searched: the companion CLI and dashboard source write calls and temporary state path cases. Not searched: Node writes and links changed between the test and the write. A PASS holds inside this bound only."
  },
  "FR-INT-01": {
    "verdict": "PASS",
    "evidence": "The named file and the unnamed decoys were checked in two audits. Bounded search. Searched: named.md and the AGENTS.md, CLAUDE.md, SRS.md and README.md decoys in two fixture audits. Not searched: other names, file types and repository layouts. A PASS holds inside this bound only."
  },
  "NFR-02": {
    "verdict": "INDETERMINATE",
    "evidence": "The two runs were compared. No model step exists in the source inventory. The model clause was never exercised. Bounded search. Searched: two fixture audits, SARIF results, statement verdicts and the audit source clock and model uses. Not searched: other inputs, machines, locales, collector versions and rare differences. A PASS holds inside this bound only."
  }
};
