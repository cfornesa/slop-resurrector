import { readFile, writeFile } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";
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
  suggestion?: string;
  effect?: unknown;
  explanation: string[];
  verdict: string;
};
type RunInfo = { repoName: string; repoPath: string };
export type DrawReport = { spaghettiStrata?: Array<{ name: string; count: number; population: number; indeterminate: number; ranks: string; applicable: boolean; moved: number }>; strata: Array<{ name: string; count: number; population: number; indeterminate: number; moved: number }>; shapes: Array<{ stratum: string; shape: string; selected: number; minimum: number | null; quota: boolean; population: number; shortfall: number }>; indeterminateStrata?: Array<{ name: string; count: number; population: number; moved: number }>; populations?: Array<{ class: string; decided: number; indeterminate: number }>; rule: string; transfer: string; spaghettiTransfer?: string };

const classes = ["QUALITY", "POTENTIAL BUG", "INTENT GAP", "SPAGHETTI CODE"] as const;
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
    "For each SPAGHETTI CODE item, also mark the suggestion on its own line.",
    "For each INDETERMINATE item, mark whether its stated reason is true.",
    "Quote the code or fact that decides it.",
    "Change no code.",
    "Write the marks into a copy of the file, leaving the original unchanged.",
    "Repo paths on the machine that made the run:",
    subjectLines,
    "An agent who cannot find that path shall locate the repo by its name or report the item INDETERMINATE."
  ].join("\n\n");
  const decidedSample = sample.filter((item) => item.verdict !== "INDETERMINATE");
  const indeterminateSample = sample.filter((item) => item.verdict === "INDETERMINATE");
  const blockFor = (item: VerificationFinding, label: string): string => {
    const source = item.sourceLines.map((quote) => quote.text !== null && quote.text !== undefined
      ? `      - ${safe(quote.file ?? "")}:${quote.line ?? ""}: ${safe(quote.text)}`
      : `      - ${safe(quote.file ?? "")}${quote.line === null || quote.line === undefined ? "" : `:${quote.line}`}: ${safe(quote.reason ?? "No quotable source line was recorded.")}`).join("\n") || "      - No quotable source line was recorded.";
    return [
      `- ${label}`,
      `  - Subject repo: ${safe(item.subjectRepoName)}`,
      `  - Repo path: ${safe(item.subjectRepoPath)}`,
      `  - Finding ID: ${safe(item.findingId)}`,
      `  - Class: ${safe(item.class)}`,
      `  - Anchors: ${item.anchors.map(safe).join(", ") || "No source anchor was recorded."}`,
      `  - Finding: ${safe(item.claim)}`,
      ...(item.class === "SPAGHETTI CODE" ? [`  - Suggestion: ${safe(item.suggestion ?? "")}`, `  - Effect: ${safe(JSON.stringify(item.effect ?? ""))}`, ...item.explanation.map((line, layer) => `  - Layer ${layer + 1}: ${safe(line)}`)] : []),
      "  - Quoted source text:", source,
      ...(item.verdict === "INDETERMINATE" ? ["  - Tool status: INDETERMINATE", "  - Reason mark:", "  - Evidence:"] : [`  - Tool status: ${safe(item.verdict)}`, "  - Verdict:", "  - Evidence:"]),
      ...(item.class === "SPAGHETTI CODE" ? ["  - Suggestion mark:"] : [])
    ].join("\n");
  };
  const counts = Object.fromEntries(classes.map((kind) => [kind, decidedSample.filter((item) => item.class === kind).length])) as Record<(typeof classes)[number], number>;
  const classLines = classes.map((kind) => `${kind}: <correct> of ${counts[kind]} (<percent>)`);
  const classBlocks = decidedSample.map((item, index) => blockFor(item, `Item ${index + 1}`)).join("\n\n");
  const indeterminateBlocks = indeterminateSample.map((item, index) => blockFor(item, `I${index + 1}`)).join("\n\n");
  const suggestionCount = counts["SPAGHETTI CODE"];
  const indeterminateLine = `INDETERMINATE reasons: <true> of 10 (<percent>)`;
  const overall = `Overall: <correct> of ${decidedSample.length} (<percent>); at least ${Math.ceil(decidedSample.length * 0.8)} correct`;
  await writeFile(join(output, "verification-sample.md"), `${instructions}\n\n## Hand check totals\n\n${classLines.join("\n")}\nSuggestion: <correct> of ${suggestionCount}\n${indeterminateLine}\n${overall}\n\n## Items\n\n${classBlocks}\n\n## INDETERMINATE items\n\n${indeterminateBlocks}\n`);
  const draw = [
    "# Verification sample draw record", "",
    ...classLines,
    ...classes.map((kind) => `${kind} population: decided ${drawReport.populations?.find((entry) => entry.class === kind)?.decided ?? counts[kind]}; INDETERMINATE ${drawReport.populations?.find((entry) => entry.class === kind)?.indeterminate ?? 0}`),
    `Suggestion: <correct> of ${suggestionCount}`,
    indeterminateLine,
    overall,
    ...((drawReport.spaghettiStrata ?? []).map((stratum) => `SPAGHETTI ${stratum.name}: ${stratum.applicable ? `${stratum.count} / ${stratum.population}` : "not applicable"}; moved ${stratum.moved}; decided ${stratum.population}; INDETERMINATE ${stratum.indeterminate}; ranks: ${stratum.ranks || "none"}`)),
    `Subjects: ${subjects.map((run) => `${run.repoName} (${run.repoPath})`).join(", ")}.`,
    "QUALITY strata (drawn / population / shortfall moved):",
    ...drawReport.strata.map((stratum) => stratum.population === 0 ? `- ${stratum.name}: not applicable / 0 / ${stratum.moved}; INDETERMINATE ${stratum.indeterminate}` : `- ${stratum.name}: ${stratum.count} / ${stratum.population} / ${stratum.moved}; INDETERMINATE ${stratum.indeterminate}`),
    "QUALITY shape groups (selected / minimum / population / shortfall):",
    ...drawReport.shapes.map((shape) => shape.minimum === null
      ? `- ${shape.stratum} / ${shape.shape}: ${shape.selected} / ${shape.quota ? "not applicable" : "quota does not apply"} / ${shape.population} / 0`
      : `- ${shape.stratum} / ${shape.shape}: ${shape.selected} / ${shape.minimum} / ${shape.population} / ${shape.shortfall}${shape.shortfall ? `; shortfall because population is ${shape.population}` : ""}`),
    drawReport.transfer,
    drawReport.spaghettiTransfer ?? "No SPAGHETTI CODE stratum shortfall.",
    "INDETERMINATE strata (drawn / population / shortfall moved):",
    ...(drawReport.indeterminateStrata ?? []).map((stratum) => `- ${stratum.name}: ${stratum.population === 0 ? "not applicable" : stratum.count} / ${stratum.population} / ${stratum.moved}`),
    `Rank rule: ${drawReport.rule}`,
    "Findings stay in class order: QUALITY, POTENTIAL BUG, INTENT GAP, SPAGHETTI CODE."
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
    sourceLines,
    suggestion: typeof result.properties.suggestion === "string" ? result.properties.suggestion : undefined,
    effect: result.properties.effect,
    explanation: className === "SPAGHETTI CODE" ? layers : [],
    verdict: String(result.properties.verdict ?? result.properties.likelihood ?? "no verdict recorded")
  };
}

export { classes as verificationClasses };
