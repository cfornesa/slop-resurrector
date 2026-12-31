import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseIntentFiles, type IntentRecord } from "../intent/registry.js";
import { runRegisteredCheck } from "./intent-checks.js";
import { evaluateIntent } from "./intent.js";

const record = (id: string, cls: IntentRecord["class"] = "STATIC"): IntentRecord => ({
  id, class: cls, sourceFile: "SRS.md", sourceLine: 1, text: "A statement.",
  verdict: "INDETERMINATE", evidence: ""
});
test("F2 a fixture check does not require the tool folder", async () => {
  const rows = await parseIntentFiles(process.cwd(), ["SRS.md"]);
  const row = rows.find(r => r.id === "FR-PSE-03")!;
  const checked = await runRegisteredCheck({ repo: join(process.cwd(), "runs", "other"), output: ".", records: rows, findings: [] }, row, true, "source");
  assert.equal(checked?.verdict, "PASS");
});
test("F5 a mention cannot own an ID defined in SRS", async () => {
  const root = await mkdtemp(join(tmpdir(), "intent-owner-"));
  try {
    await writeFile(join(root, "DESIGN.md"), "The design cites FR-INT-05.");
    await writeFile(join(root, "SRS.md"), "- FR-INT-05: The tool shall state the reason.");
    const rows = await parseIntentFiles(root, ["DESIGN.md", "SRS.md"]);
    assert.equal(rows.find(r => r.id === "FR-INT-05")?.sourceFile, "SRS.md");
  } finally { await rm(root, { recursive: true, force: true }); }
});
test("F7 an intent verdict produces one finding across both phases", async () => {
  const target = record("FR-INT-05"), other = record("INT-001", "UNCHECKABLE");
  other.verdict = "PASS";
  const rows = [target, other];
  const a = await evaluateIntent(process.cwd(), ".", [], rows, [], []);
  other.verdict = "PASS";
  const b = await evaluateIntent(process.cwd(), ".", [], rows, [], [], "output");
  assert.equal([...a.results, ...b.results].filter(r => r.properties.intentId === "FR-INT-05").length, 1);
});
test("F8 an uncheckable statement cannot receive a PASS from an ID check", async () => {
  const rows = [record("FR-INT-02", "UNCHECKABLE")];
  const result = await evaluateIntent(process.cwd(), ".", [], rows, [], []);
  assert.equal(result.records[0]?.verdict, "INDETERMINATE");
});
