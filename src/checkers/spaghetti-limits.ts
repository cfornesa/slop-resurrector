export const SPAGHETTI_RULES = {
  importCycle: "SPG-CYCLE-IMPORT",
  callCycle: "SPG-CYCLE-CALL",
  verboseLength: "SPG-VERBOSE-LENGTH",
  verboseBranches: "SPG-VERBOSE-BRANCHES",
  verboseNesting: "SPG-VERBOSE-NESTING",
  params: "SPG-PARAMS",
  sharedState: "SPG-SHARED-STATE",
} as const;

export const SPAGHETTI_LIMITS = {
  length: 100,
  branches: 20,
  nesting: 4,
  parameters: 5,
  sharedStateWriters: 3,
} as const;

export const SPAGHETTI_CLASS = "SPAGHETTI CODE";

export const SPAGHETTI_PATTERN_FILES: Record<string, string> = {
  [SPAGHETTI_RULES.importCycle]: "patterns/SPG-CYCLE-IMPORT.md",
  [SPAGHETTI_RULES.callCycle]: "patterns/SPG-CYCLE-CALL.md",
  [SPAGHETTI_RULES.verboseLength]: "patterns/SPG-VERBOSE-LENGTH.md",
  [SPAGHETTI_RULES.verboseBranches]: "patterns/SPG-VERBOSE-BRANCHES.md",
  [SPAGHETTI_RULES.verboseNesting]: "patterns/SPG-VERBOSE-NESTING.md",
  [SPAGHETTI_RULES.params]: "patterns/SPG-PARAMS.md",
  [SPAGHETTI_RULES.sharedState]: "patterns/SPG-SHARED-STATE.md",
};
