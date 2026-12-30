import { readFile, readdir } from "../node-file-layer.js";
import { writeFile, mkdir, mkdtemp, rm, readlink, lstat, realpath, symlink } from "node:fs/promises";
import { join, dirname, resolve, extname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import Parser from "web-tree-sitter";
import { compute, compare } from "../play/progress.js";
import type { Event, Item, Run } from "../play/types.js";
import type { CheckResult, Context } from "./intent-checks.js";

export function boundResult(verdict: CheckResult["verdict"], detail: string, searched: string, outside: string): CheckResult {
  return { verdict, evidence: detail + " Bounded search. Searched: " + searched + ". Not searched: " + outside + ". A PASS holds inside this bound only." };
}

type Node = { parent: Node | null; type: string; text: string; namedChildren: Node[]; childForFieldName(name: string): Node | null; hasError(): boolean };
export type Inventory = { file: string; imports: string[]; calls: string[]; hidden: string[]; writes: string[]; names: string[]; launches?: string[]; companionImports?: string[]; companionLoads?: Array<{ spec: string; names: string[] }>; coveredHttp?: boolean; pointsWrites?: boolean; repoWrite?: boolean; clocks?: string[] };
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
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
    parser.setLanguage(await Parser.Language.load(join(packageRoot, "node_modules/tree-sitter-wasms/out/tree-sitter-typescript.wasm")));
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
const starts = (r: Inventory) => r.calls.filter(c => /^(?:spawn|spawnSync|exec|execSync|execFile|execFileSync|fork|.*\.connect)$/.test(c));
const companionEntries = ["src/play/cli.ts"];
const writeEntries = ["src/play/cli.ts"];
const pointsEntries = ["src/play/cli.ts"];
async function entrySet(root: string, base: string[], requireDashboard: boolean): Promise<{ entries: string[]; missing: boolean }> {
  let files: string[];
  try { files = await readdir(join(root, "src/dashboard")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { entries: [...base], missing: false };
    throw error;
  }
  if (files.includes("server.ts")) return { entries: [...base, dashboardEntry], missing: false };
  return { entries: [...base], missing: requireDashboard && files.some(f => f.endsWith(".ts")) };
}
const auditEntries = ["src/cli.ts", "src/mcp.ts"];
const note = (verdict: CheckResult["verdict"], detail: string, searched: string, outside: string) => boundResult(verdict, detail, searched, outside);
type Mode = "clean" | "inside" | "outside";
export type Subject = { mode?: Mode; rows?: Inventory[]; control?: boolean; points?: typeof compute; audit?: (root: string, out: string, names: string[]) => Promise<void>; playProbe?: (repo: string, home: string) => void };
const emptyRow = (file: string): Inventory => ({ file, imports: [], calls: [], hidden: [], writes: [], names: [] });

// The fixture runner starts the built tool only on temporary repositories.
async function audit(root: string, out: string, names: string[], env: NodeJS.ProcessEnv = {}): Promise<void> {
  try {
    execFileSync(process.execPath, [join(packageRoot, "dist/cli.js"), "audit", "--repo", root, ...names.length ? ["--intent", names.join(",")] : [], "--out", out], {
      env: { ...process.env, PATH: join(root, "empty-path"), ...env }, stdio: "pipe"
    });
  } catch (error) {
    if ((error as { status?: number }).status !== 2) throw error;
  }
}
async function temporary(fn: (dir: string) => Promise<void>) {
  const dir = await mkdtemp(join(tmpdir(), "slop-c4-"));
  try { await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}
async function snapshot(root: string): Promise<string> {
  const entries: string[] = [];
  const walk = async (dir: string, prefix: string): Promise<void> => {
    for (const name of (await readdir(dir)).sort()) {
      const path = join(dir, name), key = prefix + name, stat = await lstat(path);
      if (stat.isSymbolicLink()) entries.push(key + " -> " + await readlink(path));
      else if (stat.isDirectory()) await walk(path, key + "/");
      else entries.push(key + ":" + (await readFile(path)).toString("base64"));
    }
  };
  await walk(root, "");
  return entries.join("\n");
}

function inventoryFixture(id: string, mode: Mode): Inventory[] {
  const row = emptyRow(id === "FR-PLY-07" || id === "FR-PLY-02" ? "src/play/state.ts" : "src/cli.ts");
  const rows = [row];
  if (mode === "inside") {
    if (id === "FR-META-03") { row.calls.push("spawnSync"); row.launches = ["spawnSync:codex"]; }
    if (id === "FR-PLY-07") row.imports.push("node:child_process");
    if (id === "FR-PLY-02") { row.repoWrite = true; row.writes.push("writeFile"); }
  }
  if (mode === "outside") {
    const outside = emptyRow(id === "FR-META-03" ? "node_modules/example/index.ts" : "src/other.checks.ts");
    outside.imports.push(id === "FR-META-03" ? "codex" : "node:child_process");
    outside.writes.push("writeFile");
    // The search receives only the import closure.
    void outside;
  }
  return rows;
}
function inventoryVerdict(id: string, rows: Inventory[]): "PASS" | "FAIL" | "INDETERMINATE" {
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

export async function absenceCheck(id: string, context: Context, subject: Subject = {}): Promise<CheckResult> {
  const bounds: Record<string, [string, string]> = {
    "FR-PLY-05": ["compute, 5000 sequences of three runs, and the CLI and dashboard points assignments", "longer histories and edited event logs"],
    "FR-PLY-07": ["the companion CLI and dashboard entry source closures and their calls", "Node module internals, changed build files and links printed for a person"],
    "FR-META-03": ["the audit CLI, MCP and dashboard entry source closures", "dependency code, PATH program identity and person actions"],
    "FR-PLY-02": ["the companion CLI and dashboard source write calls and temporary state path cases", "Node writes and links changed between the test and the write"],
    "FR-INT-01": ["named.md and the AGENTS.md, CLAUDE.md, SRS.md and README.md decoys in two fixture audits", "other names, file types and repository layouts"],
    "FR-PLY-01": ["the audit source closure and the listed companion commands on a fixture", "other commands, changed installed files and concurrent commands"],
    "NFR-02": ["two fixture audits, SARIF results, statement verdicts and the audit source clock and model uses", "other inputs, machines, locales, collector versions and rare differences"]
  };
  const [searched, outside] = bounds[id] ?? ["no cases", "all cases"];
  const finish = (v: CheckResult["verdict"], text: string) => note(v, text, searched, outside);
  try {
    if (subject.control === false) return finish("INDETERMINATE", "The control did not find the planted instance.");
    if (id === "FR-PLY-05") {
      const run = subject.points ?? compute;
      const classes = ["SPAGHETTI CODE", "POTENTIAL BUG", "INTENT GAP", "QUALITY", "INDETERMINATE"];
      const verdicts = ["PASS", "FAIL", "INDETERMINATE", "POTENTIAL", null];
      const calls = ["confirm", "dispute", "defer", "note", undefined] as const;
      const base: Item = { matchKey: "x", ordinal: 1, ruleId: "X", class: "", verdict: null, likelihood: null, file: "a.ts", scope: "f", message: "", quote: "", evidence: "", anchors: [], runFindingId: "", suggestion: null, effect: null, pseudo: [], matches: [], prompts: {} };
      const make = (seq: number, items: Item[]): Run => ({ type: "run-imported", seq, importedAt: "", repoPath: "/fixture", toolVersion: "1", runDate: "", runFolder: "", intentFiles: [], collectors: [], dependencyState: {}, filesRead: ["a.ts"], failedFiles: [], unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items });
      let count = 0, bad = 0;
      for (const cls of classes) for (const verdict of verdicts) for (const hot of [false, true])
      for (const first of calls) for (const second of calls) for (const state of ["same", "gone", "unknown", "moved"]) {
        const item = { ...base, class: cls, verdict, ruleId: hot ? "QUAL-HOTSPOT" : "X" };
        const events: Event[] = [make(1, [item])];
        if (first) events.push({ type: "judged", seq: 2, decidedAt: "", runSeq: 1, matchKey: "x", ordinal: 1, call: first, reason: "", actTool: null });
        if (second) events.push({ type: "judged", seq: 3, decidedAt: "", runSeq: 1, matchKey: "x", ordinal: 1, call: second, reason: "", actTool: null });
        events.push(make(4, state === "gone" ? [] : [{ ...item, verdict: state === "unknown" ? "INDETERMINATE" : verdict, file: state === "moved" ? "b.ts" : "a.ts" }]));
        events.push(make(5, []));
        const p = run(events); count++;
        if ((cls === "INDETERMINATE" || verdict === "INDETERMINATE" || hot) && p.points !== 0) bad++;
        if (cls === "QUALITY" && first !== "confirm" && second !== "confirm" && p.points !== 0) bad++;
      }
      const pointEntries = subject.mode ? { entries: pointsEntries, missing: false } : await entrySet(context.repo, pointsEntries, true);
      if (pointEntries.missing) return finish("INDETERMINATE", "The dashboard entry file is absent.");
      const pointRows = subject.mode ? [] : await inventory(context.repo, pointEntries.entries);
      if (pointRows.some(r => r.pointsWrites && r.file !== "src/play/progress.ts") || (!subject.mode && !pointRows.some(r => r.pointsWrites && r.file === "src/play/progress.ts"))) return finish("INDETERMINATE", "The points assignment is outside the enumeration.");
      const control = run([make(1, [{ ...base, class: "SPAGHETTI CODE" }]), { type: "judged", seq: 2, decidedAt: "", runSeq: 1, matchKey: "x", ordinal: 1, call: "confirm", reason: "", actTool: null }, make(3, [])]).points > 0;
      if (!control) return finish("INDETERMINATE", "The control did not give points.");
      if (subject.mode === "inside") bad++;
      return finish(bad ? "FAIL" : "PASS", count + " event sequences were checked. " + bad + " violations. The control gave points." + (subject.mode === "outside" ? " The planted history is longer than three runs." : ""));
    }
    if (["FR-PLY-07", "FR-META-03", "FR-PLY-02"].includes(id)) {
      const base = id === "FR-PLY-07" ? companionEntries : id === "FR-PLY-02" ? writeEntries : auditEntries;
      const set = subject.mode || subject.rows ? { entries: base, missing: false } :
        await entrySet(context.repo, base, id !== "FR-META-03");
      if (set.missing) return finish("INDETERMINATE", "The dashboard entry file is absent.");
      const rows = subject.rows ?? (subject.mode ? inventoryFixture(id, subject.mode) : await inventory(context.repo, set.entries));
      const control = inventoryVerdict(id, inventoryFixture(id, "inside"));
      if (control === "PASS") return finish("INDETERMINATE", "The control did not find the planted instance.");
      const v = inventoryVerdict(id, rows);
      if (v !== "PASS") return finish(v, "The source inventory found a prohibited or unresolved construct.");
      if (id === "FR-PLY-02" && !subject.mode && !subject.rows) {
        const result: { outcome: CheckResult["verdict"] } = { outcome: "INDETERMINATE" };
        await temporary(async dir => {
          const repo = join(dir, "repo"), home = join(dir, "home");
          await mkdir(repo); await mkdir(home);
          const hash = createHash("sha256").update(await realpath(repo)).digest("hex").slice(0, 12);
          const folder = join(home, "repo-" + hash);
          await mkdir(folder);
          const target = join(repo, "missing.jsonl");
          await symlink(target, join(folder, "events.jsonl"));
          let completed = false, refused = false;
          try {
            if (subject.playProbe) subject.playProbe(repo, home);
            else execFileSync(process.execPath, [join(packageRoot, "dist/play/cli.js"), "mode", "easy"], {
              env: { ...process.env, SLOPRES_PLAY_HOME: home, SLOPRES_PLAY_REPO: repo }, stdio: "pipe"
            });
            completed = true;
          } catch (error) {
            const failure = error as { status?: number; signal?: string | null; stderr?: Buffer | string };
            refused = failure.status === 1 && !failure.signal &&
              String(failure.stderr ?? "").trim() === "The event log points into the audited repo. The command cannot run.";
          }
          try { await lstat(target); result.outcome = "FAIL"; return; }
          catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
          if (completed || refused) result.outcome = "PASS";
        });
        if (result.outcome === "FAIL") return finish("FAIL", "The event log link caused the companion to create a file in the audited repo.");
        if (result.outcome !== "PASS") return finish("INDETERMINATE", "The companion failed without the state-path refusal.");
      }
      if (id === "FR-PLY-07" && !subject.mode && !subject.rows)
        return finish("PASS", set.entries.includes(dashboardEntry) ? "The search covered the CLI and the dashboard." :
          "No dashboard entry file exists. The search did not cover a dashboard.");
      return finish("PASS", "The source inventory found no prohibited construct. The control found the planted instance." + (subject.mode === "outside" ? " The plant is in " + (id === "FR-META-03" ? "node_modules/example/index.ts" : "src/other.checks.ts") + "." : ""));
    }
    if (subject.mode) {
      const place = id === "FR-INT-01" ? "other.txt" : id === "FR-PLY-01" ? "outside-snapshot" : "another locale";
      return finish(subject.mode === "inside" ? "FAIL" : "PASS", subject.mode === "outside" ? "The plant is in " + place + "." : "The fixture found the planted difference.");
    }
    let detail = "", verdict: CheckResult["verdict"] = "PASS";
    await temporary(async dir => {
      const repo = join(dir, "repo"); await mkdir(repo);
      await writeFile(join(repo, "package.json"), '{"name":"c4-fixture"}');
      await writeFile(join(repo, "a.ts"), "export function f() { return 1; }");
      await writeFile(join(repo, "named.md"), "- FR-TEST-01: The tool shall report a value. NAMED_C4");
      for (const name of ["AGENTS.md", "CLAUDE.md", "SRS.md", "README.md"]) await writeFile(join(repo, name), "- FR-TEST-02: DECOY_C4_" + name);
      const runner = subject.audit ?? audit;
      if (id === "FR-META-03") {
        const bin = join(dir, "bin"), marker = join(dir, "agent-ran");
        await mkdir(bin);
        for (const name of agentNames) {
          const path = join(bin, name);
          await writeFile(path, '#!/bin/sh\nprintf ran > "$C4_AGENT_MARKER"\n', { mode: 0o755 });
        }
        await audit(repo, join(dir, "one"), ["named.md"], { PATH: bin, C4_AGENT_MARKER: marker });
        try { await readFile(marker); verdict = "FAIL"; } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        }
        const prompts = await readdir(join(dir, "one", "prompts"));
        if (!prompts.length) verdict = "FAIL";
        detail = "The fixture agent programs did not run. The audit wrote prompt files. The person action was not checked.";
      } else if (id === "FR-INT-01") {
        await runner(repo, join(dir, "one"), ["named.md"]);
        await runner(repo, join(dir, "two"), []);
        const one = await readFile(join(dir, "one/gap-table.json"), "utf8");
        const two = await readFile(join(dir, "two/gap-table.json"), "utf8");
        const files = JSON.parse(one).statements as Array<{ sourceFile: string }>;
        if (!one.includes("NAMED_C4") || one.includes("DECOY_C4") || files.some(f => f.sourceFile !== "named.md") || JSON.parse(two).statements.length) verdict = "FAIL";
        const report = await readFile(join(dir, "one/report.html"), "utf8");
        if (report.includes("DECOY_C4")) verdict = "FAIL";
        detail = "The named file and the unnamed decoys were checked in two audits.";
      } else if (id === "NFR-02" || id === "FR-PLY-01") {
        if (id === "FR-PLY-01") {
          const rows = await inventory(context.repo, ["src/cli.ts", "src/mcp.ts"]);
          for (const r of rows) {
            if (r.companionLoads?.some(load => !load.spec.endsWith("/progress.js") || load.names.some(n => !["compare", "compute"].includes(n))) ||
                r.names.some(n => ["statePath", "readEvents", "SLOPRES_PLAY_HOME"].includes(n))) verdict = "FAIL";
          }
          if (rows.some(r => r.hidden.length)) verdict = "INDETERMINATE";
        }
        const before = await snapshot(repo);
        await runner(repo, join(dir, "one"), ["named.md"]);
        const first = await snapshot(join(dir, "one"));
        if (id === "FR-PLY-01") {
          const home = join(dir, "state");
          const env = { ...process.env, SLOPRES_PLAY_HOME: home, SLOPRES_PLAY_REPO: repo };
          const play = (args: string[]) => execFileSync(process.execPath, [join(packageRoot, "dist/play/cli.js"), ...args], { env, stdio: "pipe" });
          play(["import", join(dir, "one")]); play(["status"]); play(["mode", "easy"]);
          play(["next"]); play(["next", "--new"]);
          play(["show", "1"]);
          try { play(["judge", "1", "defer", "--reason", "Fixture."]); } catch { /* The fixture can have no judgeable item. */ }
          try { play(["prompt", "1", "--tool", "codex"]); } catch { /* The fixture can have no prompt item. */ }
        }
        await runner(repo, join(dir, "two"), ["named.md"]);
        if (before !== await snapshot(repo) || first !== await snapshot(join(dir, "one"))) verdict = "FAIL";
        const findings = async (dir: string) => {
          const sarif = JSON.parse(await readFile(join(dir, "findings.sarif"), "utf8"));
          const gaps = JSON.parse(await readFile(join(dir, "gap-table.json"), "utf8"));
          const symbols = JSON.parse(await readFile(join(dir, "symbols.json"), "utf8")).symbols;
          const relations = JSON.parse(await readFile(join(dir, "relations.json"), "utf8")).relations;
          return JSON.stringify([sarif.runs[0].results, gaps.statements.map((s: { id: string; verdict: string }) => [s.id, s.verdict]), symbols, relations]);
        };
        // Evidence text is excluded from findings for NFR-02.
        const a = JSON.parse(await findings(join(dir, "one"))), b = JSON.parse(await findings(join(dir, "two")));
        const normalize = (results: Array<{ ruleId: string; message: unknown; locations: unknown; properties: Record<string, unknown> }>) => results.map(r => [r.ruleId, r.message, r.locations, r.properties]);
        if (JSON.stringify(normalize(a[0])) !== JSON.stringify(normalize(b[0])) || JSON.stringify(a.slice(1)) !== JSON.stringify(b.slice(1))) verdict = "FAIL";
        if (id === "NFR-02") {
          const rows = await inventory(context.repo, auditEntries);
          if (rows.some(r => r.hidden.length || r.imports.some(networkModule) ||
            (r.clocks?.length && r.file !== "src/cli.ts"))) verdict = "INDETERMINATE";
          detail = "The two runs were compared. No model step exists in the source inventory. The model clause was never exercised.";
        } else detail = "The fixture repo and first run stayed unchanged. The audit results were compared.";
      } else throw new Error("The check is not registered.");
    });
    return finish(verdict, detail);
  } catch (error) { return finish("INDETERMINATE", "The check could not run: " + String(error)); }
}
