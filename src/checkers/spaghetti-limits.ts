export const SPAGHETTI_RULES = {
  importCycle: "SPG-CYCLE-IMPORT",
  callCycle: "SPG-CYCLE-CALL",
} as const;

export const SPAGHETTI_CLASS = "SPAGHETTI CODE";

export const SPAGHETTI_PATTERN_FILES: Record<string, string> = {
  [SPAGHETTI_RULES.importCycle]: "patterns/SPG-CYCLE-IMPORT.md",
  [SPAGHETTI_RULES.callCycle]: "patterns/SPG-CYCLE-CALL.md",
};
