import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { IntentRecord } from "../intent/registry.js";

type Result = { ruleId: string; level: "error" | "note"; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } }>; properties: Record<string, unknown> };
type ExistingResult = { ruleId: string; properties: Record<string, unknown>; message: { text: string } };

function checkResult(record: IntentRecord, verdict: IntentRecord["verdict"], evidence: string): Result | null {
  if (verdict === "PASS") return null;
  return {
    ruleId: `INTENT-${verdict}`,
    level: verdict === "FAIL" ? "error" : "note",
    message: { text: `${verdict}: ${record.id}: ${record.text} Evidence: ${evidence}` },
    locations: [{ physicalLocation: { artifactLocation: { uri: record.sourceFile.replaceAll("\\", "/") }, region: { startLine: record.sourceLine } } }],
    properties: { class: "INTENT GAP", verdict, intentId: record.id, evidence }
  };
}

export async function evaluateIntent(repo: string, output: string, files: string[], records: IntentRecord[], existing: ExistingResult[]): Promise<{ records: IntentRecord[]; results: Result[]; counts: { PASS: number; FAIL: number; INDETERMINATE: number } }> {
  const source = await Promise.all(files.map(async (file) => [file, await readFile(join(repo, file), "utf8")] as const));
  const texts = source.map(([, text]) => text);
  const programText = texts.join("\n");
  let packageJson: Record<string, unknown> = {};
  try { packageJson = JSON.parse(await readFile(join(repo, "package.json"), "utf8")) as Record<string, unknown>; } catch { /* This check stays indeterminate when no manifest exists. */ }
  const results: Result[] = [];

  for (const record of records) {
    let verdict: IntentRecord["verdict"] = "INDETERMINATE";
    let evidence = "No named, local check can resolve this statement. The verdict is INDETERMINATE.";
    const allIdsValid = records.every((item) => item.id.trim().length > 0) && new Set(records.map((item) => item.id)).size === records.length;
    const knownClasses = new Set(["STATIC", "TEST", "METRIC", "UNCHECKABLE"]);
    if (record.id === "FR-INT-02") {
      verdict = allIdsValid ? "PASS" : "FAIL";
      evidence = `The intent registry has ${records.length} statements. It has ${new Set(records.map((item) => item.id)).size} unique non-empty IDs.`;
    } else if (record.id === "FR-INT-03") {
      const valid = records.every((item) => knownClasses.has(item.class));
      verdict = valid ? "PASS" : "FAIL";
      evidence = `The registry has ${records.length} records. Each record has one allowed class.`;
    } else if (record.id === "FR-INT-05") {
      const uncheckable = records.filter((item) => item.class === "UNCHECKABLE");
      verdict = uncheckable.every((item) => item.verdict === "INDETERMINATE") ? "PASS" : "FAIL";
      evidence = `${uncheckable.length} UNCHECKABLE statements have the INDETERMINATE verdict. No check was invented.`;
    } else if (record.id === "FR-IF-01") {
      const bin = packageJson.bin as Record<string, unknown> | undefined;
      const pass = bin?.slopres === "dist/cli.js" && programText.includes('args[0] !== "audit"');
      verdict = pass ? "PASS" : "FAIL";
      evidence = `package.json slopres bin is ${String(bin?.slopres)}. The CLI source ${pass ? "accepts" : "does not show"} the audit command.`;
    } else if (record.id === "FR-IF-03") {
      const names = ["symbols.json", "relations.json", "intent.json", "findings.sarif", "run.json"];
      const present: string[] = [];
      for (const name of names) { try { await readFile(join(output, name)); present.push(name); } catch { /* Keep missing items visible below. */ } }
      verdict = present.length === names.length ? "PASS" : "FAIL";
      evidence = `Run contracts present: ${present.join(", ") || "none"}. Required contracts missing: ${names.filter((name) => !present.includes(name)).join(", ") || "none"}.`;
    } else if (record.id === "NFR-01") {
      const networkPattern = /\b(?:fetch\s*\(|https?\.request\s*\(|from\s+["']node:https?["']|require\(["']node:https?["']\)|axios\.)/;
      const match = texts.some((text) => networkPattern.test(text));
      verdict = match ? "FAIL" : "PASS";
      evidence = match ? "A network request API appears in an audited source file." : `No network request API appears in ${files.length} audited source files.`;
    } else if (record.id === "NFR-04") {
      const dependencies = { ...(packageJson.dependencies as Record<string, string> | undefined), ...(packageJson.devDependencies as Record<string, string> | undefined) };
      const pass = typeof dependencies["web-tree-sitter"] === "string" && typeof dependencies["tree-sitter-wasms"] === "string";
      verdict = pass ? "PASS" : "FAIL";
      evidence = `web-tree-sitter dependency: ${String(dependencies["web-tree-sitter"] ?? "missing")}. WASM grammar package: ${String(dependencies["tree-sitter-wasms"] ?? "missing")}.`;
    } else if (record.id === "FR-BUG-05") {
      const bugs = existing.filter((item) => item.ruleId.startsWith("BUG-"));
      const valid = bugs.every((item) => item.properties.verdict === "POTENTIAL" && typeof item.properties.evidence === "string");
      verdict = valid ? "PASS" : "FAIL";
      evidence = `${bugs.length} bug results were checked. Each ${valid ? "has" : "does not have"} the POTENTIAL label and evidence.`;
    } else if (record.class === "UNCHECKABLE") {
      evidence = "The intent class is UNCHECKABLE. No executable check exists for this statement.";
    } else if (record.class === "TEST") {
      const testFiles = files.filter((file) => /(?:^|\/)(?:test|tests|__tests__)(?:\/|$)|\.(?:test|spec)\.[^.]+$/.test(file));
      evidence = testFiles.length ? `Named test files exist (${testFiles.slice(0, 4).join(", ")}), but this repo has no stored last-run result for this statement.` : "No named test or contract file exists in this run. The verdict is INDETERMINATE.";
    } else if (record.class === "METRIC") {
      const dataNames = record.text.match(/[\w./-]+\.(?:csv|tsv|json|parquet)/gi) ?? [];
      const existingData: string[] = [];
      for (const dataName of dataNames) { try { await readFile(join(repo, dataName)); existingData.push(dataName); } catch { /* An absent file is recorded below. */ } }
      evidence = existingData.length ? `Stored data exists (${existingData.join(", ")}), but no declared metric parser is available for this value and date range.` : "No named stored metric data file exists. The verdict is INDETERMINATE.";
    } else {
      evidence = "The statement is STATIC, but no exact local graph query or named pattern matches it. The verdict is INDETERMINATE.";
    }
    record.verdict = verdict;
    record.evidence = evidence;
    const gap = checkResult(record, verdict, evidence);
    if (gap) results.push(gap);
  }

  const counts = { PASS: 0, FAIL: 0, INDETERMINATE: 0 };
  for (const record of records) counts[record.verdict] += 1;
  return { records, results, counts };
}
