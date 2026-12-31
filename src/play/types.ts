import { createHash } from "node:crypto";
export const intentKey = (file: string, value: string): string => createHash("sha256").update(JSON.stringify([file,value])).digest("hex");
export type Mode = "easy" | "medium" | "hard";
export type Call = "confirm" | "dispute" | "defer" | "note";
export type Item = {
  matchKey: string; ordinal: number; ruleId: string; class: string;
  verdict: string | null; likelihood: string | null; file: string; scope: string;
  message: string; quote: string; evidence: string; anchors: string[];
  runFindingId: string; suggestion: string | null; effect: unknown;
  context?: string; intentKey?: string; pseudo: string[]; matches: string[]; prompts: Record<string, string>;
};
export type Run = {
  type: "run-imported"; seq: number; importedAt: string; repoPath: string;
  toolVersion: string; runDate: string; runFolder: string; intentFiles: string[];
  collectors: Array<{ name: string; status: string }>; dependencyState: unknown; licenceAnswer?: string; licencePurpose?: import("../collectors/licence-purpose.js").Purpose;
  filesRead: string[]; failedFiles: string[]; deletedFiles?: string[]; unresolvedCounts: { imports: number; calls: number };
  intentVerdicts: Array<{ key: string; verdict: string; sourceFile?: string; id?: string; text?: string; bounded?: boolean }>; items: Item[];
};
export type Judgment = { type: "judged"; seq: number; decidedAt: string; matchKey: string; ordinal: number; runSeq: number; call: Call; reason: string; actTool: string | null };
export type Action = {type:"item-opened" | "prompt-made"; seq:number; runSeq:number; ruleId:string};
export type Event = Run | Judgment | Action | { type: "mode-set" | "session-started"; seq: number; decidedAt: string; mode: Mode };
export type State = "Resolved" | "Open" | "Changed" | "Moved" | "Removed" | "Unknown";
export type Delta = { comparable: boolean; reason: string; states: Array<{ item: Item; state: State }>; added: Item[] };
export const id = (item: Item): string => `${item.matchKey}:${item.ordinal}`;
