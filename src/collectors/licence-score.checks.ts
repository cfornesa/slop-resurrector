import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { inspectLicence, scoreRules, type Licence, type Part } from "./licence.js";
import { applyBaseline, readBaseline } from "./licence-baseline.js";
import { scoreLicence, scoreLines } from "./licence-score.js";
import { depths, licenceSummary } from "./licence-summary.js";

function part(i: number, answer: Part["answer"] = "Allowed"): Part {
  return { partialFingerprints: { "licencePart/v1": i.toString(16).padStart(64, "0") },
    evidenceHash: null, concern: answer === "Not allowed" ? "forbidden" : answer === "Unclear" ? "no-licence" : null,
    kind: "dependency", name: "part-" + i, path: "node_modules/part-" + i, version: "1",
    dev: false, foundIn: "package-field", declaredLicenceId: null, licenceId: null, chosen: null,
    file: null, line: null, answer, conditions: [], reason: null };
}
function data(parts: Part[]): Licence {
  return { schemaVersion: "1.3", toolVersion: "0.38.0", repoCommit: null, rulesVersion: "8",
    purpose: "open", ownCode: "yes", answer: "Unclear", decidedBy: null, parts, notRead: [] };
}
function score(d: Licence) { return scoreLicence(d, d.baseline, scoreRules); }
function temporary(f: (root: string) => Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), "slop-score-"));
  return f(root).finally(() => rmSync(root, { recursive: true, force: true }));
}
test("Score no part to judge", () => {
  const s = score(data([]));
  assert.equal(s.rate, null); assert.equal(s.badgeLevel, null); assert.equal(s.passed, false);
});
test("Score 199 of 200 floors the rate", () => {
  const s = score(data(Array.from({ length: 200 }, (_, i) => part(i, i ? "Allowed" : "Unclear"))));
  assert.equal(s.rate, 99); assert.equal(s.badgeLevel, 2); assert.equal(s.openPoints, 3);
});
test("Score all clear", () => {
  const s = score(data([part(1), part(2, "Allowed with conditions")]));
  assert.equal(s.rate, 100); assert.equal(s.badgeLevel, 3);
});
test("Score forbidden blocks a pass", () => {
  const s = score(data(Array.from({ length: 100 }, (_, i) => part(i, i ? "Allowed" : "Not allowed"))));
  assert.equal(s.rate, 99); assert.equal(s.passed, false); assert.equal(s.badgeLevel, null);
});
test("Score unread source blocks a badge", () => temporary(async root => {
  writeFileSync(join(root, "bad.ts"), Buffer.from([255]));
  const d = await inspectLicence(root, "yes");
  assert.ok(d.notRead.some(n => n.path === "bad.ts"));
  assert.equal(d.score?.complete, false); assert.equal(d.score?.badgeLevel, null);
}));
test("Score own root is outside total", async () => {
  const root = { ...part(1, "Unclear"), kind: "root" as const };
  const d = data([root, part(2)]);
  assert.equal(score(d).total, 1); assert.equal(score(d).rate, 100);
});
test("Score development GPL is outside total", () => {
  const dev = { ...part(1, "Not allowed"), dev: true, licenceId: "GPL-3.0" };
  const s = score(data([part(2), dev]));
  assert.equal(s.total, 1); assert.equal(s.badgeLevel, 3); assert.equal(s.openPoints, 0);
});
test("Score changed rules prevent settlement", () => temporary(async root => {
  const old = data([part(1, "Unclear")]); old.rulesVersion = "3";
  const file = join(root, "licence.json"); writeFileSync(file, JSON.stringify(old));
  const now = data([part(1)]); applyBaseline(now, readBaseline(file));
  assert.equal(now.score?.settled, null);
  assert.ok(scoreLines(now).some(l => l.includes("rules, the purpose or the own-code answer changed")));
}));
test("Score repeats, order, products and restart", () => temporary(async root => {
  const d = data([part(1, "Unclear"), part(2, "Not allowed"), part(3)]);
  const first = score(d);
  assert.equal(JSON.stringify(first), JSON.stringify(score(d)));
  assert.equal(JSON.stringify(first), JSON.stringify(score({ ...d, parts: [...d.parts].reverse() })));
  assert.equal(first.openPoints, first.open.reduce((n, r) => n + r.count * r.value, 0));
  const file = join(root, "input.json"); writeFileSync(file, JSON.stringify(d));
  const script = 'import {readFileSync} from "node:fs"; import {scoreLicence} from "./dist/collectors/licence-score.js"; import {scoreRules} from "./dist/collectors/licence.js"; const d=JSON.parse(readFileSync(process.argv[1],"utf8")); process.stdout.write(JSON.stringify(scoreLicence(d,d.baseline,scoreRules)));';
  const run = () => execFileSync(process.execPath, ["--input-type=module", "-e", script, file], { encoding: "utf8" });
  assert.equal(run(), JSON.stringify(first)); assert.equal(run(), JSON.stringify(first));
}));
test("Score settles only judged clear and certain gone parts", () => temporary(async root => {
  const old = data([part(1, "Unclear"), part(2, "Unclear"), part(3, "Unclear"), part(4, "Unclear")]);
  const file = join(root, "old.json"); writeFileSync(file, JSON.stringify(old));
  const now = data([part(1), { ...part(4, "Unclear"), dev: true }]);
  now.notRead.push({ name: "part-3", path: "node_modules/part-3", reason: "file could not be opened" });
  applyBaseline(now, readBaseline(file));
  assert.equal(now.score?.settledPoints, 6);
  const restored = JSON.parse(JSON.stringify(now)) as Licence;
  assert.equal(JSON.stringify(score(restored)), JSON.stringify(now.score));
  const saved = join(root, "current.json"); writeFileSync(saved, JSON.stringify(now));
  const script = 'import {readFileSync} from "node:fs"; import {scoreLicence} from "./dist/collectors/licence-score.js"; import {scoreRules} from "./dist/collectors/licence.js"; const d=JSON.parse(readFileSync(process.argv[1],"utf8")); process.stdout.write(JSON.stringify(scoreLicence(d,d.baseline,scoreRules)));';
  assert.equal(execFileSync(process.execPath, ["--input-type=module", "-e", script, saved], { encoding: "utf8" }), JSON.stringify(now.score));
  assert.equal(now.baseline?.unsure.length, 1);
  const copy = join(root, "copy.json"); writeFileSync(copy, readFileSync(file));
  const again = data([part(1), { ...part(4, "Unclear"), dev: true }]); again.notRead = now.notRead;
  applyBaseline(again, readBaseline(copy));
  assert.equal(JSON.stringify(now), JSON.stringify(again));
}));
test("Score excludes a gone concern that returns under a new fingerprint", () => temporary(async root => {
  const old = data([part(1, "Unclear")]); const file = join(root, "old.json");
  writeFileSync(file, JSON.stringify(old));
  const moved = { ...part(2, "Unclear"), name: old.parts[0]!.name };
  const now = data([moved]); applyBaseline(now, readBaseline(file));
  assert.equal(now.score?.settledPoints, 0);
}));
test("Summary depths, wording and command options", () => temporary(async root => {
  mkdirSync(join(root, "node_modules"), { recursive: true });
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "test", license: "MIT" }));
  const d = await inspectLicence(root, "no");
  for (const depth of depths) {
    const text = licenceSummary(d, depth);
    assert.ok(text.startsWith("Licence summary, " + depth + "."));
    for (const sentence of text.split(/[.!?](?:\s|$)/)) assert.ok(sentence.trim().split(/\s+/).length <= 25, sentence);
    const cli = spawnSync(process.execPath, ["dist/cli.js", "licence", "--repo", root, "--own-code", "no", "--summary", depth], { encoding: "utf8" });
    assert.equal(cli.status, 0); assert.equal(cli.stdout, text + "\n");
  }
  const bad = spawnSync(process.execPath, ["dist/cli.js", "licence", "--repo", root, "--summary", "beginner", "--json"], { encoding: "utf8" });
  assert.equal(bad.status, 2);

  const project = join(root, "open-parts");
  const dependency = join(project, "node_modules", "@scope", "thing");
  mkdirSync(dependency, { recursive: true });
  mkdirSync(join(project, "widget"), { recursive: true });
  writeFileSync(join(project, "package.json"), JSON.stringify({
    name: "root", license: "Elastic-2.0", dependencies: { "@scope/thing": "1.2.3" }
  }));
  writeFileSync(join(project, "package-lock.json"), JSON.stringify({
    packages: { "node_modules/@scope/thing": { version: "1.2.3", license: "Elastic-2.0" } }
  }));
  writeFileSync(join(dependency, "package.json"), JSON.stringify({ name: "@scope/thing", license: "Elastic-2.0" }));
  writeFileSync(join(project, "widget", "package.json"), JSON.stringify({ name: "widget", license: "Elastic-2.0" }));
  const open = await inspectLicence(project, "no");
  assert.equal(open.answer, "Not allowed");
  for (const depth of depths) {
    const lines = licenceSummary(open, depth).split("\n");
    assert.ok(lines.includes("This project."));
    assert.ok(lines.includes("widget notice."));
    assert.ok(lines.includes("@scope/thing, version 1.2.3."));
    assert.ok(!lines.includes(".."));
    assert.ok(!lines.includes("widget."));
    assert.ok(!lines.includes("node_modules/@scope/thing, version 1.2.3."));
  }
}));
test("Summary worked case matches the design for own code yes", async () => {
  const d = await inspectLicence(".", "yes");
  assert.equal(d.parts.filter(part => !part.dev).length, 102);
  assert.ok(d.parts.filter(part => part.dev).length >= 4);
  assert.equal(d.answer, "Unclear");
  assert.equal(d.decidedBy?.file, "docs/LICENCE-BUILD-PROOF.md");
  assert.equal(d.parts.find(p => p.file === "docs/LICENCE-BUILD-PROOF.md")?.answer, "Unclear");
  assert.equal(d.parts.find(p => p.name === "fast-uri")?.answer, "Unclear");
  for (const depth of depths) {
    const summary = licenceSummary(d, depth);
    assert.match(summary, /The answer is Unclear\./);
    assert.match(summary, /The tool judged 101 parts\./);
    assert.match(summary, /2 parts are open\./);
    assert.match(summary, /Next step: read docs\/LICENCE-BUILD-PROOF\.md/);
    assert.match(summary, /fast-uri/);
  }
});
