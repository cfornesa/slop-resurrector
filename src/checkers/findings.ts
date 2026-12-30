import { readFile, readdir } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";
import type { RelationRecord, SymbolRecord } from "../collectors/tree-sitter.js";
import { readNullUseGuard } from "./guards.js";
import { dependencyReason, type DependencyState } from "../collectors/dependency-state.js";

type Location = { physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } };
type Result = { ruleId: string; level: "warning" | "error" | "note"; message: { text: string }; locations: Location[]; properties: Record<string, unknown> };
type ToolStatus = { name: string; status: string; errors?: string[]; filesParsed?: number };
const SOURCE = "tree-sitter";
const location = (file: string, startLine: number, endLine?: number): Location => ({ physicalLocation: { artifactLocation: { uri: file.replaceAll("\\", "/") }, region: { startLine: Math.max(1, startLine), ...(endLine ? { endLine } : {}) } } });
const result = (ruleId: string, text: string, places: Location[], properties: Record<string, unknown> = {}): Result => ({ ruleId, level: properties.verdict === "INDETERMINATE" ? "note" : "warning", message: { text }, locations: places, properties: { class: ruleId.startsWith("BUG-") ? "POTENTIAL BUG" : "QUALITY", ...properties } });

function libraryBases(source: string, file: string, symbol: SymbolRecord, librarySpecs: Set<string>): string[] {
  const lines = source.split(/\r?\n/);
  const libraryNames = new Set<string>();
  for (const text of lines) {
    if (/^\s*import\s*[.(]/.test(text)) continue;
    const spec = text.match(/\bfrom\s*["']([^"']+)["']/)?.[1] ?? text.match(/^\s*from\s+([\w.]+)\s+import/)?.[1] ?? text.match(/^\s*import\s+([\w.]+)/)?.[1];
    if (!spec || !librarySpecs.has(spec)) continue;
    const clause = text.match(/^\s*import\s+(.+?)\s+from\s*["']/)?.[1];
    if (clause) {
      for (const item of clause.replace(/[{}]/g, "").split(",")) {
        const bits = item.trim().split(/\s+as\s+/);
        if (bits[0] && bits[0] !== "type") libraryNames.add(bits.at(-1)!);
      }
    }
    const fromImport = text.match(/^\s*from\s+[\w.]+\s+import\s+(.+)/)?.[1];
    if (fromImport) for (const item of fromImport.split(",")) {
      const bits = item.trim().split(/\s+as\s+/); if (bits[0]) libraryNames.add(bits.at(-1)!);
    }
    const defaultImport = text.match(/^\s*import\s+([A-Za-z_$][\w$]*)/); if (defaultImport) libraryNames.add(defaultImport[1]!);
  }
  const candidates: Array<{ line: number; base: string }> = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i]!;
    const match = text.match(/^\s*(?:(?:export|default|abstract)\s+)*class\s+[\w$]+\s*(?:\(([^)]*)\)|extends\s+([\w$.]+))/);
    if (!match) continue;
    const start = i + 1;
    let end = lines.length;
    if (file.endsWith(".py")) {
      const indent = text.match(/^\s*/)?.[0].length ?? 0;
      for (let j = i + 1; j < lines.length; j++) if (lines[j]!.trim() && (lines[j]!.match(/^\s*/)?.[0].length ?? 0) <= indent) { end = j; break; }
    } else {
      let depth = 0; let opened = false;
      for (let j = i; j < lines.length; j++) {
        for (const char of lines[j]!) { if (char === "{") { depth++; opened = true; } else if (char === "}") depth--; }
        if (opened && depth <= 0) { end = j + 1; break; }
      }
    }
    if (symbol.startLine < start || symbol.startLine > end) continue;
    for (const base of (match[1] ?? match[2] ?? "").split(",")) {
      const name = base.trim().match(/^[A-Za-z_$][\w$]*/)?.[0];
      if (name && libraryNames.has(name)) candidates.push({ line: start, base: name });
    }
  }
  return candidates.sort((a, b) => b.line - a.line).map((item) => item.base);
}

async function duplicateResults(output: string, files: string[], statuses: ToolStatus[]): Promise<Result[]> {
  const status = statuses.find((item) => item.name === "jscpd");
  if (!status || status.status !== "ok") {
    return files.length ? [result("QUAL-DUPLICATES", `INDETERMINATE: jscpd is ${status?.status ?? "unavailable"}. Duplicate code is not checked.`, [location(files[0]!, 1)], { verdict: "INDETERMINATE", evidence: status?.errors?.join(" ") ?? "No jscpd result exists." })] : [];
  }
  const base = join(output, "raw", "jscpd");
  const found: Result[] = [];
  const walk = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.name.endsWith(".json") && !entry.name.includes("stdout")) {
        const parsed = JSON.parse(await readFile(path, "utf8")) as { duplicates?: Array<Record<string, unknown>> };
        for (const dup of parsed.duplicates ?? []) {
          const a = dup.firstFile as Record<string, unknown> | undefined;
          const b = dup.secondFile as Record<string, unknown> | undefined;
          const fa = String(a?.name ?? a?.sourceId ?? ""); const fb = String(b?.name ?? b?.sourceId ?? "");
          const la = Number(a?.start ?? a?.startLine ?? 1); const lb = Number(b?.start ?? b?.startLine ?? 1);
          const ea = Number(a?.end ?? la); const eb = Number(b?.end ?? lb);
          if (fa && fb) found.push(result("QUAL-DUPLICATES", "Duplicate code appears in both locations.", [location(fa, la, ea), location(fb, lb, eb)], { verdict: "FAIL", evidence: "jscpd reported this pair." }));
        }
      }
    }
  };
  await walk(base);
  return found;
}

export async function createFindings(repo: string, output: string, files: string[], symbols: SymbolRecord[], relations: RelationRecord[], collectors: ToolStatus[], dependencyState: DependencyState, parsedFileCount?: number) {
  const results: Result[] = await duplicateResults(output, files, collectors);
  const sourceLines = new Map<string, string[]>();
  for (const file of files) {
    try { sourceLines.set(file, (await readFile(join(repo, file), "utf8")).split(/\r?\n/)); }
    catch { sourceLines.set(file, []); }
  }
  const incomingCalls = new Map<string, number>();
  const incomingUses = new Map<string, number>();
  const memberUses = new Map<string, number>();
  for (const relation of relations) {
    if (relation.member) memberUses.set(relation.member, (memberUses.get(relation.member) ?? 0) + 1);
    if (relation.to === "UNRESOLVED") continue;
    if (relation.kind === "calls") incomingCalls.set(relation.to, (incomingCalls.get(relation.to) ?? 0) + 1);
    if (relation.kind === "reads") incomingUses.set(relation.to, (incomingUses.get(relation.to) ?? 0) + 1);
  }
  const readTargets = new Set(relations.filter((r) => r.kind === "reads").map((r) => r.to));
  const parsedFiles = parsedFileCount ?? collectors.find((item) => item.name === "tree-sitter")?.filesParsed ?? Math.max(0, files.length - (collectors.find((item) => item.name === "tree-sitter")?.errors?.length ?? 0));
  const unparsedFiles = Math.max(0, files.length - parsedFiles);
  const libraryCalls = relations.filter((relation) => relation.kind === "calls" && relation.to === "UNRESOLVED" && relation.reasonClass === "LIBRARY");
  const librarySpecs = new Set(relations.filter((relation) => relation.kind === "imports" && relation.reasonClass === "LIBRARY").map((relation) => relation.reason?.match(/^Bare specifier (.+) is a library\.$/)?.[1]).filter((spec): spec is string => Boolean(spec)));
  if (libraryCalls.length) {
    const owners = new Map(symbols.map((symbol) => [symbol.id, symbol]));
    const first = libraryCalls[0]!;
    const file = owners.get(first.from)?.file ?? (first.from.startsWith("module:") ? first.from.slice("module:".length) : files[0] ?? "unknown");
    results.push(result("BUG-CALL-SIGNATURE-MISMATCH", `INDETERMINATE: ${libraryCalls.length} calls target library code and were not checked. ${dependencyReason(dependencyState)}`, [location(file, first.callLine ?? owners.get(first.from)?.startLine ?? 1)], { verdict: "INDETERMINATE", libraryCallCount: libraryCalls.length, evidence: `${libraryCalls.length} calls have UNRESOLVED reason class LIBRARY. ${dependencyReason(dependencyState)}` }));
  }
  for (const symbol of symbols) {
    const closureShape = symbol.shape?.startsWith("closure-") ?? false;
    const syntheticClosureUse = closureShape && ["closure-returned", "closure-stored"].includes(symbol.shape ?? "");
    const hasRecordedUse = Boolean(incomingCalls.get(symbol.id) || (incomingUses.get(symbol.id) && !syntheticClosureUse));
    if (symbol.kind === "function" && !hasRecordedUse) {
      const lines = sourceLines.get(symbol.file) ?? [];
      const line = lines[symbol.startLine - 1] ?? "";
      const bases = libraryBases(lines.join("\n"), symbol.file, symbol, librarySpecs);
      const uncertainty = symbol.decorated ? "decorator" : bases[0] ? `library base class ${bases[0]}` : undefined;
      const exportList = [...lines.join("\n").matchAll(/export\s*\{([^}]+)\}/gs)].some((match) => match[1]!.split(",").some((name) => name.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0] === symbol.name));
      const defaultExport = [...lines.join("\n").matchAll(/\bexport\s+default\s+([A-Za-z_$][\w$]*)\s*(?:;|$)/gm)].some((match) => match[1] === symbol.name);
      const exported = defaultExport || /^\s*export\b/.test(line) || exportList || (symbol.file.endsWith(".py") && /^def\s/.test(line));
      const evidence = `0 calls, 0 references across ${parsedFiles} parsed files. Entry point marks read: none.`;
      let shape = symbol.shape ?? "function";
      const sourceLine = lines[symbol.startLine - 1] ?? "";
      if (shape === "method" && symbol.name.startsWith("anonymous-") && /^\s*return\s+(?:async\s+)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)?\s*=>/.test(sourceLine)) shape = "closure-returned";
      const escapedName = symbol.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const methodLine = new RegExp(`^\\s*(?:async\\s+)?(?:get\\s+|set\\s+)?#?${escapedName}\\s*\\(`);
      if (shape === "function" && !/^\s*(?:export|default|function)\b/.test(sourceLine) && methodLine.test(sourceLine)) shape = "method";
      const kName = symbol.property ?? symbol.name;
      const k = memberUses.get(kName) ?? 0;
      if (symbol.sharedName) {
        const reason = `INDETERMINATE: function ${symbol.name} shares its name with another definition. The tool cannot tell which definition a call runs.`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", sharedName: true, symbol: symbol.name, evidence: reason }));
      } else if (uncertainty) {
        const cause = symbol.decorated ? `decorator on ${symbol.name}` : `${bases[0]} base class for ${symbol.name}`;
        results.push(result("QUAL-DEAD-CODE", `INDETERMINATE: ${symbol.name} may be used by library code because of ${cause}. ${dependencyReason(dependencyState)}`, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", dependencyState, unresolvedLibraryReason: cause, evidence: `${evidence} ${cause}. ${dependencyReason(dependencyState)}` }));
      } else if (shape === "closure-argument" || shape === "closure-invoked") {
        const form = shape === "closure-argument" ? "has no recorded callback use. The callee may use this function." : "has no recorded call. The call form may still run.";
        const reason = `INDETERMINATE: ${shape} ${symbol.name} ${form}${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, N: unparsedFiles, evidence: reason }));
      } else if (shape === "closure-returned") {
        const enclosing = symbols.filter((item) => item.kind === "function" && item.id !== symbol.id && item.file === symbol.file && item.startLine <= symbol.startLine && item.endLine >= symbol.startLine).sort((a, b) => (a.endLine - a.startLine) - (b.endLine - b.startLine))[0];
        const host = symbols.find((item) => item.id === symbol.host)?.name ?? enclosing?.name ?? "unknown host";
        const reason = `INDETERMINATE: ${shape} ${symbol.name} is returned by ${host}. The tool does not follow what callers do with a returned function.${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, unparsedFiles, evidence: reason }));
      } else if (shape === "closure-stored") {
        const storedForm = symbol.property ?? (/=\s*\[/.test(sourceLine) ? "array" : "an unknown form");
        const reason = `INDETERMINATE: ${shape} ${symbol.name} is stored in ${storedForm}. Code that reads it by name is not typed.${k ? ` ${k} relations name ${kName}.` : ""}${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, property: storedForm, K: k, N: unparsedFiles, evidence: reason }));
      } else if (closureShape) {
        const reason = `INDETERMINATE: ${shape} ${symbol.name} uses a form that the tool does not read.${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, N: unparsedFiles, evidence: reason }));
      } else if (shape === "constructor") {
        const used = Boolean(incomingCalls.get(symbol.id));
        if (used) continue;
        const ownerClass = symbols.filter((item) => item.kind === "class" && item.file === symbol.file && item.startLine <= symbol.startLine && item.endLine >= symbol.startLine).sort((a, b) => b.startLine - a.startLine)[0];
        const className = ownerClass?.name ?? symbol.name;
        const reason = `INDETERMINATE: constructor ${symbol.name} has no recorded new ${className}. The class may be built where the graph cannot see.${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, N: unparsedFiles, evidence: reason }));
      } else if (shape === "method") {
        if (unparsedFiles > 0 || k > 0) {
          const reason = `INDETERMINATE: method ${symbol.name} has no recorded call. ${k ? `${k} calls or reads named ${kName} have a receiver whose type is not known. ` : ""}${unparsedFiles ? `${unparsedFiles} files were not parsed, so a caller may exist there.` : ""}`;
          results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, K: k, N: unparsedFiles, evidence: reason }));
        } else {
          results.push(result("QUAL-DEAD-CODE", `LIKELY dead code candidate: method ${symbol.name} has no incoming call or reference.`, [location(symbol.file, symbol.startLine, symbol.endLine)], { likelihood: "LIKELY", shape, evidence: `Shape: method. Symbol: ${symbol.name}. K: ${k}. N: ${unparsedFiles}. ${evidence}` }));
        }
      } else if (exported && unparsedFiles > 0) {
        const reason = `INDETERMINATE: exported function ${symbol.name} has no recorded use. ${unparsedFiles} files were not parsed, so a caller may exist there.`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape: "exported function", symbol: symbol.name, N: unparsedFiles, evidence: reason }));
      } else if (exported && shape === "function") {
        results.push(result("QUAL-DEAD-CODE", `LIKELY dead code candidate: exported function ${symbol.name} has no incoming call or reference.`, [location(symbol.file, symbol.startLine, symbol.endLine)], { likelihood: "LIKELY", shape: "exported function", evidence: `Shape: exported function. Symbol: ${symbol.name}. N: ${unparsedFiles}. K: ${k}. ${evidence}` }));
      } else if (!exported && shape === "function") {
        results.push(result("QUAL-DEAD-CODE", `LIKELY dead code candidate: non-exported function ${symbol.name} has no incoming call or reference.`, [location(symbol.file, symbol.startLine, symbol.endLine)], { likelihood: "LIKELY", shape: "non-exported function", evidence: `Shape: non-exported function. Symbol: ${symbol.name}. N: ${unparsedFiles}. K: ${k}. ${evidence}` }));
      } else {
        const reason = `INDETERMINATE: ${shape} ${symbol.name} has an open use form that this check cannot resolve.${unparsedFiles ? ` ${unparsedFiles} files were not parsed.` : ""}`;
        results.push(result("QUAL-DEAD-CODE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", shape, symbol: symbol.name, N: unparsedFiles, evidence: reason }));
      }
    }
    if (symbol.kind === "variable" && !readTargets.has(symbol.id)) {
      const evidence = `The graph has no incoming read reference across ${parsedFiles} parsed files.`;
      if (symbol.exported && unparsedFiles > 0) {
        const reason = `INDETERMINATE: exported variable ${symbol.name} has no read relation. ${unparsedFiles} files were not parsed, so a reader may exist there.`;
        results.push(result("QUAL-UNUSED-VARIABLE", reason, [location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "INDETERMINATE", evidence }));
      } else results.push(result("QUAL-UNUSED-VARIABLE", `Variable ${symbol.name} has no read relation.`, [location(symbol.file, symbol.startLine, symbol.endLine)], { evidence }));
    }
    if (symbol.kind !== "function") continue;
    const lines = sourceLines.get(symbol.file) ?? [];
    const body = lines.slice(symbol.startLine - 1, symbol.endLine);
    const bodyText = body.join("\n");
    const branches = (bodyText.match(/\b(?:if|else\s+if|for|while|switch|case|catch)\b|&&|\|\||\?/g) ?? []).length;
    const length = symbol.endLine - symbol.startLine + 1;
    if (length > 50 || branches > 10) results.push(result("QUAL-HOTSPOT", `Hotspot: ${symbol.name} has ${length} lines and ${branches} branch markers.`, [location(symbol.file, symbol.startLine, symbol.endLine)], { lines: length, lineThreshold: 50, branches, branchThreshold: 10, evidence: `The stated thresholds are more than 50 lines or more than 10 branch markers. Measured ${length} lines and ${branches} markers.` }));

    const nullable = new Map<string, number>();
    body.forEach((lineText, index) => {
      const declaration = lineText.match(/\b(?:let|const|var)\s+(\w+)\s*:\s*[^=;\n]*(?:\|\s*(?:null|undefined))/);
      if (declaration) nullable.set(declaration[1]!, symbol.startLine + index);
    });
    for (const [name, declarationLine] of nullable) {
      const useSites = body.flatMap((text, index) => {
        if (index + symbol.startLine <= declarationLine) return [];
        const matcher = new RegExp(`\\b${name}\\s*(?:\\.|\\()`, "g");
        return [...text.matchAll(matcher)].map((match) => ({ index, column: match.index ?? 0 }));
      });
      for (const { index: useIndex, column } of useSites) {
        const useLine = symbol.startLine + useIndex;
        const parsed = await readNullUseGuard(symbol.file, sourceLines.get(symbol.file)?.join("\n") ?? "", symbol.startLine, declarationLine, useLine, name, column);
        if (parsed.indeterminate) {
          results.push(result("BUG-NULL-USE", `INDETERMINATE: ${name} use was not checked because ${parsed.indeterminate}.`, [location(symbol.file, declarationLine), location(symbol.file, useLine)], { verdict: "INDETERMINATE", class: "INDETERMINATE", evidence: `Declaration line ${declarationLine}; use line ${useLine}. Guard set read: truthiness, non-null comparisons, typeof checks, instanceof checks, true branches, ternaries, && right sides, while and for bodies, earlier exiting statements, optional chaining, ?? left sides, and non-null assignments in the same block. ${parsed.indeterminate}. Pattern: patterns/BUG-NULL-USE.md.` }));
        } else if (!parsed.guarded) {
          results.push(result("BUG-NULL-USE", `POTENTIAL: ${name} can be null or undefined before this use.`, [location(symbol.file, declarationLine), location(symbol.file, useLine)], { verdict: "POTENTIAL", evidence: `The declaration is at ${symbol.file}:${declarationLine}. The use is at ${symbol.file}:${useLine}. The guard set read: truthiness, non-null comparisons, typeof checks, instanceof checks, true branches, ternaries, && right sides, while and for bodies, earlier exiting statements, optional chaining, ?? left sides, and non-null assignments in the same block. No guard in this set covers the path to the use. Pattern: patterns/BUG-NULL-USE.md.` }));
        }
      }
    }

    const open = bodyText.match(/\b(?:open|openSync|createReadStream|createConnection)\s*\(/);
    if (open && !/\b(?:close|end|destroy)\s*\(/.test(bodyText)) {
      const lineNo = symbol.startLine + bodyText.slice(0, open.index).split("\n").length - 1;
      results.push(result("BUG-RESOURCE-NOT-CLOSED", "POTENTIAL: a resource opens and no close call is visible in this function.", [location(symbol.file, lineNo), location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "POTENTIAL", evidence: `An open call appears at ${symbol.file}:${lineNo}. No close, end, or destroy call appears in ${symbol.file}:${symbol.startLine}-${symbol.endLine}. Pattern: patterns/BUG-RESOURCE-NOT-CLOSED.md.` }));
    }

    const throwPattern = /\b(JSON\.parse|readFileSync|writeFileSync|createConnection)\s*\(/g;
    if (!/\b(?:try|catch)\b/.test(bodyText)) for (const match of bodyText.matchAll(throwPattern)) {
      const lineNo = symbol.startLine + bodyText.slice(0, match.index).split("\n").length - 1;
      results.push(result("BUG-THROW-WITHOUT-HANDLER", `POTENTIAL: ${match[1]} can throw and no handler is visible in this function.`, [location(symbol.file, lineNo), location(symbol.file, symbol.startLine, symbol.endLine)], { verdict: "POTENTIAL", evidence: `The local pattern set defines ${match[1]} as throwing. No try/catch appears in ${symbol.file}:${symbol.startLine}-${symbol.endLine}. Pattern: patterns/BUG-THROW-WITHOUT-HANDLER.md.` }));
    }
  }

  const functions = new Map(symbols.filter((item) => item.kind === "function").map((item) => [item.id, item]));
  const owners = new Map(symbols.map((item) => [item.id, item]));
  for (const call of relations.filter((item) => item.kind === "calls" && item.to !== "UNRESOLVED")) {
    const target = functions.get(call.to);
    if (!target || call.callLine === undefined || call.argumentCount === undefined || target.required === undefined || target.max === undefined) continue;
    const caller = owners.get(call.from);
    const callFile = caller?.file ?? (call.from.startsWith("module:") ? call.from.slice("module:".length) : target.file);
    const reason = call.spread ? "the call has a spread argument" : target.overloaded ? "the target is overloaded" : target.decorated ? "the target is decorated" : undefined;
    const range = `${target.required} to ${target.max === null ? "infinity" : target.max}`;
    if (reason) {
      results.push(result("BUG-CALL-SIGNATURE-MISMATCH", `INDETERMINATE: call to ${target.name} cannot be checked because ${reason}.`, [location(callFile, call.callLine), location(target.file, target.startLine)], { verdict: "INDETERMINATE", evidence: `Call at ${callFile}:${call.callLine}; target at ${target.file}:${target.startLine}; required range ${range}. Pattern: patterns/BUG-CALL-SIGNATURE-MISMATCH.md.` }));
      continue;
    }
    if (call.argumentCount < target.required || (target.max !== null && call.argumentCount > target.max)) {
      results.push(result("BUG-CALL-SIGNATURE-MISMATCH", `POTENTIAL: call to ${target.name} gives ${call.argumentCount} arguments; required range is ${range}.`, [location(callFile, call.callLine), location(target.file, target.startLine)], { verdict: "POTENTIAL", callLine: call.callLine, targetLine: target.startLine, given: call.argumentCount, required: target.required, maximum: target.max, evidence: `Call at ${callFile}:${call.callLine} gives ${call.argumentCount} arguments. Target at ${target.file}:${target.startLine} requires ${range}. Pattern: patterns/BUG-CALL-SIGNATURE-MISMATCH.md.` }));
    }
  }

  const rules = [...new Set(results.map((item) => item.ruleId))].map((id) => ({ id, shortDescription: { text: id.replaceAll("-", " ") } }));
  return { version: "2.1.0", $schema: "https://json.schemastore.org/sarif-2.1.0.json", runs: [{ tool: { driver: { name: "slopres", rules } }, results }] };
}
