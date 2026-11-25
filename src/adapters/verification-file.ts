import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { handcheckExplanation } from "../render/report.js";

type Quote = { file?: string; line?: number | null; text?: string | null; cut?: boolean; reason?: string };
export type VerificationFinding = {
  subjectRepoName: string;
  subjectRepoPath: string;
  findingId: string;
  class: string;
  ruleId: string;
  claim: string;
  anchors: string[];
  sourceLines: Quote[];
};
type RunInfo = { repoName: string; repoPath: string };

const classes = ["QUALITY", "POTENTIAL BUG", "INTENT GAP"] as const;
const safe = (value: string): string => value.replaceAll("\n", " ").replaceAll("\r", " ");

export async function writeVerificationFile(output: string, sample: VerificationFinding[], runFolders: string[]): Promise<void> {
  const runs = await Promise.all(runFolders.map(async (folder) => {
    const run = JSON.parse(await readFile(join(folder, "run.json"), "utf8")) as RunInfo;
    return { folder, repoName: run.repoName, repoPath: run.repoPath };
  }));
  const subjects = [...new Map(runs.map((run) => [run.repoName, run])).values()];
  const subjectLines = subjects.map((run) => `- ${safe(run.repoName)}: ${safe(run.repoPath)}`).join("\n");
  const instructions = [
    "Read the code at each anchor in the repo named in the item.",
    "Mark each item correct or not correct.",
    "Quote the code or fact that decides it.",
    "Change no code.",
    "Write the marks into a copy of the file, leaving the original unchanged.",
    "Repo paths on the machine that made the run:",
    subjectLines,
    "An agent who cannot find that path shall locate the repo by its name or report the item INDETERMINATE."
  ].join("\n\n");
  const blocks = sample.map((item, index) => {
    const source = item.sourceLines.map((quote) => quote.text !== null && quote.text !== undefined
      ? `      - ${safe(quote.file ?? "")}:${quote.line ?? ""}: ${safe(quote.text)}`
      : `      - ${safe(quote.file ?? "")}${quote.line === null || quote.line === undefined ? "" : `:${quote.line}`}: ${safe(quote.reason ?? "No quotable source line was recorded.")}`).join("\n") || "      - No quotable source line was recorded.";
    return [
      `- Item ${index + 1}`,
      `  - Subject repo: ${safe(item.subjectRepoName)}`,
      `  - Repo path: ${safe(item.subjectRepoPath)}`,
      `  - Finding ID: ${safe(item.findingId)}`,
      `  - Class: ${safe(item.class)}`,
      `  - Anchors: ${item.anchors.map(safe).join(", ") || "No source anchor was recorded."}`,
      `  - Claim: ${safe(item.claim)}`,
      "  - Quoted source text:", source,
      "  - Verdict:",
      "  - Evidence:"
    ].join("\n");
  }).join("\n\n");
  await writeFile(join(output, "verification-sample.md"), `${instructions}\n\n## Items\n\n${blocks}\n`);
  const counts = Object.fromEntries(classes.map((kind) => [kind, sample.filter((item) => item.class === kind).length]));
  const draw = [
    "# Verification sample draw record", "",
    `Per-class counts: QUALITY ${counts.QUALITY}; POTENTIAL BUG ${counts["POTENTIAL BUG"]}; INTENT GAP ${counts["INTENT GAP"]}.`,
    `Subjects: ${subjects.map((run) => `${run.repoName} (${run.repoPath})`).join(", ")}.`,
    "Ordering rule: sort subjects by repo name, then findings by finding ID within class. Select findings round-robin across subjects until each class has 10. Keep the selected items in class order: QUALITY, POTENTIAL BUG, INTENT GAP.",
    "No random seed is used."
  ].join("\n");
  await writeFile(join(output, "verification-sample-draw.md"), `${draw}\n`);
}

export function makeVerificationFinding(result: { ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> }, subjectRepoName: string, subjectRepoPath: string): VerificationFinding {
  const usedTerms: string[] = [];
  const layers = handcheckExplanation(result.ruleId, result.message.text, result.properties, usedTerms);
  const className = String(result.properties.class ?? "QUALITY");
  const intentId = result.properties.intentId;
  const claim = className === "INTENT GAP" ? `Requirement ${String(intentId ?? "unknown")}: ${result.message.text}` : layers.join(" ");
  const sourceLines = Array.isArray(result.properties.sourceLine) ? result.properties.sourceLine as Quote[] : [];
  return {
    subjectRepoName,
    subjectRepoPath,
    findingId: String(result.properties.findingId ?? "UNRESOLVED-FINDING-ID"),
    class: className,
    ruleId: result.ruleId,
    claim,
    anchors: result.locations.map((location) => {
      const region = location.physicalLocation.region;
      const span = region.endLine && region.endLine !== region.startLine ? `-${region.endLine}` : "";
      return `${location.physicalLocation.artifactLocation.uri}:${region.startLine}${span}`;
    }),
    sourceLines
  };
}

export { classes as verificationClasses };
