import { readFile } from "../node-file-layer.js";
import { isAbsolute, relative, resolve } from "../node-file-layer.js";

export type IntentClass = "STATIC" | "TEST" | "METRIC" | "UNCHECKABLE";
export type IntentVerdict = "PASS" | "FAIL" | "INDETERMINATE";
export type IntentRecord = { id: string; sourceFile: string; sourceLine: number; text: string; class: IntentClass; verdict: IntentVerdict; evidence: string };

export type ExcludedLine = { file: string; line: number; reason: string };
export type MarkerNote = ExcludedLine & { kind: "ignored" | "open" };
export type IntentParsing = { excludedLines: ExcludedLine[]; markerNotes: MarkerNote[]; errors: string[] };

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

export async function parseIntentFiles(repo: string, names: string[], parsing: IntentParsing = {
  excludedLines: [], markerNotes: [], errors: []
}): Promise<IntentRecord[]> {
  const records: IntentRecord[] = [];
  const seen = new Set<string>();
  // A statement that starts with its ID defines the ID. Mentions do not own it.
  const definitions = new Map<string, string>();
  for (const input of names) {
    const path = isAbsolute(input) ? input : resolve(repo, input);
    const sourceFile = relative(resolve(repo), path) || path;
    try {
      for (const { text, line } of statementLines(await readFile(path, "utf8"))) {
        const match = text.match(REQUIREMENT_ID);
        if (match?.index === 0 && text.slice(match[0].length).startsWith(":") && !definitions.has(match[0]))
          definitions.set(match[0], sourceFile + ":" + line);
      }
    } catch { /* The read below records the error. */ }
  }
  let nextId = 1;
  for (const input of names) {
    const path = isAbsolute(input) ? input : resolve(repo, input);
    const sourceFile = relative(resolve(repo), path) || path;
    let source: string;
    try {
      source = await readFile(path, "utf8");
    } catch (error) {
      parsing.errors.push(`Cannot read ${sourceFile}: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
    const rawLines = source.split(/\r?\n/);
    const excluded = new Set<number>();
    let opening: { index: number; reason: string } | undefined;
    for (const [index, raw] of rawLines.entries()) {
      const start = raw.trim().match(/^<!-- intent-excluded: (.+?) -->$/);
      if (start && !opening) opening = { index, reason: start[1]! };
      else if (raw.trim() === "<!-- intent-included -->" && opening) {
        for (let i = opening.index + 1; i < index; i++) {
          const bullet = rawLines[i]!.trim().match(/^[-*+]\s+(.*)$/);
          const text = bullet?.[1]?.replace(/\*\*/g, "");
          const id = text?.match(REQUIREMENT_ID);
          if (id?.index === 0) {
            parsing.markerNotes.push({ file: sourceFile, line: i + 1, reason: opening.reason, kind: "ignored" });
          } else {
            excluded.add(i + 1);
            parsing.excludedLines.push({ file: sourceFile, line: i + 1, reason: opening.reason });
          }
        }
        opening = undefined;
      }
    }
    if (opening) parsing.markerNotes.push({ file: sourceFile, line: opening.index + 1, reason: opening.reason, kind: "open" });
    // Assign IDs from the original statements before removing any statement.
    for (const statement of statementLines(source)) {
      const { text } = statement;
      const foundId = text.match(REQUIREMENT_ID)?.[0];
      const owner = foundId ? definitions.get(foundId) : undefined;
      if (owner && owner !== sourceFile + ":" + statement.line) continue;
      const id = foundId ?? `INT-${String(nextId++).padStart(3, "0")}`;
      if (seen.has(id)) continue;
      seen.add(id);
      if (excluded.has(statement.line)) continue;
      const statementText = foundId ? text.replace(new RegExp(`^${foundId}\\s*:?\\s*`), "").trim() : text;
      records.push({ id, sourceFile, sourceLine: statement.line, text: statementText || text, class: classify(text), verdict: "INDETERMINATE", evidence: "Intent checks have not run." });
    }
  }
  return records;
}
