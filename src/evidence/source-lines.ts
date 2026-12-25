import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

type Location = { physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } };
type Finding = { ruleId: string; message: { text: string }; locations: Location[]; properties: Record<string, unknown> };
export type SourceLineQuote = { file: string; line: number | null; text: string | null; cut?: boolean; reason?: string };

function quoteLine(file: string, line: number, text: string): SourceLineQuote {
  const chars = [...text];
  if (chars.length <= 200) return { file, line, text };
  return { file, line, text: `${chars.slice(0, 200).join("")}[cut]`, cut: true };
}

export async function attachSourceLines(repo: string, findings: Finding[]): Promise<void> {
  const root = resolve(repo);
  const cache = new Map<string, string[]>();
  for (const finding of findings) {
    if (finding.properties.sourceLine !== undefined) continue;
    if (finding.ruleId === "QUAL-DUPLICATES" && finding.properties.verdict === "INDETERMINATE") {
      finding.properties.sourceLine = finding.locations.map((item) => ({
        file: item.physicalLocation.artifactLocation.uri,
        line: item.physicalLocation.region.startLine,
        text: null,
        reason: "jscpd did not produce a duplicate result. The anchor marks the run input, not a duplicate source line."
      }));
      continue;
    }
    if (!finding.locations.length) {
      finding.properties.sourceLine = [{ file: "", line: null, text: null, reason: "This finding has no resolved source location." } satisfies SourceLineQuote];
      continue;
    }
    const quotes: SourceLineQuote[] = [];
    for (const item of finding.locations) {
      const file = item.physicalLocation.artifactLocation.uri;
      const line = item.physicalLocation.region.startLine;
      const path = isAbsolute(file) ? resolve(file) : resolve(root, decodeURIComponent(file));
      const fromRoot = relative(root, path);
      if (fromRoot === ".." || fromRoot.startsWith(`..${sep}`) || isAbsolute(fromRoot)) {
        quotes.push({ file, line, text: null, reason: "The source anchor is outside the audited repository." });
        continue;
      }
      let lines = cache.get(path);
      if (!lines) {
        try { lines = (await readFile(path, "utf8")).split(/\r?\n/); cache.set(path, lines); }
        catch {
          quotes.push({ file, line, text: null, reason: "The anchored source file is not available in the run input." });
          continue;
        }
      }
      const source = lines[line - 1];
      if (source === undefined || source.length === 0) {
        quotes.push({ file, line, text: null, reason: source === undefined ? "The anchored line is not present in the source file." : "The anchored source line is blank." });
        continue;
      }
      if (quotes.length === 0) finding.properties.sourceContext = createHash("sha256")
        .update(JSON.stringify(lines.slice(Math.max(0, line - 3), line + 2))).digest("hex");
      quotes.push(quoteLine(file, line, source));
    }
    finding.properties.sourceLine = quotes;
  }
}
