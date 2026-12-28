import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { readRun } from "./play/import.js";
import { compare } from "./play/progress.js";
import type { Run } from "./play/types.js";

// Read the source pairs from the probe without running its baseline assertions.
function probeRuns(name: "removeEdit" | "remove" | "removeControl"): [Run, Run] {
  const probe = readFileSync("fixtures/changed-step-57/probe.mjs", "utf8");
  const line = probe.split("\n").find(s => s.startsWith("  " + name + ": "));
  assert.ok(line, "The probe case must exist.");
  const lines = JSON.parse(line.slice(("  " + name + ": ").length).replace(/,$/, "")) as string[];
  const root = mkdtempSync(join(tmpdir(), "repair-57-"));
  const repo = join(root, "repo");
  try {
    mkdirSync(repo);
    execFileSync("git", ["init", "-q", repo]);
    writeFileSync(join(repo, "INTENT.md"), "- INT-001: The tool reads files.\n");
    const runs: Run[] = [];
    for (let n = 0; n < 2; n++) {
      writeFileSync(join(repo, "load.js"), "export function load(p, q) {\n  " + lines[n] + "\n}\n");
      const out = join(root, String(n));
      const result = spawnSync(process.execPath, [resolve("dist/cli.js"), "audit", "--repo", repo,
        "--intent", "INTENT.md", "--out", out], { encoding: "utf8" });
      assert.ok(result.status === 0 || result.status === 2, result.stderr || result.stdout);
      runs.push(readRun(out, n + 1));
    }
    return [runs[0]!, runs[1]!];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const bug = "BUG-THROW-WITHOUT-HANDLER";
for (const name of ["removeEdit", "remove"] as const) {
  test("57 " + name + ": the staying call has no resolution", () => {
    const [a, b] = probeRuns(name);
    const states = compare(a, b).states.filter(s => s.item.ruleId === bug);
    assert.equal(states.length, 2);
    assert.equal(b.items.filter(i => i.ruleId === bug).length, 1);
    assert.deepEqual(states.map(s => s.state), ["Changed", "Unknown"]);
  });
}
test("57 removeControl: the removed call is resolved", () => {
  const [a, b] = probeRuns("removeControl");
  assert.deepEqual(compare(a, b).states.filter(s => s.item.ruleId === bug).map(s => s.state), ["Resolved"]);
});
test("57 existing guards retain uncertainty", () => {
  const [a, b] = probeRuns("removeControl");
  const old = a.items.find(i => i.ruleId === bug)!;
  const cases: Run[] = [
    { ...b, failedFiles: [old.file] },
    { ...b, toolVersion: "different" },
    { ...b, items: [{ ...old, matchKey: "uncertain", verdict: "INDETERMINATE" }] }
  ];
  for (const next of cases) {
    const state = compare(a, next).states.find(s => s.item === old)?.state;
    assert.equal(state, "Unknown");
  }
});
