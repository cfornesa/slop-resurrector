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
