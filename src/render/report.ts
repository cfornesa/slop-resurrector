import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { IntentRecord } from "../intent/registry.js";
import type { PseudocodeFunction } from "./pseudocode.js";

type Finding = { ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> };
type SourceQuote = { file: string; line: number | null; text: string | null; reason?: string };
type ReportData = { repoName: string; runDate: string; filesRead: string[]; intentFiles: string[]; verdictCounts: { PASS: number; FAIL: number; INDETERMINATE: number }; collectors: Array<{ name: string; status: string; errors?: string[] }>; parsedFiles: number; failedFiles: number };

const esc = (value: unknown): string => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
const verdictClass = (value: string): string => value === "PASS" ? "pass" : value === "FAIL" ? "fail" : "indeterminate";

export async function writeReport(output: string, data: ReportData, intents: IntentRecord[], findings: Finding[], pseudocode: PseudocodeFunction[]): Promise<void> {
  const quality = findings.filter((finding) => finding.properties.class === "QUALITY");
  const bugs = findings.filter((finding) => finding.properties.class === "POTENTIAL BUG");
  const gapRows = intents.length ? intents.map((item) => {
    const result = findings.find((finding) => finding.properties.intentId === item.id);
    const quotes = Array.isArray(result?.properties.sourceLine) ? result.properties.sourceLine as SourceQuote[] : [];
    const source = quotes.map((quote) => quote.text !== null
      ? `<p><span class="anchor">${esc(quote.file)}:${quote.line}</span> <q>${esc(quote.text)}</q></p>`
      : `<p><span class="anchor">${esc(quote.file)}${quote.line === null ? "" : `:${quote.line}`}</span> Source line unavailable: ${esc(quote.reason ?? "No reason was recorded.")}</p>`).join("");
    return `<tr><td>${esc(item.id)}</td><td>${esc(item.text)}</td><td>${esc(item.class)}</td><td class="${verdictClass(item.verdict)}">${esc(item.verdict)}</td><td><strong>Evidence:</strong> ${esc(item.evidence)}<br><strong>Source line:</strong>${source}</td></tr>`;
  }).join("") : "<tr><td colspan=\"5\">No intent file was given.</td></tr>";
  const findingRows = (items: Finding[]): string => items.map((item) => {
    const anchors = item.locations.map((loc) => `${loc.physicalLocation.artifactLocation.uri}:${loc.physicalLocation.region.startLine}`).join(", ");
    const evidence = item.properties.evidence ?? item.message.text;
    const quotes = Array.isArray(item.properties.sourceLine) ? item.properties.sourceLine as SourceQuote[] : [];
    const source = quotes.map((quote) => quote.text !== null
      ? `<li><span class="anchor">${esc(quote.file)}:${quote.line}</span> <q>${esc(quote.text)}</q></li>`
      : `<li><span class="anchor">${esc(quote.file)}${quote.line === null ? "" : `:${quote.line}`}</span> Source line unavailable: ${esc(quote.reason ?? "No reason was recorded.")}</li>`).join("");
    return `<li><strong>${esc(item.ruleId)}</strong> — ${esc(item.message.text)} <span class="anchor">${esc(anchors)}</span><p><strong>Evidence:</strong> ${esc(evidence)}</p><p><strong>Source line:</strong></p><ul>${source || "<li>Source line unavailable: no source anchor was recorded.</li>"}</ul></li>`;
  }).join("");
  const pseudocodeSections = pseudocode.map((fn) => `<article><h3>${esc(fn.name)}</h3><p>${esc(fn.file)}:${fn.startLine}-${fn.endLine}</p><ol>${fn.lines.map((line) => `<!-- anchor: ${esc(line.anchor)} --><li>${esc(line.text)} <span class="anchor">${esc(line.file)}:${line.line}</span></li>`).join("")}</ol></article>`).join("");
  const collectorRows = data.collectors.map((item) => `<li>${esc(item.name)}: ${esc(item.status)}${item.errors?.length ? ` — ${esc(item.errors.join(" "))}` : ""}</li>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Slop Resurrector report</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#20242a}h1,h2{line-height:1.2}table{border-collapse:collapse;width:100%;margin:1rem 0}th,td{border:1px solid #c8cdd3;padding:.5rem;text-align:left;vertical-align:top}.summary{background:#f2f5f8;padding:1rem;border-radius:.5rem}.counts{display:flex;gap:1rem;flex-wrap:wrap}.pass{color:#176b36}.fail{color:#a20d1a}.indeterminate{color:#795900}.anchor{color:#43546a;font-family:ui-monospace,monospace;font-size:.9em}li{margin:.6rem 0}pre{white-space:pre-wrap}</style></head><body>
<header class="summary"><h1>${esc(data.repoName)} audit</h1><p>Run date: ${esc(data.runDate)}</p><p>Files read: ${data.filesRead.length}. Intent files: ${esc(data.intentFiles.join(", ") || "None.")}</p>
<div class="counts"><span>PASS: ${data.verdictCounts.PASS}</span><span>FAIL: ${data.verdictCounts.FAIL}</span><span>INDETERMINATE: ${data.verdictCounts.INDETERMINATE}</span></div>
<h2>Coverage</h2><p>Files in scope: ${data.filesRead.length}. Files parsed: ${data.parsedFiles}. Files failed: ${data.failedFiles}.</p><p>INDETERMINATE counts as uncovered. It does not count as passed.</p><ul>${collectorRows}</ul></header>
<main><section id="gap-table"><h2>Gap table</h2><table><thead><tr><th>ID</th><th>Intent statement</th><th>Class</th><th>Verdict</th><th>Evidence</th></tr></thead><tbody>${gapRows}</tbody></table></section>
<section id="quality-findings"><h2>Quality findings</h2><ul>${findingRows(quality) || "<li>No quality findings.</li>"}</ul></section>
<section id="potential-bug-findings"><h2>Potential bug findings</h2><ul>${findingRows(bugs) || "<li>No potential bug findings.</li>"}</ul></section>
<section id="pseudocode"><h2>Pseudocode</h2>${pseudocodeSections || "<p>No functions were extracted.</p>"}</section></main></body></html>`;
  await writeFile(join(output, "report.html"), html);
}
