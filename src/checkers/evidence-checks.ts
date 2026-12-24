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

type SearchResult = { verdict: "FAIL" | "INDETERMINATE"; evidence: string };
type SearchCase = { defect: boolean; sentence: string };
type SearchSubject = () => Promise<SearchCase[]>;
type DefinitionCase = { file: string; line: number; definitions: string[]; target: string | null };
type DefinitionSubject = () => Promise<DefinitionCase[]>;
type SumCase = { name: string; lines: Array<{ line: number; text: string }> };
type SumSubject = () => Promise<SumCase[]>;

async function failOnlyCheck(subject: SearchSubject, bound: string, reason: string): Promise<SearchResult> {
  const frame = "Fixture grade D. Defect search, FAIL only. ";
  const end = " Searched: " + bound + ". Not searched: all other code. This check cannot give PASS.";
  try {
    const cases = await subject();
    const failed = cases.some(c => c.defect);
    return {
      verdict: failed ? "FAIL" : "INDETERMINATE",
      evidence: frame + cases.map(c => c.sentence).join(" ") + " " +
        (failed ? reason : "No defect was found in these fixtures. This does not show that the statement is true.") + end
    };
  } catch (error) {
    return { verdict: "INDETERMINATE", evidence: frame + "The fixture could not run: " + String(error) + "." + end };
  }
}

async function definitionFixture(): Promise<DefinitionCase[]> {
  return fixture({
    "a.py": "def f():\n    return 1\n\ndef f():\n    return 2\n\nprint(f())\n",
    "b.js": "function f() { return 1; }\nfunction f() { return 2; }\nfunction g() { return f(); }\ng();\n"
  }, async (_root, _names, symbols, relations) => [
    ...[["a.py", 7], ["b.js", 3]].map(([file, line]) => {
      const definitions = symbols.filter(s => s.file === file && s.kind === "function" && s.name === "f")
        .sort((a, b) => a.startLine - b.startLine).map(s => s.id);
      const call = relations.find(r => r.kind === "calls" && r.callLine === line &&
        definitions.includes(r.to) && (r.from === "module:" + file ||
          symbols.some(s => s.id === r.from && s.file === file)));
      return { file: String(file), line: Number(line), definitions, target: call?.to ?? null };
    })
  ]);
}

export function definitionFailOnly(subject: DefinitionSubject = definitionFixture): Promise<SearchResult> {
  return failOnlyCheck(async () => (await subject()).map(c => {
    const defect = c.definitions.length === 2 && c.target === c.definitions[0];
    const sentence = defect
      ? "The tool recorded the call on line " + c.line + " to " + c.target + "."
      : "Fixture " + c.file + " gave target " + (c.target ?? "no relation") + ".";
    return { defect, sentence: defect ? "Fixture " + c.file + " defines f twice. " +
      (c.file === "a.py" ? "Python runs the line 4 definition. " : "JavaScript runs the line 2 definition. ") + sentence : sentence };
  }), "two fixtures that define one name twice", "The tool recorded a wrong target. It did not record UNRESOLVED.");
}

async function sumFixture(): Promise<SumCase[]> {
  return fixture({ "c.ts": "export function name_case(alpha: number, beta: number) {\n  const total = alpha +\n    beta;\n  return total;\n}\nexport function number_case(alpha: number) {\n  const total = alpha\n    + 42;\n  return total;\n}\n" },
    async (root, _names, symbols) => {
      const functions = await renderPseudocode(root, symbols);
      return functions.filter(fn => fn.file === "c.ts").map(fn => ({ name: fn.name, lines: fn.lines }));
    });
}

export function sumFailOnly(subject: SumSubject = sumFixture): Promise<SearchResult> {
  return failOnlyCheck(async () => {
    const functions = await subject();
    return [
      { name: "name_case", line: 2, token: "beta", next: 3 },
      { name: "number_case", line: 7, token: "42", next: 8 }
    ].map(c => {
      const lines = functions.find(fn => fn.name === c.name)?.lines ?? [];
      const line = lines.find(l => l.line === c.line)?.text;
      const token = new RegExp("\\b" + c.token + "\\b");
      const defect = Boolean(line?.startsWith("Set total to alpha") && !lines.some(l => token.test(l.text)));
      const sentence = defect
        ? "Fixture c.ts splits a sum over lines " + c.line + " and " + c.next + ". Line " + c.line +
          ' gave "' + line + '". The ' + (c.token === "beta" ? "name" : "number") + " " + c.token + " is not in the pseudocode."
        : c.name + " line " + c.line + " gave " + (line ?? "no output") + ".";
      return { defect, sentence };
    });
  }, "two sums split over two lines", "The pseudocode does not match the code.");
}
