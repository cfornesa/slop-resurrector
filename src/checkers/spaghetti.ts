import { readFile } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";
import type { RelationRecord, SymbolRecord } from "../collectors/tree-sitter.js";
import type { DependencyState } from "../collectors/dependency-state.js";
import { SPAGHETTI_CLASS, SPAGHETTI_LIMITS, SPAGHETTI_PATTERN_FILES, SPAGHETTI_RULES } from "./spaghetti-limits.js";
import { measureDuplicateShare } from "./duplicate-share.js";

const DUPLICATE_RULE = "SPG-VERBOSE-DUPLICATE";
const DUPLICATE_SHARE_LIMIT = 0.5;
const DUPLICATE_MIN_LINES = 10;

type Location = { physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } };
export type SpaghettiResult = { ruleId: string; level: "warning" | "note"; message: { text: string }; locations: Location[]; properties: Record<string, unknown> };
export type SpaghettiCoverage = {
  filesInScope: number; filesParsed: number; filesFailed: number;
  importEdgesResolved: number; importEdgesUnresolved: number;
  callRelationsResolved: number; callRelationsUnresolved: number;
  duplicateFilesMeasured: number; duplicateFunctionsMeasured: number;
  parameterFunctionsMeasured: number; sharedStateVariablesMeasured: number;
  parameterFunctionsWithoutCount: number; sharedStateVariablesWithoutWriterCoverage: number;
  writeRelationsUnresolved: number;
};

const location = (file: string, line: number): Location => ({ physicalLocation: { artifactLocation: { uri: file.replaceAll("\\", "/") }, region: { startLine: Math.max(1, line) } } });
const fileOf = (id: string): string => id.startsWith("module:") ? id.slice(7) : id.split(":")[0]!;

function components(nodes: string[], edges: Array<{ from: string; to: string }>): string[][] {
  const outgoing = new Map(nodes.map((node) => [node, [] as string[]]));
  for (const edge of edges) outgoing.get(edge.from)?.push(edge.to);
  let nextIndex = 0;
  const index = new Map<string, number>(), low = new Map<string, number>(), stack: string[] = [], onStack = new Set<string>(), found: string[][] = [];
  const visit = (node: string): void => {
    index.set(node, nextIndex); low.set(node, nextIndex++); stack.push(node); onStack.add(node);
    for (const target of (outgoing.get(node) ?? []).sort()) {
      if (!index.has(target)) { visit(target); low.set(node, Math.min(low.get(node)!, low.get(target)!)); }
      else if (onStack.has(target)) low.set(node, Math.min(low.get(node)!, index.get(target)!));
    }
    if (low.get(node) === index.get(node)) {
      const group: string[] = []; let item: string;
      do { item = stack.pop()!; onStack.delete(item); group.push(item); } while (item !== node);
      found.push(group.sort());
    }
  };
  for (const node of [...nodes].sort()) if (!index.has(node)) visit(node);
  return found;
}

function shortestCycle(group: string[], edges: Array<{ from: string; to: string; line: number }>): Array<{ from: string; to: string; line: number }> {
  const members = new Set(group);
  const outgoing = new Map(group.map((node) => [node, edges.filter((edge) => edge.from === node && members.has(edge.to)).sort((a, b) => a.to.localeCompare(b.to) || a.line - b.line)]));
  let best: Array<{ from: string; to: string; line: number }> | undefined;
  for (const start of group) {
    const queue: Array<{ node: string; path: Array<{ from: string; to: string; line: number }> }> = [{ node: start, path: [] }];
    const distance = new Map([[start, 0]]);
    while (queue.length) {
      const current = queue.shift()!;
      if (best && current.path.length + 1 > best.length) continue;
      for (const edge of outgoing.get(current.node) ?? []) {
        if (edge.to === start) {
          const candidate = [...current.path, edge];
          const key = candidate.map((step) => `${step.from}:${step.line}:${step.to}`).join("|");
          const bestKey = best?.map((step) => `${step.from}:${step.line}:${step.to}`).join("|");
          if (!best || candidate.length < best.length || (candidate.length === best.length && key < bestKey!)) best = candidate;
        } else if (!distance.has(edge.to) || distance.get(edge.to)! > current.path.length + 1) {
          distance.set(edge.to, current.path.length + 1); queue.push({ node: edge.to, path: [...current.path, edge] });
        }
      }
    }
  }
  return best ?? [];
}

function finding(ruleId: string, message: string, places: Location[], properties: Record<string, unknown>, coverage = false): SpaghettiResult {
  return { ruleId, level: coverage ? "note" : "warning", message: { text: message }, locations: places, properties: { class: SPAGHETTI_CLASS, pattern: ruleId === DUPLICATE_RULE ? "patterns/SPG-VERBOSE-DUPLICATE.md" : SPAGHETTI_PATTERN_FILES[ruleId], ...properties } };
}

export async function checkSpaghetti(repo: string, files: string[], symbols: SymbolRecord[], relations: RelationRecord[], errors: string[], dependencyState: DependencyState): Promise<{ results: SpaghettiResult[]; coverage: SpaghettiCoverage }> {
  const failedFiles = [...new Set(errors.map((error) => error.split(":")[0]!))];
  const imports = relations.filter((relation) => relation.kind === "imports");
  const calls = relations.filter((relation) => relation.kind === "calls");
  const coverage: SpaghettiCoverage = {
    filesInScope: files.length, filesParsed: new Set(symbols.map((symbol) => symbol.file)).size,
    filesFailed: failedFiles.length, importEdgesResolved: imports.filter((relation) => relation.to !== "UNRESOLVED").length,
    importEdgesUnresolved: imports.filter((relation) => relation.to === "UNRESOLVED").length,
    callRelationsResolved: calls.filter((relation) => relation.to !== "UNRESOLVED").length,
    callRelationsUnresolved: calls.filter((relation) => relation.to === "UNRESOLVED").length,
    duplicateFilesMeasured: 0, duplicateFunctionsMeasured: 0,
    parameterFunctionsMeasured: 0, sharedStateVariablesMeasured: 0,
    parameterFunctionsWithoutCount: 0, sharedStateVariablesWithoutWriterCoverage: 0,
    writeRelationsUnresolved: 0,
  };
  // Some parsed files have no symbols. Count them from the parser's successful total in the caller's file list.
  const parsedNames = new Set(symbols.map((symbol) => symbol.file));
  coverage.filesParsed = files.filter((file) => !failedFiles.includes(file) && (parsedNames.has(file) || !errors.some((error) => error.startsWith(`${file}:`)))).length;
  const results: SpaghettiResult[] = [];
  const otherPatternResults: SpaghettiResult[] = [];
  const moduleEdges = imports.filter((relation) => relation.to !== "UNRESOLVED").map((relation) => ({ from: fileOf(relation.from), to: fileOf(relation.to), line: relation.callLine ?? 1, relation }));
  const parsedFiles = files.filter((file) => !failedFiles.includes(file));
  for (const group of components(parsedFiles, moduleEdges)) {
    if (group.length < 2) continue;
    const cycle = shortestCycle(group, moduleEdges);
    const cycleFiles = [...new Set(cycle.flatMap((edge) => [edge.from, edge.to]))];
    const places = cycle.map((edge) => location(edge.from, edge.line));
    const importKinds = await Promise.all(cycle.map(async (edge) => {
      const source = await readFile(join(repo, edge.from), "utf8").catch(() => "");
      return /^\s*import\s+type\b|^\s*import\s*\{\s*type\b/.test(source.split(/\r?\n/)[edge.line - 1] ?? "");
    }));
    const importKind = importKinds.every(Boolean) ? "Type-only import cycle." : importKinds.some(Boolean) ? "Cycle includes type-only and value imports." : "Value import cycle.";
    const facts = `Strongly connected files: ${group.join(", ")}. Shortest cycle: ${cycle.map((edge) => `${edge.from}:${edge.line} -> ${edge.to}`).join("; ")}. Cycle length: ${cycle.length} import edges. ${importKind}`;
    results.push(finding(SPAGHETTI_RULES.importCycle, `Import cycle spans ${cycleFiles.length} files.`, places, { graphFacts: facts, evidence: facts }));
  }

  const functions = symbols.filter((symbol) => symbol.kind === "function");
  const duplicateMeasures = await measureDuplicateShare(repo, parsedFiles, functions);
  coverage.duplicateFilesMeasured = new Set(duplicateMeasures.filter((item) => item.nonBlankLines > 0).map((item) => item.symbol.file)).size;
  coverage.duplicateFunctionsMeasured = duplicateMeasures.filter((item) => item.nonBlankLines > 0).length;
  const dependencyReason = `Dependency state: JavaScript ${dependencyState.javascript.state}; Python ${dependencyState.python.state}.`;
  const variableSymbols = symbols.filter((symbol) => symbol.kind === "variable" && !functions.some((fn) => fn.file === symbol.file && symbol.startLine >= fn.startLine && symbol.startLine <= fn.endLine));
  const measuredParams = functions.filter((symbol) => typeof symbol.max === "number" || (symbol.max === null && symbol.required !== undefined));
  coverage.parameterFunctionsMeasured = measuredParams.length;
  coverage.parameterFunctionsWithoutCount = functions.length - measuredParams.length;
  coverage.sharedStateVariablesMeasured = variableSymbols.length;
  coverage.writeRelationsUnresolved = relations.filter((relation) => relation.kind === "writes" && relation.to === "UNRESOLVED").length;
  const functionById = new Map(functions.map((symbol) => [symbol.id, symbol]));
  const writesByVariable = new Map(variableSymbols.map((symbol) => [symbol.id, new Set(relations.filter((relation) => relation.kind === "writes" && relation.to === symbol.id && functionById.has(relation.from)).map((relation) => relation.from))]));
  coverage.sharedStateVariablesWithoutWriterCoverage = failedFiles.length ? variableSymbols.length : 0;
  for (const symbol of measuredParams) {
    const count = symbol.max === null ? symbol.required : symbol.max;
    if (count === undefined || count <= SPAGHETTI_LIMITS.parameters) continue;
    const evidence = `${symbol.file}:${symbol.startLine} declares ${symbol.name} with ${count} parameters. Limit: more than ${SPAGHETTI_LIMITS.parameters}. Signature: ${symbol.signature ?? "not recorded"}.`;
    otherPatternResults.push(finding(SPAGHETTI_RULES.params, `${symbol.name} has ${count} parameters; the limit is more than ${SPAGHETTI_LIMITS.parameters}.`, [location(symbol.file, symbol.startLine)], { symbol: symbol.name, measure: "parameter count", limit: SPAGHETTI_LIMITS.parameters, parameterCount: count, signature: symbol.signature, evidence }));
  }
  for (const symbol of variableSymbols) {
    const writers = [...(writesByVariable.get(symbol.id) ?? [])].map((id) => functionById.get(id)!).sort((a, b) => a.file.localeCompare(b.file) || a.startLine - b.startLine || a.name.localeCompare(b.name));
    if (writers.length < SPAGHETTI_LIMITS.sharedStateWriters) continue;
    const writerFacts = writers.map((writer) => `${writer.name} (${writer.file}:${writer.startLine})`).join(", ");
    const evidence = `Module-level variable ${symbol.name} is declared at ${symbol.file}:${symbol.startLine}. Resolved function writers: ${writerFacts}. A write through a member is not counted.`;
    otherPatternResults.push(finding(SPAGHETTI_RULES.sharedState, `${symbol.name} is written by ${writers.length} functions. A write through a member is not counted.`, [location(symbol.file, symbol.startLine), ...writers.map((writer) => location(writer.file, writer.startLine))], { symbol: symbol.name, measure: "distinct function writers", limit: SPAGHETTI_LIMITS.sharedStateWriters, writerCount: writers.length, writers: writers.map((writer) => ({ name: writer.name, file: writer.file, line: writer.startLine })), evidence }));
  }
  const addOtherCoverage = (ruleId: string, evidence: string): void => {
    if (!coverage.filesFailed && (ruleId !== SPAGHETTI_RULES.params || !coverage.parameterFunctionsWithoutCount) && (ruleId !== SPAGHETTI_RULES.sharedState || !coverage.writeRelationsUnresolved)) return;
    otherPatternResults.push(finding(ruleId, `INDETERMINATE: ${ruleId} has reduced coverage. ${evidence}`, [], { verdict: "INDETERMINATE", coverage: true, graphFacts: evidence, evidence, sourceLine: [{ file: "", line: null, text: null, reason: "Coverage finding uses parser counts. It has no source anchor." }] }, true));
  };
  const baseCounts = `Files in scope: ${coverage.filesInScope}; files parsed: ${coverage.filesParsed}; files failed: ${coverage.filesFailed}.`;
  addOtherCoverage(SPAGHETTI_RULES.params, `${baseCounts} Functions measured: ${coverage.parameterFunctionsMeasured}; functions without parameter counts: ${coverage.parameterFunctionsWithoutCount}.`);
  addOtherCoverage(SPAGHETTI_RULES.sharedState, `${baseCounts} Module-level variables measured: ${coverage.sharedStateVariablesMeasured}; variables with incomplete writer coverage: ${coverage.sharedStateVariablesWithoutWriterCoverage}; unresolved write relations: ${coverage.writeRelationsUnresolved}.`);
  const functionIds = new Set(functions.map((symbol) => symbol.id));
  const callEdges = calls.filter((relation) => relation.to !== "UNRESOLVED" && functionIds.has(relation.from) && functionIds.has(relation.to));
  for (const group of components(functions.map((symbol) => symbol.id), callEdges)) {
    const groupSymbols = group.map((id) => functions.find((symbol) => symbol.id === id)!);
    const groupFiles = [...new Set(groupSymbols.map((symbol) => symbol.file))].sort();
    if (group.length < 2 || groupFiles.length < 2) continue;
    const edges = callEdges.filter((edge) => group.includes(edge.from) && group.includes(edge.to));
    const namedEdges = edges.map((edge) => `${functions.find((symbol) => symbol.id === edge.from)!.name} -> ${functions.find((symbol) => symbol.id === edge.to)!.name}`);
    const facts = `Strongly connected functions: ${groupSymbols.map((symbol) => `${symbol.name} (${symbol.file}:${symbol.startLine})`).join(", ")}. Files: ${groupFiles.join(", ")}. Resolved calls in this group: ${edges.length} (${namedEdges.join("; ")}).`;
    results.push(finding(SPAGHETTI_RULES.callCycle, `Call cycle spans ${group.length} functions in ${groupFiles.length} files.`, groupSymbols.map((symbol) => location(symbol.file, symbol.startLine)), { graphFacts: facts, evidence: facts }));
  }

  const unresolvedImportReasons = imports.filter((relation) => relation.to === "UNRESOLVED").flatMap((relation) => relation.reason ? [relation.reason] : []);
  const unresolvedCallReasons = calls.filter((relation) => relation.to === "UNRESOLVED").flatMap((relation) => relation.reason ? [relation.reason] : []);
  const addCoverage = (ruleId: string, unresolved: number, kind: string, reasons: string[]): void => {
    if (!coverage.filesFailed && !unresolved) return;
    const counts = `Files in scope: ${coverage.filesInScope}; files parsed: ${coverage.filesParsed}; files failed: ${coverage.filesFailed}; unresolved ${kind}: ${unresolved}.`;
    const reason = [...new Set(reasons)].slice(0, 3).join(" ") || "Some source files were not parsed, so this relation set may be incomplete.";
    const text = `INDETERMINATE: ${ruleId} has reduced coverage. ${counts} ${dependencyReason} ${reason}`;
    results.push(finding(ruleId, text, [], { verdict: "INDETERMINATE", coverage: true, graphFacts: counts, evidence: `${counts} ${dependencyReason} ${reason}`, dependencyReason: reason, sourceLine: [{ file: "", line: null, text: null, reason: "Coverage finding uses graph counts and has no source anchor." }] }, true));
  };
  const parseReasons = errors.slice(0, 3);
  addCoverage(SPAGHETTI_RULES.importCycle, coverage.importEdgesUnresolved, "import edges", [...parseReasons, ...unresolvedImportReasons]);
  addCoverage(SPAGHETTI_RULES.callCycle, coverage.callRelationsUnresolved, "call relations", [...parseReasons, ...unresolvedCallReasons]);
  for (const symbol of functions) {
    const length = symbol.endLine - symbol.startLine + 1;
    const metrics = symbol.metrics;
    const checks: Array<{ ruleId: string; measure: string; value: number; limit: number; unit: string }> = [
      { ruleId: SPAGHETTI_RULES.verboseLength, measure: "function length", value: length, limit: SPAGHETTI_LIMITS.length, unit: "lines" },
      { ruleId: SPAGHETTI_RULES.verboseBranches, measure: "branch count", value: metrics?.branches ?? 0, limit: SPAGHETTI_LIMITS.branches, unit: "branches" },
      { ruleId: SPAGHETTI_RULES.verboseNesting, measure: "nesting depth", value: metrics?.maxNesting ?? 0, limit: SPAGHETTI_LIMITS.nesting, unit: "levels" },
    ];
    for (const check of checks) {
      if (check.value <= check.limit) continue;
      const evidence = `${symbol.name} has ${check.value} ${check.unit}. The limit is ${check.limit} ${check.unit}.`;
      results.push(finding(check.ruleId, `${symbol.name} has ${check.value} ${check.unit}; the limit is ${check.limit}.`, [location(symbol.file, symbol.startLine)], {
        symbol: symbol.name, measure: check.measure, limit: check.limit, method: check.ruleId === SPAGHETTI_RULES.verboseLength ? "symbol line range" : "syntax tree metrics", [check.ruleId === SPAGHETTI_RULES.verboseLength ? "lines" : check.ruleId === SPAGHETTI_RULES.verboseBranches ? "branches" : "maxNesting"]: check.value, evidence,
      }));
    }
  }
  const missingMetrics = functions.filter((symbol) => symbol.metrics === null).length;
  const addVerboseCoverage = (ruleId: string, measure: string, metricName: string, limit: number, method: string, absent: number): void => {
    if (!coverage.filesFailed && !absent) return;
    const reason = `${coverage.filesFailed} source files were not parsed. They may hold functions that this check could not measure.${absent ? ` ${absent} measured functions have no ${metricName} metric.` : ""}`;
    const evidence = `Files in scope: ${coverage.filesInScope}; files parsed: ${coverage.filesParsed}; files failed: ${coverage.filesFailed}; functions measured: ${functions.length}; functions without ${metricName}: ${absent}. ${dependencyReason} ${reason}`;
    results.push(finding(ruleId, `INDETERMINATE: ${ruleId} has reduced coverage. ${evidence}`, [], {
      verdict: "INDETERMINATE", coverage: true, measure, limit, method, graphFacts: evidence, evidence,
      sourceLine: [{ file: "", line: null, text: null, reason: "Coverage finding uses parser and metric counts. It has no source anchor." }],
    }, true));
  };
  addVerboseCoverage(SPAGHETTI_RULES.verboseLength, "function length", "symbol line range", SPAGHETTI_LIMITS.length, "symbol line range", 0);
  addVerboseCoverage(SPAGHETTI_RULES.verboseBranches, "branch count", "branch", SPAGHETTI_LIMITS.branches, "syntax tree metrics", missingMetrics);
  addVerboseCoverage(SPAGHETTI_RULES.verboseNesting, "nesting depth", "nesting", SPAGHETTI_LIMITS.nesting, "syntax tree metrics", missingMetrics);
  for (const item of duplicateMeasures) {
    if (item.nonBlankLines < DUPLICATE_MIN_LINES || item.share <= DUPLICATE_SHARE_LIMIT) continue;
    const share = `${(item.share * 100).toFixed(1)}%`;
    const places = [{ file: item.symbol.file, line: item.symbol.startLine }, ...item.largestRun].map((place) => location(place.file, place.line));
    const otherPlaces = item.largestRun.length ? item.largestRun.map((place) => `${place.file}:${place.line}`).join(", ") : "No other place was recorded.";
    const evidence = `D: ${item.duplicatedLines} duplicated lines. B: ${item.nonBlankLines} non-blank lines. Share: ${share}. Limit: more than 50%. Other places of the largest repeated run: ${otherPlaces}`;
    results.push(finding(DUPLICATE_RULE, `${item.symbol.name} has ${item.duplicatedLines} of ${item.nonBlankLines} non-blank lines in repeated blocks (${share}); the limit is more than 50%.`, places, {
      symbol: item.symbol.name, measure: "duplicate share", D: item.duplicatedLines, B: item.nonBlankLines, share: item.share, limit: DUPLICATE_SHARE_LIMIT,
      method: "6-line windows of trimmed non-blank, non-comment lines longer than 3 characters", largestRepeatedRun: otherPlaces, evidence,
    }));
  }
  if (coverage.filesFailed > 0) {
    const evidence = `Files with measured functions: ${coverage.duplicateFilesMeasured}. Files measured: ${coverage.duplicateFilesMeasured}. Files in scope: ${coverage.filesInScope}. Functions measured: ${coverage.duplicateFunctionsMeasured}. Files not parsed: ${coverage.filesFailed}.`;
    results.push(finding(DUPLICATE_RULE, `INDETERMINATE: ${DUPLICATE_RULE} has reduced coverage. ${evidence} Unparsed files may hold functions that this check could not measure.`, [], {
      verdict: "INDETERMINATE", coverage: true, measure: "duplicate share", limit: DUPLICATE_SHARE_LIMIT, method: "local 6-line window detector", graphFacts: evidence, evidence,
      sourceLine: [{ file: "", line: null, text: null, reason: "Coverage finding uses parser counts. It has no source anchor." }],
    }, true));
  }
  results.push(...otherPatternResults);
  return { results, coverage };
}
