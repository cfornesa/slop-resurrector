import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, symlink, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { collectTreeSitter } from "./tree-sitter.js";
import { createFindings } from "../checkers/findings.js";
import { detectDependencyState } from "./dependency-state.js";
import { readRun } from "../play/import.js";
import { coverage } from "../play/campaign.js";
import type { Progress } from "../play/progress.js";

async function root() { return mkdtemp(join(tmpdir(), "repair49-check-")); }
async function put(dir: string, file: string, content: string) {
  const path = join(dir, file);
  await mkdir(join(path, ".."), { recursive: true });
  await writeFile(path, content);
}
const big = (size: number) => "/*" + "x".repeat(size - 4) + "*/";
async function many(n: number, oversize = false) {
  const dir = await root();
  const files: string[] = [];
  if (oversize) { await put(dir, "src/000-big.js", big(262145)); files.push("src/000-big.js"); }
  for (let i = 0; i < n; i++) {
    const file = "src/f" + String(i).padStart(4, "0") + ".js";
    await put(dir, file, ""); files.push(file);
  }
  return { dir, files };
}
test("P1 size boundary", async () => {
  const dir = await root();
  await put(dir, "exact.js", big(262144)); await put(dir, "over.js", big(262145));
  const r = await collectTreeSitter(dir, ["exact.js", "over.js"]);
  assert.equal(r.filesParsed, 1);
  assert.deepEqual(r.errors, ["over.js: This source file is larger than 256 KiB. It was not parsed."]);
});
test("P2 count boundary", async () => {
  const {dir,files} = await many(1001);
  const exact = await collectTreeSitter(dir, files.slice(0,1000));
  assert.equal(exact.filesParsed, 1000); assert.deepEqual(exact.errors, []);
  const over = await collectTreeSitter(dir, files);
  assert.equal(over.filesParsed, 1000);
  assert.deepEqual(over.errors, ["src/f1000.js: This file is beyond the 1000-file parser limit. It was not parsed."]);
});
test("P3 size before count", async () => {
  const {dir,files} = await many(1000, true);
  const r = await collectTreeSitter(dir, files);
  assert.equal(r.filesParsed, 1000);
  assert.deepEqual(r.errors, ["src/000-big.js: This source file is larger than 256 KiB. It was not parsed."]);
});
test("P4 evidence sizes", async () => {
  const {dir,files} = await many(100);
  await put(dir, "evidence.js", big(160952)); files.push("evidence.js");
  const r = await collectTreeSitter(dir, files);
  assert.equal(r.filesParsed, 101); assert.deepEqual(r.errors, []);
});
test("P5 guard and P6 full coverage control", async () => {
  const dir = await root();
  await put(dir, "lib.js", "export function direct() { return 1; }\nfunction laterDefault() { return 2; }\nexport default laterDefault;\nfunction privateFn() { return 3; }\n");
  await put(dir, "reader.js", "import def, {direct} from './lib.js';\ndef(); direct();\n" + big(262145));
  const check = async (files: string[]) => {
    const c = await collectTreeSitter(dir, files);
    const s = await createFindings(dir, dir, files, c.symbols, c.relations, [], await detectDependencyState(dir), c.filesParsed);
    return s.runs[0]!.results.filter(f => f.ruleId === "QUAL-DEAD-CODE");
  };
  const skipped = await check(["lib.js","reader.js"]);
  for (const name of ["direct"]) {
    const f = skipped.find(f => f.message.text.includes(name));
    assert.ok(f); assert.equal(f.properties.verdict, "INDETERMINATE");
  }
  const full = await check(["lib.js"]);
  assert.equal(full.find(f => f.message.text.includes("direct"))?.properties.likelihood, "LIKELY");
  assert.ok(!skipped.some(f => f.message.text.includes("laterDefault")));
  assert.ok(!full.some(f => f.message.text.includes("laterDefault")));
  assert.equal(full.find(f => f.message.text.includes("privateFn"))?.properties.likelihood, "LIKELY");
});

import { runAudit } from "../cli.js";
import { compute } from "../play/progress.js";

test("P7 marks, P8 full coverage, P9 CLI names, P10 play import and modes", async () => {
  const dir = await root();
  const repo = join(dir, "repo");
  await mkdir(repo);
  for (const file of ["import-two/a.ts", "import-two/b.ts", "call-two/a.ts", "call-two/b.ts", "duplicate-share.ts"]) {
    await put(repo, file, await readFile(join(process.cwd(), "fixtures/spaghetti", file), "utf8"));
  }
  await put(repo, "control.ts", "export function unused() { return 1; }\nconst unusedVariable = 1;\nfunction single(a,b,c,d,e,f) { return a; }\nsingle();\n");
  const full = join(dir, "full"), partial = join(dir, "partial");
  await runAudit({repo, intent: [], out: full});
  await put(repo, "skipped.js", big(262145));
  await put(repo, "skipped2.js", big(262145));
  const cli = spawnSync(process.execPath, ["dist/cli.js", "audit", "--repo", repo, "--out", partial], { encoding: "utf8" });
  assert.equal(cli.status, 2);
  assert.ok(cli.stdout.includes("File not parsed: skipped.js."));
  assert.ok(cli.stdout.includes("File not parsed: skipped2.js."));
  const results = async (folder: string) => JSON.parse(await readFile(join(folder, "findings.sarif"), "utf8")).runs[0].results as Array<{ruleId:string; message:{text:string}; properties:Record<string, any>}>;
  const a = await results(full), b = await results(partial);
  const rules = ["QUAL-UNUSED-VARIABLE", "QUAL-DEAD-CODE", "BUG-CALL-SIGNATURE-MISMATCH", "SPG-CYCLE-IMPORT", "SPG-CYCLE-CALL", "SPG-VERBOSE-DUPLICATE"];
  const pin = join(dir, "pin");
  await mkdir(pin);
  const archive = execFileSync("git", ["archive", "5fbf315afd4c1dca7607f6acefb95861ce3e1af5"], {maxBuffer: 64 * 1024 * 1024});
  execFileSync("tar", ["-x", "-C", pin], {input: archive});
  await symlink(join(process.cwd(), "node_modules"), join(pin, "node_modules"), "dir");
  execFileSync(process.execPath, [join(process.cwd(), "node_modules/typescript/bin/tsc"), "-p", join(pin, "tsconfig.json")]);
  const pinOut = join(dir, "pin-run");
  const pinCli = spawnSync(process.execPath, [await realpath(join(pin, "dist/cli.js")), "audit", "--repo", repo, "--out", pinOut], {encoding: "utf8"});
  assert.equal(pinCli.status, 2, pinCli.stderr);
  const pinned = await results(pinOut);
  const key = (f: typeof b[number]) => {
    const loc = (f as any).locations?.[0]?.physicalLocation;
    return JSON.stringify([f.ruleId, loc?.artifactLocation?.uri ?? "", loc?.region?.startLine ?? 0, f.properties.symbol ?? ""]);
  };
  for (const rule of rules) {
    const rows = b.filter(f => f.ruleId === rule);
    assert.ok(rows.length, rule);
    for (const row of rows) {
      assert.deepEqual(row.properties.reducedCoverage, {filesNotParsed: 2}, rule);
      assert.ok(row.properties.evidence.endsWith("2 files were not parsed."), rule);
    }
    let matches = 0;
    for (const row of rows) {
      const old = pinned.find(f => key(f) === key(row));
      if (!old) continue;
      matches++;
      const resize = (text: string) => text.replaceAll("This source file is larger than 128 KiB.", "This source file is larger than 256 KiB.");
      if (rule === "SPG-CYCLE-IMPORT" || rule === "SPG-CYCLE-CALL") {
        assert.equal(row.message.text, resize(old.message.text), rule);
      } else if (rule === "QUAL-DEAD-CODE" && old.message.text.startsWith("LIKELY") && row.message.text.startsWith("INDETERMINATE")) {
        const name = old.properties.symbol ?? old.message.text.match(/function (\S+)/)?.[1];
        assert.ok(name);
        assert.equal(row.properties.verdict, "INDETERMINATE");
        assert.equal(row.message.text, `INDETERMINATE: exported function ${name} has no recorded use. 2 files were not parsed, so a caller may exist there.`);
      } else if (rule === "QUAL-DEAD-CODE") {
        assert.equal(row.message.text, resize(old.message.text), rule);
      } else assert.equal(row.message.text, old.message.text, rule);
    }
    assert.ok(matches, rule + " matched pin findings");
  }
  for (const rule of ["SPG-PARAMS"]) {
    const rows = b.filter(f => f.ruleId === rule);
    assert.ok(rows.length, rule);
    assert.ok(rows.every(f => !("reducedCoverage" in f.properties)), rule);
    for (const row of rows) {
      const old = pinned.find(f => key(f) === key(row));
      assert.ok(old, rule);
      assert.equal(row.message.text, old.message.text, rule);
    }
  }
  assert.ok(a.every(f => !("reducedCoverage" in f.properties) && !String(f.properties.evidence).includes("2 files were not parsed.")));
  const oldRun = readRun(full, 1), newRun = readRun(partial, 2);
  assert.ok(newRun.failedFiles.includes("skipped.js"));
  const progress = compute([newRun]);
  for (const mode of ["easy", "medium", "hard"] as const) {
    progress.mode = mode;
    assert.ok(coverage(progress).includes("File not parsed: skipped.js."));
    assert.ok(coverage(progress).includes("File not parsed: skipped2.js."));
  }
  const common = oldRun.items.filter(i => newRun.items.some(j => j.ruleId === i.ruleId && j.file === i.file && j.scope === i.scope && j.message === i.message));
  assert.ok(common.length);
  for (const i of common) assert.equal(newRun.items.find(j => j.ruleId === i.ruleId && j.file === i.file && j.scope === i.scope && j.message === i.message)?.matchKey, i.matchKey);
});
