#!/usr/bin/env node
import { files as fileLayer, mkdir, readFile, readdir, writeFile } from "./node-file-layer.js";
import { basename, dirname, isAbsolute, join, resolve, relative } from "./node-file-layer.js";
import { createInterface } from "node:readline/promises";
import { licenceSummary as renderLicenceSummary, summaryFile, type Depth } from "./collectors/licence-summary.js";
import { scoreLicence } from "./collectors/licence-score.js";
import { applyBaseline, readBaseline } from "./collectors/licence-baseline.js";
import { inspectLicence, licenceScreen, scoreRules, TOOL_VERSION, type Licence, type OwnCode } from "./collectors/licence.js";
import { pathToFileURL } from "node:url";
import { collectTreeSitter } from "./collectors/tree-sitter.js";
import { collectSubprocesses } from "./collectors/subprocess.js";
import { createGraphStore } from "./graph/store.js";
import { parseIntentFiles, type IntentParsing } from "./intent/registry.js";
import { createFindings } from "./checkers/findings.js";
import { evaluateIntent } from "./checkers/intent.js";
import { renderPseudocode } from "./render/pseudocode.js";
import { writeReport } from "./render/report.js";
import { checkSpaghetti } from "./checkers/spaghetti.js";
import { writeMetaPrompts } from "./adapters/meta-prompts.js";
import { createSuggestions } from "./suggest/suggestions.js";
import { attachSourceLines } from "./evidence/source-lines.js";
import { detectDependencyState } from "./collectors/dependency-state.js";
import { makeVerificationFinding, verificationClasses, writeVerificationFile, type VerificationFinding } from "./adapters/verification-file.js";

type Options = { purpose?: import("./collectors/licence-purpose.js").Purpose; repo: string; intent: string[]; out: string; verificationRuns?: string[]; ownCode?: OwnCode; baseline?: string };

function help(): string {
  return "Usage: slopres licence --repo <path> [--own-code yes|no] [--baseline <run folder or file>] [--summary beginner|medium|advanced | --json]\n" +
    "       slopres audit --repo <path> --intent <file[,file]> --out <folder> [--verification-runs <folder[,folder]>] [--own-code yes|no] [--baseline <run folder or file>]\n" +
    "       slopres audit --repo <path> --out <folder> [--verification-runs <folder[,folder]>] [--own-code yes|no] [--baseline <run folder or file>]\n";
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
    if (!["--repo", "--intent", "--out", "--verification-runs", "--own-code", "--baseline"].includes(key)) throw new Error(`Unknown option ${key}.`);
  }
  const ownCode = values.get("--own-code");
  if (ownCode && ownCode !== "yes" && ownCode !== "no") throw new Error("Use yes or no for --own-code.");
  const verificationRuns = (values.get("--verification-runs") ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((path) => resolve(path));
  return { repo: resolve(repo), out: resolve(out), baseline: values.get("--baseline"), ownCode: ownCode === "yes" || ownCode === "no" ? ownCode : "not answered", intent: intent ? intent.split(",").map((x) => x.trim()).filter(Boolean) : [], verificationRuns };
}

class HelpRequest extends Error {}

type DrawReport = { strata: Array<{ name: string; count: number; population: number; indeterminate: number; moved: number }>; spaghettiStrata?: Array<{ name: string; count: number; population: number; indeterminate: number; ranks: string; applicable: boolean; moved: number }>; shapes: Array<{ stratum: string; shape: string; selected: number; minimum: number | null; quota: boolean; population: number; shortfall: number }>; indeterminateStrata?: Array<{ name: string; count: number; population: number; moved: number }>; populations?: Array<{ class: string; decided: number; indeterminate: number }>; rule: string; transfer: string; spaghettiTransfer?: string };
async function drawVerificationSample(runFolders: string[], sizes = { QUALITY: 20, "POTENTIAL BUG": 10, "INTENT GAP": 10 }, report?: DrawReport): Promise<VerificationFinding[]> {
  if (runFolders.length < 3) throw new Error("Give all three subject run folders for a verification sample.");
  const reports = await Promise.all(runFolders.map(async (folder) => {
    const run = JSON.parse(await readFile(join(folder, "run.json"), "utf8")) as { repoName: string; repoPath: string; filesRead?: string[] };
    const sarif = JSON.parse(await readFile(join(folder, "findings.sarif"), "utf8")) as { runs?: Array<{ results?: Array<{ ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> }> }> };
    return { folder, run, results: sarif.runs?.[0]?.results ?? [] };
  }));
  reports.sort((a, b) => a.run.repoName.localeCompare(b.run.repoName));
  const shapeFacts = new Map<string, string>();
  for (const subject of reports) {
    const deadItems = subject.results.filter((item) => item.ruleId === "QUAL-DEAD-CODE" && item.locations[0]);
    const files = [...new Set(deadItems.map((item) => item.locations[0]!.physicalLocation.artifactLocation.uri))];
    if (!files.length) continue;
    try {
      const extracted = await collectTreeSitter(subject.run.repoPath, files);
      for (const symbol of extracted.symbols) if (symbol.shape) {
        shapeFacts.set(`${subject.run.repoName}\0${symbol.file}\0${symbol.startLine}\0${symbol.name}`, symbol.shape);
        shapeFacts.set(`${subject.run.repoName}\0${symbol.file}\0${symbol.startLine}\0`, symbol.shape);
      }
    } catch { /* The quoted source line remains available for shape classification. */ }
  }
  const sample: VerificationFinding[] = [];
  const strataReport: DrawReport["strata"] = [];
  const shapeReport: DrawReport["shapes"] = [];
  const selectedQuality = new Set<string>();
  const shapeByKey = new Map<string, string>();
  const resultKey = (item: VerificationFinding): string => `${item.subjectRepoName}\0${item.findingId}`;
  const poolsFor = (predicate: (item: { ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } }>; properties: Record<string, unknown> }, repoName: string) => boolean, indeterminate = false): VerificationFinding[][] => reports.map((subject) => subject.results.filter((item) => (item.properties.verdict === "INDETERMINATE") === indeterminate && predicate(item, subject.run.repoName)).map((item) => {
    const finding = makeVerificationFinding(item, subject.run.repoName, subject.run.repoPath);
    shapeByKey.set(resultKey(finding), item.ruleId === "QUAL-DEAD-CODE" ? deadShape(item, subject.run.repoName) : unusedShape(item));
    return finding;
  }).sort((a, b) => a.findingId.localeCompare(b.findingId)));
  const populationOf = (pools: VerificationFinding[][]): number => pools.reduce((sum, pool) => sum + pool.length, 0);
  const ranked = (pools: VerificationFinding[][], count: number): VerificationFinding[] => {
    const allocations = pools.map(() => 0);
    const limit = Math.min(count, populationOf(pools));
    let selected = 0;
    while (selected < limit) {
      let added = false;
      for (let subject = 0; subject < pools.length && selected < limit; subject += 1) {
        if (allocations[subject]! < pools[subject]!.length) { allocations[subject]! += 1; selected += 1; added = true; }
      }
      if (!added) break;
    }
    return pools.flatMap((pool, subject) => {
      const k = allocations[subject]!;
      return Array.from({ length: k }, (_, i) => pool[Math.floor(((2 * i + 1) * pool.length) / (2 * k))]!);
    });
  };
  const fillRanked = (pools: VerificationFinding[][], count: number, target: VerificationFinding[], selected: Set<string>): void => {
    const ordered = pools.flat();
    const initialLength = target.length;
    for (const candidate of ranked(pools, count)) {
      if (target.length - initialLength >= count) break;
      let next = candidate;
      if (selected.has(resultKey(next))) {
        const start = ordered.findIndex((item) => resultKey(item) === resultKey(candidate));
        next = [...ordered.slice(start + 1), ...ordered.slice(0, start + 1)].find((item) => !selected.has(resultKey(item)))!;
      }
      if (next) { target.push(next); selected.add(resultKey(next)); }
    }
  };
  const deadShape = (item: { properties: Record<string, unknown>; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } }> }, repoName: string): string => {
    const location = item.locations[0]?.physicalLocation;
    const uri = location?.artifactLocation.uri ?? "";
    const startLine = location?.region.startLine ?? 0;
    const symbolName = String(item.properties.symbol ?? "");
    const shape = String(item.properties.shape ?? shapeFacts.get(`${repoName}\0${uri}\0${startLine}\0${symbolName}`) ?? shapeFacts.get(`${repoName}\0${uri}\0${startLine}\0`) ?? "");
    if (shape === "method") return "method";
    if (shape === "constructor") return "constructor";
    if (shape.startsWith("closure-")) return "closure";
    if (["function", "exported function", "named function"].includes(shape)) return "named function";
    const quote = (Array.isArray(item.properties.sourceLine) ? item.properties.sourceLine as Array<{ text?: unknown }> : []).map((line) => String(line.text ?? "")).join("\n");
    if (/\bconstructor\s*\(/.test(quote)) return "constructor";
    if (/\b(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*[A-Za-z_$]/.test(quote) || /^\s*def\s+[A-Za-z_]\w*\s*\(/m.test(quote)) return "named function";
    if (/=>|\bfunction\s*\(/.test(quote) || String(item.properties.symbol ?? "").startsWith("anonymous-")) return "closure";
    if (/^\s*(?:async\s+)?(?:get\s+|set\s+)?[#\w$]+\s*\(/m.test(quote)) return "method";
    return "other";
  };
  const unusedShape = (item: { message: { text: string }; properties: Record<string, unknown> }): string => {
    const quote = (Array.isArray(item.properties.sourceLine) ? item.properties.sourceLine as Array<{ text?: unknown }> : []).map((line) => String(line.text ?? "")).join("\n");
    const left = quote.match(/\b(?:const|let|var)\s+([\[{][\s\S]*?)\s*=/)?.[1]?.trim();
    if (left?.startsWith("{") || left?.startsWith("[")) return "destructuring";
    const name = item.message.text.match(/^Variable\s+(.+?)\s+has no read relation\./)?.[1];
    if (name) {
      const signatures = quote.match(/(?:function\s*[\w$]*\s*\(([^)]*)\)|\(([^)]*)\)\s*=>|\bdef\s+\w+\s*\(([^)]*)\))/);
      const parameters = signatures?.[1] ?? signatures?.[2] ?? signatures?.[3] ?? "";
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`(?:^|,)\\s*${escaped}\\s*(?:\\??\\s*:[^,=]+)?\\s*=`).test(parameters)) return "default parameter";
    }
    return "other declaration";
  };
  const strata = [
    { name: "dead code", count: 7, rule: "QUAL-DEAD-CODE", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-DEAD-CODE" },
    { name: "unused variable", count: 7, rule: "QUAL-UNUSED-VARIABLE", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-UNUSED-VARIABLE" },
    { name: "hotspot", count: 4, rule: "QUAL-HOTSPOT", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-HOTSPOT" },
    { name: "duplicate check", count: 2, rule: "QUAL-DUPLICATES", predicate: (item: { ruleId: string }) => item.ruleId === "QUAL-DUPLICATES" }
  ];
  const qualityPops = strata.map((stratum) => ({ stratum, population: reports.reduce((sum, subject) => sum + subject.results.filter((item) => item.properties.class === "QUALITY" && item.properties.verdict !== "INDETERMINATE" && stratum.predicate(item)).length, 0), indeterminate: reports.reduce((sum, subject) => sum + subject.results.filter((item) => item.properties.class === "QUALITY" && item.properties.verdict === "INDETERMINATE" && stratum.predicate(item)).length, 0) }));
  const shortfall = qualityPops.reduce((sum, entry) => sum + Math.max(0, entry.stratum.count - entry.population), 0);
  const largest = [...qualityPops].sort((a, b) => b.population - a.population)[0]!;
  const movedByName = new Map(qualityPops.map(({ stratum, population }) => [stratum.name, Math.max(0, stratum.count - population)]));
  const finalCounts = new Map(qualityPops.map(({ stratum }) => [stratum.name, stratum.count]));
  if (shortfall > 0) finalCounts.set(largest.stratum.name, largest.stratum.count + shortfall);
  for (const { stratum, population } of qualityPops) {
    const requested = finalCounts.get(stratum.name)!;
    const belongs = (item: { ruleId: string; properties: Record<string, unknown> }): boolean => item.properties.class === "QUALITY" && stratum.predicate(item);
    const pools = poolsFor(belongs);
    const start = sample.length;
    const minima = stratum.name === "dead code"
      ? [{ shape: "method", minimum: 2 }, { shape: "closure", minimum: 2 }, { shape: "constructor", minimum: 1 }]
      : stratum.name === "unused variable"
        ? [{ shape: "destructuring", minimum: 3 }, { shape: "default parameter", minimum: 1 }]
        : [];
    for (const quota of minima) {
      const shapePools = poolsFor((item, repoName) => belongs(item) && (stratum.name === "dead code" ? deadShape(item, repoName) : unusedShape(item)) === quota.shape);
      const shapePopulation = populationOf(shapePools);
      const minimum = shapePopulation === 0 ? null : quota.minimum;
      const take = Math.min(minimum ?? 0, shapePopulation);
      for (const item of ranked(shapePools, take)) {
        const key = resultKey(item);
        if (!selectedQuality.has(key)) { sample.push(item); selectedQuality.add(key); }
      }
      shapeReport.push({ stratum: stratum.name, shape: quota.shape, selected: 0, minimum, quota: true, population: shapePopulation, shortfall: minimum === null ? 0 : Math.max(0, minimum - shapePopulation) });
    }
    const remaining = requested - (sample.length - start);
    if (remaining > 0) fillRanked(pools, remaining, sample, selectedQuality);
    const selectedForStratum = sample.slice(start);
    for (const row of shapeReport.filter((entry) => entry.stratum === stratum.name)) row.selected = selectedForStratum.filter((item) => shapeByKey.get(resultKey(item)) === row.shape).length;
    const shapeNames = stratum.name === "dead code" ? ["closure", "constructor", "method", "named function", "other"] : stratum.name === "unused variable" ? ["default parameter", "destructuring", "other declaration"] : [];
    for (const shape of shapeNames) if (!shapeReport.some((entry) => entry.stratum === stratum.name && entry.shape === shape)) {
      const shapePools = poolsFor((item, repoName) => belongs(item) && (stratum.name === "dead code" ? deadShape(item, repoName) : unusedShape(item)) === shape);
      const shapePopulation = populationOf(shapePools);
      shapeReport.push({ stratum: stratum.name, shape, selected: selectedForStratum.filter((item) => shapeByKey.get(resultKey(item)) === shape).length, minimum: null, quota: false, population: shapePopulation, shortfall: 0 });
    }
    const indeterminatePopulation = qualityPops.find((entry) => entry.stratum.name === stratum.name)!.indeterminate;
    strataReport.push({ name: stratum.name, count: sample.length - start, population, indeterminate: indeterminatePopulation, moved: movedByName.get(stratum.name)! });
  }
  const spaghettiGroups = [
    { name: "workflow", count: 2, rules: ["SPG-CYCLE-IMPORT", "SPG-CYCLE-CALL"] },
    { name: "verbose", count: 5, rules: ["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING", "SPG-VERBOSE-DUPLICATE"] },
    { name: "other", count: 3, rules: ["SPG-PARAMS", "SPG-SHARED-STATE"] }
  ];
  const spaghettiStart = sample.length;
  const spaghettiReport: NonNullable<DrawReport["spaghettiStrata"]> = [];
  const spaghettiPopulations = spaghettiGroups.map((group) => ({ group, population: populationOf(poolsFor((item) => item.properties.class === "SPAGHETTI CODE" && group.rules.includes(item.ruleId))), indeterminate: populationOf(poolsFor((item) => item.properties.class === "SPAGHETTI CODE" && group.rules.includes(item.ruleId), true)) }));
  const spaghettiShortfall = spaghettiPopulations.reduce((sum, entry) => sum + Math.max(0, entry.group.count - entry.population), 0);
  const spaghettiLargest = [...spaghettiPopulations].sort((a, b) => b.population - a.population)[0]!;
  const spaghettiMoved = new Map(spaghettiPopulations.map(({ group, population }) => [group.name, Math.max(0, group.count - population)]));
  const spaghettiFinalCounts = new Map(spaghettiGroups.map((group) => [group.name, group.count]));
  if (spaghettiShortfall > 0) spaghettiFinalCounts.set(spaghettiLargest.group.name, spaghettiLargest.group.count + spaghettiShortfall);
  const selectedSpaghetti = new Set<string>();
  const spaghettiRuleMinimums = new Set<string>();
  for (const [groupIndex, group] of spaghettiGroups.entries()) {
    const pools = poolsFor((item) => item.properties.class === "SPAGHETTI CODE" && group.rules.includes(item.ruleId));
    const population = populationOf(pools);
    const start = sample.length;
    const requested = spaghettiFinalCounts.get(group.name)!;
    for (const [ruleIndex, rule] of group.rules.entries()) {
      const rulePools = poolsFor((item) => item.properties.class === "SPAGHETTI CODE" && item.ruleId === rule);
      if (populationOf(rulePools) > 0 && sample.length - start < requested) {
        const offset = rulePools.length ? (groupIndex + ruleIndex) % rulePools.length : 0;
        const rotated = [...rulePools.slice(offset), ...rulePools.slice(0, offset)];
        for (const item of ranked(rotated, 1)) { const key = resultKey(item); if (!selectedSpaghetti.has(key)) { sample.push(item); selectedSpaghetti.add(key); spaghettiRuleMinimums.add(key); } }
      }
    }
    if (sample.length - start < requested) fillRanked(pools, requested - (sample.length - start), sample, selectedSpaghetti);
    const items = sample.slice(start);
    const rankLines = items.map((item) => { const rulePool = reports.flatMap((subject) => subject.results.filter((candidate) => candidate.ruleId === item.ruleId && candidate.properties.class === "SPAGHETTI CODE" && candidate.properties.verdict !== "INDETERMINATE").map((candidate) => ({ subject, candidate }))).sort((a, b) => a.subject.run.repoName.localeCompare(b.subject.run.repoName) || String(a.candidate.properties.findingId).localeCompare(String(b.candidate.properties.findingId))); const subjectItems = rulePool.filter(({ subject }) => subject.run.repoName === item.subjectRepoName); const rank = subjectItems.findIndex(({ candidate }) => String(candidate.properties.findingId) === item.findingId) + 1; return `${item.ruleId}${spaghettiRuleMinimums.has(resultKey(item)) ? " per-rule minimum" : ""} rank ${rank}/${subjectItems.length} (${item.subjectRepoName}, ${item.findingId})`; });
    for (const rule of group.rules) if (populationOf(poolsFor((candidate) => candidate.properties.class === "SPAGHETTI CODE" && candidate.ruleId === rule)) === 0) rankLines.push(`${rule} not applicable`);
    const ranks = rankLines.join(", ");
    spaghettiReport.push({ name: group.name, count: items.length, population, indeterminate: spaghettiPopulations.find((entry) => entry.group.name === group.name)!.indeterminate, ranks, applicable: population > 0, moved: spaghettiMoved.get(group.name)! });
  }
  const spaghettiItems = sample.splice(spaghettiStart);
  if (report) report.spaghettiStrata = spaghettiReport;
  const classPopulations: NonNullable<DrawReport["populations"]> = [];
  for (const findingClass of ["POTENTIAL BUG", "INTENT GAP"] as const) {
    const count = sizes[findingClass];
    const pools = reports.map((subject) => subject.results.filter((item) => item.properties.class === findingClass && item.properties.verdict !== "INDETERMINATE").map((item) => makeVerificationFinding(item, subject.run.repoName, subject.run.repoPath)).sort((a, b) => a.findingId.localeCompare(b.findingId)));
    const population = populationOf(pools);
    const indeterminate = populationOf(reports.map((subject) => subject.results.filter((item) => item.properties.class === findingClass && item.properties.verdict === "INDETERMINATE").map((item) => makeVerificationFinding(item, subject.run.repoName, subject.run.repoPath))));
    classPopulations.push({ class: findingClass, decided: population, indeterminate });
    let selected = 0;
    while (selected < Math.min(count, population)) {
      let added = false;
      for (const pool of pools) {
        const item = pool.shift();
        if (item) { sample.push(item); selected += 1; added = true; }
        if (selected === Math.min(count, population)) break;
      }
      if (!added) break;
    }
    if (sample.filter((item) => item.class === findingClass).length > count) throw new Error(`The three reports contain too many ${findingClass} findings.`);
  }
  sample.push(...spaghettiItems);
  const indeterminateStrata = [{ name: "QUAL-", count: 3 }, { name: "BUG-", count: 2 }, { name: "INTENT-", count: 2 }, { name: "SPG-", count: 3 }].map((stratum) => ({ ...stratum, pools: poolsFor((item) => item.ruleId.startsWith(stratum.name), true) }));
  const indeterminateTotal = indeterminateStrata.reduce((sum, stratum) => sum + populationOf(stratum.pools), 0);
  const indeterminateShortfall = indeterminateStrata.reduce((sum, stratum) => sum + Math.max(0, stratum.count - populationOf(stratum.pools)), 0);
  const indeterminateLargest = [...indeterminateStrata].sort((a, b) => populationOf(b.pools) - populationOf(a.pools))[0]!;
  const indeterminateCounts = new Map(indeterminateStrata.map((stratum) => [stratum.name, Math.min(stratum.count, populationOf(stratum.pools))]));
  if (indeterminateShortfall && indeterminateTotal) indeterminateCounts.set(indeterminateLargest.name, indeterminateCounts.get(indeterminateLargest.name)! + indeterminateShortfall);
  const indeterminateReport: NonNullable<DrawReport["indeterminateStrata"]> = [];
  const indeterminateSample: VerificationFinding[] = [];
  for (const stratum of indeterminateStrata) {
    const population = populationOf(stratum.pools);
    const count = indeterminateCounts.get(stratum.name)!;
    const items = ranked(stratum.pools, count);
    indeterminateSample.push(...items);
    indeterminateReport.push({ name: stratum.name, count: items.length, population, moved: Math.max(0, count - stratum.count) });
  }
  sample.push(...indeterminateSample);
  if (report) { report.strata = strataReport; report.spaghettiStrata = spaghettiReport; report.shapes = shapeReport; report.populations = [ { class: "QUALITY", decided: qualityPops.reduce((n, x) => n + x.population, 0), indeterminate: qualityPops.reduce((n, x) => n + x.indeterminate, 0) }, ...classPopulations, { class: "SPAGHETTI CODE", decided: spaghettiPopulations.reduce((n, x) => n + x.population, 0), indeterminate: spaghettiPopulations.reduce((n, x) => n + x.indeterminate, 0) } ]; report.indeterminateStrata = indeterminateReport; report.spaghettiTransfer = spaghettiShortfall > 0 ? `${spaghettiShortfall} items moved from ${spaghettiPopulations.filter(({ group, population }) => population < group.count).map(({ group }) => group.name).join(", ")} to ${spaghettiLargest.group.name}.` : "No SPAGHETTI CODE stratum shortfall."; report.rule = "Within each shape group and stratum, sort subjects by repo name and findings by finding ID. For k items from m findings in a subject, select rank floor((2i+1) * m / (2k)); round-robin over subjects. Then use the same ranks across the stratum for remaining slots and skip any selected item."; report.transfer = shortfall > 0 ? `${shortfall} items moved from ${qualityPops.filter(({ stratum, population }) => population < stratum.count).map(({ stratum }) => stratum.name).join(", ")} to ${largest.stratum.name}.` : "No stratum shortfall."; }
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
  const baseline = options.baseline ? readBaseline(options.baseline, options.out) : undefined;
  const dependencyState = await detectDependencyState(options.repo);
  const filesRead = await listSourceFiles(options.repo);
  const intentFiles = options.intent.map((path) => isAbsolute(path) ? path : resolve(options.repo, path));
  const intentParsing: IntentParsing = { excludedLines: [], markerNotes: [], errors: [] };
  const intent = await parseIntentFiles(options.repo, options.intent, intentParsing);
  const runDate = new Date().toISOString().slice(0, 10);
  const output = resolve(options.out);
  await mkdir(output, { recursive: true });
  let licence: Licence;
  let licenceStatus: "ok" | "failed" = "ok";
  try { licence = await inspectLicence(options.repo, options.ownCode ?? "not answered", options.purpose); }
  catch (error) {
    licenceStatus = "failed";
    licence = { schemaVersion: "1.3", toolVersion: TOOL_VERSION, repoCommit: null, rulesVersion: "9", purpose: options.purpose ?? "open",
      ownCode: options.ownCode ?? "not answered", answer: "Unclear", decidedBy: null, parts: [],
      notRead: [{ name: "licence inspection", path: ".", reason: error instanceof Error ? error.message : "The reading failed" }] };
  }
  if (!licence.score) licence.score = scoreLicence(licence, undefined, scoreRules);
  if (baseline) applyBaseline(licence, baseline);
  await writeFile(join(output, "licence.json"), JSON.stringify(licence, null, 2) + "\n");
  await writeFile(join(output, "licence-summary.md"), summaryFile(licence));
  const licenceSummary = { status: licenceStatus, answer: licence.answer, purpose: licence.purpose, ownCode: licence.ownCode, rulesVersion: licence.rulesVersion,
    delta: licence.baseline ? { ...licence.baseline.counts, unsure: licence.baseline.unsure.length } : null,
    parts: licence.parts.length, devParts: licence.parts.filter(p => p.dev).length, notRead: licence.notRead.length, file: "licence.json" };
  const extracted = await collectTreeSitter(options.repo, filesRead);
  const pseudocode = await renderPseudocode(options.repo, extracted.symbols);
  const browserHost = fileLayer.toolRoot === "/slopres-tool";
  const subprocessCollectors = browserHost
    ? [
        { name: "jscpd", status: "absent" as const, errors: ["jscpd does not run in the browser."], rawFiles: [] },
        { name: "opengrep", status: "absent" as const, errors: ["opengrep does not run in the browser."], rawFiles: [] },
        filesRead.some(file => /\.(?:js|jsx|mjs|cjs|ts|tsx|mts|cts)$/i.test(file))
          ? { name: "scip-typescript", status: "absent" as const, errors: ["scip-typescript does not run in the browser."], rawFiles: [] }
          : { name: "scip-typescript", status: "ok" as const, errors: ["No JavaScript or TypeScript files were found; indexing was not needed."], rawFiles: [] }
      ]
    : await collectSubprocesses(options.repo, output, filesRead);
  const sarif = await createFindings(options.repo, output, filesRead, extracted.symbols, extracted.relations, subprocessCollectors, dependencyState, extracted.filesParsed);
  await attachSourceLines(options.repo, sarif.runs[0]?.results ?? []);
  const filesNotParsed = Math.max(0, filesRead.length - extracted.filesParsed);
  const coverageRules = new Set(["QUAL-UNUSED-VARIABLE", "QUAL-DEAD-CODE", "BUG-CALL-SIGNATURE-MISMATCH", "SPG-CYCLE-IMPORT", "SPG-CYCLE-CALL", "SPG-VERBOSE-DUPLICATE"]);

  await writeFile(join(output, "symbols.json"), `${JSON.stringify({ schemaVersion: "1.3", symbols: extracted.symbols }, null, 2)}\n`);
  await writeFile(join(output, "relations.json"), `${JSON.stringify({ schemaVersion: "1.3", relations: extracted.relations }, null, 2)}\n`);
  await writeFile(join(output, "pseudocode.json"), `${JSON.stringify({ schemaVersion: "1.0", functions: pseudocode }, null, 2)}\n`);
  await writeFile(join(output, "intent.json"), `${JSON.stringify({ schemaVersion: "1.0", statements: intent }, null, 2)}\n`);
  await writeFile(join(output, "findings.sarif"), `${JSON.stringify(sarif, null, 2)}\n`);
  const run = {
    schemaVersion: "1.0",
    ...(browserHost ? { host: "browser", notRun: [
      { name: "graph.db", reason: "The browser version writes no graph database." },
      { name: "MCP server", reason: "The browser version runs no MCP server." }
    ] } : {}),
    repoPath: options.repo,
    repoName: basename(options.repo),
    runDate,
    toolVersion: TOOL_VERSION,
    dependencyState,
    licence: licenceSummary,
    filesReadCount: filesRead.length,
    filesRead,
    intentFiles,
    excludedLines: intentParsing.excludedLines,
    markerNotes: intentParsing.markerNotes,
    collectors: [
      { name: "intent", status: intentParsing.errors.length ? "failed" : "ok", errors: intentParsing.errors },
      { name: "tree-sitter", status: extracted.errors.length ? "failed" : "ok", filesParsed: extracted.filesParsed, errors: extracted.errors },
      ...subprocessCollectors
    ],
    modelStepsUsed: [],
    metaPromptFileCount: 0,
    verdictCounts: { PASS: 0, FAIL: 0, INDETERMINATE: 0 },
    spaghettiCoverage: {},
    assumptions: [
      "The audit reads JS, TS, and Python source files only.",
      "The run folder is supplied by the user and may be created if absent.",
      "No intent files means an empty intent registry.",
      "Only the named markdown files are parsed as intent.",
      "The tree-sitter collector skips source files larger than 256 KiB and records each skipped file as a parse failure.",
      "The tree-sitter collector parses at most 1000 files per run. It prioritizes app source. It records each skipped file as a parse failure.",
      "The duplicate-share detector compares eligible lines across parsed files. B counts all non-blank source lines in each measured function, including comment lines.",
      "SPG-PARAMS uses the function symbol max count, or required when max is null. A missing count reduces coverage.",
      "SPG-SHARED-STATE counts resolved writes from distinct function symbols to variables outside every function range. Writes through a member are not counted.",
      "SPG-PARAMS and SPG-SHARED-STATE add one INDETERMINATE finding per rule when parser inputs are incomplete.",
      "Dependency marking applies to BUG-CALL-SIGNATURE-MISMATCH library calls and QUAL-DEAD-CODE methods of library base classes or decorated functions. Other quality, bug, and intent STATIC checks are not marked."
    ]
  };
  await writeFile(join(output, "run.json"), `${JSON.stringify(run, null, 2)}\n`);
  const notParsedImports = extracted.relations.filter((relation) => relation.kind === "imports" && relation.reasonClass === "NOT-PARSED").length;
  const reportData = { repoName: basename(options.repo), runDate, filesRead, intentFiles, excludedLines: intentParsing.excludedLines, markerNotes: intentParsing.markerNotes, verdictCounts: run.verdictCounts, collectors: run.collectors, parsedFiles: extracted.filesParsed, failedFiles: extracted.errors.length, notParsedImports, spaghettiCoverage: {}, dependencyState, licence };
  await writeReport(output, reportData, intent, sarif.runs[0]?.results ?? [], pseudocode);
  let intentResult = await evaluateIntent(options.repo, output, filesRead, intent, sarif.runs[0]?.results ?? [], pseudocode);
  await attachSourceLines(options.repo, intentResult.results);
  sarif.runs[0]?.results.push(...intentResult.results);
  const spaghetti = await checkSpaghetti(options.repo, filesRead, extracted.symbols, extracted.relations, extracted.errors, dependencyState);
  run.spaghettiCoverage = spaghetti.coverage;
  reportData.spaghettiCoverage = spaghetti.coverage;
  sarif.runs[0]?.results.push(...spaghetti.results);
  await attachSourceLines(options.repo, spaghetti.results);
  if (filesNotParsed > 0) {
    for (const item of sarif.runs[0]?.results ?? []) {
      if (!coverageRules.has(item.ruleId)) continue;
      item.properties.reducedCoverage = { filesNotParsed };
      item.properties.evidence = `${String(item.properties.evidence ?? "")} ${filesNotParsed} files were not parsed.`.trim();
    }
  }

  const checkerResults = [...(sarif.runs[0]?.results ?? [])].filter((item) => item.properties.class !== "INTENT GAP");
  sarif.runs[0]?.tool.driver.rules.push(
    { id: "INTENT-FAIL", shortDescription: { text: "Intent statement failed a local check" } },
    { id: "INTENT-INDETERMINATE", shortDescription: { text: "Intent statement could not be checked" } }
  );
  for (const [index, item] of (sarif.runs[0]?.results ?? []).entries()) {
    item.properties.findingId = `F-${String(index + 1).padStart(4, "0")}`;
  }
  const hotspotIds = new Map<string, string>();
  for (const item of sarif.runs[0]?.results ?? []) {
    if (item.ruleId !== "QUAL-HOTSPOT") continue;
    const place = item.locations[0]?.physicalLocation;
    if (place) hotspotIds.set(`${place.artifactLocation.uri}\0${place.region.startLine}`, String(item.properties.findingId));
  }
  for (const item of spaghetti.results) {
    // Measured SPAGHETTI findings carry no verdict. Coverage findings keep INDETERMINATE.
    if (!["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES"].includes(item.ruleId)) continue;
    const place = item.locations[0]?.physicalLocation;
    const hotspotId = place ? hotspotIds.get(`${place.artifactLocation.uri}\0${place.region.startLine}`) : undefined;
    if (hotspotId) item.properties.evidence = `${String(item.properties.evidence)} This function is also reported as ${hotspotId} (hotspot, limit 50 lines or 10 branch markers)`;
  }
  const suggestionData = await createSuggestions(options.repo, spaghetti.results as Array<{ ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> }>, extracted.symbols, extracted.relations);
  // Write the source results before the output checks read the run files.
  await writeFile(join(output, "findings.sarif"), `${JSON.stringify(sarif, null, 2)}\n`);
  await writeReport(output, reportData, intent, sarif.runs[0]?.results ?? [], pseudocode);
  if (options.verificationRuns?.length) {
    const folders = [...new Set([...options.verificationRuns, output])];
    const drawReport: DrawReport = { strata: [], shapes: [], rule: "", transfer: "" };
    const sample = await drawVerificationSample(folders, undefined, drawReport);
    await writeVerificationFile(output, sample, folders, drawReport);
  }
  intentResult = await evaluateIntent(options.repo, output, filesRead, intent, sarif.runs[0]?.results ?? [], pseudocode, "output", Boolean(options.verificationRuns?.length));
  await attachSourceLines(options.repo, intentResult.results);
  for (const item of intentResult.results) {
    item.properties.findingId = `F-${String((sarif.runs[0]?.results.length ?? 0) + 1).padStart(4, "0")}`;
    sarif.runs[0]?.results.push(item);
  }
  await writeFile(join(output, "suggestions.json"), `${JSON.stringify({ schemaVersion: "1.0", suggestions: suggestionData.suggestions }, null, 2)}\n`);
  await writeFile(join(output, "intent.json"), `${JSON.stringify({ schemaVersion: "1.0", statements: intentResult.records }, null, 2)}\n`);
  await writeFile(join(output, "gap-table.json"), `${JSON.stringify({ schemaVersion: "1.0", counts: intentResult.counts, statements: intentResult.records }, null, 2)}\n`);
  await writeFile(join(output, "findings.sarif"), `${JSON.stringify(sarif, null, 2)}\n`);
  const verdictCounts = { ...intentResult.counts };
  for (const item of checkerResults) {
    const verdict = item.properties.verdict;
    if (verdict === "PASS" || verdict === "FAIL" || verdict === "INDETERMINATE") verdictCounts[verdict] += 1;
  }
  verdictCounts.INDETERMINATE += spaghetti.results.filter((item) => item.properties.verdict === "INDETERMINATE").length;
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
  if (!browserHost) {
    const graph = createGraphStore(join(output, "graph.db"), extracted.symbols, extracted.relations, { startedAt: runDate, repoPath: options.repo, toolVersion: TOOL_VERSION }, graphFindings, graphIntents);
    graph.close();
  }
  return output;
}

function printSkippedFiles(run: { filesRead: string[]; collectors: Array<{ name: string; errors?: string[] }> }): void {
  const errors = run.collectors.find(c => c.name === "tree-sitter")?.errors ?? [];
  for (const file of run.filesRead) {
    if (errors.some(error => error.startsWith(file + ":"))) process.stdout.write(`File not parsed: ${file}.\n`);
  }
}

async function main(args: string[]): Promise<number> {
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(help());
    return 0;
  }
  try {
    if (args[0] === "licence") {
      let repo: string | undefined;
      let ownCode: OwnCode = "not answered";
      let json = false;
      let depth: Depth | undefined;
      let baselinePath: string | undefined;
      for (let i = 1; i < args.length; i++) {
        const key = args[i];
        if (key === "--json") { json = true; continue; }
        const value = args[++i];
        if (!value || value.startsWith("--")) throw new Error("Give a value for " + key + ".");
        if (key === "--repo") repo = resolve(value);
        else if (key === "--summary" && ["beginner", "medium", "advanced"].includes(value)) depth = value as Depth;
        else if (key === "--baseline") baselinePath = value;
        else if (key === "--own-code" && (value === "yes" || value === "no")) ownCode = value;
        else throw new Error("Use --repo and optionally --own-code yes|no or --json.");
      }
      if (json && depth) throw new Error("Use --summary or --json, not both.");
      if (!repo) throw new Error("Give --repo.");
      if (!json && ownCode === "not answered" && process.stdin.isTTY && process.stdout.isTTY) {
        const input = createInterface({ input: process.stdin, output: process.stdout });
        try {
          const answer = (await input.question("Did you write this code? (yes or no)\n")).trim().toLowerCase();
          if (answer === "yes" || answer === "no") ownCode = answer;
        } finally { input.close(); }
      }
      const baseline = baselinePath ? readBaseline(baselinePath) : undefined;
      const result = await inspectLicence(repo, ownCode);
      if (baseline) applyBaseline(result, baseline);
      process.stdout.write(json ? JSON.stringify(result, null, 2) + "\n" : depth ? renderLicenceSummary(result, depth) + "\n" : licenceScreen(result).join("\n") + "\n");
      return 0;
    }
    const options = parseArgs(args);
    const output = await runAudit(options);
    process.stdout.write(`Audit run written to ${output}.\n`);
    const run = JSON.parse(await readFile(join(output, "run.json"), "utf8")) as { filesRead: string[]; collectors: Array<{ name: string; status: string; errors?: string[] }> };
    printSkippedFiles(run);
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
