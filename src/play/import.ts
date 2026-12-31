import { existsSync, readFileSync, readdirSync } from "../node-file-layer.js";
import { sha256 } from "../node-file-layer.js";
import { join, resolve } from "../node-file-layer.js";
import { intentKey, type Item, type Run } from "./types.js";

type Json = Record<string, any>;
export const hash = (text: string): string => sha256(text);
const read = (path: string): Json => JSON.parse(readFileSync(path, "utf8"));
const form = (s: string): string => s.replace(/\d+/g, "#");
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
export const concept = (rule: string): string => Object.keys(conceptRules).find(k => conceptRules[k]!.includes(rule)) ?? "Code matches intent";

export function readRun(folder: string, seq: number): Run {
  folder = resolve(folder);
  const run = read(join(folder, "run.json"));
  const results: Json[] = read(join(folder, "findings.sarif")).runs[0].results;
  const symbols: Json[] = read(join(folder, "symbols.json")).symbols;
  const functions: Json[] = read(join(folder, "pseudocode.json")).functions;
  const statements: Json[] = read(join(folder, "gap-table.json")).statements;
  const suggestions: Json[] = read(join(folder, "suggestions.json")).suggestions;
  const relations: Json[] = read(join(folder, "relations.json")).relations;
  const errors: string[] = run.collectors.find((c: Json) => c.name === "tree-sitter")?.errors ?? [];
  const failedFiles = (run.filesRead as string[]).filter(file => errors.some(e => e.startsWith(file + ":")));
  const items: Item[] = results.map(r => {
    const p = r.properties;
    const anchors: string[] = (r.locations ?? []).map((l: Json) => l.physicalLocation.artifactLocation.uri);
    const loc = r.locations?.[0]?.physicalLocation;
    const file: string = loc?.artifactLocation.uri ?? "";
    const line: number = loc?.region.startLine ?? 0;
    const fn = symbols.filter(s => s.kind === "function" && s.file === file && s.startLine <= line && s.endLine >= line)
      .sort((a,b) => (a.endLine-a.startLine)-(b.endLine-b.startLine))[0];
    const name = String(p.symbol ?? fn?.name ?? "");
    const scope = name.startsWith("anonymous-") ? "anonymous" : name;
    const quote: string = String(p.sourceLine?.[0]?.text ?? "");
    const message: string = r.message.text;
    let key: unknown = [r.ruleId, file, scope, form(message), quote.trim()];
    if (p.coverage || !file || (r.ruleId === "QUAL-DUPLICATES" && p.verdict === "INDETERMINATE")) key = [r.ruleId];
    else if (r.ruleId === "SPG-CYCLE-IMPORT") key = [r.ruleId, [...new Set(anchors)].sort()];
    else if (r.ruleId === "SPG-CYCLE-CALL") key = [r.ruleId, (p.evidence?.match(/[^, ]+ \([^)]*\)/g) ?? anchors).map((s: string) => s.replace(/:\d+\)$/, ")")).sort()];
    else if (r.ruleId.startsWith("INTENT-")) {
      const statement = statements.find(s => s.id === p.intentId && s.sourceFile === file) ??
        statements.find(s => s.id === p.intentId);
      if (statement) key = [r.ruleId, statement.sourceFile, statement.id];
    } else if (p.coverage || !file || (r.ruleId === "QUAL-DUPLICATES" && p.verdict === "INDETERMINATE")) key = [r.ruleId];
    const suggestion = suggestions.find(s => s.findingId === p.findingId);
    const pseudo = functions.find(f => f.file === file && f.name === scope && f.startLine <= line && f.endLine >= line);
    const prompts: Record<string,string> = {};
    for (const tool of ["codex","claude-code","opencode","vibe"]) {
      const path = join(folder, "prompts", tool, String(p.findingId) + ".txt");
      if (existsSync(path)) prompts[tool] = readFileSync(path, "utf8");
    }
    const matches: string[] = [];
    if (String(p.class) === "QUALITY" && scope) {
      const escaped = scope.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp("\\b" + escaped + "\\b");
      for (const f of run.filesRead as string[]) {
        try {
          const lines = readFileSync(join(run.repoPath, f), "utf8").split(/\r?\n/);
          lines.forEach((text, i) => { if (re.test(text)) matches.push(`${f}:${i+1}: ${text.trim()}`); });
        } catch { matches.push(`${f}: The file could not be read.`); }
      }
    }
    return {
      matchKey: hash(JSON.stringify(key)), ordinal: 0, ruleId: r.ruleId, class: String(p.class),
      context: typeof p.sourceContext === "string" ? p.sourceContext : undefined,
      verdict: p.verdict ?? null, likelihood: p.likelihood ?? null, file, scope, message, quote,
      evidence: String(p.evidence ?? message), anchors, runFindingId: String(p.findingId),
      suggestion: suggestion?.text ?? p.suggestion ?? null, effect: suggestion?.effect ?? p.effect ?? null,
      intentKey: r.ruleId.startsWith("INTENT-") ? (() => { const s = statements.find(s => s.id === p.intentId && s.sourceFile === file) ?? statements.find(s => s.id === p.intentId); return s ? intentKey(s.sourceFile,s.id) : undefined; })() : undefined,
      pseudo: pseudo?.lines?.map((l: Json) => String(l.text)) ?? [], matches, prompts
    };
  });
  const ordinals = new Map<string,number>();
  // SARIF order is not guaranteed to be source order.
  for (const i of items.map((item, index) => ({item,index})).sort((a,b) => {
    const x = results[a.index]!.locations?.[0]?.physicalLocation?.region?.startLine ?? 0;
    const y = results[b.index]!.locations?.[0]?.physicalLocation?.region?.startLine ?? 0;
    return x-y || a.index-b.index;
  })) {
    const n = (ordinals.get(i.item.matchKey) ?? 0) + 1;
    ordinals.set(i.item.matchKey,n); i.item.ordinal = n;
  }
  return {
    type: "run-imported", seq, importedAt: new Date().toISOString(), repoPath: resolve(run.repoPath),
    toolVersion: run.toolVersion, runDate: run.runDate, runFolder: folder, intentFiles: run.intentFiles,
    collectors: run.collectors.map((c: Json) => ({name:c.name,status:c.status})), dependencyState: run.dependencyState, ...(run.licence?.answer ? { licenceAnswer: String(run.licence.answer), licencePurpose: run.licence.purpose } : {}),
    filesRead: run.filesRead, failedFiles,
    unresolvedCounts: {
      imports: relations.filter(r => r.kind === "imports" && r.to === "UNRESOLVED").length,
      calls: relations.filter(r => r.kind === "calls" && r.to === "UNRESOLVED").length
    },
    intentVerdicts: statements.map(s => ({key: intentKey(s.sourceFile,s.id), verdict:s.verdict, sourceFile:s.sourceFile, id:s.id, text:s.text, bounded:String(s.evidence ?? "").includes("Bounded search.")})), items
  };
}
