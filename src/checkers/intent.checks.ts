import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { checkBugLabels, intentChecks, runRegisteredCheck } from "./intent-checks.js";
import { evidenceCheck, evidenceIds } from "./evidence-checks.js";
import { evaluateIntent } from "./intent.js";
import { parseIntentFiles, type IntentRecord } from "../intent/registry.js";
import { compare, compute } from "../play/progress.js";
import type { Run, Item } from "../play/types.js";

const record = (id: string, text: string): IntentRecord => ({
  id, text, sourceFile: "SRS.md", sourceLine: 1, class: "STATIC",
  verdict: "INDETERMINATE", evidence: ""
});
const context = (repo: string) => ({ repo, output: repo, records: [] as IntentRecord[], findings: [] });
async function temporary(run: (root: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "intent-check-"));
  try { await run(root); } finally { await rm(root, { recursive: true, force: true }); }
}
const write = (root: string, name: string, text: string) => writeFile(join(root, name), text);

test("B1 FR-BUG-05 checks decided findings only", () => {
  const bug = (verdict?: string, evidence?: string) => ({ ruleId: "BUG-X", properties: { verdict, evidence } });
  assert.equal(checkBugLabels([bug(undefined, "evidence")]).verdict, "FAIL");
  assert.equal(checkBugLabels([]).verdict, "INDETERMINATE");
  assert.equal(checkBugLabels([bug("INDETERMINATE")]).verdict, "INDETERMINATE");
  assert.equal(checkBugLabels([bug("POTENTIAL", "evidence"), bug("INDETERMINATE")]).verdict, "PASS");
  assert.equal(checkBugLabels([bug("POTENTIAL", " ")]).verdict, "FAIL");
});

test("B4 a changed word prevents a registered check", async () => {
  const records = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const original = records.find(r => r.id === "INT-003")!;
  const changed = { ...original, text: original.text.replace("one ID", "each ID") };
  assert.notEqual(changed.text, original.text);
  assert.equal((await runRegisteredCheck(context("."), changed, true, "source"))?.verdict, "INDETERMINATE");
});

test("B5 a foreign repo does not run registered checks", async () => temporary(async root => {
  await write(root, "package.json", '{"name":"foreign"}');
  const originals = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const records = originals.filter(r => intentChecks.some(c => c.id === r.id));
  const evaluated = await evaluateIntent(root, root, [], records, [], []);
  assert.ok(evaluated.records.every(r => r.verdict === "INDETERMINATE"));
}));

test("B6 each registered check fails on a broken input", async () => temporary(async root => {
  const originals = await parseIntentFiles(resolve("."), ["SRS.md"]);
  await write(root, "SRS.md", "## 3. Functional requirements\n- No ID\n");
  await write(root, "package.json", '{"scripts":{"play":"wrong"}}');
  await mkdir(join(root, "src/play"), { recursive: true });
  for (const file of ["cli.ts", "import.ts", "state.ts"]) await write(root, "src/play/" + file, "");
  await write(root, "report.html", "<html></html>");
  await write(root, "verification-sample.md", "- Item 1\n  - Evidence:\n");
  await write(root, "findings.sarif", JSON.stringify({ runs: [{ results: [{ properties: {}, locations: [] }] }] }));
  for (const check of intentChecks.filter(c => !c.grade)) {
    const original = originals.find(r => r.id === check.id)!;
    const verdict = await runRegisteredCheck(context(root), original, true, check.phase);
    assert.equal(verdict?.verdict, "FAIL", check.id);
  }
}));

test("B7 a tool version change pays no points", () => {
  const item: Item = { matchKey: "x", ordinal: 1, ruleId: "SPG-PARAMS", class: "SPAGHETTI CODE",
    verdict: null, likelihood: null, file: "a.ts", scope: "f", message: "Finding", quote: "line",
    evidence: "count", anchors: ["a.ts:1"], runFindingId: "F-1", suggestion: null, effect: null,
    pseudo: [], matches: [], prompts: {} };
  const first: Run = { type: "run-imported", seq: 1, importedAt: "now", repoPath: "/repo",
    toolVersion: "0.2.0", runDate: "today", runFolder: "/first", intentFiles: ["SRS.md"],
    collectors: [], dependencyState: {}, filesRead: ["a.ts"], failedFiles: [],
    unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
  const second: Run = { ...first, seq: 4, toolVersion: "0.3.0", runFolder: "/second", items: [] };
  assert.equal(compare(first, second).comparable, false);
  const progress = compute([first, { type: "judged", seq: 2, decidedAt: "now", runSeq: 1,
    matchKey: "x", ordinal: 1, call: "confirm", reason: "checked", actTool: null }, second]);
  assert.equal(progress.points, 1);
  assert.equal(progress.ledger.filter(e => e.kind === "resolved").length, 0);
});

test("A5 each C1 check has a PASS and a FAIL case", async () => {
  const failures = new Set(["FR-EXT-01", "FR-QUAL-02", "FR-BUG-01", "FR-BUG-02", "FR-BUG-03", "FR-BUG-04",
    "FR-SPG-04", "FR-SPG-05", "FR-PLY-04", "FR-PLY-06"]);
  const ctx = { ...context(resolve(".")), records: [{ ...record("FR-INT-04", ""), evidence: "A verdict was recorded." }] };
  for (const id of evidenceIds) {
    const real = await evidenceCheck(id, ctx);
    const expected = failures.has(id) ? "FAIL" : "PASS";
    assert.equal(real.verdict, expected, id + ": " + real.evidence);
    const other = await evidenceCheck(id, ctx, async () => [{ name: "stand-in", ok: expected === "FAIL", gave: "other verdict" }]);
    assert.equal(other.verdict, expected === "FAIL" ? "PASS" : "FAIL", id);
  }
});

test("A6 a changed word in a C1 statement is indeterminate", async () => {
  const originals = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const original = originals.find(r => r.id === "FR-EXT-01")!;
  const changed = { ...original, text: original.text.replace("every function", "each function") };
  assert.notEqual(changed.text, original.text);
  assert.equal((await runRegisteredCheck(context(resolve(".")), changed, true, "source"))?.verdict, "INDETERMINATE");
});

test("A7 foreign and copied roots do not run C1 checks", async () => temporary(async root => {
  await cp(resolve("."), join(root, "copy"), { recursive: true, filter: path =>
    !["node_modules", ".git", "dist", "runs"].includes(path.split("/").at(-1) ?? "") });
  await write(root, "package.json", '{"name":"foreign"}');
  const originals = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const records = originals.filter(r => evidenceIds.some(id => id === r.id));
  const foreign = await evaluateIntent(root, root, [], structuredClone(records), [], []);
  assert.ok(foreign.records.every(r => r.verdict === "INDETERMINATE"));
  const copy = join(root, "copy");
  for (const r of records) {
    const check = intentChecks.find(c => c.id === r.id)!;
    const verdict = await runRegisteredCheck(context(copy), r, true, check.phase);
    assert.equal(verdict?.verdict, "INDETERMINATE", r.id);
    assert.match(verdict!.evidence, /package root/);
  }
}));

test("A8 a thrown check is indeterminate", async () => {
  const originals = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const original = originals.find(r => r.id === "FR-EXT-01")!;
  const check = intentChecks.find(c => c.id === original.id)!;
  const run = check.run;
  try {
    check.run = async () => { throw new Error("fixture error"); };
    const verdict = await runRegisteredCheck(context(resolve(".")), original, true, "source");
    assert.equal(verdict?.verdict, "INDETERMINATE");
    assert.match(verdict!.evidence, /fixture error/);
  } finally { check.run = run; }
});

import { absenceCheck, boundResult, inventory } from "./absence-checks.js";
import { execFileSync } from "node:child_process";

const absenceIds = ["FR-PLY-05", "FR-PLY-07", "FR-META-03", "FR-PLY-02", "FR-INT-01", "FR-PLY-01", "NFR-02"];

test("C4 three cases for each absence check", async () => {
  for (const id of absenceIds) for (const [mode, expected] of [
    ["clean", "PASS"], ["inside", "FAIL"], ["outside", "PASS"]
  ] as const) {
    const result = await absenceCheck(id, context(resolve(".")), { mode });
    assert.equal(result.verdict, expected, id + " " + mode + ": " + result.evidence);
    if (mode === "outside") assert.match(result.evidence, /plant/i);
  }
});

test("C4 every verdict has a bound note", async () => {
  for (const id of absenceIds) for (const mode of ["clean", "inside", "outside"] as const) {
    const r = await absenceCheck(id, context(resolve(".")), { mode });
    assert.match(r.evidence, /Bounded search\. Searched: .+\. Not searched: .+\. A PASS holds inside this bound only\./);
  }
  assert.match(boundResult("INDETERMINATE", "No input.", "a", "b").evidence, /Searched: a\. Not searched: b/);
});

test("C4 a hiding construct is indeterminate", async () => {
  await temporary(async root => {
    await mkdir(join(root, "src"));
    await write(root, "src/a.ts", "const name = 'x'; import(name);");
    const rows = await inventory(root, ["src/a.ts"]);
    const r = await absenceCheck("FR-PLY-07", context(root), { rows });
    assert.equal(r.verdict, "INDETERMINATE");
  });
});

test("C4 a missing control is indeterminate", async () => {
  for (const id of absenceIds)
    assert.equal((await absenceCheck(id, context(resolve(".")), { mode: "clean", control: false })).verdict, "INDETERMINATE");
});

test("C4 a changed word and a foreign root do not run checks", async () => {
  const records = await parseIntentFiles(resolve("."), ["SRS.md"]);
  for (const id of absenceIds) {
    const r = records.find(r => r.id === id)!;
    const changed = { ...r, text: r.text + " Changed." };
    assert.equal((await runRegisteredCheck(context(resolve(".")), changed, true, "source"))?.verdict, "INDETERMINATE");
    assert.equal(await runRegisteredCheck(context(resolve(".")), r, false, "source"), undefined);
  }
});

test("C4 companion version change gives no points", () => {
  const first: Run = { type: "run-imported", seq: 1, importedAt: "", repoPath: "/fixture",
    toolVersion: "0.3.0", runDate: "", runFolder: "/one", intentFiles: ["SRS.md"], collectors: [],
    dependencyState: {}, filesRead: ["a.ts"], failedFiles: [], unresolvedCounts: { imports: 0, calls: 0 },
    intentVerdicts: [], items: [{ matchKey: "x", ordinal: 1, ruleId: "X", class: "SPAGHETTI CODE", verdict: null,
      likelihood: null, file: "a.ts", scope: "f", message: "", quote: "", evidence: "", anchors: [],
      runFindingId: "", suggestion: null, effect: null, pseudo: [], matches: [], prompts: {} }] };
  const second = { ...first, seq: 3, toolVersion: "0.4.0", runFolder: "/two", items: [] };
  assert.equal(compare(first, second).comparable, false);
  assert.equal(compute([first, { type: "judged", seq: 2, decidedAt: "", runSeq: 1, matchKey: "x",
    ordinal: 1, call: "confirm", reason: "", actTool: null }, second]).points, 1);
});
