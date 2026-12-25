import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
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
