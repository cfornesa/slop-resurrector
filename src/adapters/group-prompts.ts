import type { Item } from "../play/types.js";
export const renderPrompt = (template:string, detail:string):string => template.replace("{{finding}}",detail);
export const hasPrompt = (i:Pick<Item,"class"|"verdict">):boolean =>
  (i.class === "POTENTIAL BUG" && i.verdict === "POTENTIAL") || (i.class === "INTENT GAP" && i.verdict === "FAIL");
export function groupPrompt(items:Item[], template:string, part:number, parts:number, total:number):string {
  if (!items.length || items.some(i => !hasPrompt(i) || i.ruleId !== items[0]!.ruleId))
    throw new Error("These items do not share a repair prompt.");
  const first = items[0]!.class === "INTENT GAP"
    ? "The intent file and the check can each be wrong.\n" : "";
  const instructions = [
    "You will check " + items.length + " findings of one kind. Each finding is POTENTIAL. It can be wrong.",
    ...(parts > 1 ? ["Part " + part + " of " + parts + ". " + total + " items in all."] : []),
    "Do one finding at a time, in the order shown.",
    "Read the code at the anchor before you change anything.",
    "If the finding is wrong, do not change the code. Say why.",
    "If you cannot decide, do not change the code. Say what is missing.",
    "Change only the files that this list names.",
    "Do not change behaviour that the finding does not name.",
    "Do not use one blanket change for all findings.",
    "Run the checks of the project after each file. Stop if a check fails.",
    "If one fix changes another finding in this list, stop and say so.",
    "At the end, give one line for each finding ID: fixed, not a problem, or not decided.",
    "Rule: " + items[0]!.ruleId,
    ...items.map((i,n) => (n+1) + ". Finding ID: " + i.runFindingId + "\nAnchors: " + (i.anchors.join(", ") || "NOT RESOLVED") +
      "\nEvidence: " + i.evidence + "\nFinding: " + i.message)
  ].join("\n");
  return first + renderPrompt(template,instructions);
}
