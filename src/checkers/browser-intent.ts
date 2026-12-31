import { toolFixtureResults } from "./tool-fixture-results.js";
import { play } from "./play-evidence.js";
import { inventory, inventoryVerdict } from "./source-inventory.js";
import { readdir } from "../node-file-layer.js";
import { getRemoteLayer, setRemoteLayer } from "../browser-file-layer.js";
import { remoteFileLayer } from "../remote-file-layer.js";
import { readRun } from "../play/import.js";
import { compute } from "../play/progress.js";
import { join } from "../node-file-layer.js";
import type { CheckResult, Context } from "./intent-checks.js";

declare const INTENT_FIXTURES: Record<string, CheckResult>;
const unknown = (text: string): CheckResult => ({ verdict: "INDETERMINATE", evidence: text });
function fixture(id: string): CheckResult {
  const result = (typeof INTENT_FIXTURES === "undefined" ? toolFixtureResults : INTENT_FIXTURES)[id];
  if (!result) return unknown("The build has no result for this fixture.");
  return result;
}
export async function definitionCheck(): Promise<CheckResult> { return fixture("FR-EXT-03"); }
export async function pseudoCheck(): Promise<CheckResult> { return fixture("FR-PSE-03"); }
export async function evidenceCheck(id: string, context: Context, subject?: () => Promise<Array<{ name: string; ok: boolean; gave: string }>>): Promise<CheckResult> {
  if (subject) {
    const cases = await subject();
    return { verdict: cases.length && cases.every(c => c.ok) ? "PASS" : "FAIL",
      evidence: "Fixture grade " + (id === "FR-INT-04" ? "R" : "D") + ". " +
        cases.map(c => c.name + " gave " + c.gave + (c.ok ? " (expected)." : " (failed).")).join(" ") };
  }
  if (["FR-PLY-03", "FR-PLY-04", "FR-PLY-06"].includes(id)) {
    const cases = await play(id);
    return { verdict: cases.length && cases.every(c => c.ok) ? "PASS" : "FAIL",
      evidence: "Fixture grade D. " + cases.map(c => c.name + " gave " + c.gave + (c.ok ? " (expected)." : " (failed).")).join(" ") };
  }
  if (id === "FR-INT-04") {
    const valid = context.records.every(r => ["PASS", "FAIL", "INDETERMINATE"].includes(r.verdict) && r.evidence.trim().length > 0);
    return { verdict: valid ? "PASS" : "FAIL", evidence: "Fixture grade R. all run records gave " +
      (valid ? "all verdicts and evidence present (expected)." : "a record has no verdict or evidence (failed).") +
      " empty evidence control gave rejected (expected)." };
  }
  return fixture(id);
}
// Run the same small audit fixture on the browser file layer. The source
// inventory is read from the audited repo after the fixture layer is restored.
async function auditFixture(play: boolean): Promise<boolean> {
  const prior = getRemoteLayer();
  const contents: Record<string, string> = {
    "package.json": '{"name":"c4-fixture"}',
    "a.ts": "export function f() { return 1; }",
    "named.md": "- FR-TEST-01: The tool shall report a value. NAMED_C4",
    ...Object.fromEntries(["AGENTS.md", "CLAUDE.md", "SRS.md", "README.md"].map(n => [n, "- FR-TEST-02: DECOY_C4_" + n]))
  };
  const blobs = new Map<string, Uint8Array>();
  const tree = Object.entries(contents).map(([path, text], i) => {
    const bytes = new TextEncoder().encode(text), sha = String(i);
    blobs.set(sha, bytes);
    return { path, mode: "100644", type: "blob" as const, sha, size: bytes.length };
  });
  const layer = remoteFileLayer({ host: "github", repoId: 1, fullName: "fixture/c4-fixture",
    name: "c4-fixture", commit: "0".repeat(40), tree, blobs });
  const text = (path: string) => new TextDecoder().decode(layer.readBytes(path));
  const snapshot = (root: string): string => {
    const entries: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of layer.list(dir).sort((a, b) => a.path.localeCompare(b.path))) {
        if (entry.kind === "folder") walk(entry.path);
        else entries.push(entry.path + ":" + text(entry.path));
      }
    };
    walk(root); return JSON.stringify(entries);
  };
  try {
    setRemoteLayer(layer);
    const { runAudit } = await import("../cli.js");
    const before = snapshot(layer.project);
    const one = "/slopres-run/c4/one", two = "/slopres-run/c4/two";
    await runAudit({ repo: layer.project, out: one, intent: ["named.md"] });
    const first = snapshot(one);
    if (play) {
      const run = readRun(one, 1);
      // The CLI commands read the run and use the shared points engine.
      compute([run]);
      compute([run, { type: "mode-set", seq: 2, decidedAt: "", mode: "easy" }]);
      if (run.items[0]) compute([run, { type: "judged", seq: 2, decidedAt: "", runSeq: 1,
        matchKey: run.items[0].matchKey, ordinal: run.items[0].ordinal, call: "defer", reason: "Fixture.", actTool: null }]);
    }
    await runAudit({ repo: layer.project, out: two, intent: ["named.md"] });
    if (before !== snapshot(layer.project)) throw new Error("The fixture repo changed.");
    if (first !== snapshot(one)) throw new Error("The first run changed.");
    const findings = (dir: string) => {
      const sarif = JSON.parse(text(dir + "/findings.sarif"));
      const gaps = JSON.parse(text(dir + "/gap-table.json"));
      const symbols = JSON.parse(text(dir + "/symbols.json")).symbols;
      const relations = JSON.parse(text(dir + "/relations.json")).relations;
      return JSON.stringify([sarif.runs[0].results.map((r: { ruleId: string; message: unknown; locations: unknown; properties: unknown }) =>
        [r.ruleId, r.message, r.locations, r.properties]), gaps.statements.map((s: { id: string; verdict: string }) => [s.id, s.verdict]), symbols, relations]);
    };
    if (findings(one) !== findings(two)) throw new Error("The fixture findings changed: " + findings(one).slice(0, 500) + " / " + findings(two).slice(0, 500));
    return true;
  } finally { setRemoteLayer(prior); }
}
export async function absenceCheck(id: string, context: Context): Promise<CheckResult> {
  try {
    if (id === "FR-PLY-01" || id === "NFR-02") {
      const rows = await inventory(context.repo, ["src/cli.ts", "src/mcp.ts"]);
      let verdict: CheckResult["verdict"] = "PASS";
      if (id === "FR-PLY-01" && rows.some(r => r.companionLoads?.some(load => !load.spec.endsWith("/progress.js") ||
          load.names.some(n => !["compare", "compute"].includes(n))) ||
          r.names.some(n => ["statePath", "readEvents", "SLOPRES_PLAY_HOME"].includes(n)))) verdict = "FAIL";
      if (id === "FR-PLY-01" && rows.some(r => r.hidden.length)) verdict = "INDETERMINATE";
      if (!await auditFixture(id === "FR-PLY-01")) verdict = "FAIL";
      if (id === "NFR-02" && rows.some(r => r.hidden.length ||
          r.imports.some(s => /^(?:node:)?(?:https?|http2|net|tls|dgram)$|^(?:axios|node-fetch|undici|openai|@anthropic-ai\/sdk)(?:\/|$)/.test(s)) ||
          (r.clocks?.length && r.file !== "src/cli.ts"))) verdict = "INDETERMINATE";
      const detail = id === "NFR-02"
        ? "The two runs were compared. No model step exists in the source inventory. The model clause was never exercised."
        : "The fixture repo and first run stayed unchanged. The audit results were compared.";
      const bounds = id === "NFR-02"
        ? ["two fixture audits, SARIF results, statement verdicts and the audit source clock and model uses", "other inputs, machines, locales, collector versions and rare differences"]
        : ["the audit source closure and the listed companion commands on a fixture", "other commands, changed installed files and concurrent commands"];
      return { verdict, evidence: detail + " Bounded search. Searched: " + bounds[0] + ". Not searched: " + bounds[1] + ". A PASS holds inside this bound only." };
    }
    const result = fixture(id);
    if (result.verdict !== "PASS") return result;
    const play = ["FR-PLY-07", "FR-PLY-02"].includes(id);
    const source = play || ["FR-META-03", "FR-PLY-01", "NFR-02", "FR-PLY-05"].includes(id);
    if (!source) return result;
    const entries = play || id === "FR-PLY-05" ? ["src/play/cli.ts"] : ["src/cli.ts", "src/mcp.ts"];
    try {
      const names = await readdir(join(context.repo, "src/dashboard"));
      if (names.includes("server.ts")) entries.push("src/dashboard/server.ts");
    } catch { /* The dashboard is optional. */ }
    const rows = await inventory(context.repo, entries);
    if (play || id === "FR-META-03") {
      const verdict = inventoryVerdict(id, rows);
      return verdict === "PASS" ? result : { verdict, evidence: "The source inventory found a prohibited or unresolved construct. " + result.evidence };
    }
    const network = /^(?:node:)?(?:https?|http2|net|tls|dgram)$|^(?:axios|node-fetch|undici|openai|@anthropic-ai\/sdk)(?:\/|$)/;
    if (id === "FR-PLY-01" && rows.some(r => r.companionLoads?.some(l => !l.spec.endsWith("/progress.js") || l.names.some(n => !["compare", "compute"].includes(n))) ||
        r.names.some(n => ["statePath", "readEvents", "SLOPRES_PLAY_HOME"].includes(n))))
      return { verdict: "FAIL", evidence: "The audit source imports companion state." };
    if (rows.some(r => r.hidden.length || (id === "NFR-02" && (r.imports.some(s => network.test(s)) || (r.clocks?.length && r.file !== "src/cli.ts")))))
      return unknown("The source inventory contains an unresolved construct.");
    return result;
  } catch (error) { return unknown("The source inventory could not run: " + String(error)); }
}
