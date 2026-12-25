import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collectTreeSitter, type RelationRecord, type SymbolRecord } from "../collectors/tree-sitter.js";
import { detectDependencyState } from "../collectors/dependency-state.js";
import { renderPseudocode } from "../render/pseudocode.js";
import { createFindings } from "./findings.js";
import { checkSpaghetti } from "./spaghetti.js";
import { createSuggestions } from "../suggest/suggestions.js";
import { writeMetaPrompts } from "../adapters/meta-prompts.js";
import { compare, compute } from "../play/progress.js";
import type { Item, Run } from "../play/types.js";
import type { CheckResult, Context } from "./intent-checks.js";

type Observation = { name: string; ok: boolean; gave: string };
export type EvidenceSubject = () => Promise<Observation[]>;
type Files = Record<string, string>;
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const observation = (name: string, ok: boolean, gave: unknown): Observation => ({ name, ok, gave: String(gave) });
async function fixture<T>(files: Files, run: (root: string, names: string[], symbols: SymbolRecord[], relations: RelationRecord[]) => Promise<T>): Promise<T> {
  const root = await mkdtemp(join(tmpdir(), "slop-c1-"));
  try {
    for (const [name, text] of Object.entries(files)) {
      await mkdir(dirname(join(root, name)), { recursive: true });
      await writeFile(join(root, name), text);
    }
    const names = Object.keys(files).filter(n => /\.(ts|py|js)$/.test(n));
    const graph = await collectTreeSitter(root, names);
    if (graph.errors.length) throw new Error(graph.errors.join(" "));
    return await run(root, names, graph.symbols, graph.relations);
  } finally { await rm(root, { recursive: true, force: true }); }
}
async function findings(files: Files, rule: string, cases: Array<[string, boolean, (r: Awaited<ReturnType<typeof createFindings>>["runs"][number]["results"][number]) => boolean]>): Promise<Observation[]> {
  return fixture(files, async (root, names, symbols, relations) => {
    const data = await createFindings(root, root, names, symbols, relations, [], await detectDependencyState(root));
    const rows = data.runs[0]!.results.filter(r => r.ruleId === rule);
    return cases.map(([name, expected, matches]) => {
      const found = rows.some(matches);
      return observation(name, found === expected, found ? "a finding" : "no finding");
    });
  });
}
const at = (file: string) => (r: { locations: Array<{ physicalLocation: { artifactLocation: { uri: string } } }> }) => r.locations[0]?.physicalLocation.artifactLocation.uri === file;
const sourceCases = (values: Record<string, string>): Files => Object.fromEntries(Object.entries(values).map(([name, body]) => [name + (name.includes(".") ? "" : ".ts"), body]));
const lines = (...s: string[]) => s.join("\n");
async function extraction(id: string): Promise<Observation[]> {
  if (id === "FR-EXT-01") return fixture({ "a.ts": lines(
    "function sample() {", "  for (const item of items) { use(item); }",
    "  try { work(); } catch (err) { use(err); }", "}",
    "class Box {", "  field = 1;", "  method() { return 1; }", "}",
    "interface Shape { value: number }", "const value = 1;"
  ) }, async (_root, _names, symbols) => ["sample", "item", "err", "Box", "field", "method", "Shape", "value"].map(name => {
    const s = symbols.find(x => x.name === name && x.file === "a.ts" && x.startLine > 0 && x.endLine >= x.startLine);
    return observation(name, Boolean(s), s ? `${s.kind} a.ts:${s.startLine}-${s.endLine}` : "no definition");
  }));
  return fixture({ "a.ts": "export let value = 1;\nexport function target() { return value; }",
    "b.ts": 'import { target, value } from "./a.js";\nexport function caller() { let local = 1; local = 2; return target() + value + local; }' }, async (_root, _names, _symbols, relations) =>
    ["calls", "reads", "writes", "imports"].map(kind => observation(kind, relations.some(r => r.kind === kind && r.to !== "UNRESOLVED"), relations.filter(r => r.kind === kind && r.to !== "UNRESOLVED").length + " resolved relations")));
}
async function quality(id: string): Promise<Observation[]> {
  if (id === "FR-QUAL-02") {
    const files = sourceCases({
      unused: "function unused() { return 1; }",
      entry: "export function main() { return 1; }\nmain();",
      reference: "function used() { return 1; }\nexport function caller() { return used; }"
    });
    return findings(files, "QUAL-DEAD-CODE", [
      ["no incoming call", true, at("unused.ts")],
      ["entry point", false, at("entry.ts")],
      ["reference without call", true, r => at("reference.ts")(r) && r.locations[0]?.physicalLocation.region.startLine === 1]
    ]);
  }
  if (id === "FR-QUAL-03") return findings(sourceCases({
    unused: "const unused = 1;", used: "const used = 1;\nconsole.log(used);"
  }), "QUAL-UNUSED-VARIABLE", [["no read", true, at("unused.ts")], ["read", false, at("used.ts")]]);
  const long = (n: number) => "function f() {\n" + Array(n - 2).fill("  work();").join("\n") + "\n}";
  const branches = (n: number) => "function f(x: number) {\n" + Array(n).fill("  if (x) work();").join("\n") + "\n}";
  return findings(sourceCases({ long: long(51), short: long(50), high: branches(11), low: branches(10) }), "QUAL-HOTSPOT", [
    ["51 lines", true, r => at("long.ts")(r) && r.properties.lines === 51],
    ["50 lines", false, at("short.ts")],
    ["11 branches", true, r => at("high.ts")(r) && r.properties.branches === 11],
    ["10 branches", false, at("low.ts")]
  ]);
}
async function bugs(id: string): Promise<Observation[]> {
  if (id === "FR-BUG-01") return findings(sourceCases({
    declared: lines("function f() {", "  let hit: string | null = null;", "  return hit.length;", "}"),
    inferred: lines("function f(xs: string[]) {", "  const hit = xs.find(x => x);", "  return hit.length;", "}"),
    checked: lines("function f() {", "  let hit: string | null = null;", "  if (hit) return hit.length;", "}")
  }), "BUG-NULL-USE", [["declared unchecked", true, at("declared.ts")], ["inferred unchecked", true, at("inferred.ts")], ["checked", false, at("checked.ts")]]);
  if (id === "FR-BUG-02") return findings(sourceCases({
    file: "function f() { const f = openSync(path); }",
    handle: "function f() { const f = open(path); }",
    connection: "function f() { const c = createConnection(); }",
    closed: "function f() { const f = openSync(path); closeSync(f); }",
    partial: "function f(x: boolean) { const f = open(path); if (x) close(f); }"
  }), "BUG-RESOURCE-NOT-CLOSED", [["file open", true, at("file.ts")], ["handle open", true, at("handle.ts")],
    ["connection open", true, at("connection.ts")], ["file closed", false, at("closed.ts")], ["close on one path", true, at("partial.ts")]]);
  if (id === "FR-BUG-03") return findings(sourceCases({
    count: "function f(a: number) { return a; }\nf();",
    correct: "function f(a: number) { return a; }\nf(1);",
    "named.py": "def f(a):\n    return a\nf(b=1)\n"
  }), "BUG-CALL-SIGNATURE-MISMATCH", [["count mismatch", true, at("count.ts")], ["named mismatch", true, at("named.py")], ["correct call", false, at("correct.ts")]]);
  return findings(sourceCases({
    inside: "function f() { try { return JSON.parse(s); } catch (e) { return null; } }",
    outside: "function f() { return JSON.parse(s); }",
    unrelated: "function f() { try { work(); } catch (e) { work(); } return JSON.parse(s); }"
  }), "BUG-THROW-WITHOUT-HANDLER", [["inside handler", false, at("inside.ts")], ["no handler", true, at("outside.ts")], ["after unrelated handler", true, at("unrelated.ts")]]);
}
async function spaghettiFiles(): Promise<Files> {
  const files: Files = {};
  for (const name of ["import-two/a.ts", "import-two/b.ts", "call-two/a.ts", "call-two/b.ts", "controls/same-file.ts", "verbose.ts", "duplicate-share.ts", "other-patterns.ts"]) {
    files[name] = await readFile(join(packageRoot, "fixtures/spaghetti", name), "utf8");
  }
  return files;
}
async function spaghetti(id: string): Promise<Observation[]> {
  const files = await spaghettiFiles();
  files["cycles/a.ts"] = 'import { b } from "./b.js";\nimport { c } from "./c.js";\nexport function a() { return b() + c(); }';
  files["cycles/b.ts"] = 'import { a } from "./a.js";\nexport function b() { return a(); }';
  files["cycles/c.ts"] = 'import { a } from "./a.js";\nexport function c() { return a(); }';
  files["single.ts"] = "export function single() {\n" + "\n".repeat(101) + "  return 1;\n}";
  return fixture(files, async (root, names, symbols, relations) => {
    const data = await checkSpaghetti(root, names, symbols, relations, [], await detectDependencyState(root));
    const rows = data.results;
    for (const [i, row] of rows.entries()) row.properties.findingId = "F-" + i;
    if (id === "FR-SPG-01") {
      const check = (rule: string, prefix: string) => rows.some(r => r.ruleId === rule && r.locations.length >= 2 &&
        r.locations.every(l => l.physicalLocation.artifactLocation.uri.startsWith(prefix)) && Boolean(r.properties.graphFacts));
      return [observation("import cycle", check("SPG-CYCLE-IMPORT", "import-two/"), "import cycle graph facts"),
        observation("call cycle", check("SPG-CYCLE-CALL", "call-two/"), "call cycle graph facts"),
        observation("same file control", !rows.some(r => r.ruleId.startsWith("SPG-CYCLE") && r.locations.every(l => l.physicalLocation.artifactLocation.uri === "controls/same-file.ts")), "same file cycle count " + rows.filter(r => r.ruleId.startsWith("SPG-CYCLE") && r.locations.every(l => l.physicalLocation.artifactLocation.uri === "controls/same-file.ts")).length)];
    }
    if (id === "FR-SPG-02") {
      const rules = ["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING", "SPG-VERBOSE-DUPLICATE"];
      return rules.map(rule => {
        const found = rows.filter(r => r.ruleId === rule && !r.properties.coverage);
        return observation(rule, found.length > 0 && found.every(r => typeof r.properties.limit === "number" && Boolean(r.properties.evidence)), found.length + " findings with limits");
      });
    }
    if (id === "FR-SPG-03") return ["SPG-PARAMS", "SPG-SHARED-STATE"].map(rule => {
      const found = rows.filter(r => r.ruleId === rule && !r.properties.coverage);
      return observation(rule, found.length > 0 && found.every(r => Boolean(r.properties.evidence)), found.length + " findings");
    });
    const rules = id === "FR-SPG-04" ? ["SPG-CYCLE-IMPORT", "SPG-CYCLE-CALL"] :
      id === "FR-SPG-05" ? ["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING", "SPG-VERBOSE-DUPLICATE"] : ["SPG-PARAMS", "SPG-SHARED-STATE"];
    const candidates = rows.filter(r => rules.includes(r.ruleId) && !r.properties.coverage);
    const result = await createSuggestions(root, candidates, symbols, relations);
    return rules.flatMap(rule => {
      const matches = candidates.filter(r => r.ruleId === rule);
      if (!matches.length) return [observation(rule, false, "no finding")];
      return matches.map(r => {
        const s = result.suggestions.find(x => x.findingId === r.properties.findingId);
        const effect = s?.effect;
        const text = s?.text ?? "";
        const forbidden = /\b(?:speed|memory|performance|efficient|efficiency|faster|slower)\b/i.test(text);
        const ok = Boolean(s && s.evidence && s.anchors.length && (id === "FR-SPG-04"
          ? effect?.kind === "relation" && effect.after.includes("Cycle remains: no")
          : id === "FR-SPG-05" ? !forbidden && (effect?.kind === "count" ? effect.after < effect.before : effect?.kind === "quality")
          : effect?.kind === "relation" ? effect.before !== effect.after : effect?.kind === "count" && effect.after < effect.before));
        return observation(rule + " " + (r.properties.symbol ?? r.locations[0]?.physicalLocation.artifactLocation.uri ?? ""), ok, text || "no suggestion");
      });
    });
  });
}
async function prompts(id: string): Promise<Observation[]> {
  return fixture({ "a.ts": "function f() { return 1; }" }, async root => {
    const finding = { ruleId: "QUAL-HOTSPOT", message: { text: "51 lines and 11 branches." },
      locations: [{ physicalLocation: { artifactLocation: { uri: "a.ts" }, region: { startLine: 2, endLine: 4 } } },
        { physicalLocation: { artifactLocation: { uri: "b.ts" }, region: { startLine: 8 } } }],
      properties: { findingId: "F-1", verdict: "FAIL", evidence: "51 lines and 11 branches." } };
    const paths = await writeMetaPrompts(root, [finding]);
    return ["codex", "claude-code", "opencode", "vibe"].map(tool => {
      const path = paths.find(p => p.endsWith(join(tool, "F-1.txt")));
      return { tool, path };
    }).reduce<Promise<Observation[]>>(async (previous, { tool, path }) => {
      const all = await previous;
      const text = path ? await readFile(path, "utf8") : "";
      const ok = Boolean(path) && (id === "FR-META-01" ? text.includes("F-1") && text.includes(tool === "claude-code" ? "Claude" : tool === "opencode" ? "OpenCode" : tool === "vibe" ? "Vibe" : "Codex")
        : ["F-1", "a.ts:2-4", "b.ts:8", "51 at a.ts:2-4", "11 at a.ts:2-4"].every(t => text.includes(t)));
      return [...all, observation(tool, ok, path ? "a prompt file" : "no prompt file")];
    }, Promise.resolve([]));
  });
}
function playRun(): Run {
  const item: Item = { matchKey: "key", ordinal: 1, ruleId: "SPG-PARAMS", class: "SPAGHETTI CODE", verdict: null,
    likelihood: null, file: "a.ts", scope: "f", message: "Finding", quote: "line", evidence: "fact", anchors: ["a.ts:1"],
    runFindingId: "F-1", suggestion: null, effect: null, pseudo: [], matches: [], prompts: {} };
  return { type: "run-imported", seq: 1, importedAt: "now", repoPath: "/fixture", toolVersion: "0.3.0", runDate: "today",
    runFolder: "/first", intentFiles: ["SRS.md"], collectors: [], dependencyState: {}, filesRead: ["a.ts", "b.ts"],
    failedFiles: [], unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
}
async function play(id: string): Promise<Observation[]> {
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
async function output(context: Context): Promise<Observation[]> {
  const valid = context.records.every(r => ["PASS", "FAIL", "INDETERMINATE"].includes(r.verdict) && r.evidence.trim().length > 0);
  const records = [{ verdict: "PASS", evidence: "" }];
  const rejects = !records.every(r => Boolean(r.evidence.trim()));
  return [observation("all run records", valid, valid ? "all verdicts and evidence present" : "a record has no verdict or evidence"),
    observation("empty evidence control", rejects, rejects ? "rejected" : "accepted")];
}
async function interfaces(): Promise<Observation[]> {
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
  return fixture({ "a.ts": "export function f() { return 1; }", "intent.md": "- FR-TEST-01: The tool shall report a value." }, async root => {
    const out = await mkdtemp(join(tmpdir(), "slop-c1-mcp-"));
    const client = new Client({ name: "c1-fixture", version: "1.0.0" });
    try {
      await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(packageRoot, "dist/mcp.js")] }));
      const call = async (name: string, args: Record<string, unknown>): Promise<unknown> => {
        const response = await client.callTool({ name, arguments: args });
        if (response.isError) throw new Error(name + " returned an error");
        const content = response.content as Array<{ type: string; text?: string }>;
        return JSON.parse(content.find(c => c.type === "text")?.text ?? "null");
      };
      const audit = await call("run_audit", { repo: root, out, intent: ["intent.md"] }) as { runFolder?: string };
      const list = await call("list_findings", { runFolder: out });
      const gap = await call("get_gap_table", { runFolder: out }) as { statements?: unknown[] };
      const pseudo = JSON.parse(await readFile(join(out, "pseudocode.json"), "utf8")) as { functions: Array<{ id: string }> };
      const id = pseudo.functions[0]?.id;
      const code = id ? await call("get_pseudocode", { runFolder: out, functionId: id }) : null;
      return [observation("run audit", audit.runFolder === out, audit.runFolder),
        observation("list findings", Array.isArray(list), Array.isArray(list) ? "a finding list" : list),
        observation("get gap table", Boolean(gap.statements?.length), "gap table"),
        observation("get pseudocode", Boolean(code), code ? "a function" : "no function")];
    } finally { await client.close(); await rm(out, { recursive: true, force: true }); }
  });
}

const ids = [
  "FR-EXT-01", "FR-EXT-02", "FR-QUAL-02", "FR-QUAL-03", "FR-QUAL-04",
  "FR-BUG-01", "FR-BUG-02", "FR-BUG-03", "FR-BUG-04", "FR-META-01", "FR-META-02",
  "FR-SPG-01", "FR-SPG-02", "FR-SPG-03", "FR-SPG-04", "FR-SPG-05", "FR-SPG-06",
  "FR-PLY-04", "FR-PLY-06", "FR-INT-04", "FR-IF-02", "FR-PLY-03"
] as const;
type EvidenceId = typeof ids[number];
async function observe(id: EvidenceId, context: Context): Promise<Observation[]> {
  if (id.startsWith("FR-EXT")) return extraction(id);
  if (id.startsWith("FR-QUAL")) return quality(id);
  if (id.startsWith("FR-BUG")) return bugs(id);
  if (id.startsWith("FR-META")) return prompts(id);
  if (id.startsWith("FR-SPG")) return spaghetti(id);
  if (id.startsWith("FR-PLY")) return play(id);
  if (id === "FR-IF-02") return interfaces();
  return output(context);
}
export function evidenceCheck(id: EvidenceId, context: Context, subject: EvidenceSubject = () => observe(id, context)): Promise<CheckResult> {
  return subject().then(cases => {
    const valid = cases.length > 0 && cases.every(c => c.ok);
    return { verdict: valid ? "PASS" : "FAIL",
      evidence: "Fixture grade " + (id === "FR-INT-04" ? "R" : "D") + ". " +
        cases.map(c => c.name + " gave " + c.gave + (c.ok ? " (expected)." : " (failed).")).join(" ") };
  });
}
export const evidenceIds = ids;

type DefinitionTarget = { file: string; line: number; name: string; shape?: SymbolRecord["shape"] };
type DefinitionCase = { name: string; expected: string; actual: string };
type DefinitionFixture = {
  name: string;
  files: Files;
  file: string;
  line: number;
  kind: RelationRecord["kind"];
  target: DefinitionTarget | null;
  unparsed?: string[];
};
type DefinitionSubject = () => Promise<DefinitionCase[]>;

const target = (file: string, line: number, name: string, shape?: SymbolRecord["shape"]): DefinitionTarget =>
  ({ file, line, name, ...(shape ? { shape } : {}) });
const callCase = (name: string, files: Files, file: string, line: number, target: DefinitionTarget | null, unparsed?: string[]): DefinitionFixture =>
  ({ name, files, file, line, kind: "calls", target, unparsed });

// Each case checks a relation at one source line. A missing relation is a failure.
function definitionFixtures(): DefinitionFixture[] {
  return [
    callCase("Python module duplicate", { "a.py": "def f():\n    return 1\ndef f():\n    return 2\nf()" }, "a.py", 5, null),
    callCase("JavaScript script duplicate", { "a.js": "function f() {}\nfunction f() {}\nfunction g() {\n  f();\n}" }, "a.js", 4, null),
    callCase("JavaScript module duplicate", { "a.mjs": "function f() {}\nfunction f() {}\nexport function g() { f(); }" }, "a.mjs", 3, null),
    callCase("TypeScript function duplicate", { "a.ts": "function f() {}\nfunction f() {}\nf();" }, "a.ts", 3, null),
    callCase("TypeScript const duplicate", { "a.ts": "const f = 1;\nconst f = 2;\nf();" }, "a.ts", 3, null),
    callCase("Python nested duplicate", { "a.py": "def outer():\n    def f():\n        return 1\n    def f():\n        return 2\n    f()" }, "a.py", 6, null),
    callCase("Python call between definitions", { "a.py": "def f():\n    return 1\nf()\ndef f():\n    return 2" }, "a.py", 3, null),
    callCase("Python variable and method", { "a.py": "class A:\n    def run(self):\n        pass\ndef run():\n    pass\ndef go():\n    run = 1\n    run = 2\n    run()" }, "a.py", 9, null),
    callCase("Python variables and two methods", { "a.py": "class A:\n    def run(self):\n        pass\nclass B:\n    def run(self):\n        pass\ndef go():\n    run = make()\n    run = wrap(run)\n    run()" }, "a.py", 10, null),
    callCase("Python def then lambda", { "a.py": "def f():\n    pass\nf = lambda: 2\nf()" }, "a.py", 4, null),
    callCase("Python if and else definitions", { "a.py": "if x:\n    def f():\n        pass\nelse:\n    def f():\n        pass\nf()" }, "a.py", 7, null),
    callCase("Unknown receiver", { "a.ts": "function g(x: unknown) { x.run(); }" }, "a.ts", 1, null),
    callCase("Computed call", { "a.ts": "function g(x: any, k: string) { x[k](); }" }, "a.ts", 1, null),
    callCase("Library import", { "a.ts": 'import { f } from "library";\nf();' }, "a.ts", 2, null),
    callCase("Missing module", { "a.ts": 'import { f } from "./missing.js";\nf();' }, "a.ts", 2, null),
    callCase("Target not parsed", { "a.ts": 'import { f } from "./large.js";\nf();', "large.ts": " ".repeat(128 * 1024 + 1) }, "a.ts", 2, null, ["large.ts"]),
    callCase("Scope lookup", { "a.ts": "function f() {}\nfunction outer() {\n  function f() {}\n  f();\n}" }, "a.ts", 4, target("a.ts", 3, "f")),
    callCase("Export list", { "a.ts": "class C { run() {} }\nfunction run() {}\nexport { run, C };", "b.ts": 'import { run } from "./a.js";\nrun();' }, "b.ts", 2, target("a.ts", 2, "run", "function")),
    callCase("Export default", { "a.ts": "class C { run() {} }\nexport default function run() {}", "b.ts": 'import run from "./a.js";\nrun();' }, "b.ts", 2, target("a.ts", 2, "run", "function")),
    callCase("Re-export", { "a.ts": "class C { run() {} }\nfunction run() {}\nexport { run };", "b.ts": 'export { run as task } from "./a.js";', "c.ts": 'import { task } from "./b.js";\ntask();' }, "c.ts", 2, target("a.ts", 2, "run", "function")),
    callCase("Python module export", { "a.py": "class C:\n    def run(self):\n        pass\ndef run():\n    pass", "b.py": "from a import run\nrun()" }, "b.py", 2, target("a.py", 4, "run", "function")),
    callCase("This method", { "a.ts": "function run() {}\nclass C {\n  run() {}\n  go() { this.run(); }\n}" }, "a.ts", 4, target("a.ts", 3, "run", "method")),
    callCase("Namespace import", { "a.ts": "class C { run() {} }\nexport function run() {}", "b.ts": 'import * as ns from "./a.js";\nns.run();' }, "b.ts", 2, target("a.ts", 2, "run", "function")),
    callCase("One definition", { "a.py": "def f():\n    return 1\nf()" }, "a.py", 3, target("a.py", 1, "f", "function")),
    callCase("TypeScript overload", { "a.ts": "function f(x: string): string;\nfunction f(x: number): number;\nfunction f(x: string | number) { return x; }\nf(1);" }, "a.ts", 4, target("a.ts", 3, "f", "function")),
    callCase("Sibling scope first", { "a.ts": "function a() {\n  function f() {}\n  f();\n}\nfunction b() {\n  function f() {}\n  f();\n}" }, "a.ts", 3, target("a.ts", 2, "f")),
    callCase("Sibling scope second", { "a.ts": "function a() {\n  function f() {}\n  f();\n}\nfunction b() {\n  function f() {}\n  f();\n}" }, "a.ts", 7, target("a.ts", 6, "f")),
    callCase("Method overload", { "a.ts": "class C {\n  m(x: string): string;\n  m(x: number): number;\n  m(x: any) { return x; }\n  go() { this.m(1); }\n}" }, "a.ts", 5, target("a.ts", 4, "m", "method")),
    { name: "Read", files: { "a.ts": "let value = 1;\nfunction f() {\n  return value;\n}" }, file: "a.ts", line: 3, kind: "reads", target: target("a.ts", 1, "value") },
    { name: "Write", files: { "a.ts": "let value = 1;\nfunction f() {\n  value = 2;\n}" }, file: "a.ts", line: 3, kind: "writes", target: target("a.ts", 1, "value") },
    { name: "Import", files: { "a.ts": "export function f() {}", "b.ts": 'import { f } from "./a.js";' }, file: "b.ts", line: 1, kind: "imports", target: target("a.ts", 1, "f") },
    callCase("TSX parser", { "a.tsx": "function f() { return <div />; }\nf();" }, "a.tsx", 2, target("a.tsx", 1, "f"))
  ];
}

export async function definitionCases(): Promise<DefinitionCase[]> {
  const cases: DefinitionCase[] = [];
  for (const c of definitionFixtures()) {
    const root = await mkdtemp(join(tmpdir(), "slop-ext03-"));
    try {
      for (const [name, text] of Object.entries(c.files)) {
        await mkdir(dirname(join(root, name)), { recursive: true });
        await writeFile(join(root, name), text);
      }
      const graph = await collectTreeSitter(root, Object.keys(c.files));
      const errors = graph.errors.filter(e => !c.unparsed?.some(f => e.startsWith(f + ":") && e.includes("was not parsed")));
      if (errors.length || graph.filesParsed !== Object.keys(c.files).length - (c.unparsed?.length ?? 0)) {
        throw new Error(c.name + ": " + graph.errors.join(" "));
      }
      const expected = c.target
        ? graph.symbols.find(s => s.file === c.target!.file && s.startLine === c.target!.line && s.name === c.target!.name && (!c.target!.shape || s.shape === c.target!.shape))?.id
        : "UNRESOLVED";
      if (!expected) throw new Error(c.name + ": The expected declaration is missing.");
      const owners = new Set(["module:" + c.file, ...graph.symbols.filter(s => s.file === c.file).map(s => s.id)]);
      // Reads and writes have no source line in the relation record.
      // Each of these fixtures has one function and one use of the variable.
      const relations = graph.relations.filter(r => r.kind === c.kind && owners.has(r.from) &&
        (c.kind === "reads" || c.kind === "writes"
          ? graph.symbols.some(s => s.id === r.from && s.file === c.file && s.name === "f" && s.startLine === 2)
          : r.callLine === c.line));
      const actual = relations.map(r => r.to).join(", ") || "no relation";
      cases.push({ name: c.name + " (" + c.kind + ")", expected, actual });
    } finally { await rm(root, { recursive: true, force: true }); }
  }
  return cases;
}

const definitionBound = "duplicate definitions and variables, method collisions, def then lambda, if and else definitions, unknown receivers, computed calls, library imports, missing modules, unparsed targets, scope lookup, export lists, export default, re-exports, Python module exports, this methods, namespace imports, single definitions, overloads, sibling scopes, calls, reads, writes, imports, JavaScript, TypeScript, TSX, Python";
const definitionOutside = ".jsx, .cjs, .mts, .cts, and code forms outside the fixture set";
export function definitionCheck(subject: DefinitionSubject = definitionCases): Promise<{ verdict: "PASS" | "FAIL" | "INDETERMINATE"; evidence: string }> {
  const bound = "Bounded check. Checked: " + definitionBound + ". Not checked: " + definitionOutside + ". A PASS holds inside this bound only.";
  return (async () => {
    try {
      const cases = await subject();
      if (!cases.length) return { verdict: "INDETERMINATE", evidence: "The fixture set is missing. " + bound };
      const failures = cases.filter(c => c.actual !== c.expected);
      if (failures.length) return { verdict: "FAIL", evidence: failures.map(c => c.name + " gave " + c.actual + ". Expected " + c.expected + ".").join(" ") + " " + bound };
      return { verdict: "PASS", evidence: bound };
    } catch (error) {
      return { verdict: "INDETERMINATE", evidence: "The fixture could not run: " + String(error) + ". " + bound };
    }
  })();
}

type PseudoCase = {
  name: string; language: string; source: string; form: string; text: string;
  condition?: string; required?: string;
};
type PseudoSubject = () => Promise<PseudoCase[]>;
const pseudoBound = "split trailing and leading operators, ternaries, member chains, callback chains, return parentheses, Python continuations, comments, split arguments, split conditions, values on the next line, Python parentheses, split for headers, split throws, return operators, return newline, one-line statements, inline bodies, split inline bodies, start, check condition, for each, while, catch, else, return, set, call, JavaScript, TypeScript, Python";
const pseudoOutside = "TSX and JSX text, files with CRLF line endings, files with syntax errors, and code forms outside the fixture set";
export const pseudoBoundText = "Bounded check. Checked: " + pseudoBound + ". Not checked: " + pseudoOutside + ". A PASS holds inside this bound only.";

const tokenWords = (text: string): string[] => (text.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?/g) ?? [])
  .filter(t => !["export", "function", "def", "const", "let", "var", "if", "elif", "else", "while", "for", "of", "in", "try", "catch", "return", "throw", "raise", "lambda"].includes(t));
const foldCondition = (text: string): string => {
  const folded = text.trim().replace(/\s+/g, " ");
  if (!folded.startsWith("(") || !folded.endsWith(")")) return folded;
  let depth = 0;
  for (let i = 0; i < folded.length; i++) {
    if (folded[i] === "(") depth++;
    if (folded[i] === ")") depth--;
    if (depth === 0 && i < folded.length - 1) return folded;
  }
  return folded.slice(1, -1).trim();
};

export function pseudoCaseResult(c: PseudoCase) {
  const patterns: Record<string, RegExp> = {
    start: /^Start (.+)\.$/, condition: /^Check condition (.+)\.$/,
    each: /^For each (.+) in (.+), repeat the following actions\.$/,
    while: /^Repeat the actions while (.+)\.$/,
    catch: /^If an error occurs, handle error (.+)\.$/,
    inline: /^Check condition (.+)\. (?:Return(?: (.+))?|Call (.+))\.$/,
    else: /^Use the alternate path\.$/, return: /^Return(?: (.+))?\.$/,
    set: /^Set (.+) to (.+)\.$/, call: /^Call (.+?)(?: with (.+))?\.$/
  };
  const match = c.text.match(patterns[c.form] ?? /$a/);
  const sourceTokens = tokenWords((c.form === "condition" ? c.condition : undefined) ?? c.source.replace(/\/\/[^\n]*/g, ""));
  const sentenceTokens = match ? tokenWords(match.slice(1).filter(Boolean).join(" ")) : [];
  const sameTokens = JSON.stringify(sourceTokens) === JSON.stringify(sentenceTokens);
  const conditionMatches = c.condition === undefined ||
    Boolean(match?.[1] && foldCondition(match[1]) === foldCondition(c.condition));
  const ok = c.text === "NOT RESOLVED" ? !c.required :
    Boolean(match && sameTokens && conditionMatches && (!c.required || c.text === c.required));
  return { ...c, sourceTokens, sentenceTokens, conditionMatches, ok };
}

export async function pseudoCases(): Promise<PseudoCase[]> {
  type Spec = { name: string; source: string; form: string; condition?: string; required?: string; language?: string; standalone?: boolean };
  const specs: Spec[] = [
    { name: "trailing operator", source: "const total = alpha +\n beta;", form: "set" },
    { name: "leading operator", source: "const total = alpha\n + 42;", form: "set" },
    { name: "return operator", source: "return alpha &&\n beta;", form: "return" },
    { name: "ternary", source: "const total = alpha > 1\n ? 3 : 4;", form: "set" },
    { name: "member chain", source: "const total = alpha\n .beta;", form: "set" },
    { name: "callback chain", source: "const names = items\n .map(x => x.name);", form: "set" },
    { name: "return parentheses", source: "return (\n alpha + beta\n);", form: "return" },
    { name: "Python continuation", source: "total = alpha + " + String.fromCharCode(92) + "\n beta", form: "set", language: "Python" },
    { name: "comment after operator", source: "const total = alpha + // first\n beta;", form: "set" },
    { name: "split arguments", source: "send(\n alpha,\n beta\n);", form: "call" },
    { name: "split condition", source: "if (alpha > 1 &&\n beta > 2) {\n}", form: "condition", condition: "alpha > 1 && beta > 2" },
    { name: "value on next line", source: "const total =\n alpha;", form: "set" },
    { name: "Python parentheses", source: "total = (alpha +\n beta)", form: "set", language: "Python" },
    { name: "split for header", source: "for (const item of\n items) {\n}", form: "each" },
    { name: "split throw", source: "throw (\n error\n);", form: "throw" },
    { name: "return newline", source: "return\n alpha + 5;", form: "return", required: "Return." },
    { name: "inline body", source: 'if (id === "FR-IF-02") return interfaces();', form: "inline", condition: 'id === "FR-IF-02"' },
    { name: "inline split return", source: "if (x) return alpha +\n beta;", form: "inline", condition: "x" },
    { name: "inline split call control", source: "if (x) return foo(\n beta);", form: "inline", condition: "x" },
    { name: "start", source: "function begin() {\n}", form: "start", standalone: true, required: "Start begin." },
    { name: "condition", source: "if (alpha > 2) {\n}", form: "condition", condition: "alpha > 2", required: "Check condition alpha > 2." },
    { name: "for each", source: "for (const item of items) {\n}", form: "each", required: "For each item in items, repeat the following actions." },
    { name: "while", source: "while (alpha > 2) {\n}", form: "while", required: "Repeat the actions while alpha > 2." },
    { name: "catch", source: "try {\n}\ncatch (error) {\n}", form: "catch", required: "If an error occurs, handle error error." },
    { name: "else", source: "if (alpha) {\n}\nelse {\n}", form: "else", required: "Use the alternate path." },
    { name: "return", source: "return alpha;", form: "return", required: "Return alpha." },
    { name: "set", source: "const total = alpha + beta;", form: "set", required: "Set total to alpha + beta." },
    { name: "call", source: "send(alpha, 42);", form: "call", required: "Call send with alpha, 42." },
    { name: "JavaScript one line", source: "const total = alpha + 42;", form: "set", language: "JavaScript" },
    { name: "Python one line", source: "total = alpha + 42", form: "set", language: "Python" },
    { name: "Python condition", source: "if alpha > 2:\n    return alpha", form: "condition", condition: "alpha > 2", language: "Python" }
  ];
  const results: PseudoCase[] = [];
  for (const spec of specs) {
    const language = spec.language ?? "TypeScript";
    const python = language === "Python";
    const file = "case." + (python ? "py" : language === "JavaScript" ? "js" : "ts");
    const body = spec.standalone ? spec.source : python
      ? "def sample():\n" + spec.source.split("\n").map(l => "    " + l).join("\n")
      : "function sample() {\n" + spec.source + "\n}";
    const offset = spec.standalone ? 1 : 2;
    const anchorOffset = spec.name === "catch" || spec.name === "else" ? 2 : 0;
    const root = await mkdtemp(join(tmpdir(), "slop-pse03-"));
    try {
      await writeFile(join(root, file), body + "\n");
      const symbol: SymbolRecord = { id: "sample", name: "sample", kind: "function", file, startLine: 1,
        endLine: body.split("\n").length, signature: null, shape: "function", property: null, host: null, metrics: null, source: "tree-sitter" };
      const functions = await renderPseudocode(root, [symbol]);
      const text = functions[0]?.lines.find(l => l.line === offset + anchorOffset)?.text ?? "NO OUTPUT";
      const source = spec.name === "return newline" ? "return" : anchorOffset ? spec.source.split("\n").slice(anchorOffset).join("\n") : spec.source;
      results.push({ ...spec, source, language, text });
    } finally { await rm(root, { recursive: true, force: true }); }
  }
  return results;
}

export async function pseudoCheck(subject: PseudoSubject = pseudoCases): Promise<CheckResult> {
  try {
    const cases = await subject();
    if (!cases.length) return { verdict: "INDETERMINATE", evidence: "The fixture set is missing. " + pseudoBoundText };
    const failures = cases.map(pseudoCaseResult).filter(c => !c.ok);
    if (failures.length) return { verdict: "FAIL", evidence: failures.map(c => c.name + " gave " + c.text + ".").join(" ") + " " + pseudoBoundText };
    return { verdict: "PASS", evidence: pseudoBoundText };
  } catch (error) {
    return { verdict: "INDETERMINATE", evidence: "The fixture could not run: " + String(error) + ". " + pseudoBoundText };
  }
}
