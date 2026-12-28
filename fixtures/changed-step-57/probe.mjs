import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { readRun } from "../../dist/play/import.js";
import { compare } from "../../dist/play/progress.js";

const cases = {
  control: ["JSON.parse(p);", "JSON.parse(p);"],
  rename: ["JSON.parse(p);", "JSON.parse(q);"],
  append: ["JSON.parse(p);", "JSON.parse(p); JSON.parse(q);"],
  remove: ["JSON.parse(p); JSON.parse(q);", "JSON.parse(q);"],
  replace: ["JSON.parse(p); JSON.parse(q);", "JSON.parse(q); JSON.parse(q);"],
  separate: ["JSON.parse(p);\n  JSON.parse(q);", "JSON.parse(q);"],
  editTwo: ["JSON.parse(p); JSON.parse(q);", "JSON.parse(q);"],
  symbol: ["JSON.parse(p);", "JSON.parse(q);"],
  editComment: ["JSON.parse(p);", "JSON.parse(p); // edited"],
  removeEdit: ["JSON.parse(p);\n  JSON.parse(q);", "JSON.parse(q); // edited"],
  removeControl: ["JSON.parse(p);", "return p;"],
  renameFunction: ["JSON.parse(p);", "JSON.parse(p);"]
};
const selected = process.argv[2];
const root = mkdtempSync(join(tmpdir(), "changed57-"));
const repo = join(root, "repo");
mkdirSync(repo);
execFileSync("git", ["init", "-q", repo]);
writeFileSync(join(repo, "INTENT.md"), "- INT-001: The tool reads files.\n");
try {
  for (const [name, lines] of Object.entries(cases)) {
    if (selected && name !== selected) continue;
    const runs = [];
    for (let n = 0; n < 2; n++) {
      const fn = ["symbol", "renameFunction"].includes(name) && n ? "loadNext" : "load";
      const source = `export function ${fn}(p, q) {\n  ${lines[n]}\n}\n`;
      writeFileSync(join(repo, "load.js"), source);
      const out = join(root, name + n);
      const result = spawnSync(process.execPath, [resolve("dist/cli.js"), "audit", "--repo", repo, "--intent", "INTENT.md", "--out", out], { encoding: "utf8" });
      if (![0, 2].includes(result.status)) throw Error(result.stderr || result.stdout);
      runs.push(readRun(out, n + 1));
    }
    const delta = compare(...runs);
    const brief = i => ({ rule:i.ruleId, class:i.class, file:i.file, symbol:i.scope, key:i.matchKey, ordinal:i.ordinal, quote:i.quote, evidence:i.evidence });
    const bugStates = delta.states.filter(s => s.item.ruleId === "BUG-THROW-WITHOUT-HANDLER");
    if (name === "removeEdit") {
      assert.deepEqual(bugStates.map(s => s.state), ["Changed", "Resolved"]);
      assert.notEqual(bugStates[0].item.matchKey, bugStates[1].item.matchKey);
      assert.ok(bugStates.every(s => s.item.ordinal === 1));
      assert.equal(runs[1].items.filter(i => i.ruleId === "BUG-THROW-WITHOUT-HANDLER").length, 1);
    }
    if (name === "removeControl") assert.deepEqual(bugStates.map(s => s.state), ["Resolved"]);
    console.log(JSON.stringify({ name, lines, runs:runs.map(r => r.items.filter(i => i.file === "load.js").map(brief)),
      states:delta.states.filter(s => s.item.file === "load.js").map(s => ({ item:brief(s.item), state:s.state })),
      added:delta.added.filter(i => i.file === "load.js").map(brief) }));
  }
} finally { rmSync(root, { recursive:true, force:true }); }
