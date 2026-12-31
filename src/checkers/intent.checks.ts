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
  await write(root, "report.html", "<html><body><p>" + "word ".repeat(26) + "end.</p></body></html>");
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
    toolVersion: "0.7.0", runDate: "today", runFolder: "/first", intentFiles: ["SRS.md"],
    collectors: [], dependencyState: {}, filesRead: ["a.ts"], failedFiles: [],
    unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
  const second: Run = { ...first, seq: 4, toolVersion: "0.8.0", runFolder: "/second", items: [] };
  assert.equal(compare(first, second).comparable, false);
  const progress = compute([first, { type: "judged", seq: 2, decidedAt: "now", runSeq: 1,
    matchKey: "x", ordinal: 1, call: "confirm", reason: "checked", actTool: null }, second]);
  assert.equal(progress.points, 1);
  assert.equal(progress.ledger.filter(e => e.kind === "resolved").length, 0);
});

test("A5 each C1 check has a PASS and a FAIL case", async () => {
  const failures = new Set(["FR-EXT-01", "FR-QUAL-02", "FR-BUG-01", "FR-BUG-02", "FR-BUG-03", "FR-BUG-04",
    "FR-SPG-04", "FR-SPG-05", "FR-PLY-06"]);
  const ctx = { ...context(resolve(".")), records: [{ ...record("FR-INT-04", ""), evidence: "A verdict was recorded." }] };
  for (const id of evidenceIds) {
    const real = id === "FR-PLY-04"
      ? await runRegisteredCheck(ctx, (await parseIntentFiles(resolve("."), ["SRS.md"])).find(r => r.id === id)!, true, "source")
      : await evidenceCheck(id, ctx);
    assert.ok(real, id);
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

test("A7 foreign repos do not run C1 checks and copied roots can run them", async () => temporary(async root => {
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
    assert.ok(verdict, r.id);
    assert.doesNotMatch(verdict.evidence, /running tool package root/);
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
import { writeFileSync } from "node:fs";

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

import { runAudit } from "../cli.js";
import { main as play } from "../play/cli.js";
import { type IntentParsing } from "../intent/registry.js";

const parsing = (): IntentParsing => ({ excludedLines: [], markerNotes: [], errors: [] });

test("C3 E3 marked lines appear in the run and report", async () => temporary(async root => {
  const repo = join(root, "repo");
  const out = join(root, "out");
  await mkdir(repo);
  await write(repo, "intent.md", "Before.\n<!-- intent-excluded: history -->\nOld line.\nAnother line.\n<!-- intent-included -->\nAfter.\n");
  execFileSync("git", ["init", "-q", repo]);
  const status = () => execFileSync("git", ["status", "--porcelain"], { cwd: repo, encoding: "utf8" });
  const before = status();
  await runAudit({ repo, intent: ["intent.md"], out });
  const run = JSON.parse(await readFile(join(out, "run.json"), "utf8"));
  const report = await readFile(join(out, "report.html"), "utf8");
  assert.deepEqual(run.excludedLines, [
    { file: "intent.md", line: 3, reason: "history" },
    { file: "intent.md", line: 4, reason: "history" }
  ]);
  assert.match(report, /2 lines excluded/);
  assert.match(report, /intent.md:3 — history/);
  assert.match(report, /intent.md:4 — history/);
  const statements = JSON.parse(await readFile(join(out, "intent.json"), "utf8")).statements;
  assert.deepEqual(statements.map((r: IntentRecord) => r.text), ["Before.", "After."]);
  assert.equal(status(), before);
}));

test("C3 E4 a marked requirement bullet stays counted", async () => temporary(async root => {
  await write(root, "intent.md", "<!-- intent-excluded: history -->\n- **FR-INT-01** shall work.\n<!-- intent-included -->");
  const meta = parsing();
  const records = await parseIntentFiles(root, ["intent.md"], meta);
  assert.equal(records[0]?.id, "FR-INT-01");
  assert.deepEqual(meta.excludedLines, []);
  assert.deepEqual(meta.markerNotes, [{ file: "intent.md", line: 2, reason: "history", kind: "ignored" }]);
  const out = join(root, "out");
  await runAudit({ repo: root, intent: ["intent.md"], out });
  assert.match(await readFile(join(out, "report.html"), "utf8"), /marker was ignored for this requirement bullet/);
}));

test("C3 E5 an open block excludes nothing", async () => temporary(async root => {
  await write(root, "intent.md", "<!-- intent-excluded: history -->\nKeep this line.");
  const meta = parsing();
  assert.equal((await parseIntentFiles(root, ["intent.md"], meta)).length, 1);
  assert.deepEqual(meta.excludedLines, []);
  assert.deepEqual(meta.markerNotes, [{ file: "intent.md", line: 1, reason: "history", kind: "open" }]);
  const out = join(root, "out");
  await runAudit({ repo: root, intent: ["intent.md"], out });
  assert.equal(JSON.parse(await readFile(join(out, "run.json"), "utf8")).markerNotes[0].kind, "open");
  assert.match(await readFile(join(out, "report.html"), "utf8"), /no closing marker/);
}));

test("C3 E6 IDs are assigned before removal", async () => temporary(async root => {
  await write(root, "plain.md", "First.\nOld.\nThird.\nFourth.");
  await write(root, "marked.md", "First.\n<!-- intent-excluded: history -->\nOld.\n<!-- intent-included -->\nThird.\nFourth.");
  const plain = await parseIntentFiles(root, ["plain.md"]);
  const marked = await parseIntentFiles(root, ["marked.md"]);
  assert.deepEqual(marked.map(r => r.id), [plain[0]!.id, plain[2]!.id, plain[3]!.id]);
}));

test("C3 E8 a failed intent read is recorded", async () => temporary(async root => {
  const out = join(root, "out");
  await runAudit({ repo: root, intent: ["missing.md"], out });
  const run = JSON.parse(await readFile(join(out, "run.json"), "utf8"));
  assert.equal(run.collectors.find((c: { name: string }) => c.name === "intent").status, "failed");
  assert.match(await readFile(join(out, "report.html"), "utf8"), /Cannot read missing.md/);
}));

test("N5 NFR-05 cannot pass a clean report", async () => temporary(async root => {
  const r = (await parseIntentFiles(resolve("."), ["SRS.md"])).find(r => r.id === "NFR-05")!;
  await write(root, "report.html", "<html><body><p>A short sentence.</p></body></html>");
  const checked = await runRegisteredCheck(context(root), r, true, "output");
  assert.equal(checked?.verdict, "INDETERMINATE");
  assert.match(checked!.evidence, /report.html only/);
}));

test("N6 quoted source and statement text do not fail NFR-05", async () => temporary(async root => {
  const r = (await parseIntentFiles(resolve("."), ["SRS.md"])).find(r => r.id === "NFR-05")!;
  const long = "word ".repeat(26) + "end.";
  await write(root, "report.html", `<html><body><p><q>${long}</q></p><section id="gap-table"><table><tr><td>ID</td><td>${long}</td></tr></table></section></body></html>`);
  assert.equal((await runRegisteredCheck(context(root), r, true, "output"))?.verdict, "INDETERMINATE");
}));

test("N7 NFR-05 uses the current statement fingerprint", async () => {
  const r = (await parseIntentFiles(resolve("."), ["SRS.md"])).find(r => r.id === "NFR-05")!;
  const check = intentChecks.find(c => c.id === r.id)!;
  assert.equal(check.fingerprint, (await import("./intent-checks.js")).fingerprint(r.text));
  assert.equal((await runRegisteredCheck(context("."), { ...r, text: r.text + " Changed." }, true, "output"))?.verdict, "INDETERMINATE");
});

test("N8 importing a new tool version pays no points", async () => temporary(async root => {
  const { readRun } = await import("../play/import.js");
  for (const [folder, version] of [["one", "0.5.0"], ["two", "0.6.0"]]) {
    const path = join(root, folder!);
    await mkdir(path);
    await write(path, "run.json", JSON.stringify({ repoPath: root, toolVersion: version, runDate: "",
      intentFiles: ["SRS.md"], collectors: [], dependencyState: {}, filesRead: [] }));
    for (const [name, value] of [
      ["findings.sarif", { runs: [{ results: [] }] }], ["symbols.json", { symbols: [] }],
      ["pseudocode.json", { functions: [] }], ["gap-table.json", { statements: [] }],
      ["suggestions.json", { suggestions: [] }], ["relations.json", { relations: [] }]
    ] as const) await write(path, name, JSON.stringify(value));
  }
  const first = readRun(join(root, "one"), 1);
  const second = readRun(join(root, "two"), 2);
  assert.equal(compare(first, second).comparable, false);
  assert.equal(compute([first, second]).points, 0);
}));

test("FR-PLY-02 distinguishes refusal, other errors and writes", async () => {
  const failure = (stderr: string) => Object.assign(new Error("Command failed."), { status: 1, stderr });
  for (const [probe, expected] of [
    [() => {}, "PASS"],
    [() => { throw failure("The event log points into the audited repo. The command cannot run."); }, "PASS"],
    [() => { throw failure("The command failed."); }, "INDETERMINATE"],
    [(repo: string) => {
      writeFileSync(join(repo, "missing.jsonl"), "event");
      throw failure("The command failed.");
    }, "FAIL"]
  ] as const) {
    const result = await absenceCheck("FR-PLY-02", context(resolve(".")), {
      playProbe: probe
    });
    assert.equal(result.verdict, expected);
  }
});

test("FR-PLY-04 uses the amended wording and rejects a changed word", async () => {
  const records = await parseIntentFiles(resolve("."), ["SRS.md"]);
  const original = records.find(r => r.id === "FR-PLY-04")!;
  assert.equal((await runRegisteredCheck(context("."), original, true, "source"))?.verdict, "PASS");
  const changed = { ...original, text: original.text.replace("deleted", "removed") };
  assert.notEqual(changed.text, original.text);
  assert.equal((await runRegisteredCheck(context("."), changed, true, "source"))?.verdict, "INDETERMINATE");
});

test("FR-EXT-03 bounded outcomes and fixture cases", async () => {
  const { definitionCheck, definitionCases } = await import("./evidence-checks.js");
  const cases = await definitionCases();
  for (const c of cases) assert.equal(c.actual, c.expected, c.name);
  assert.ok(cases.some(c => c.expected === "UNRESOLVED"));
  assert.ok(cases.some(c => c.expected !== "UNRESOLVED"));
  const actual = await definitionCheck();
  assert.equal(actual.verdict, "PASS");
  assert.match(actual.evidence, /^Bounded check\. Checked: .+\. Not checked: \.jsx, \.cjs, \.mts, \.cts, and code forms outside the fixture set\. A PASS holds inside this bound only\.$/);
  const wrong = cases.map(c => ({ ...c }));
  wrong[0]!.actual = "guessed target";
  assert.equal((await definitionCheck(async () => wrong)).verdict, "FAIL");
  wrong[0]!.actual = "no relation";
  assert.equal((await definitionCheck(async () => wrong)).verdict, "FAIL");
  wrong[0]!.actual = wrong[0]!.expected;
  wrong.find(c => c.expected !== "UNRESOLVED")!.actual = "wrong target";
  assert.equal((await definitionCheck(async () => wrong)).verdict, "FAIL");
  assert.equal((await definitionCheck(async () => [])).verdict, "INDETERMINATE");
  const failure = await definitionCheck(async () => { throw new Error("test failure"); });
  assert.equal(failure.verdict, "INDETERMINATE");
  assert.match(failure.evidence, /test failure/);
});

test("FR-PSE-03 bounded fixture outcomes and defect stand-ins", async () => {
  const { pseudoCheck, pseudoCases, pseudoCaseResult, pseudoBoundText } = await import("./evidence-checks.js");
  const cases = await pseudoCases();
  for (const c of cases) assert.equal(pseudoCaseResult(c).ok, true, c.name + ": " + c.text);
  const actual = await pseudoCheck();
  assert.equal(actual.verdict, "PASS");
  assert.equal(actual.evidence, pseudoBoundText);
  const wrong = cases.map(c => ({ ...c }));
  const set = wrong.find(c => c.name === "set")!;
  set.text = "Set total to alpha.";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "FAIL");
  set.text = "Set total to alpha + beta + 3.";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "FAIL");
  set.text = "NOT RESOLVED";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "FAIL");
  set.text = set.required!;
  const condition = wrong.find(c => c.name === "condition")!;
  condition.text = "Check condition alpha < 2.";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "FAIL");
  delete condition.required;
  condition.text = "Check condition (alpha > 2).";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "PASS");
  condition.text = "Check condition ((alpha > 2)).";
  assert.equal((await pseudoCheck(async () => wrong)).verdict, "FAIL");
  assert.equal((await pseudoCheck(async () => [])).verdict, "INDETERMINATE");
  const failure = await pseudoCheck(async () => { throw new Error("test failure"); });
  assert.equal(failure.verdict, "INDETERMINATE");
  assert.match(failure.evidence, /test failure/);
});

test("bounded fingerprints, changed wording and repeat evidence", async () => {
  const { fingerprint } = await import("./intent-checks.js");
  const records = await parseIntentFiles(resolve("."), ["SRS.md"]);
  for (const id of ["FR-EXT-03", "FR-PSE-03"]) {
    const original = records.find(r => r.id === id)!;
    const check = intentChecks.find(c => c.id === id)!;
    assert.equal(check.fingerprint, fingerprint(original.text));
    const changed = await runRegisteredCheck(context(resolve(".")), { ...original, text: original.text + " Changed." }, true, "source");
    assert.equal(changed?.verdict, "INDETERMINATE");
    const first = await runRegisteredCheck(context(resolve(".")), original, true, "source");
    const second = await runRegisteredCheck(context(resolve(".")), original, true, "source");
    assert.equal(first?.verdict, "PASS");
    assert.equal(first?.evidence, second?.evidence);
    const foreign = await runRegisteredCheck(context("/foreign-root"), original, true, "source");
    assert.equal(foreign?.verdict, first?.verdict);
    assert.equal(foreign?.evidence, first?.evidence);
  }
});

test("0.8.0 and 0.9.0 imports pay no points", async () => temporary(async root => {
  const { readRun } = await import("../play/import.js");
  for (const [folder, version] of [["one", "0.8.0"], ["two", "0.9.0"]]) {
    const path = join(root, folder!);
    await mkdir(path);
    await write(path, "run.json", JSON.stringify({ repoPath: root, toolVersion: version, runDate: "",
      intentFiles: ["SRS.md"], collectors: [], dependencyState: {}, filesRead: [] }));
    for (const [name, value] of [
      ["findings.sarif", { runs: [{ results: [] }] }], ["symbols.json", { symbols: [] }],
      ["pseudocode.json", { functions: [] }], ["gap-table.json", { statements: [] }],
      ["suggestions.json", { suggestions: [] }], ["relations.json", { relations: [] }]
    ] as const) await write(path, name, JSON.stringify(value));
  }
  const first = readRun(join(root, "one"), 1);
  const second = readRun(join(root, "two"), 2);
  assert.equal(compare(first, second).comparable, false);
  assert.equal(compute([first, second]).points, 0);
}));

test("FR-EXT-03 definition controls use collected symbols", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  const { definitionCheck } = await import("./evidence-checks.js");
  await write(root, "single.py", "def f():\n    return 1\nf()\n");
  await write(root, "overload.ts", "function f(x: string): string;\nfunction f(x: number): number;\nfunction f(x: string | number) { return x; }\nf(1);\n");
  const graph = await collectTreeSitter(root, ["single.py", "overload.ts"]);
  assert.deepEqual(graph.errors, []);
  for (const [file, line] of [["single.py", 3], ["overload.ts", 4]] as const) {
    const definitions = graph.symbols.filter(s => s.file === file && s.kind === "function" && s.name === "f");
    const call = graph.relations.find(r => r.kind === "calls" && r.callLine === line && definitions.some(s => s.id === r.to));
    assert.equal(definitions.length, 1, file);
    assert.ok(call, file);
    const result = await definitionCheck(async () => [{ name: file, expected: definitions[0]!.id, actual: call.to }]);
    assert.equal(result.verdict, "PASS", file);
  }
}));

test("FR-EXT-03 ambiguous calls and controls", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  const cases: Array<[string, string, number, string]> = [
    ["duplicate.py", "def f():\n    return 1\ndef f():\n    return 2\nf()\n", 5, "AMBIGUOUS"],
    ["script.js", "function f() { return 1; }\nfunction f() { return 2; }\nfunction g() { return f(); }\ng();", 3, "AMBIGUOUS"],
    ["module.mjs", "function f() {}\nfunction f() {}\nexport function g() { f(); }", 3, "AMBIGUOUS"],
    ["body.ts", "function f() {}\nfunction f() {}\nf();", 3, "AMBIGUOUS"],
    ["const.ts", "const f = 1;\nconst f = 2;\nf();", 3, "AMBIGUOUS"],
    ["nested.py", "def outer():\n    def f():\n        return 1\n    def f():\n        return 2\n    f()\n", 6, "AMBIGUOUS"],
    ["between.py", "def f():\n    return 1\nf()\ndef f():\n    return 2\n", 3, "AMBIGUOUS"],
    ["method.py", "class A:\n    def run(self):\n        pass\ndef run():\n    pass\ndef go():\n    run = 1\n    run = 2\n    run()\n", 9, "AMBIGUOUS"],
    ["methods.py", "class A:\n    def run(self):\n        pass\nclass B:\n    def run(self):\n        pass\ndef go():\n    run = make()\n    run = wrap(run)\n    run()\n", 10, "AMBIGUOUS"],
    ["lambda.py", "def f():\n    pass\nf = lambda: 2\nf()\n", 4, "AMBIGUOUS"],
    ["arms.py", "if x:\n    def f():\n        pass\nelse:\n    def f():\n        pass\nf()\n", 7, "NOT-FOUND"],
    ["declared.ts", "declare function f(x: string): string;\nf('x');", 2, "NOT-FOUND"]
  ];
  for (const [file, source, line, reason] of cases) {
    await write(root, file, source);
    const graph = await collectTreeSitter(root, [file]);
    assert.deepEqual(graph.errors, [], file);
    const call = graph.relations.find(r => r.kind === "calls" && r.callLine === line && r.to === "UNRESOLVED" && r.reasonClass === reason);
    assert.ok(call, file);
  }
  await write(root, "controls.ts", "function f(x: string): string;\nfunction f(x: number): number;\nfunction f(x: string | number) { return x; }\nf(1);\nfunction a() { function g() {} g(); }\nfunction b() { function g() {} g(); }\nclass C { m(x: string): string; m(x: number): number; m(x: any) { return x; } test() { this.m(1); } }");
  const graph = await collectTreeSitter(root, ["controls.ts"]);
  const f = graph.symbols.filter(s => s.name === "f" && s.kind === "function");
  assert.equal(f.length, 1);
  assert.equal(f[0]!.overloaded, true);
  assert.ok(graph.relations.some(r => r.kind === "calls" && r.to === f[0]!.id));
  const gs = graph.symbols.filter(s => s.name === "g");
  assert.equal(gs.length, 2);
  for (const g of gs) assert.ok(graph.relations.some(r => r.kind === "calls" && r.to === g.id));
  const method = graph.symbols.find(s => s.name === "m");
  assert.ok(method && graph.relations.some(r => r.kind === "calls" && r.to === method.id));
}));

test("FR-EXT-03 dead code guard fixtures and report", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  const { createFindings } = await import("./findings.js");
  const { detectDependencyState } = await import("../collectors/dependency-state.js");
  const { writeReport } = await import("../render/report.js");
  const cases: Array<[string, string, Array<[number, string]>]> = [
    ["called.py", "def f():\n    return 1\n\ndef f():\n    return 2\nf()\n", [[1, "INDETERMINATE"], [4, "INDETERMINATE"]]],
    ["unused.py", "def f():\n    return 1\n\ndef f():\n    return 2\n", [[1, "LIKELY"], [4, "LIKELY"]]],
    ["single.py", "def f():\n    return 1\nf()\n", []],
    ["alone.py", "def f():\n    return 1\n", [[1, "LIKELY"]]]
  ];
  const dep = await detectDependencyState(root);
  for (const [file, source, expected] of cases) {
    await write(root, file, source);
    const graph = await collectTreeSitter(root, [file]);
    const findings = await createFindings(root, root, [file], graph.symbols, graph.relations, [], dep);
    const rows = findings.runs[0]!.results.filter(r => r.ruleId === "QUAL-DEAD-CODE");
    assert.deepEqual(rows.map(r => [r.locations[0]!.physicalLocation.region.startLine, r.properties.verdict ?? r.properties.likelihood]), expected, file);
    if (file === "called.py") {
      assert.ok(graph.symbols.filter(s => s.name === "f").every(s => s.sharedName && !s.overloaded));
      await writeReport(root, { repoName: "fixture", runDate: "today", filesRead: [file], intentFiles: [], verdictCounts: { PASS: 0, FAIL: 0, INDETERMINATE: 0 }, collectors: [], parsedFiles: 1, failedFiles: 0, dependencyState: dep }, [], rows, []);
      const html = await readFile(join(root, "report.html"), "utf8");
      assert.match(html, /Two or more definitions share this name/);
      assert.doesNotMatch(html, /A closure is a function value/);
    }
  }
}));

test("FR-EXT-03 module export and signature findings", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  const { createFindings } = await import("./findings.js");
  const { detectDependencyState } = await import("../collectors/dependency-state.js");
  await write(root, "a.ts", "class C {\n  run() {}\n}\nfunction run() {}\nexport { run, C };\n");
  await write(root, "b.ts", 'import { run } from "./a.js";\nrun();\n');
  const exported = await collectTreeSitter(root, ["a.ts", "b.ts"]);
  const run = exported.symbols.find(s => s.name === "run" && s.startLine === 4)!;
  for (const kind of ["imports", "calls"]) assert.ok(exported.relations.some(r => r.kind === kind && r.to === run.id), kind);
  await write(root, "signature.py", "def f(a):\n    return a\ndef outer():\n    def f():\n        pass\n    def f():\n        pass\nf(1, 2)\n");
  await write(root, "duplicate.py", "def f():\n    return 1\ndef f():\n    return 2\nf()\n");
  await write(root, "overload.ts", "function f(x: string): string;\nfunction f(x: number): number;\nfunction f(x: any) { return x; }\nf(1);\n");
  for (const file of ["signature.py", "duplicate.py", "overload.ts"]) {
    const graph = await collectTreeSitter(root, [file]);
    const findings = await createFindings(root, root, [file], graph.symbols, graph.relations, [], await detectDependencyState(root));
    const bugs = findings.runs[0]!.results.filter(r => r.ruleId === "BUG-CALL-SIGNATURE-MISMATCH");
    if (file === "signature.py") assert.ok(bugs.some(r => r.properties.verdict === "POTENTIAL" && r.properties.given === 2 && r.properties.required === 1));
    if (file === "duplicate.py") assert.equal(bugs.length, 0);
    if (file === "overload.ts") {
      assert.ok(graph.symbols.some(s => s.name === "f" && s.overloaded));
      assert.ok(bugs.some(r => r.properties.verdict === "INDETERMINATE" && /target is overloaded/.test(r.message.text)));
    }
  }
}));

test("Default export binds the module function when a method has the same name", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  await write(root, "a.ts", "class C { run() {} }\nfunction run() {}\nexport default run;\n");
  await write(root, "b.ts", 'import run from "./a.js";\nrun();\n');
  const graph = await collectTreeSitter(root, ["a.ts", "b.ts"]);
  for (const kind of ["imports", "calls"]) {
    assert.deepEqual(graph.relations.filter(r => r.kind === kind && r.from === "module:b.ts").map(r => r.to), ["a.ts:2:0:run"]);
  }
}));

test("Inline default exports bind their declarations", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  for (const [source, name] of [["export default function run() {}", "run"], ["export default class C {}", "C"]]) {
    await write(root, "a.ts", source!);
    await write(root, "b.ts", 'import target from "./a.js";\n');
    const graph = await collectTreeSitter(root, ["a.ts", "b.ts"]);
    const target = graph.symbols.find(s => s.name === name)!;
    assert.ok(target);
    assert.deepEqual(graph.relations.filter(r => r.kind === "imports").map(r => r.to), [target.id]);
  }
}));

test("A default export binds a single module declaration", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  await write(root, "a.ts", "function run() {}\nexport default run;\n");
  await write(root, "b.ts", 'import run from "./a.js";\nrun();\n');
  const graph = await collectTreeSitter(root, ["a.ts", "b.ts"]);
  for (const kind of ["imports", "calls"]) assert.deepEqual(graph.relations.filter(r => r.kind === kind).map(r => r.to), ["a.ts:1:0:run"]);
}));

test("A default export does not bind a method-only name", async () => temporary(async root => {
  const { collectTreeSitter } = await import("../collectors/tree-sitter.js");
  await write(root, "a.ts", "class C { run() {} }\nexport default run;\n");
  await write(root, "b.ts", 'import run from "./a.js";\nrun();\n');
  const graph = await collectTreeSitter(root, ["a.ts", "b.ts"]);
  const method = graph.symbols.find(s => s.name === "run")!;
  assert.ok(method);
  assert.ok(!graph.relations.some(r => r.to === method.id && (r.kind === "imports" || r.kind === "calls")));
  assert.ok(graph.relations.some(r => r.kind === "imports" && r.to === "UNRESOLVED"));
}));

// P7 plants are assembled so the audit reads them as test data.
const mod = (name: string) => "node" + ":" + name;
const imp = (names: string, name: string) => 'import ' + names + ' from "' + mod(name) + '";';
const covered = () => imp("{ createServer, type Server }", "http");
async function dashboardFixture(root: string, dashboard = true) {
  await write(root, "package.json", '{"name":"slop-resurrector"}');
  await mkdir(join(root, "src/play"), { recursive: true });
  await write(root, "src/play/cli.ts", "export const value = 1;");
  await write(root, "src/cli.ts", "export const value = 1;");
  await write(root, "src/mcp.ts", "export const value = 1;");
  if (dashboard) await mkdir(join(root, "src/dashboard"));
}
async function nfr(root: string, changed = false) {
  const original = (await parseIntentFiles(resolve("."), ["SRS.md"])).find(r => r.id === "NFR-01")!;
  const r = { ...original, text: changed ? original.text.replace("Local first.", "Local only.") : original.text };
  const result = await evaluateIntent(root, root, [
    "src/dashboard/server.ts", ...await readFile(join(root, "src/other.ts"), "utf8").then(() => ["src/other.ts"], () => [])
  ], [r], [], []);
  return result.records[0]!;
}
async function absenceVerdict(root: string, id: string) {
  return (await absenceCheck(id, context(root))).verdict;
}

test("P7-a covered import in the named file", async () => temporary(async root => {
  await dashboardFixture(root);
  await write(root, "src/dashboard/server.ts", covered());
  const r = await nfr(root);
  assert.equal(r.verdict, "PASS");
  assert.match(r.evidence, /src\/dashboard\/server\.ts/);
  assert.match(r.evidence, /Bounded search\./);
  await write(root, "src/dashboard/server.ts", "import type { Server } from " + '"' + mod("http") + '";');
  assert.equal((await nfr(root)).verdict, "PASS");
}));

test("P7-b covered import in another file", async () => temporary(async root => {
  await dashboardFixture(root);
  await write(root, "src/other.ts", covered());
  for (const server of ["", covered()]) {
    await write(root, "src/dashboard/server.ts", server);
    assert.equal((await nfr(root)).verdict, "FAIL");
  }
}));

test("P7-c other network forms in the named file", async () => temporary(async root => {
  await dashboardFixture(root);
  for (const plant of [imp("{ get }", "https"), imp("{ connect }", "net"),
    imp("{ request }", "http"), imp("http", "http"), 'import("' + mod("http") + '");']) {
    await write(root, "src/dashboard/server.ts", plant);
    assert.equal((await nfr(root)).verdict, "FAIL", plant);
  }
}));

test("P7-d dashboard closure and audit entries", async () => temporary(async root => {
  await dashboardFixture(root);
  await write(root, "src/dashboard/server.ts", covered());
  assert.equal(await absenceVerdict(root, "FR-PLY-07"), "PASS");
  await write(root, "src/dashboard/server.ts", covered() + '\nimport "./page.js";');
  await write(root, "src/dashboard/page.ts", imp("{ connect }", "net"));
  assert.equal(await absenceVerdict(root, "FR-PLY-07"), "FAIL");
  await write(root, "src/dashboard/server.ts", covered() + '\nimport { execFileSync } from "' + mod("child_process") + '"; execFileSync("codex");');
  assert.equal(await absenceVerdict(root, "FR-META-03"), "FAIL");
}));

test("P7-e CLI without a dashboard", async () => temporary(async root => {
  await dashboardFixture(root, false);
  assert.equal(await absenceVerdict(root, "FR-PLY-07"), "PASS");
  await write(root, "src/play/cli.ts", imp("{ connect }", "net"));
  assert.equal(await absenceVerdict(root, "FR-PLY-07"), "FAIL");
}));

test("P7-f exemption requires the statement and package", async () => temporary(async root => {
  await dashboardFixture(root);
  await write(root, "src/dashboard/server.ts", covered());
  assert.equal((await nfr(root, true)).verdict, "FAIL");
  await write(root, "package.json", '{"name":"foreign"}');
  assert.equal((await nfr(root)).verdict, "INDETERMINATE");
}));

test("P7-g missing dashboard entry", async () => temporary(async root => {
  await dashboardFixture(root);
  await write(root, "src/dashboard/page.ts", "export const value = 1;");
  assert.equal(await absenceVerdict(root, "FR-PLY-07"), "INDETERMINATE");
}));

test("P7-i dashboard write search", async () => temporary(async root => {
  await dashboardFixture(root);
  await mkdir(join(root, "src/checkers"));
  await write(root, "src/checkers/intent.checks.ts", "");
  await write(root, "src/dashboard/server.ts", covered() + '\nimport "./extra.js";');
  await write(root, "src/dashboard/extra.ts", "export const value = 1;");
  assert.equal(await absenceVerdict(root, "FR-PLY-02"), "PASS");
  await write(root, "src/dashboard/extra.ts", imp("{ writeFile }", "fs/promises") + '\nwriteFile("x", "y");');
  assert.equal(await absenceVerdict(root, "FR-PLY-02"), "INDETERMINATE");
}));

test("P7-j dashboard points search", async () => temporary(async root => {
  await dashboardFixture(root);
  await mkdir(join(root, "src/checkers"));
  await write(root, "src/checkers/intent.checks.ts", "");
  await write(root, "src/play/cli.ts", 'import "./progress.js";');
  await write(root, "src/play/progress.ts", "const p = { points: 0 }; p.points = 1;");
  await write(root, "src/dashboard/server.ts", covered() + '\nimport "./extra.js";');
  await write(root, "src/dashboard/extra.ts", "export const value = 1;");
  assert.equal(await absenceVerdict(root, "FR-PLY-05"), "PASS");
  await write(root, "src/dashboard/extra.ts", "const p = { points: 0 }; p.points = 1;");
  assert.equal(await absenceVerdict(root, "FR-PLY-05"), "INDETERMINATE");
}));

test("F1 foreign ID collisions stay indeterminate", async () => temporary(async root => {
  await write(root, "package.json", '{"name":"foreign"}');
  await write(root, "app.ts", 'fe' + 'tch("example");\n');
  await write(root, "intent.md", "- NFR-01: The garden shall have red flowers.\n- NFR-04: The door shall be blue.\n- FR-IF-01: The kettle shall boil water.\n");
  const records = await parseIntentFiles(root, ["intent.md"]);
  const result = await evaluateIntent(root, root, ["app.ts"], records, [], []);
  assert.deepEqual(result.records.map(r => [r.id, r.verdict]), [
    ["NFR-01", "INDETERMINATE"], ["NFR-04", "INDETERMINATE"], ["FR-IF-01", "INDETERMINATE"]
  ]);
  assert.equal(result.results.length, 3);
}));

test("F2 self ID checks still decide", async () => temporary(async root => {
  await write(root, "package.json", '{"name":"slop-resurrector"}');
  await write(root, "intent.md", "- NFR-04: The project shall declare parser dependencies.\n");
  const records = await parseIntentFiles(root, ["intent.md"]);
  await evaluateIntent(root, root, [], records, [], []);
  assert.equal(records[0]?.verdict, "FAIL");
  assert.match(records[0]?.evidence ?? "", /web-tree-sitter dependency: missing/);
}));

test("F3 foreign unmatched statements stay indeterminate", async () => temporary(async root => {
  await write(root, "package.json", '{"name":"foreign"}');
  await write(root, "intent.md", "- FR-XYZ-01: The garden shall have red flowers.\n");
  const records = await parseIntentFiles(root, ["intent.md"]);
  await evaluateIntent(root, root, [], records, [], []);
  assert.equal(records[0]?.verdict, "INDETERMINATE");
}));
