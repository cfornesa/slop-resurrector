import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

export type IntentClass = "STATIC" | "TEST" | "METRIC" | "UNCHECKABLE";
export type IntentVerdict = "PASS" | "FAIL" | "INDETERMINATE";
export type IntentRecord = { id: string; sourceFile: string; sourceLine: number; text: string; class: IntentClass; verdict: IntentVerdict; evidence: string };

const REQUIREMENT_ID = /\b(?:FR-[A-Z]{2,5}-\d{2}|(?:NFR|ACC|KILL)-\d{2})\b/;

function statementLines(markdown: string): Array<{ text: string; line: number }> {
  const lines: Array<{ text: string; line: number }> = [];
  let inCode = false;
  for (const [index, raw] of markdown.split(/\r?\n/).entries()) {
    const trimmed = raw.trim();
    if (/^```/.test(trimmed)) { inCode = !inCode; continue; }
    if (inCode || !trimmed || /^#{1,6}\s/.test(trimmed) || /^\|?\s*:?-{3,}/.test(trimmed) || /^<!--/.test(trimmed)) continue;
    const line = trimmed.replace(/^[-*+]\s+/, "").replace(/^\d+[.)]\s+/, "").replace(/\*\*/g, "").trim();
    if (line) lines.push({ text: line, line: index + 1 });
  }
  return lines;
}

function classify(text: string): IntentClass {
  const claim = text.split("Example form:")[0]!;
  if (/\b(?:at least|under|within)\s+\d|\d+(?:\.\d+)?\s*(?:%|seconds?\b|ms\b|minutes?\b)/i.test(claim)) return "METRIC";
  if (/\b(?:acceptance test|test run|last run|fixture|tests shall pass)\b/i.test(claim)) return "TEST";
  if (/^one local companion command that reads run folders/i.test(claim)) return "STATIC";
  if (/\b(shall|must|never|only|no network|no model|CLI|tool shall)\b/i.test(text)) return "STATIC";
  return "UNCHECKABLE";
}

export async function parseIntentFiles(repo: string, names: string[]): Promise<IntentRecord[]> {
  const records: IntentRecord[] = [];
  const seen = new Set<string>();
  let nextId = 1;
  for (const input of names) {
    const path = isAbsolute(input) ? input : resolve(repo, input);
    const source = await readFile(path, "utf8");
    for (const statement of statementLines(source)) {
      const { text } = statement;
      const foundId = text.match(REQUIREMENT_ID)?.[0];
      const id = foundId ?? `INT-${String(nextId++).padStart(3, "0")}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const statementText = foundId ? text.replace(new RegExp(`^${foundId}\\s*:?\\s*`), "").trim() : text;
      const sourceFile = relative(resolve(repo), path) || path;
      records.push({ id, sourceFile, sourceLine: statement.line, text: statementText || text, class: classify(text), verdict: "INDETERMINATE", evidence: "Intent checks have not run." });
    }
  }
  return records;
}
