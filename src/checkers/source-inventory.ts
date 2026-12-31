import { files, readFile } from "../node-file-layer.js";
import { dirname, join, resolve } from "../node-file-layer.js";
import Parser from "web-tree-sitter";
export type Inventory = { file: string; imports: string[]; calls: string[]; hidden: string[]; writes: string[]; names: string[]; launches?: string[]; companionImports?: string[]; companionLoads?: Array<{ spec: string; names: string[] }>; coveredHttp?: boolean; pointsWrites?: boolean; repoWrite?: boolean; clocks?: string[] };
type Node = { parent: Node | null; type: string; text: string; namedChildren: Node[]; childForFieldName(name: string): Node | null; hasError(): boolean };
const field = (n: Node, name: string) => n.childForFieldName(name);
const literal = (n: Node | null): string | undefined => n?.type === "string" ? n.text.slice(1, -1) : undefined;
export const dashboardEntry = "src/dashboard/server.ts";
const coveredImport = /\bimport\s+(?:type\s+\{\s*(?:\w+(?:\s+as\s+\w+)?\s*,?\s*)+\}|\{\s*(?:(?:type\s+\w+(?:\s+as\s+\w+)?|createServer(?:\s+as\s+\w+)?)\s*,?\s*)+\})\s+from\s+["']node:http["']\s*;?/g;
export function withoutCoveredImports(text: string): string {
  return text.replace(coveredImport, "");
}
export function hasCoveredImport(text: string): boolean {
  return withoutCoveredImports(text) !== text;
}
export async function inventory(root: string, entries: string[]): Promise<Inventory[]> {
  await Parser.init();
  const parser = new Parser();
  try {
    parser.setLanguage(await Parser.Language.load(files.asset("node_modules/tree-sitter-wasms/out/tree-sitter-typescript.wasm")));
    const seen = new Set<string>(), rows: Inventory[] = [];
    const visitFile = async (file: string): Promise<void> => {
      file = file.replaceAll("\\", "/");
      if (seen.has(file)) return;
      seen.add(file);
      if (!file.startsWith("src/") || !file.endsWith(".ts") || file.endsWith(".checks.ts")) throw new Error("The source path is outside the inventory: " + file);
      const tree = parser.parse(await readFile(join(root, file), "utf8"));
      if (!tree || (tree.rootNode as unknown as Node).hasError()) throw new Error("The source cannot be parsed: " + file);
      const row: Inventory = { file, imports: [], calls: [], hidden: [], writes: [], names: [] };
      const walk = (n: Node): void => {
        if (n.type === "import_statement" || n.type === "export_statement") {
          const spec = literal(field(n, "source"));
          if (spec) {
            if (file === dashboardEntry && n.type === "import_statement" && spec === "node:http" &&
                hasCoveredImport(n.text) && withoutCoveredImports(n.text).trim() === "") row.coveredHttp = true;
            else row.imports.push(spec);
            if (spec.includes("/play/") && !/^(?:import|export) type\b/.test(n.text)) {
              const clause = n.namedChildren.find(c => c.type === "import_clause" || c.type === "export_clause");
              const names: string[] = [];
              const collect = (c: Node): void => {
                if (c.type === "import_specifier" || c.type === "export_specifier") {
                  const name = field(c, "name")?.text ?? "";
                  if (!/^type\b/.test(c.text)) names.push(name);
                  return;
                }
                if (c.type === "namespace_import" || (c.type === "identifier" && c.parent?.type === "import_clause")) names.push("*");
                for (const child of c.namedChildren) collect(child);
              };
              if (clause) collect(clause);
              else names.push("*");
              if (names.length) {
                (row.companionLoads ??= []).push({ spec, names });
                (row.companionImports ??= []).push(...names);
              }
            }
          }
        }
        if (n.type === "call_expression" || n.type === "new_expression") {
          const fn = (field(n, "function") ?? field(n, "constructor"))?.text ?? "";
          row.calls.push(fn);
          if (["Date", "Date.now", "Math.random", "randomUUID", "randomBytes", "performance.now"].includes(fn))
            (row.clocks ??= []).push(fn);
          if (/^(?:spawn|spawnSync|exec|execSync|execFile|execFileSync|fork|.*\.connect)$/.test(fn)) {
            const arg = field(n, "arguments")?.namedChildren[0] ?? null;
            (row.launches ??= []).push(fn + ":" + (literal(arg) ?? arg?.text ?? "unknown"));
          }
          if (["eval", "Function", "require"].includes(fn)) row.hidden.push(fn);
          if (fn === "import") {
            const args = field(n, "arguments");
            const spec = literal(args?.namedChildren[0] ?? null);
            if (spec) {
              row.imports.push(spec);
              if (spec.includes("/play/")) (row.companionLoads ??= []).push({ spec, names: ["*"] });
            } else row.hidden.push("computed import");
          }
          if (/^(?:writeFile|appendFile|mkdir|rm|unlink|rename|copyFile|createWriteStream)(?:Sync)?$/.test(fn)) row.writes.push(fn);
          if (/^(?:process|globalThis)\[/.test(fn)) row.hidden.push(fn);
        }
        if (n.type === "assignment_expression" || n.type === "augmented_assignment_expression") {
          const left = field(n, "left")?.text ?? "";
          if (/(?:^|\.)points$/.test(left)) row.pointsWrites = true;
        }
        if (n.type === "subscript_expression" && /^(?:process|globalThis)\[/.test(n.text)) row.hidden.push(n.text);
        if (n.type === "identifier" && ["fetch", "WebSocket", "eval", "Function", "require", "statePath", "readEvents", "SLOPRES_PLAY_HOME", "events.jsonl"].includes(n.text)) row.names.push(n.text);
        if (n.type === "string" && literal(n) === "events.jsonl") row.names.push("events.jsonl");
        for (const child of n.namedChildren) walk(child);
      };
      walk(tree.rootNode as unknown as Node);
      tree.delete();
      rows.push(row);
      for (const spec of row.imports.filter(s => s.startsWith("."))) {
        const next = resolve(root, dirname(file), spec).slice(resolve(root).length + 1).replace(/\.js$/, ".ts");
        await visitFile(next);
      }
    };
    for (const entry of entries) await visitFile(entry);
    return rows;
  } finally { parser.delete(); }
}

const agentNames = ["codex", "claude", "opencode", "vibe"];
const networkModule = (s: string) => /^(?:node:)?(?:https?|http2|net|tls|dgram)$|^(?:axios|node-fetch|undici|openai|@anthropic-ai\/sdk)(?:\/|$)/.test(s);
export function inventoryVerdict(id: string, rows: Inventory[]): "PASS" | "FAIL" | "INDETERMINATE" {
  const active = rows.filter(r => !r.file.endsWith(".checks.ts") && r.file.startsWith("src/"));
  if (id === "FR-PLY-07") {
    if (active.some(r => r.imports.some(s => networkModule(s) || s === "node:child_process") || r.names.some(n => ["fetch", "WebSocket"].includes(n)))) return "FAIL";
    if (active.some(r => r.imports.some(s => !s.startsWith(".") && !["node:fs", "node:path", "node:url", "node:crypto"].includes(s)) || r.launches?.length)) return "INDETERMINATE";
  }
  if (id === "FR-META-03") {
    if (active.some(r => r.launches?.some(s => agentNames.includes(s.split(":")[1] ?? "")))) return "FAIL";
    const allowed = (r: Inventory, launch: string) =>
      (r.file === "src/collectors/subprocess.ts" && launch === "spawnSync:command") ||
      (r.file === "src/checkers/evidence-checks.ts" && launch.startsWith("client.connect:new StdioClientTransport(")) ||
      (r.file === "src/checkers/absence-checks.ts" && launch === "execFileSync:process.execPath") ||
      (r.file === "src/mcp.ts" && launch === "server.connect:transport");
    if (active.some(r => r.launches?.some(s => !allowed(r, s)) || r.imports.some(networkModule))) return "INDETERMINATE";
  }
  if (id === "FR-PLY-02" && active.some(r => r.repoWrite)) return "FAIL";
  if (id === "FR-PLY-02" && active.some(r => r.writes.length && r.file !== "src/play/state.ts")) return "INDETERMINATE";
  if (active.some(r => r.hidden.length)) return "INDETERMINATE";
  return "PASS";
}
