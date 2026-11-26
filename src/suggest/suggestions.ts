import { getTopLevelBlocks, type RelationRecord, type SymbolRecord } from "../collectors/tree-sitter.js";

type Place = { physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } };
export type SuggestionEffect = { kind: "count"; before: number; after: number; formula: string } | { kind: "relation"; before: string; after: string; formula: string } | { kind: "quality"; reason: string };
export type Suggestion = { id: string; findingId: string; ruleId: string; template: string; text: string; evidence: string; anchors: string[]; effect: SuggestionEffect };
type Finding = { ruleId: string; message: { text: string }; locations: Place[]; properties: Record<string, unknown> };
type SuggestionResult = { suggestions: Suggestion[] };

const templates: Record<string, string> = {
  "SPG-CYCLE-IMPORT": "Remove one import edge from the shortest cycle. Recheck the same file group.",
  "SPG-CYCLE-CALL": "Move one call edge from the shortest cycle behind a new function boundary. Recheck the same function group.",
  "SPG-VERBOSE-LENGTH": "Move the selected top-level block to a helper function.",
  "SPG-VERBOSE-BRANCHES": "Move the selected top-level block to a helper function.",
  "SPG-VERBOSE-NESTING": "Move the selected top-level block to a helper function.",
  "SPG-VERBOSE-DUPLICATE": "Move the longest repeated run to one shared function.",
  "SPG-PARAMS": "Group the selected parameters in one options object.",
  "SPG-SHARED-STATE": "Add one setter for this shared value. Route each write through the setter."
};
const forbidden = /\b(?:speed|memory|performance|efficient|efficiency|faster|slower)\b/i;
if (Object.values(templates).some((text) => forbidden.test(text))) throw new Error("A suggestion template contains a prohibited gain claim.");
const anchorList = (finding: Finding): string[] => finding.locations.map((place) => `${place.physicalLocation.artifactLocation.uri}:${place.physicalLocation.region.startLine}`);
const fileOf = (id: string): string => id.startsWith("module:") ? id.slice(7) : id.split(":")[0]!;

function hasCycle(nodes: string[], edges: Array<{ from: string; to: string }>): boolean {
  const active = new Set<string>(), done = new Set<string>();
  const visit = (node: string): boolean => {
    if (active.has(node)) return true;
    if (done.has(node)) return false;
    active.add(node);
    for (const edge of edges.filter((item) => item.from === node)) if (visit(edge.to)) return true;
    active.delete(node); done.add(node); return false;
  };
  return nodes.some(visit);
}

function shortestCycleEdges(nodes: string[], edges: RelationRecord[], imports: boolean): RelationRecord[] {
  const endpoints = (edge: RelationRecord) => ({ from: imports ? fileOf(edge.from) : edge.from, to: imports ? fileOf(edge.to) : edge.to });
  const candidates: Array<{ edges: RelationRecord[]; key: string }> = [];
  for (const first of edges) {
    const start = endpoints(first).to, target = endpoints(first).from;
    const queue: Array<{ node: string; path: RelationRecord[] }> = [{ node: start, path: [] }];
    const distance = new Map<string, number>([[start, 0]]);
    while (queue.length) {
      const current = queue.shift()!;
      if (current.node === target) {
        const cycle = [first, ...current.path];
        candidates.push({ edges: cycle, key: cycle.map((edge) => `${edgeText(edge, [])}:${edge.callLine ?? 0}`).join("|") });
        break;
      }
      for (const edge of edges.filter((item) => endpoints(item).from === current.node).sort((a, b) => `${a.from}:${a.to}:${a.callLine ?? 0}`.localeCompare(`${b.from}:${b.to}:${b.callLine ?? 0}`))) {
        const next = endpoints(edge).to;
        if (!nodes.includes(next) || distance.has(next)) continue;
        distance.set(next, current.path.length + 1);
        queue.push({ node: next, path: [...current.path, edge] });
      }
    }
  }
  return candidates.sort((a, b) => a.edges.length - b.edges.length || a.key.localeCompare(b.key))[0]?.edges ?? [];
}

function edgeText(edge: RelationRecord, symbols: SymbolRecord[]): string {
  const from = edge.kind === "imports" ? fileOf(edge.from) : symbols.find((item) => item.id === edge.from)?.name ?? edge.from;
  const to = edge.kind === "imports" ? fileOf(edge.to) : symbols.find((item) => item.id === edge.to)?.name ?? edge.to;
  return `${from} -> ${to}`;
}

export async function createSuggestions(repo: string, findings: Finding[], symbols: SymbolRecord[], relations: RelationRecord[]): Promise<SuggestionResult> {
  const suggestions: Suggestion[] = [];
  const candidates = findings.filter((item) => item.properties.class === "SPAGHETTI CODE" && item.properties.verdict !== "INDETERMINATE").sort((a, b) => String(a.properties.findingId).localeCompare(String(b.properties.findingId)));
  for (const item of candidates) {
    const findingId = String(item.properties.findingId);
    const template = templates[item.ruleId] ?? "Make the smallest change that removes this pattern.";
    const evidence = String(item.properties.evidence ?? item.message.text);
    let effect: SuggestionEffect;
    let formula: string;
    if (item.ruleId === "SPG-CYCLE-IMPORT" || item.ruleId === "SPG-CYCLE-CALL") {
      const imports = item.ruleId === "SPG-CYCLE-IMPORT";
      const importGroup = evidence.match(/Strongly connected files: (.*?)\. Shortest cycle:/)?.[1];
      const nodes = imports
        ? (importGroup ? importGroup.split(", ") : [...new Set(item.locations.map((place) => place.physicalLocation.artifactLocation.uri))])
        : symbols.filter((symbol) => symbol.kind === "function" && item.locations.some((place) => place.physicalLocation.artifactLocation.uri === symbol.file && place.physicalLocation.region.startLine === symbol.startLine)).map((symbol) => symbol.id);
      const kind = imports ? "imports" : "calls";
      const edges = relations.filter((edge) => edge.kind === kind && edge.to !== "UNRESOLVED" && nodes.includes(imports ? fileOf(edge.from) : edge.from) && nodes.includes(imports ? fileOf(edge.to) : edge.to)).sort((a, b) => edgeText(a, symbols).localeCompare(edgeText(b, symbols)) || (a.callLine ?? 0) - (b.callLine ?? 0));
      const cycle = shortestCycleEdges(nodes, edges, imports);
      const cut = cycle[0];
      const reduced = cut ? edges.filter((edge) => edge !== cut) : edges;
      const remains = hasCycle(nodes, reduced.map((edge) => ({ from: imports ? fileOf(edge.from) : edge.from, to: imports ? fileOf(edge.to) : edge.to })));
      const before = edges.map((edge) => edgeText(edge, symbols)).join("; ") || "No resolved cycle edge is available.";
      const after = cut ? `${edgeText(cut, symbols)} removed. Cycle remains: ${remains ? "yes" : "no"}.` : "No edge was changed. Cycle state is unresolved.";
      formula = "Remove the first sorted resolved edge in the finding group, then check the remaining group for a cycle.";
      effect = { kind: "relation", before, after, formula };
      item.properties.suggestion = `${template} Selected edge: ${cut ? edgeText(cut, symbols) : "not resolved"}. ${after}`;
    } else if (["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING"].includes(item.ruleId)) {
      const place = item.locations[0]?.physicalLocation;
      const symbol = symbols.find((entry) => entry.kind === "function" && entry.file === place?.artifactLocation.uri && entry.startLine === place.region.startLine);
      const blocks = symbol ? await getTopLevelBlocks(repo, symbol) : [];
      const measure = item.ruleId === "SPG-VERBOSE-LENGTH" ? "lines" : item.ruleId === "SPG-VERBOSE-BRANCHES" ? "branches" : "nesting levels";
      const before = item.ruleId === "SPG-VERBOSE-LENGTH" ? Number(symbol ? symbol.endLine - symbol.startLine + 1 : item.properties.lines ?? 0) : item.ruleId === "SPG-VERBOSE-BRANCHES" ? Number(symbol?.metrics?.branches ?? item.properties.branches ?? 0) : Number(symbol?.metrics?.maxNesting ?? item.properties.maxNesting ?? 0);
      const score = (block: typeof blocks[number]): number => item.ruleId === "SPG-VERBOSE-LENGTH" ? block.lines : item.ruleId === "SPG-VERBOSE-BRANCHES" ? block.branches : block.maxNesting;
      const chosen = [...blocks].sort((a, b) => score(b) - score(a) || a.startLine - b.startLine)[0];
      const removed = chosen ? score(chosen) : 0;
      const after = item.ruleId === "SPG-VERBOSE-LENGTH" ? Math.max(0, before - Math.max(0, (chosen?.lines ?? 0) - 1)) : item.ruleId === "SPG-VERBOSE-BRANCHES" ? Math.max(0, before - removed) : Math.max(0, ...blocks.filter((block) => block !== chosen).map((block) => block.maxNesting));
      formula = item.ruleId === "SPG-VERBOSE-LENGTH" ? "Before is the function line range. After is before minus the selected block lines, plus one helper call line." : item.ruleId === "SPG-VERBOSE-BRANCHES" ? "Before is the function branch metric. After is before minus branches in the selected top-level block." : "Before is maximum function nesting. After is the maximum nesting in the remaining top-level blocks.";
      const reason = "The selected top-level block contains all measured nesting. The change moves the depth into a helper function.";
      effect = item.ruleId === "SPG-VERBOSE-NESTING" && chosen && after === 0 ? { kind: "quality", reason } : { kind: "count", before, after, formula: `${measure}: ${formula}` };
      const location = chosen ? `${symbol!.file}:${chosen.startLine}-${chosen.endLine}` : "not resolved";
      item.properties.suggestion = `${template} Selected block: ${location}. ${effect.kind === "quality" ? reason : `${measure} change: ${before} to ${after}.`}`;
    } else if (item.ruleId === "SPG-PARAMS") {
      const symbol = symbols.find((entry) => entry.kind === "function" && entry.name === item.properties.symbol && item.locations.some((place) => place.physicalLocation.artifactLocation.uri === entry.file && place.physicalLocation.region.startLine === entry.startLine));
      const before = Number(item.properties.parameterCount ?? symbol?.max ?? 0);
      const limit = Number(item.properties.limit ?? 5);
      const grouped = Math.max(2, before - limit + 1);
      const after = before - grouped + 1;
      formula = "Group the smallest parameter count above the limit in one options object; after is before minus grouped parameters plus one object parameter.";
      effect = { kind: "count", before, after, formula: `Parameters: ${formula}` };
      item.properties.suggestion = `${template} Group ${grouped} parameters. Parameter count changes from ${before} to ${after}.`;
    } else if (item.ruleId === "SPG-SHARED-STATE") {
      const before = String((item.properties.writers as Array<{ name: string }> | undefined)?.map((writer) => writer.name).join(", ") ?? "multiple functions write this value");
      effect = { kind: "relation", before, after: "Each writer calls one setter. The setter writes the value.", formula: "Route each resolved write relation through one setter." };
      item.properties.suggestion = `${template} Writers: ${before}.`;
    } else {
      const before = Number(item.properties.D ?? 0);
      const after = Math.max(0, before - Math.min(6, before));
      effect = { kind: "count", before, after, formula: "Move one longest repeated six-line window to one shared function. After is D minus six, or zero when D is below six." };
      item.properties.suggestion = `${template} The selected repeated window has 6 lines. The measured repeated line count changes from ${before} to ${after}.`;
    }
    const suggestion: Suggestion = { id: `SUG-${String(suggestions.length + 1).padStart(4, "0")}`, findingId, ruleId: item.ruleId, template, text: String(item.properties.suggestion), evidence, anchors: anchorList(item), effect };
    suggestions.push(suggestion);
    item.properties.suggestionId = suggestion.id;
    item.properties.effect = effect;
  }
  return { suggestions };
}
