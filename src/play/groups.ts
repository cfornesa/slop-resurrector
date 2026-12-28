import type { Item } from "./types.js";

export const uncertain = (i: Item): boolean => i.verdict === "INDETERMINATE" || i.class === "INDETERMINATE";
export const hotspot = (i: Item): boolean => i.ruleId === "QUAL-HOTSPOT";
export function group(i:Item): number {
  if (uncertain(i)) return 4;
  if (hotspot(i)) return 3;
  if (i.class === "SPAGHETTI CODE") return 0;
  if (i.class === "POTENTIAL BUG" || i.class === "INTENT GAP") return 1;
  return 2;
}

// Keep the replay map in sync with the run import map. The test checks both maps.
export const conceptRules: Record<string, string[]> = {
  "Coupling and cycles": ["SPG-CYCLE-IMPORT", "SPG-CYCLE-CALL"],
  "Shared mutable state": ["SPG-SHARED-STATE"],
  "Small functions": ["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING"],
  "One source of truth": ["SPG-VERBOSE-DUPLICATE", "QUAL-DUPLICATES"],
  "Clear function inputs": ["SPG-PARAMS", "BUG-CALL-SIGNATURE-MISMATCH"],
  "Failure handling": ["BUG-THROW-WITHOUT-HANDLER", "BUG-RESOURCE-NOT-CLOSED"],
  "Empty values": ["BUG-NULL-USE"],
  "Unused code": ["QUAL-DEAD-CODE", "QUAL-UNUSED-VARIABLE"],
  "Code matches intent": ["INTENT-FAIL"]
};
