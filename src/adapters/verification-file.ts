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
export type DrawReport = { strata: Array<{ name: string; count: number; population: number; moved: number }>; shapes: Array<{ stratum: string; shape: string; selected: number; minimum: number | null; population: number; shortfall: number }>; rule: string; transfer: string };

const classes = ["QUALITY", "POTENTIAL BUG", "INTENT GAP"] as const;
const safe = (value: string): string => value.replaceAll("\n", " ").replaceAll("\r", " ");

export async function writeVerificationFile(output: string, sample: VerificationFinding[], runFolders: string[], drawReport: DrawReport): Promise<void> {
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
  const classLines = ["QUALITY: <correct> of 20 (<percent>)", "INDETERMINATE findings of the tool: <count>; marked correct: <count>", "POTENTIAL BUG: <correct> of 10 (<percent>)", "INTENT GAP: <correct> of 10 (<percent>)", "Overall: <correct> of 40 (<percent>)"].join("\n");
  await writeFile(join(output, "verification-sample.md"), `${instructions}\n\n## Hand check totals\n\n${classLines}\n\n## Items\n\n${blocks}\n`);
  const counts = Object.fromEntries(classes.map((kind) => [kind, sample.filter((item) => item.class === kind).length]));
  const draw = [
    "# Verification sample draw record", "",
    `Per-class counts: QUALITY ${counts.QUALITY}; POTENTIAL BUG ${counts["POTENTIAL BUG"]}; INTENT GAP ${counts["INTENT GAP"]}.`,
    `QUALITY: <correct> of ${counts.QUALITY} (<percent>)`,
    "INDETERMINATE findings of the tool: <count>; marked correct: <count>",
    `POTENTIAL BUG: <correct> of ${counts["POTENTIAL BUG"]} (<percent>)`,
    `INTENT GAP: <correct> of ${counts["INTENT GAP"]} (<percent>)`,
    `Overall: <correct> of ${sample.length} (<percent>)`,
    `Subjects: ${subjects.map((run) => `${run.repoName} (${run.repoPath})`).join(", ")}.`,
    "QUALITY strata (drawn / population / shortfall moved):",
    ...drawReport.strata.map((stratum) => `- ${stratum.name}: ${stratum.count} / ${stratum.population} / ${stratum.moved}`),
    "QUALITY shape groups (selected / minimum / population / shortfall):",
    ...drawReport.shapes.map((shape) => shape.minimum === null
      ? `- ${shape.stratum} / ${shape.shape}: ${shape.selected} / quota does not apply / ${shape.population} / 0`
      : `- ${shape.stratum} / ${shape.shape}: ${shape.selected} / ${shape.minimum} / ${shape.population} / ${shape.shortfall}${shape.shortfall ? `; shortfall because population is ${shape.population}` : ""}`),
    drawReport.transfer,
    `Rank rule: ${drawReport.rule}`,
    "Findings stay in class order: QUALITY, POTENTIAL BUG, INTENT GAP."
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
