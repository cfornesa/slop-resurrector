import { purposes } from "../collectors/licence-purpose.js";
import { files } from "../node-file-layer.js";
import { readFileSync } from "../node-file-layer.js";
import { concept, conceptRules } from "./import.js";
import { disputes, eligible, hotspot, uncertain, weights, type Progress } from "./progress.js";
import { group } from "./groups.js";
import { id, type Item, type Mode } from "./types.js";

export const resources: Array<{concept:string;mode:Mode;title:string;provider:string;url:string;teaches:string;status:string;rules?:string[]}> =
  JSON.parse(files.asset("src/play/resources.json").toString("utf8"));
export function servedResources(rule:string, mode:Mode) {
  const name = concept(rule);
  if (!conceptRules[name]?.includes(rule)) return [];
  return resources.filter(r => r.concept === name && r.mode === mode && (!r.rules || r.rules.includes(rule)));
}
const lessons: Record<string,[string,string,string]> = {
  "SPG-CYCLE-IMPORT":["Files import each other in a cycle.","A change in one file can affect the other files.","Can we remove one import in this cycle?"],
  "SPG-CYCLE-CALL":["Functions call each other in a cycle.","It can be hard to follow where a call goes.","Can we make the calls go in one direction?"],
  "SPG-SHARED-STATE":["Several functions write to the same value.","One write can affect the next function.","Can one function control writes to this value?"],
  "SPG-VERBOSE-LENGTH":["This function has many lines.","A long function can be hard to change.","Which part can become a small function?"],
  "SPG-VERBOSE-BRANCHES":["This function has many paths.","Each path needs to be understood and checked.","Can we split these paths into small functions?"],
  "SPG-VERBOSE-NESTING":["This function has conditions inside conditions.","Deep conditions can hide a path through the code.","Can we return early for a simple case?"],
  "SPG-VERBOSE-DUPLICATE":["Some lines repeat in this code.","Two copies can need the same change.","Do these lines have the same purpose?"],
  "SPG-PARAMS":["This function takes many inputs.","It can be hard to remember what each input means.","Which inputs belong together in one object?"],
  "BUG-CALL-SIGNATURE-MISMATCH":["The call may not match the function inputs.","The function may get the wrong values.","Can you compare the call with the function inputs?"],
  "BUG-THROW-WITHOUT-HANDLER":["The code can throw a failure without a local handler.","A caller may need to handle the failure.","Where should this failure be handled?"],
  "BUG-RESOURCE-NOT-CLOSED":["A resource may not be closed.","An open resource can remain in use.","Can you show where this resource closes?"],
  "BUG-NULL-USE":["The tool checked a use of an empty value.","The value may not be available at this point.","Can you show the check before this use?"],
  "QUAL-DEAD-CODE":["The tool found code that may have no use.","Unused code adds work when you read it.","Can you prove whether anything uses this code?"],
  "QUAL-UNUSED-VARIABLE":["The tool found a value that may have no use.","An unused value can make the code harder to read.","Can you find every use of this value?"],
  "QUAL-DUPLICATES":["The tool looked for repeated code.","Copies can need the same change.","Can you check whether these copies serve the same purpose?"],
  "QUAL-HOTSPOT":["The tool counted branches in this function.","The branch count can be too high.","Can you show the paths through this function?"],
  "INTENT-FAIL":["A local check disagrees with an intent statement.","The check can use the wrong rule for your file.","Can you compare the statement with the check evidence?"]
};
const pathOrder = (a:Item,b:Item) => a.file.localeCompare(b.file) || a.ordinal-b.ordinal || a.matchKey.localeCompare(b.matchKey);
export function campaign(p:Progress) {
  const items = p.run?.items ?? [];
  const groups = Array.from({length:5},(_,g) => {
    const subset = items.filter(i => group(i) === g);
    const counts = new Map<string,number>();
    subset.forEach(i => counts.set(i.file,(counts.get(i.file) ?? 0)+1));
    const priority = (i:Item) => g === 0 ? ["SPG-CYCLE-IMPORT","SPG-CYCLE-CALL","SPG-SHARED-STATE","SPG-VERBOSE-DUPLICATE","SPG-VERBOSE-LENGTH","SPG-VERBOSE-BRANCHES","SPG-VERBOSE-NESTING","SPG-PARAMS"].indexOf(i.ruleId) :
      g === 1 ? (i.class === "POTENTIAL BUG" ? 0 : 1) : 0;
    return subset.sort((a,b) => (counts.get(b.file)!-counts.get(a.file)!) || a.file.localeCompare(b.file) || priority(a)-priority(b) || pathOrder(a,b));
  });
  const decided = items.filter(i => eligible(i,p.calls.get(id(i))));
  const target = Math.ceil(decided.length/5);
  const leading: Item[] = decided.filter(i => i.class === "INTENT GAP").sort(pathOrder).slice(0,target);
  const units = new Map<string,Item[]>();
  for (const i of decided.filter(i => i.class !== "INTENT GAP")) {
    const key = JSON.stringify([i.file,i.scope]);
    units.set(key,[...(units.get(key) ?? []),i]);
  }
  const impact = (unit:Item[]) => unit.reduce((n,i) => n + (i.class === "SPAGHETTI CODE" ? 1 : i.class === "POTENTIAL BUG" ? 0.9 : 0.2),0);
  for (const unit of [...units.values()].sort((a,b) => impact(b)-impact(a) || group(a[0]!)-group(b[0]!) || pathOrder(a[0]!,b[0]!))) {
    if (leading.length >= target) break;
    leading.push(...unit.sort(pathOrder));
  }
  const lead = new Set(leading.map(id));
  const ordered = [...leading, ...groups.flat().filter(i => !lead.has(id(i)))];
  return {groups,leading,ordered};
}
export function coverage(p:Progress): string[] {
  const r = p.run;
  if (!r) return ["No run has been imported."];
  const parsed = r.filesRead.length-r.failedFiles.length;
  return [`Files read: ${r.filesRead.length}. Files parsed: ${parsed}. Files failed: ${r.failedFiles.length}.`,
    ...(r.licenceAnswer ? ["Licence: " + r.licenceAnswer + ". " + (r.licencePurpose ? "You picked: " + purposes[r.licencePurpose][0] : "Purpose: not asked.") + " This is information, not legal advice."] : []),
    ...r.failedFiles.map(file => `File not parsed: ${file}.`),
    ...r.collectors.filter(c => c.status !== "ok").map(c => `Collector ${c.name}: ${c.status}. Coverage is reduced.`)];
}
export function card(i:Item, mode:Mode, number:number, p:Progress): string {
  const lesson = lessons[i.ruleId] ?? ["The tool could not map this rule.","Check the evidence with your agent.","What did this check measure?"];
  const quote = i.quote ? `Your source line (${i.file}):\n> ${i.quote}` : "Your source line: NOT RESOLVED. No source line is available.";
  const honesty = uncertain(i) ? "The tool could not decide. This is not a pass." :
    hotspot(i) ? "For information. The branch count can be too high." :
    i.class === "SPAGHETTI CODE" ? "The tool measured this. In the last check, 10 of 10 items like this were correct." :
    i.class === "POTENTIAL BUG" ? "This is a POTENTIAL bug. It is not proven." :
    i.class === "INTENT GAP" ? "Your intent file says one thing. The check says another. Read both. This check can use the wrong rule for your file." :
    i.ruleId === "QUAL-DEAD-CODE" ? "This is LIKELY unused. Check before you remove it. This group is often wrong." :
    "Check before you change it. This group is often wrong.";
  const lines = [quote,`Item ${number} · ${i.ruleId}`, `Location: ${i.file || "No location"}`, lesson[0], honesty,
    "This is the pattern the tool saw. Your code can have a good reason for it.",lesson[1],lesson[2]];
  if (i.pseudo.length) {
    const known = i.pseudo.filter(l => l !== "NOT RESOLVED").length;
    lines.push(`The tool can put ${known} of ${i.pseudo.length} lines into plain English.`,...i.pseudo);
  } else lines.push("Pseudocode: NOT RESOLVED.");
  if (mode !== "easy") {
    lines.push(`Pattern: ${concept(i.ruleId)}.`);
    if (i.suggestion) lines.push("This is a suggestion. It is not proven. In the last check, 8 of 10 were correct.",i.suggestion);
  }
  if (mode === "hard") lines.push(`Evidence: ${i.evidence}`,`Class check: ${weights[i.class]?.accuracy ?? "No record"}.`,
    "This pattern can be acceptable when it supports a clear design need.");
  const disputed = disputes(p,i.ruleId);
  lines.push(`Disputed findings of this rule in the newest run: ${disputed.byRule} of ${disputed.ruleTotal}.`);
  if (i.class === "QUALITY" && !uncertain(i) && !hotspot(i)) lines.push("Text matches before you confirm:",...i.matches.length ? i.matches : ["No text matches were available."]);
  for (const r of (uncertain(i) ? [] : servedResources(i.ruleId, mode)))
    lines.push(`Resource (${r.status}): ${r.title} · ${r.provider}\n${r.url}\n${r.teaches}`);
  const call = p.calls.get(id(i));
  if (call && call !== "note") {
    lines.push(`Your call: ${call[0]!.toUpperCase() + call.slice(1)}.`);
    const reason = p.reasons.get(id(i));
    if (reason) lines.push(`Your reason: ${reason}`);
  }
  return lines.join("\n");
}
