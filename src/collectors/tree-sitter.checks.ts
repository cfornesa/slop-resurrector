import test from "node:test";
import assert from "node:assert/strict";
import { readdir, mkdtemp, mkdir, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runAudit } from "../cli.js";
import { collectTreeSitter } from "./tree-sitter.js";
import { createFindings } from "../checkers/findings.js";
import { detectDependencyState } from "./dependency-state.js";

test("P1 signature models and calls in arrow fixtures", async () => {
  const root = process.cwd();
  const dir = "fixtures/signature-arrow";
  const files = (await readdir(dir)).sort().map(file => dir + "/" + file);
  const collected = await collectTreeSitter(root, files);
  assert.deepEqual(collected.errors, []);
  const models: Array<[string, string, number, number | null, boolean]> = [
    ["evidence.mjs", "create", 1, 1, false], ["evidence.mjs", "erase", 1, 1, false],
    ["mismatch.mjs", "create", 1, 1, false], ["mismatch.mjs", "erase", 1, 1, false],
    ["controls.mjs", "single", 1, 1, false], ["controls.mjs", "empty", 0, 0, false],
    ["controls.mjs", "pair", 2, 2, false], ["controls.mjs", "optional", 1, 2, false],
    ["controls.mjs", "rest", 0, null, true], ["nested.mjs", "wrap", 1, 1, false],
    ["nested.mjs", "anonymous-1-39", 2, 2, false], ["typed.ts", "pick", 1, 1, false]
  ];
  assert.equal(collected.symbols.length, models.length);
  for (const [file, name, required, max, rest] of models) {
    const symbol = collected.symbols.find(s => s.file === dir + "/" + file && s.name === name);
    assert.ok(symbol, file + " " + name);
    assert.deepEqual([symbol.required, symbol.max, symbol.rest], [required, max, rest], file + " " + name);
  }
  const findings = await createFindings(root, root, files, collected.symbols, collected.relations, [],
    await detectDependencyState(root), collected.filesParsed);
  const mismatches = findings.runs[0]!.results.filter(f => f.ruleId === "BUG-CALL-SIGNATURE-MISMATCH");
  const calls: Array<[string, number, string | null]> = [
    ["evidence.mjs", 3, null], ["evidence.mjs", 4, null], ["evidence.mjs", 5, null],
    ["mismatch.mjs", 3, "POTENTIAL: call to create gives 0 arguments; required range is 1 to 1."],
    ["mismatch.mjs", 4, "POTENTIAL: call to erase gives 2 arguments; required range is 1 to 1."],
    ["controls.mjs", 6, null], ["controls.mjs", 7, null],
    ["controls.mjs", 8, "POTENTIAL: call to empty gives 1 arguments; required range is 0 to 0."],
    ["controls.mjs", 9, null], ["controls.mjs", 10, null], ["controls.mjs", 11, null],
    ["controls.mjs", 12, "POTENTIAL: call to optional gives 0 arguments; required range is 1 to 2."],
    ["controls.mjs", 13, null], ["controls.mjs", 14, null],
    ["nested.mjs", 2, null], ["typed.ts", 2, null]
  ];
  assert.equal(mismatches.length, calls.filter(c => c[2] !== null).length);
  for (const [file, line, message] of calls) {
    const found = mismatches.filter(f => {
      const loc = f.locations[0]?.physicalLocation;
      return loc?.artifactLocation.uri === dir + "/" + file && loc.region.startLine === line;
    });
    assert.equal(found.length, message ? 1 : 0, file + ":" + line);
    if (message) {
      assert.equal(found[0]!.properties.verdict, "POTENTIAL");
      assert.equal(found[0]!.message.text, message);
    }
  }
});

// Each case uses a separate source tree. No fixture is written to the audited repository.
async function unusedCase(files: Record<string, string>) {
  const dir = await mkdtemp(join(tmpdir(), "repair46-check-"));
  for (const [file, text] of Object.entries(files)) {
    const path = join(dir, file);
    await mkdir(join(path, ".."), { recursive: true });
    await writeFile(path, text);
  }
  const paths = Object.keys(files);
  const collected = await collectTreeSitter(dir, paths);
  const findings = await createFindings(dir, dir, paths, collected.symbols, collected.relations, [],
    await detectDependencyState(dir), collected.filesParsed);
  return { dir, collected, findings: findings.runs[0]!.results };
}
function unusedNames(rows: Awaited<ReturnType<typeof unusedCase>>["findings"]) {
  return rows.filter(f => f.ruleId === "QUAL-UNUSED-VARIABLE").map(f => f.message.text);
}
test("P1 imported source reads", async () => {
  const r = await unusedCase({
    "lib.js": "export const value = 1;\nexport function helper() { return 1; }",
    "src.js": "import { value, helper } from './lib.js';\nsend(value, helper);"
  });
  assert.deepEqual(unusedNames(r.findings), []);
  assert.ok(!r.findings.some(f => f.ruleId === "QUAL-DEAD-CODE" && f.message.text.includes("helper")));
});
test("P2 test-only reader", async () => {
  const r = await unusedCase({
    "src/lib.js": "export const OUTCOMES = 1;",
    "tests/prove.mjs": "import { OUTCOMES } from '../src/lib.js';\ncheck(OUTCOMES);"
  });
  assert.deepEqual(unusedNames(r.findings), []);
});
test("P3 import statements and shadowing do not read", async () => {
  const r = await unusedCase({
    "lib.js": "export const value = 1;\nexport const shadow = 2;",
    "use.js": "import { value, shadow } from './lib.js';\nfunction f(shadow) { return shadow; }"
  });
  assert.deepEqual(unusedNames(r.findings).sort(), [
    "Variable shadow has no read relation.", "Variable value has no read relation."
  ]);
  for (const [fixture, count] of [["import-two", 2], ["import-three", 3]] as const) {
    const dir = "fixtures/spaghetti/" + fixture;
    const files = (await readdir(dir)).sort().map(file => dir + "/" + file);
    const c = await collectTreeSitter(process.cwd(), files);
    const f = await createFindings(process.cwd(), process.cwd(), files, c.symbols, c.relations, [],
      await detectDependencyState(process.cwd()), c.filesParsed);
    assert.equal(f.runs[0]!.results.filter(row => row.ruleId === "QUAL-DEAD-CODE").length, count);
  }
});
test("P4 namespace and default reads", async () => {
  const r = await unusedCase({
    "lib.js": "export const member = 1;\nconst primary = 2;\nexport default primary;",
    "use.js": "import * as lib from './lib.js';\nsend(lib.member);"
  });
  assert.deepEqual(unusedNames(r.findings), []);
});
test("P5 declarator values and bindings", async () => {
  const r = await unusedCase({
    "lib.js": "export const IMPORTED = 1;",
    "use.js": "import { IMPORTED } from './lib.js';\nconst x = IMPORTED;\nconst octets = [1, 2];\nconst [a, b] = octets;\nconst v = 1;\nexport const w = v;\n{ const {key: v} = make(); }"
  });
  assert.deepEqual(unusedNames(r.findings).sort(), ["a", "b", "v", "w", "x"]
    .map(name => "Variable " + name + " has no read relation.").sort());
});
function oversizedSource(source: string) {
  return source + "\n/*" + "x".repeat(262283 - source.length - 5) + "*/";
}
const oversizedReader = oversizedSource("import { value } from './lib.js'; send(value);");
test("P6 skipped readers and private control", async () => {
  for (const files of [
    { "lib.js": "export const value = 1;", "reader.js": oversizedReader },
    { "lib.js": "export const value = 1;", "unused.js": "import { value } from './lib.js';", "reader.js": oversizedReader },
    { "lib.js": "export const value = 1;", "middle.js": oversizedSource("export { value } from './lib.js';"), "reader.js": "import { value } from './middle.js'; send(value);" }
  ] as Array<Record<string,string>>) {
    const r = await unusedCase(files);
    const f = r.findings.find(row => row.ruleId === "QUAL-UNUSED-VARIABLE" && row.message.text.includes("value"));
    assert.ok(f);
    assert.equal(f.properties.verdict, "INDETERMINATE");
    assert.equal(f.message.text, "INDETERMINATE: exported variable value has no read relation. 1 files were not parsed, so a reader may exist there.");
  }
  const r = await unusedCase({ "lib.js": "const privateValue = 1;", "reader.js": oversizedReader });
  assert.deepEqual(unusedNames(r.findings), ["Variable privateValue has no read relation."]);
});
test("P7 later exported declarator", async () => {
  const r = await unusedCase({ "lib.js": "export const a = 1,\n b = 2;", "reader.js": oversizedReader });
  for (const name of ["a", "b"]) {
    const f = r.findings.find(row => row.ruleId === "QUAL-UNUSED-VARIABLE" && row.message.text.includes("variable " + name + " "));
    assert.ok(f);
    assert.equal(f.properties.verdict, "INDETERMINATE");
  }
});
test("P8 reduced coverage mark", async () => {
  const r = await unusedCase({ "lib.js": "const privateValue = 1;" });
  const full = join(r.dir, "full"), partial = join(r.dir, "partial");
  await runAudit({ repo: r.dir, intent: [], out: full });
  await writeFile(join(r.dir, "reader.js"), oversizedReader);
  await runAudit({ repo: r.dir, intent: [], out: partial });
  const readRows = async (path: string) => {
    const sarif = JSON.parse(await readFile(join(path, "findings.sarif"), "utf8")) as {
      runs: Array<{results: Array<{ruleId: string; message: {text: string}; properties: Record<string, unknown>}>}>
    };
    return sarif.runs[0]!.results.filter(row => row.ruleId === "QUAL-UNUSED-VARIABLE");
  };
  const a = await readRows(full), b = await readRows(partial);
  assert.equal(a.length, 1); assert.equal(b.length, 1);
  assert.equal(a[0]!.properties.reducedCoverage, undefined);
  assert.deepEqual(b[0]!.properties.reducedCoverage, { filesNotParsed: 1 });
  assert.equal(b[0]!.message.text, a[0]!.message.text);
  assert.ok(String(b[0]!.properties.evidence).endsWith("1 files were not parsed."));
});

async function loopCase(source: string, expectedLines: number[], unused: number) {
  const r = await unusedCase({ "loop.js": source });
  assert.deepEqual(r.collected.errors, []);
  const symbols = r.collected.symbols.filter(s => s.name === "i");
  const reads = new Set(r.collected.relations.filter(r => r.kind === "reads")
    .map(r => r.to));
  assert.deepEqual(symbols.filter(s => reads.has(s.id)).map(s => s.startLine).sort((a,b) => a-b), expectedLines);
  assert.equal(r.findings.filter(f => f.ruleId === "QUAL-UNUSED-VARIABLE" && f.message.text.includes(" i ")).length, unused);
}
test("R1 two let loops target their headers", async () => {
  await loopCase("function f() {\nfor (let i=0;i<2;i++) {}\nfor (let i=0;i<2;i++) {}\n}", [2,3], 0);
});
test("R2 two var loops share a binding", async () => {
  await loopCase("function f() {\nfor (var i=0;i<2;i++) {}\nfor (var i=0;i<2;i++) {}\n}", [2], 0);
  await loopCase("function f() {\nfor (var i=0;;) {break;}\nfor (var i=0;;) {break;}\n}", [], 1);
});
test("R3 loop shadow and outer reads", async () => {
  await loopCase("let i=9; use(i);\nfor (let i=0;i<2;i++) {}\nuse(i);", [1,2], 0);
  await loopCase("let i=9;\nfor (let i=0;;) {break;}\nuse(i);", [1], 1);
});
test("R4 unread loop variable", async () => {
  await loopCase("for (let i=0;;) {break;}", [], 1);
});
test("R5 nested let loops", async () => {
  await loopCase("for (let i=0;;) {\nfor (let i=0;;) {use(i);break;}\nuse(i);break;\n}", [1,2], 0);
  await loopCase("for (let i=0;;) {\nfor (let i=0;;) {break;}\nuse(i);break;\n}", [1], 1);
});
test("R6 nested var loops", async () => {
  await loopCase("function f() {\nfor (var i=0;;) {\nfor (var i=0;;) {use(i);break;}\nuse(i);break;\n}}", [2], 0);
});
test("R7 var read after loop", async () => {
  await loopCase("function f() {\nfor (var i=0;;) {break;}\nreturn i;\n}", [2], 0);
});

type TargetRow = [string, number];
async function targets(source: string, expected: TargetRow[], unused: string[] = [], file = "case.js") {
  const r = await unusedCase({ [file]: source });
  assert.deepEqual(r.collected.errors, []);
  const symbols = new Map(r.collected.symbols.map(s => [s.id, s]));
  const reads = [];
  for (const relation of r.collected.relations) if (relation.kind === "reads") reads.push(relation);
  assert.ok(!reads.some(x => x.to === "UNRESOLVED" && x.reasonClass === "AMBIGUOUS"));
  const ids = new Set<string>();
  for (const read of reads) if (symbols.get(read.to)?.kind === "variable") ids.add(read.to);
  const actual = [...ids].map(id => [symbols.get(id)!.name, symbols.get(id)!.startLine] as TargetRow);
  const order = (rows: TargetRow[]) => rows.map(x => JSON.stringify(x)).sort();
  assert.deepEqual(order(actual), order(expected));
  assert.deepEqual(unusedNames(r.findings).sort(), unused.map(n => "Variable " + n + " has no read relation.").sort());
}
test("L1 loop shadows unread outer", async () => {
  await targets("const item = 1;\nfunction f(xs) {\nfor (const item of xs) { use(item); }\n}", [["item", 3]], ["item"]);
});
test("L2 catch shadows unread outer", async () => {
  await targets("const e = 1;\nfunction f() {\ntry { g(); } catch (e) { use(e); }\n}", [["e", 3]], ["e"]);
});
test("L3 separate owners retain outer targets", async () => {
  await targets("const item = 1;\nfor (const item of xs) { inside(item); }\nfunction after() { use(item); }", [["item", 1], ["item", 2]]);
  await targets("const e = 1;\nfunction b() { use(e); }\nfunction f() { try {} catch (e) { use(e); } }", [["e", 1], ["e", 3]]);
});
test("L4 names do not escape", async () => {
  await targets("function f(xs) {\nfor (const item of xs) { use(item); }\nafter(item);\n}", [["item", 2]]);
  await targets("function f() {\ntry {} catch (e) { use(e); }\nafter(e);\n}", [["e", 2]]);
});
test("L5 separate bindings", async () => {
  await targets("function f(xs) {\nfor (const x of xs) { use(x); }\nfor (const x of xs) { use(x); }\n}", [["x", 2], ["x", 3]]);
  await targets("function f() {\ntry {} catch (e) { use(e); }\ntry {} catch (e) { use(e); }\n}", [["e", 2], ["e", 3]]);
});
test("L6 pattern bindings", async () => {
  for (const [pattern, name] of [["{ message }", "message"], ["{ message: m }", "m"], ["[first]", "first"]]) {
    await targets("const " + name + " = 1;\ntry {} catch (" + pattern + ") { use(" + name + "); }", [[name!, 2]], [name!]);
  }
  for (const [pattern, name] of [["{ a, b }", "a"], ["[a, b]", "a"], ["{ k: v }", "v"]]) {
    const extra = pattern!.includes("b") ? ", b" : "";
    const expected: TargetRow[] = [[name!, 2]];
    if (extra) expected.push(["b", 2]);
    await targets("const " + name + " = 1;\nfor (const " + pattern + " of xs) { use(" + name + extra + "); }", expected, [name!]);
  }
});
test("L7 unread bindings produce findings", async () => {
  for (const [name, body] of [["item", "for (const item of xs) {}"], ["e", "try {} catch (e) {}"], ["key", "for (const key in obj) {}"]]) {
    await targets("const " + name + " = 1;\n" + body, [], [name!, name!]);
  }
});
test("L8 var headers share function bindings", async () => {
  await targets("function f(xs) {\nfor (var item of xs) { use(item); }\nreturn item;\n}", [["item", 2]]);
  await targets("const item = 1;\nfunction f(xs) {\nfor (var item of xs) {}\nreturn item;\n}", [["item", 3]], ["item"]);
  await targets("function f(xs) {\nfor (var item of xs) {}\nvar item;\nreturn item;\n}", [["item", 3]]);
});
test("L9 var joins parameters", async () => {
  await targets("function f(item, xs) {\nfor (var item of xs) {}\nreturn item;\n}", [["item", 2]]);
  await targets("function f(item) {\nvar item = 2;\nreturn item;\n}", [["item", 2]]);
});
test("L10 catch and var have separate targets", async () => {
  const r = await unusedCase({ "case.js": "function f() {\ntry {} catch (e) {\nvar e = 1; use(e);\n}\nreturn e;\n}" });
  const symbols = new Map(r.collected.symbols.map(s => [s.id, s]));
  const reads = [];
  for (const relation of r.collected.relations) if (relation.kind === "reads" && symbols.get(relation.to)?.name === "e") reads.push(relation);
  assert.deepEqual(reads.map(x => [x.via, symbols.get(x.to)!.startLine]).sort(), [["argument", 2], ["reference", 3]]);
});
test("L11 closure reads loop binding", async () => {
  await targets("const item = 1;\nfor (const item of xs) { register(() => use(item)); }", [["item", 2]], ["item"]);
});
test("L12 TypeScript targets", async () => {
  await targets("const item = 1;\nfor (const item of xs) { use(item); }", [["item", 2]], ["item"], "case.ts");
  await targets("const e = 1;\ntry {} catch (e: unknown) { use(e); }", [["e", 2]], ["e"], "case.ts");
});
test("L13 unchanged forms", async () => {
  await targets("const e = 1;\ntry {} catch { use(e); }", [["e", 1]]);
  await targets("let x = 0;\nfunction f(xs) { for (x of xs) {} }", [["x", 1]]);
});
