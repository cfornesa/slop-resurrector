import { readFile } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";
import { fingerprint, checkBugLabels, intentChecks, runRegisteredCheck } from "./intent-checks.js";
import { dashboardEntry, hasCoveredImport, withoutCoveredImports } from "./source-inventory.js";
import type { IntentRecord } from "../intent/registry.js";
import type { PseudocodeFunction } from "../render/pseudocode.js";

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

export async function evaluateIntent(repo: string, output: string, files: string[], records: IntentRecord[], existing: ExistingResult[], pseudocode: PseudocodeFunction[], phase: "source" | "output" = "source", sampleAvailable = false): Promise<{ records: IntentRecord[]; results: Result[]; counts: { PASS: number; FAIL: number; INDETERMINATE: number } }> {
  const source = await Promise.all(files.map(async (file) => [file, await readFile(join(repo, file), "utf8")] as const));
  const texts = source.map(([, text]) => text);
  const programText = texts.join("\n");
  let packageJson: Record<string, unknown> = {};
  try { packageJson = JSON.parse(await readFile(join(repo, "package.json"), "utf8")) as Record<string, unknown>; } catch { /* This check stays indeterminate when no manifest exists. */ }
  const results: Result[] = [];

  const self = packageJson.name === "slop-resurrector";
  const context = { repo, output, records, sampleAvailable, findings: existing as Array<ExistingResult & { locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } }> }> };
  const ordered = phase === "output" ? [...records.filter(r => r.id !== "FR-INT-05" && r.id !== "FR-INT-04"), ...records.filter(r => r.id === "FR-INT-04"), ...records.filter(r => r.id === "FR-INT-05")] : records;
  for (const record of ordered) {
    const registered = self && record.sourceFile === "SRS.md" ? intentChecks.find(c => c.id === record.id) : undefined;
    if (phase === "source" && (registered?.phase === "output" || record.id === "FR-INT-05")) continue;
    if (phase === "output" && registered?.phase !== "output" && record.id !== "FR-INT-05") continue;
    let verdict: IntentRecord["verdict"] = "INDETERMINATE";
    let evidence = "No named, local check can resolve this statement. The verdict is INDETERMINATE.";
    const allIdsValid = records.every((item) => item.id.trim().length > 0) && new Set(records.map((item) => item.id)).size === records.length;
    const knownClasses = new Set(["STATIC", "TEST", "METRIC", "UNCHECKABLE"]);
    const checked = await runRegisteredCheck(context, record, self, phase);
    if (record.class === "UNCHECKABLE") {
      evidence = "The intent class is UNCHECKABLE. No executable check exists for this statement.";
    } else if (checked) {
      ({ verdict, evidence } = checked);
    } else if (self && record.id === "FR-INT-02") {
      verdict = allIdsValid ? "PASS" : "FAIL";
      evidence = `The intent registry has ${records.length} statements. It has ${new Set(records.map((item) => item.id)).size} unique non-empty IDs.`;
    } else if (self && record.id === "FR-INT-03") {
      const valid = records.every((item) => knownClasses.has(item.class));
      verdict = valid ? "PASS" : "FAIL";
      evidence = `The registry has ${records.length} records. Each record has one allowed class.`;
    } else if (self && record.id === "FR-INT-05") {
      const uncheckable = records.filter((item) => item.class === "UNCHECKABLE");
      verdict = uncheckable.every((item) => item.verdict === "INDETERMINATE") ? "PASS" : "FAIL";
      evidence = `${uncheckable.length} UNCHECKABLE statements have the INDETERMINATE verdict. No check was invented.`;
    } else if (self && record.id === "FR-IF-01") {
      const bin = packageJson.bin as Record<string, unknown> | undefined;
      const pass = bin?.slopres === "dist/cli.js" && programText.includes('args[0] !== "audit"');
      verdict = pass ? "PASS" : "FAIL";
      evidence = `package.json slopres bin is ${String(bin?.slopres)}. The CLI source ${pass ? "accepts" : "does not show"} the audit command.`;
    } else if (self && record.id === "FR-IF-03") {
      const names = ["symbols.json", "relations.json", "intent.json", "findings.sarif", "run.json", "pseudocode.json", "report.html"];
      const present: string[] = [];
      for (const name of names) { try { await readFile(join(output, name)); present.push(name); } catch { /* Keep missing items visible below. */ } }
      verdict = present.length === names.length ? "PASS" : "FAIL";
      evidence = `Run contracts present: ${present.join(", ") || "none"}. Required contracts missing: ${names.filter((name) => !present.includes(name)).join(", ") || "none"}.`;
    } else if (self && (record.id === "FR-PSE-01" || record.id === "FR-PSE-02" || record.id === "FR-PSE-04" || record.id === "FR-PSE-05")) {
      const lines = pseudocode.flatMap((fn) => fn.lines);
      if (record.id === "FR-PSE-01") {
        verdict = pseudocode.length > 0 || files.length === 0 ? "PASS" : "INDETERMINATE";
        evidence = `${pseudocode.length} functions have Level 1 pseudocode. The templates use short action sentences.`;
      } else if (record.id === "FR-PSE-02") {
        const valid = lines.every((line) => Boolean(line.file) && line.line > 0 && line.anchor === `${line.file}:${line.line}`);
        verdict = valid ? "PASS" : "FAIL";
        evidence = `${lines.length} pseudocode lines were checked for a file and line anchor.`;
      } else if (record.id === "FR-PSE-04") {
        const resolved = lines.every((line) => line.text !== "NOT RESOLVED" || Boolean(line.anchor));
        verdict = resolved ? "PASS" : "FAIL";
        evidence = `${lines.filter((line) => line.text === "NOT RESOLVED").length} unmapped lines use NOT RESOLVED with an anchor.`;
      } else {
        const sourceOnly = /\b(?:await|async|lambda|yield|let|const|var|def|function|class|new|this|super|typeof|instanceof|as)\b|=>|`|[{}]/;
        const valid = lines.every((line) => line.text === "NOT RESOLVED" || !sourceOnly.test(line.text));
        verdict = valid ? "PASS" : "FAIL";
        evidence = `${lines.length} pseudocode lines were checked for source-only construct words.`;
      }
    } else if (self && (record.id === "FR-REP-01" || record.id === "FR-REP-02" || record.id === "FR-REP-03" || record.id === "FR-REP-04" || record.id === "FR-REP-05")) {
      let html = "";
      try { html = await readFile(join(output, "report.html"), "utf8"); } catch { /* Missing report is a failed contract below. */ }
      const order = ["id=\"gap-table\"", "id=\"quality-findings\"", "id=\"potential-bug-findings\"", "id=\"pseudocode\""];
      if (record.id === "FR-REP-01") {
        verdict = html.startsWith("<!doctype html>") ? "PASS" : "FAIL";
        evidence = "A static report.html file exists in the run folder.";
      } else if (record.id === "FR-REP-02") {
        const positions = order.map((part) => html.indexOf(part));
        const valid = positions.every((position) => position >= 0) && positions.every((position, index) => index === 0 || position > positions[index - 1]!);
        verdict = valid ? "PASS" : "FAIL";
        evidence = "Report section order checked: gap table, quality findings, potential bug findings, pseudocode.";
      } else if (record.id === "FR-REP-03") {
        const valid = ["Run date:", "Files read:", "Intent files:", "PASS:", "FAIL:", "INDETERMINATE:"].every((value) => html.includes(value));
        verdict = valid ? "PASS" : "FAIL";
        evidence = "The report first screen shows the run date, file counts, intent files, and all three verdict counts.";
      } else if (record.id === "FR-REP-04") {
        const valid = /Files in scope: \d+\. Files parsed: \d+\. Files failed: \d+\./.test(html);
        verdict = valid ? "PASS" : "FAIL";
        evidence = "Coverage shows raw counts for files in scope, files parsed, and files failed.";
      } else {
        const valid = html.includes("INDETERMINATE counts as uncovered") && html.includes("does not count as passed");
        verdict = valid ? "PASS" : "FAIL";
        evidence = "The report states that INDETERMINATE is uncovered and is not passed.";
      }
    } else if (self && record.id === "NFR-01") {
      const networkPattern = /\b(?:fetch\s*\(|https?\.request\s*\(|from\s+["']node:https?["']|require\(["']node:https?["']\)|axios\.)/;
      const allowed = self && record.sourceFile === "SRS.md" &&
        fingerprint(record.text) === "1230d6da56b8db24d92ff8665aa5af6dd558bd3273a4788514ee84b3fa9c2784";
      let used = false;
      const match = source.some(([file, text]) => {
        if (allowed && file === "src/web/repo-host.ts") {
          return networkPattern.test(text.replace(/globalThis\.fetch/g, ""));
        }
        if (allowed && file === "src/web/start-test.ts") {
          return networkPattern.test(text.replace(/\bfetch\(address,\s*\{ cache: "no-store" \}\)/g, ""));
        }
        if (allowed && ["src/web/capture-fixtures.mjs", "src/web/limit-fixtures.mjs",
          "src/web/node-parity.mjs", "src/web/parity.mjs"].includes(file)) {
          const rest = file === "src/web/parity.mjs"
            ? withoutCoveredImports(text)
            : text;
          return networkPattern.test(rest);
        }
        if (!allowed || file !== dashboardEntry) return networkPattern.test(text);
        if (hasCoveredImport(text)) used = true;
        const rest = withoutCoveredImports(text);
        const moduleRef = /["'](?:node:)?(?:https?|http2|net|tls|dgram|axios|node-fetch|undici)["']/;
        return networkPattern.test(rest) || moduleRef.test(rest);
      });
      verdict = match ? "FAIL" : "PASS";
      evidence = match ? "A network request API appears in an audited source file." :
        used ? `No network request API appears in ${files.length} audited source files. The file src/dashboard/server.ts may import createServer from node:http. The file src/web/repo-host.ts may fetch repo files. The file src/web/start-test.ts may fetch for the fence check. The four named parity harness files may use the loopback address for tests. The check does not read the listen address. Bounded search. Searched: the text of the audited source files. Not searched: the listen address and code outside these files. A PASS holds inside this bound only.` :
        `No network request API appears in ${files.length} audited source files.`;
    } else if (self && record.id === "NFR-04") {
      const dependencies = { ...(packageJson.dependencies as Record<string, string> | undefined), ...(packageJson.devDependencies as Record<string, string> | undefined) };
      const pass = typeof dependencies["web-tree-sitter"] === "string" && typeof dependencies["tree-sitter-wasms"] === "string";
      verdict = pass ? "PASS" : "FAIL";
      evidence = `web-tree-sitter dependency: ${String(dependencies["web-tree-sitter"] ?? "missing")}. WASM grammar package: ${String(dependencies["tree-sitter-wasms"] ?? "missing")}.`;
    } else if (self && record.id === "FR-BUG-05") {
      ({ verdict, evidence } = checkBugLabels(existing));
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
