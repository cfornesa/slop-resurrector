#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { collectTreeSitter } from "./collectors/tree-sitter.js";
import { collectSubprocesses } from "./collectors/subprocess.js";
import { createGraphStore } from "./graph/store.js";
import { parseIntentFiles } from "./intent/registry.js";
import { createFindings } from "./checkers/findings.js";
import { evaluateIntent } from "./checkers/intent.js";
import { renderPseudocode } from "./render/pseudocode.js";
import { writeReport } from "./render/report.js";
import { writeMetaPrompts } from "./adapters/meta-prompts.js";
import { attachSourceLines } from "./evidence/source-lines.js";
import { detectDependencyState } from "./collectors/dependency-state.js";
import { makeVerificationFinding, verificationClasses, writeVerificationFile, type VerificationFinding } from "./adapters/verification-file.js";

type Options = { repo: string; intent: string[]; out: string; verificationRuns?: string[] };

function help(): string {
  return "Usage: slopres audit --repo <path> --intent <file[,file]> --out <folder> [--verification-runs <folder[,folder]>]\n" +
    "       slopres audit --repo <path> --out <folder> [--verification-runs <folder[,folder]>]\n";
}

function parseArgs(args: string[]): Options {
  if (args[0] !== "audit") throw new Error("Use the audit command.");
  const values = new Map<string, string>();
  for (let i = 1; i < args.length; i += 1) {
    const key = args[i];
    if (key === "--help" || key === "-h") throw new HelpRequest();
    if (!key?.startsWith("--")) throw new Error("Use an option name.");
    const value = args[i + 1];
    if (!value || value.startsWith("--")) throw new Error(`Give a value for ${key}.`);
    values.set(key, value);
    i += 1;
  }
  const repo = values.get("--repo");
  const out = values.get("--out");
  const intent = values.get("--intent") ?? "";
  if (!repo || !out) throw new Error("Give --repo and --out.");
  for (const key of values.keys()) {
    if (!["--repo", "--intent", "--out", "--verification-runs"].includes(key)) throw new Error(`Unknown option ${key}.`);
  }
  const verificationRuns = (values.get("--verification-runs") ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((path) => resolve(path));
  return { repo: resolve(repo), out: resolve(out), intent: intent ? intent.split(",").map((x) => x.trim()).filter(Boolean) : [], verificationRuns };
}

class HelpRequest extends Error {}

type DrawReport = { strata: Array<{ name: string; count: number; population: number; moved: number }>; rule: string; transfer: string };
async function drawVerificationSample(runFolders: string[], sizes = { QUALITY: 20, "POTENTIAL BUG": 10, "INTENT GAP": 10 }, report?: DrawReport): Promise<VerificationFinding[]> {
  if (runFolders.length < 3) throw new Error("Give all three subject run folders for a verification sample.");
  const reports = await Promise.all(runFolders.map(async (folder) => {
    const run = JSON.parse(await readFile(join(folder, "run.json"), "utf8")) as { repoName: string; repoPath: string };
    const sarif = JSON.parse(await readFile(join(folder, "findings.sarif"), "utf8")) as { runs?: Array<{ results?: Array<{ ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> }> }> };
    return { folder, run, results: sarif.runs?.[0]?.results ?? [] };
  }));
  reports.sort((a, b) => a.run.repoName.localeCompare(b.run.repoName));
  const sample: VerificationFinding[] = [];
  const strataReport: DrawReport["strata"] = [];
  const choose = (name: string, count: number, predicate: (item: { ruleId: string; properties: Record<string, unknown> }) => boolean, target: VerificationFinding[] = sample): number => {
    const pools = reports.map((subject) => subject.results.filter(predicate).map((item) => makeVerificationFinding(item, subject.run.repoName, subject.run.repoPath)).sort((a, b) => a.findingId.localeCompare(b.findingId)));
    const population = pools.reduce((sum, pool) => sum + pool.length, 0);
    const nonemptyPools = pools.map((pool, index) => ({ pool, index })).filter(({ pool }) => pool.length > 0);
    const allocations = pools.map(() => 0);
    for (let i = 0; i < Math.min(count, population); i++) allocations[nonemptyPools[i % nonemptyPools.length]!.index]!++;
    pools.forEach((pool, subject) => {
      const k = allocations[subject]!;
      for (let i = 0; i < k; i++) target.push(pool[Math.floor(((2 * i + 1) * pool.length) / (2 * k))]!);
    });
    return population;
  };
  const strata = [
    { name: "dead code", count: 7, rule: "QUAL-DEAD-CODE", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-DEAD-CODE" },
    { name: "unused variable", count: 7, rule: "QUAL-UNUSED-VARIABLE", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-UNUSED-VARIABLE" },
    { name: "hotspot", count: 4, rule: "QUAL-HOTSPOT", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-HOTSPOT" },
    { name: "duplicate check", count: 2, rule: "QUAL-DUPLICATES", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-DUPLICATES" }
  ];
  const qualityPops = strata.map((stratum) => ({ stratum, population: reports.reduce((sum, subject) => sum + subject.results.filter((item) => item.properties.class === "QUALITY" && stratum.predicate(item)).length, 0) }));
  const shortfall = qualityPops.reduce((sum, entry) => sum + Math.max(0, entry.stratum.count - entry.population), 0);
  const largest = [...qualityPops].sort((a, b) => b.population - a.population)[0]!;
  const movedByName = new Map(qualityPops.map(({ stratum, population }) => [stratum.name, Math.max(0, stratum.count - population)]));
  const finalCounts = new Map(qualityPops.map(({ stratum }) => [stratum.name, stratum.count]));
  if (shortfall > 0) finalCounts.set(largest.stratum.name, largest.stratum.count + shortfall);
  for (const { stratum, population } of qualityPops) {
    const requested = finalCounts.get(stratum.name)!;
    choose(stratum.name, requested, (item) => item.properties.class === "QUALITY" && stratum.predicate(item));
    strataReport.push({ name: stratum.name, count: Math.min(requested, population), population, moved: movedByName.get(stratum.name)! });
  }
  for (const findingClass of ["POTENTIAL BUG", "INTENT GAP"] as const) {
    const count = sizes[findingClass];
    const pools = reports.map((subject) => subject.results.filter((item) => item.properties.class === findingClass).map((item) => makeVerificationFinding(item, subject.run.repoName, subject.run.repoPath)).sort((a, b) => a.findingId.localeCompare(b.findingId)));
    let selected = 0;
    while (selected < count) {
      let added = false;
      for (const pool of pools) {
        const item = pool.shift();
        if (item) { sample.push(item); selected += 1; added = true; }
        if (selected === count) break;
      }
      if (!added) throw new Error(`The three reports do not contain ${count} ${findingClass} findings.`);
    }
    if (sample.filter((item) => item.class === findingClass).length !== count) throw new Error(`The three reports do not contain ${count} ${findingClass} findings.`);
  }
  if (sample.filter((item) => item.class === "QUALITY").length !== sizes.QUALITY) throw new Error(`The three reports do not contain ${sizes.QUALITY} QUALITY findings in the required strata.`);
  if (report) { report.strata = strataReport; report.rule = "Within each stratum, sort subjects by repo name and findings by finding ID. For k items from m findings in a subject, select rank floor((2i+1) * m / (2k)); round-robin over subjects."; report.transfer = shortfall > 0 ? `${shortfall} items moved from ${qualityPops.filter(({ stratum, population }) => population < stratum.count).map(({ stratum }) => stratum.name).join(", ")} to ${largest.stratum.name}.` : "No stratum shortfall."; }
  return sample;
}

async function listSourceFiles(root: string): Promise<string[]> {
  const result: string[] = [];
  const ignored = new Set([".git", "node_modules", "dist", "runs", ".venv", "venv"]);
  async function visit(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, entry.name);
      if (entry.isDirectory() && !ignored.has(entry.name)) await visit(path);
      else if (entry.isFile() && /\.(?:js|jsx|mjs|cjs|ts|tsx|mts|cts|py)$/.test(entry.name)) result.push(relative(root, path));
    }
  }
  await visit(root);
  return result;
}

export async function runAudit(options: Options): Promise<string> {
  const dependencyState = await detectDependencyState(options.repo);
  const filesRead = await listSourceFiles(options.repo);
  const intentFiles = options.intent.map((path) => isAbsolute(path) ? path : resolve(options.repo, path));
  const intent = await parseIntentFiles(options.repo, options.intent);
  const runDate = new Date().toISOString().slice(0, 10);
  const output = resolve(options.out);
  await mkdir(output, { recursive: true });
  const extracted = await collectTreeSitter(options.repo, filesRead);
  const pseudocode = await renderPseudocode(options.repo, extracted.symbols);
  const subprocessCollectors = await collectSubprocesses(options.repo, output, filesRead);
  const sarif = await createFindings(options.repo, output, filesRead, extracted.symbols, extracted.relations, subprocessCollectors, dependencyState, extracted.filesParsed);
  await attachSourceLines(options.repo, sarif.runs[0]?.results ?? []);
  await writeFile(join(output, "symbols.json"), `${JSON.stringify({ schemaVersion: "1.2", symbols: extracted.symbols }, null, 2)}\n`);
  await writeFile(join(output, "relations.json"), `${JSON.stringify({ schemaVersion: "1.2", relations: extracted.relations }, null, 2)}\n`);
  await writeFile(join(output, "pseudocode.json"), `${JSON.stringify({ schemaVersion: "1.0", functions: pseudocode }, null, 2)}\n`);
  await writeFile(join(output, "intent.json"), `${JSON.stringify({ schemaVersion: "1.0", statements: intent }, null, 2)}\n`);
  await writeFile(join(output, "findings.sarif"), `${JSON.stringify(sarif, null, 2)}\n`);
  const run = {
    schemaVersion: "1.0",
    repoPath: options.repo,
    repoName: basename(options.repo),
    runDate,
    toolVersion: "0.1.0",
    dependencyState,
    filesReadCount: filesRead.length,
    filesRead,
    intentFiles,
    collectors: [
      { name: "tree-sitter", status: extracted.errors.length ? "failed" : "ok", filesParsed: extracted.filesParsed, errors: extracted.errors },
      ...subprocessCollectors
    ],
    modelStepsUsed: [],
    metaPromptFileCount: 0,
    verdictCounts: { PASS: 0, FAIL: 0, INDETERMINATE: 0 },
    assumptions: [
      "The audit reads JS, TS, and Python source files only.",
      "The run folder is supplied by the user and may be created if absent.",
      "No intent files means an empty intent registry.",
      "Only the named markdown files are parsed as intent.",
      "The tree-sitter collector skips source files larger than 128 KiB and records each skipped file as a parse failure.",
      "The tree-sitter collector parses at most 100 files per run. It prioritizes app source. It records each skipped file as a parse failure."
      ,"Dependency marking applies to BUG-CALL-SIGNATURE-MISMATCH library calls and QUAL-DEAD-CODE methods of library base classes or decorated functions. Other quality, bug, and intent STATIC checks are not marked."
    ]
  };
  await writeFile(join(output, "run.json"), `${JSON.stringify(run, null, 2)}\n`);
  const notParsedImports = extracted.relations.filter((relation) => relation.kind === "imports" && relation.reasonClass === "NOT-PARSED").length;
  const reportData = { repoName: basename(options.repo), runDate, filesRead, intentFiles, verdictCounts: run.verdictCounts, collectors: run.collectors, parsedFiles: extracted.filesParsed, failedFiles: extracted.errors.length, notParsedImports, dependencyState };
  await writeReport(output, reportData, intent, sarif.runs[0]?.results ?? [], pseudocode);
  const intentResult = await evaluateIntent(options.repo, output, filesRead, intent, sarif.runs[0]?.results ?? [], pseudocode);
  await attachSourceLines(options.repo, intentResult.results);
  const checkerResults = [...(sarif.runs[0]?.results ?? [])];
  sarif.runs[0]?.results.push(...intentResult.results);
  sarif.runs[0]?.tool.driver.rules.push(
    { id: "INTENT-FAIL", shortDescription: { text: "Intent statement failed a local check" } },
    { id: "INTENT-INDETERMINATE", shortDescription: { text: "Intent statement could not be checked" } }
  );
  for (const [index, item] of (sarif.runs[0]?.results ?? []).entries()) {
    item.properties.findingId = `F-${String(index + 1).padStart(4, "0")}`;
  }
  await writeFile(join(output, "intent.json"), `${JSON.stringify({ schemaVersion: "1.0", statements: intentResult.records }, null, 2)}\n`);
  await writeFile(join(output, "gap-table.json"), `${JSON.stringify({ schemaVersion: "1.0", counts: intentResult.counts, statements: intentResult.records }, null, 2)}\n`);
  await writeFile(join(output, "findings.sarif"), `${JSON.stringify(sarif, null, 2)}\n`);
  const verdictCounts = { ...intentResult.counts };
  for (const item of checkerResults) {
    const verdict = item.properties.verdict;
    if (verdict === "PASS" || verdict === "FAIL" || verdict === "INDETERMINATE") verdictCounts[verdict] += 1;
  }
  run.verdictCounts = verdictCounts;
  await writeFile(join(output, "run.json"), `${JSON.stringify(run, null, 2)}\n`);
  await writeReport(output, { ...reportData, verdictCounts: run.verdictCounts }, intentResult.records, sarif.runs[0]?.results ?? [], pseudocode);
  const metaPromptFiles = await writeMetaPrompts(output, sarif.runs[0]?.results ?? []);
  run.metaPromptFileCount = metaPromptFiles.length;
  await writeFile(join(output, "run.json"), `${JSON.stringify(run, null, 2)}\n`);
  const graphResults = sarif.runs[0]?.results ?? [];
  const graphFindings = graphResults.map((item, index) => ({
    id: String(item.properties.findingId ?? `F-${String(index + 1).padStart(4, "0")}`),
    class: String(item.properties.class ?? "QUALITY"),
    checkId: item.ruleId,
    file: item.locations[0]?.physicalLocation.artifactLocation.uri ?? null,
    startLine: item.locations[0]?.physicalLocation.region.startLine ?? null,
    endLine: item.locations[0]?.physicalLocation.region.endLine ?? null,
    evidence: String(item.properties.evidence ?? item.message.text)
  }));
  const graphIntents = intentResult.records.map(({ id, sourceFile, text, class: kind, verdict, evidence }) => ({ id, sourceFile, text, class: kind, verdict, evidence }));
  const graph = createGraphStore(join(output, "graph.db"), extracted.symbols, extracted.relations, { startedAt: runDate, repoPath: options.repo, toolVersion: "0.1.0" }, graphFindings, graphIntents);
  graph.close();
  if (options.verificationRuns?.length) {
    const folders = [...new Set([...options.verificationRuns, output])];
    const drawReport: DrawReport = { strata: [], rule: "", transfer: "" };
    const sample = await drawVerificationSample(folders, undefined, drawReport);
    await writeVerificationFile(output, sample, folders, drawReport);
  }
  return output;
}

async function main(args: string[]): Promise<number> {
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(help());
    return 0;
  }
  try {
    const options = parseArgs(args);
    const output = await runAudit(options);
    process.stdout.write(`Audit run written to ${output}.\n`);
    const run = JSON.parse(await readFile(join(output, "run.json"), "utf8")) as { collectors: Array<{ status: string }> };
    return run.collectors.some((collector) => collector.status === "failed" || collector.status === "absent") ? 2 : 0;
  } catch (error) {
    if (error instanceof HelpRequest) {
      process.stdout.write(help());
      return 0;
    }
    process.stderr.write(`${error instanceof Error ? error.message : "The audit failed."}\n`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main(process.argv.slice(2));
}
