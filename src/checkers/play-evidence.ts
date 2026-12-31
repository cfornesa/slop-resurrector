import { compute, compare } from "../play/progress.js";
import type { Run, Item } from "../play/types.js";
type Observation = { name: string; ok: boolean; gave: string };
const observation = (name: string, ok: boolean, gave: unknown): Observation => ({ name, ok, gave: String(gave) });
function playRun(): Run {
  const item: Item = { matchKey: "key", ordinal: 1, ruleId: "SPG-PARAMS", class: "SPAGHETTI CODE", verdict: null,
    likelihood: null, file: "a.ts", scope: "f", message: "Finding", quote: "line", evidence: "fact", anchors: ["a.ts:1"],
    runFindingId: "F-1", suggestion: null, effect: null, pseudo: [], matches: [], prompts: {} };
  return { type: "run-imported", seq: 1, importedAt: "now", repoPath: "/fixture", toolVersion: "0.3.0", runDate: "today",
    runFolder: "/first", intentFiles: ["SRS.md"], collectors: [], dependencyState: {}, filesRead: ["a.ts", "b.ts"],
    failedFiles: [], unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
}
export async function play(id: string): Promise<Observation[]> {
  const first = playRun();
  const old = first.items[0]!;
  if (id === "FR-PLY-03") return ["confirm", "dispute", "defer"].map(call => {
    const p = compute([first, { type: "judged", seq: 2, decidedAt: "now", runSeq: 1, matchKey: old.matchKey, ordinal: 1,
      call: call as "confirm" | "dispute" | "defer", reason: "checked", actTool: null }]);
    return observation(call, p.calls.get("key:1") === call, p.calls.get("key:1"));
  });
  if (id === "FR-PLY-06") {
    const second = { ...first, seq: 3, items: [{ ...old, matchKey: "moved" }] };
    const p = compute([first, { type: "judged", seq: 2, decidedAt: "now", runSeq: 1, matchKey: old.matchKey, ordinal: 1,
      call: "dispute", reason: "checked", actTool: null }, second]);
    return [observation("dispute followed by move", p.points === 0 && p.calls.get("moved:1") === "dispute",
      "points " + p.points + ", call " + String(p.calls.get("moved:1")))];
  }
  const item = { ...old, anchors: ["a.ts:1", "b.ts:1"] };
  const a = { ...first, items: [item] };
  const b = { ...first, seq: 2, items: [], filesRead: ["a.ts"], failedFiles: ["b.ts"] };
  const c = { ...b, filesRead: ["a.ts", "b.ts"], failedFiles: [] };
  return [observation("second file failed", compare(a, b).states[0]?.state !== "Resolved", compare(a, b).states[0]?.state),
    observation("both files parsed", compare(a, c).states[0]?.state === "Resolved", compare(a, c).states[0]?.state)];
}

export async function resolvedCases() {
  const item: Item = { matchKey: "key", ordinal: 1, ruleId: "SPG-PARAMS", class: "SPAGHETTI CODE",
    verdict: null, likelihood: null, file: "a.ts", scope: "f", message: "Finding", quote: "line",
    evidence: "fact", anchors: ["a.ts:1"], runFindingId: "F-1", suggestion: null, effect: null,
    pseudo: [], matches: [], prompts: {} };
  const first: Run = { type: "run-imported", seq: 1, importedAt: "now", repoPath: "/fixture",
    toolVersion: "0.8.0", runDate: "today", runFolder: "/first", intentFiles: ["SRS.md"],
    collectors: [], dependencyState: {}, filesRead: ["a.ts"], failedFiles: [],
    unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
  const next: Run = { ...first, seq: 2, runFolder: "/second", items: [] };
  return [
    ["file parsed", next, true],
    ["anchor file deleted", { ...next, filesRead: [], deletedFiles: ["a.ts"] }, true],
    ["file not parsed", { ...next, filesRead: [], failedFiles: ["a.ts"] }, false],
    ["file out of scope", { ...next, filesRead: [] }, false]
  ].map(([name, run, expected]) => {
    const state = compare(first, run as Run).states[0]?.state;
    return { name: String(name), ok: (state === "Resolved") === expected, gave: String(state) };
  });
}
