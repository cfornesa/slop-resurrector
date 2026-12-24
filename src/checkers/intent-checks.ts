import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { absenceCheck } from "./absence-checks.js";
import { definitionFailOnly, sumFailOnly, evidenceCheck } from "./evidence-checks.js";
import { compare } from "../play/progress.js";
import type { Item, Run } from "../play/types.js";
import type { IntentRecord, IntentVerdict } from "../intent/registry.js";

export type CheckResult = { verdict: IntentVerdict; evidence: string };
export type Context = { repo: string; output: string; sampleAvailable?: boolean; records: IntentRecord[]; findings: Array<{ properties: Record<string, unknown>; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number } } }> }> };
export type Check = { id: string; fingerprint: string; clauses: string; phase: "source" | "output"; needsSample?: boolean; grade?: "D" | "R" | "S"; cases?: string; run: (context: Context, record: IntentRecord) => Promise<CheckResult> };
const result = (valid: boolean, evidence: string): CheckResult => ({ verdict: valid ? "PASS" : "FAIL", evidence });
const unknown = (evidence: string): CheckResult => ({ verdict: "INDETERMINATE", evidence });
export const fingerprint = (text: string): string => createHash("sha256").update(text.replace(/\s+/g, " ").trim()).digest("hex");
const read = (root: string, file: string): Promise<string> => readFile(join(root, file), "utf8");

async function intentIds({ repo, records }: Context, record: IntentRecord): Promise<CheckResult> {
  let raw: string;
  try { raw = await read(repo, record.sourceFile); } catch { return unknown("The named intent file cannot be read."); }
  const lines = raw.split(/\r?\n/);
  let section = false;
  let missing = 0;
  const ids: string[] = [];
  for (const line of lines) {
    if (/^## /.test(line)) section = /^## [345]\. /.test(line);
    if (!section || !/^\s*[-*+]\s+/.test(line)) continue;
    const id = line.match(/^\s*[-*+]\s+((?:FR-[A-Z]{2,5}-\d{2}|(?:NFR|ACC|KILL)-\d{2})):/)?.[1];
    if (id) ids.push(id); else missing++;
  }
  const unique = new Set(ids);
  const rows = ids.every(id => records.filter(r => r.sourceFile === record.sourceFile && r.id === id).length === 1);
  return result(!missing && ids.length > 0 && unique.size === ids.length && rows, `The raw file has ${ids.length} ID lines, ${ids.length - unique.size} repeated IDs, and ${missing} bullets without IDs. Each ID must have one gap table row.`);
}

async function companion({ repo }: Context): Promise<CheckResult> {
  try {
    const manifest = JSON.parse(await read(repo, "package.json")) as { scripts?: Record<string, string> };
    const command = manifest.scripts?.play ?? "";
    const cli = await read(repo, "src/play/cli.ts");
    const imports = await read(repo, "src/play/import.ts");
    const state = await read(repo, "src/play/state.ts");
    const names = await readdir(join(repo, "src/play"));
    const sources = await Promise.all(names.filter(n => n.endsWith(".ts") && n !== "checks.ts").map(n => read(repo, "src/play/" + n)));
    const network = /\b(?:fetch\s*\(|https?\.request\s*\(|from\s+["'](?:node:)?https?["']|require\(["'](?:node:)?https?["']\)|axios\.)/;
    return result(command === "node dist/play/cli.js" && cli.includes("readRun") && imports.includes("readRun") && state.includes("statePath") && state.includes("appendFile") && !sources.some(s => network.test(s)),
      "The play command reads run folders and appends local decisions. The play source scan found " + (sources.some(s => network.test(s)) ? "a network API." : "no network API."));
  } catch { return unknown("The companion command source cannot be read."); }
}

type Quote = { file?: string; line?: number | null; text?: string | null; cut?: boolean; reason?: string };
async function outputFiles(context: Context): Promise<{ html: string; sample: string; sarif: Array<{ properties: Record<string, unknown>; locations: Context["findings"][number]["locations"] }> } | undefined> {
  try {
    const [html, sample, raw] = await Promise.all([read(context.output, "report.html"), read(context.output, "verification-sample.md"), read(context.output, "findings.sarif")]);
    const sarif = JSON.parse(raw).runs?.[0]?.results;
    if (!Array.isArray(sarif)) return undefined;
    return { html, sample, sarif };
  } catch { return undefined; }
}
const escapeHtml = (s: string): string => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
async function quotes(context: Context): Promise<CheckResult> {
  const data = await outputFiles(context);
  if (!data) return unknown("A report, SARIF file, and verification sample are required.");
  let bad = 0;
  for (const finding of data.sarif) {
    const quotes = finding.properties.sourceLine as Quote[] | undefined;
    if (!quotes?.length) { bad++; continue; }
    for (const q of quotes) {
      if (typeof q.text === "string") {
        if (!q.file || !q.line) { bad++; continue; }
        try {
          const line = (await read(context.repo, q.file)).split(/\r?\n/)[q.line - 1];
          const chars = [...(line ?? "")];
          const expected = chars.length > 200 ? chars.slice(0, 200).join("") + "[cut]" : line;
          if (line === undefined || q.text !== expected || Boolean(q.cut) !== (chars.length > 200)) bad++;
        } catch { bad++; }
        if (["QUALITY", "POTENTIAL BUG", "SPAGHETTI CODE"].includes(String(finding.properties.class)) && !data.html.includes(escapeHtml(q.text))) bad++;
      } else if (!q.reason) bad++;
    }
  }
  const blocks = data.sample.split(/\n(?=- (?:Item \d+|I\d+)\b)/).slice(1);
  if (!blocks.length || blocks.some(b => !b.includes("Quoted source text:") || !/ {6}- .+/.test(b))) bad++;
  return result(bad === 0, `${data.sarif.length} SARIF findings and ${blocks.length} sample items were checked for source text or a reason. ${bad} checks failed.`);
}
async function lists(context: Context): Promise<CheckResult> {
  const data = await outputFiles(context);
  if (!data) return unknown("A report and verification sample are required.");
  const sections = ["quality-findings", "potential-bug-findings", "spaghetti-code-findings"].map(id => data.html.split(`<section id="${id}">`)[1]?.split("</section>")[0] ?? "");
  const blocks = data.sample.split(/\n(?=- (?:Item \d+|I\d+)\b)/).slice(1);
  const valid = sections.every(s => s.includes("<ul>") && !/<table[ >]/i.test(s) && (!s.includes("<strong>Class:</strong>") || ["Anchors:", "Evidence:", "Quoted source text:", "Layered explanation:"].every(t => s.includes(t)))) &&
    blocks.length > 0 && blocks.every(b => ["  - Subject repo:", "  - Finding ID:", "  - Class:", "  - Anchors:", "  - Finding:", "  - Quoted source text:"].every(t => b.includes(t)) && !/^\s*\|/m.test(b)) &&
    /<section id="gap-table">[\s\S]*?<table>/.test(data.html);
  return result(valid, `The report finding sections and ${blocks.length} nested sample blocks were checked. The gap table was checked separately.`);
}
async function verification(context: Context): Promise<CheckResult> {
  const data = await outputFiles(context);
  if (!data) return unknown("A verification sample is required.");
  const blocks = data.sample.split(/\n(?=- (?:Item \d+|I\d+)\b)/).slice(1);
  const intro = data.sample.split("## Hand check totals")[0] ?? "";
  const paths = [...data.sample.matchAll(/  - Repo path: (.+)/g)].map(m => m[1]!);
  const instructions = ["Read the code at each anchor", "Mark each item correct or not correct", "Quote the code or fact", "Change no code", "Write the marks into a copy", "locate the repo by its name or report the item INDETERMINATE"];
  const valid = instructions.every(s => intro.includes(s)) && paths.length > 0 && paths.every(p => intro.includes(p)) && blocks.length > 0 &&
    blocks.every(b => ["  - Subject repo:", "  - Repo path:", "  - Finding ID:", "  - Class:", "  - Anchors:", "  - Finding:", "  - Quoted source text:", "  - Evidence:\n"].every(s => b.includes(s)) && /  - (?:Verdict|Reason mark):\s*$/m.test(b) && /  - Evidence:[ \t]*$/m.test(b));
  return result(valid, `The instructions, paths, and ${blocks.length} item fields were checked. Person clauses were not checked. The actions of the verifying agent and the owner were not checked.`);
}

// The report marks source quotations with q and statements in the second gap-table cell.
async function sentenceLength(context: Context): Promise<CheckResult> {
  const html = await read(context.output, "report.html");
  const scope = "This check searches report.html only. Command line text, prompt files, and the verification file are not searched.";
  if (!/<body[ >]/i.test(html)) return unknown("The report body is missing. " + scope);
  const text = html
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<q\b[^>]*>[\s\S]*?<\/q>/gi, "")
    .replace(/<section id="gap-table">[\s\S]*?<\/section>/gi, section =>
      section.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, row => {
        let cell = 0;
        return row.replace(/<td\b[^>]*>[\s\S]*?<\/td>/gi, value => ++cell === 2 ? "" : value);
      }))
    .replace(/<\/?(?:p|li|td|th|h[1-6]|div|section|article|header|main|ul|ol|tr|br)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|nbsp);/gi, (entity, name: string) => {
      const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
      if (name[0] === "#") {
        const value = name[1]?.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
        return value <= 0x10ffff ? String.fromCodePoint(value) : entity;
      }
      return named[name.toLowerCase()] ?? entity;
    });
  for (const part of text.split(/[.!?\n]+/)) {
    const sentence = part.trim().replace(/\s+/g, " ");
    const count = sentence ? sentence.split(" ").length : 0;
    if (count > 25) return { verdict: "FAIL", evidence: `The sentence "${sentence}" has ${count} words. ${scope}` };
  }
  return unknown("No sentence over 25 words was found. One report cannot prove all output is clean. " + scope);
}

async function resolvedCases() {
  const item: Item = { matchKey: "key", ordinal: 1, ruleId: "SPG-PARAMS", class: "SPAGHETTI CODE",
    verdict: null, likelihood: null, file: "a.ts", scope: "f", message: "Finding", quote: "line",
    evidence: "fact", anchors: ["a.ts:1"], runFindingId: "F-1", suggestion: null, effect: null,
    pseudo: [], matches: [], prompts: {} };
  const first: Run = { type: "run-imported", seq: 1, importedAt: "now", repoPath: "/fixture",
    toolVersion: "0.8.0", runDate: "today", runFolder: "/first", intentFiles: ["SRS.md"],
    collectors: [], dependencyState: {}, filesRead: ["a.ts"], failedFiles: [],
    unresolvedCounts: { imports: 0, calls: 0 }, intentVerdicts: [], items: [item] };
  const next: Run = { ...first, seq: 2, runFolder: "/second", items: [] };
  return [
    ["file parsed", next, true],
    ["anchor file deleted", { ...next, filesRead: [], deletedFiles: ["a.ts"] }, true],
    ["file not parsed", { ...next, filesRead: [], failedFiles: ["a.ts"] }, false],
    ["file out of scope", { ...next, filesRead: [] }, false]
  ].map(([name, run, expected]) => {
    const state = compare(first, run as Run).states[0]?.state;
    return { name: String(name), ok: (state === "Resolved") === expected, gave: String(state) };
  });
}

export const intentChecks: Check[] = [
  { id: "FR-EXT-03", fingerprint: "2aa588f00fa5d37c609836a62899b061dd6e2ada58eab77b435f6ea9ff58b8d6", clauses: "Defect search, FAIL only", phase: "source", grade: "D", cases: "FR-EXT-03", run: () => definitionFailOnly() },
  { id: "FR-PSE-03", fingerprint: "c9ecb42247acf8ee39e957ac09aebf13eea69b2059b3097e6aa3dbc18e246e9a", clauses: "Defect search, FAIL only", phase: "source", grade: "D", cases: "FR-PSE-03", run: () => sumFailOnly() },
  { id: "NFR-05", fingerprint: "f7c3b4790de2a511d1da282a69f579543b2551e5c2c02b2624236c104f1c4d18", clauses: "Report sentence length", phase: "output", needsSample: false, run: sentenceLength },
  { id: "FR-PLY-05", fingerprint: "a7b966448040f67f239e57bbbe33391e5e53bbcfa20baf98fb8a8988228825a2", clauses: "Bounded absence", phase: "source", grade: "D", cases: "FR-PLY-05", run: (context) => absenceCheck("FR-PLY-05", context) },
  { id: "FR-PLY-07", fingerprint: "a2dddf5a155642d0bbb081ea1b4a7a684c979b7ee8c2a21f46d40a8ecc3cd9cd", clauses: "Bounded absence", phase: "source", grade: "S", cases: "FR-PLY-07", run: (context) => absenceCheck("FR-PLY-07", context) },
  { id: "FR-META-03", fingerprint: "53f7cc4e8416fa7fc94df43113400a18c70620e7da08f4071650f80d5a123d02", clauses: "Bounded absence", phase: "source", grade: "S", cases: "FR-META-03", run: (context) => absenceCheck("FR-META-03", context) },
  { id: "FR-PLY-02", fingerprint: "c5569d87f4b904d0016b846ff3a4b0937365af84437ac999d39d35718d15afb8", clauses: "Bounded absence", phase: "source", grade: "S", cases: "FR-PLY-02", run: (context) => absenceCheck("FR-PLY-02", context) },
  { id: "FR-INT-01", fingerprint: "3b5577a6340a2d2b5a0f35612c544c575d26ef865578d88e745959ed8da7b62d", clauses: "Bounded absence", phase: "source", grade: "D", cases: "FR-INT-01", run: (context) => absenceCheck("FR-INT-01", context) },
  { id: "FR-PLY-01", fingerprint: "78b918fbb2015c6a28ea459c70528750d8d4507e6ee1ab9b75719d88e0d307bd", clauses: "Bounded absence", phase: "source", grade: "S", cases: "FR-PLY-01", run: (context) => absenceCheck("FR-PLY-01", context) },
  { id: "NFR-02", fingerprint: "bdb1b714b452b0889db7633035637fafbc2b374ac435d558f2b2411b3c11db88", clauses: "Bounded absence", phase: "source", grade: "S", cases: "NFR-02", run: (context) => absenceCheck("NFR-02", context) },
  { id: "FR-EXT-01", fingerprint: "ceb7066b3f0c0370719adf942571efec99c44491c455f3d52a7c53b86a601c50", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-EXT-01", needsSample: false, run: (context) => evidenceCheck("FR-EXT-01", context) },
  { id: "FR-EXT-02", fingerprint: "0db4ce2f625cf546db1211a2712d0685ca4f1cbf4911135bed6bcfae32246938", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-EXT-02", needsSample: false, run: (context) => evidenceCheck("FR-EXT-02", context) },
  { id: "FR-QUAL-02", fingerprint: "0b92086f0d448faad95a01d204ec41e24f80e8a558ec5bcfecfbbc740641b947", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-QUAL-02", needsSample: false, run: (context) => evidenceCheck("FR-QUAL-02", context) },
  { id: "FR-QUAL-03", fingerprint: "254fe247eee3a9053ea26c1f6c268441fa360af3d712292ff335587f04bc7d66", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-QUAL-03", needsSample: false, run: (context) => evidenceCheck("FR-QUAL-03", context) },
  { id: "FR-QUAL-04", fingerprint: "ee6651e0eb6c8a761893824def698929b9544539aafc69227f7e418e0a9bd502", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-QUAL-04", needsSample: false, run: (context) => evidenceCheck("FR-QUAL-04", context) },
  { id: "FR-BUG-01", fingerprint: "f03ecfd17468de07b35ee771605f255cd6c5a1f68587e512a52bb3e57df4a38f", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-BUG-01", needsSample: false, run: (context) => evidenceCheck("FR-BUG-01", context) },
  { id: "FR-BUG-02", fingerprint: "a766c1c8c26d034370645eb3d256b43b052dd493fb46fb969e79805f1c271534", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-BUG-02", needsSample: false, run: (context) => evidenceCheck("FR-BUG-02", context) },
  { id: "FR-BUG-03", fingerprint: "595a96764432e9c78c08f14b63656e46a747aab77e237f161b39c47819e699d6", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-BUG-03", needsSample: false, run: (context) => evidenceCheck("FR-BUG-03", context) },
  { id: "FR-BUG-04", fingerprint: "08e7215c4783bda32e50101a7901948e681db5f38ef23b494b56ceab36351f54", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-BUG-04", needsSample: false, run: (context) => evidenceCheck("FR-BUG-04", context) },
  { id: "FR-META-01", fingerprint: "f337e1c59dfb9a83b75d7245018391eedc2ce6cd48a8992a37a43dfeb428c377", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-META-01", needsSample: false, run: (context) => evidenceCheck("FR-META-01", context) },
  { id: "FR-META-02", fingerprint: "56cc69fc8dea5d95d232292f61c613d0009d44276422804ca6b9c91bfb0cdf02", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-META-02", needsSample: false, run: (context) => evidenceCheck("FR-META-02", context) },
  { id: "FR-SPG-01", fingerprint: "50aa7a87ba0e5c9be454682a639d5e3cd668ea49f06662fe14f8ddfdef8b634f", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-01", needsSample: false, run: (context) => evidenceCheck("FR-SPG-01", context) },
  { id: "FR-SPG-02", fingerprint: "dda1105080b78c6f6e3090e47b91cdaca2c5b38ffd3d3fb77b4d5b6a9cc19809", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-02", needsSample: false, run: (context) => evidenceCheck("FR-SPG-02", context) },
  { id: "FR-SPG-03", fingerprint: "cb95ca21c8fed440cce3a86c87b606e797c9c96ce86698aa7f6e77bcd4190b18", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-03", needsSample: false, run: (context) => evidenceCheck("FR-SPG-03", context) },
  { id: "FR-SPG-04", fingerprint: "97c0d3ece23174180e4817f215a33e2a8e4f641315623de4e0f88d03660275e5", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-04", needsSample: false, run: (context) => evidenceCheck("FR-SPG-04", context) },
  { id: "FR-SPG-05", fingerprint: "c52944ea973b5562a41cab43618e8cbcc3a75c61dbcf30ccca69ea0f25b25644", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-05", needsSample: false, run: (context) => evidenceCheck("FR-SPG-05", context) },
  { id: "FR-SPG-06", fingerprint: "545a268cf4a0e22802bb1a06de5d855831f1a7ce70613a9151f937c5fba6f340", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-SPG-06", needsSample: false, run: (context) => evidenceCheck("FR-SPG-06", context) },
  { id: "FR-PLY-04", fingerprint: "5dfb42e52890aaaeea1b3613ad9f82bea518b2a57f0639d717fd9f704ba2c30b", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-PLY-04", needsSample: false, run: (context) => evidenceCheck("FR-PLY-04", context, resolvedCases) },
  { id: "FR-PLY-06", fingerprint: "854504fb5b121950c6e8647e140433302ff8fbb28824deb418f87deb75a47116", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-PLY-06", needsSample: false, run: (context) => evidenceCheck("FR-PLY-06", context) },
  { id: "FR-INT-04", fingerprint: "99c3ba41aefc89698c8288339346c9a7fed255a90759859ba175b93e37d6ea7e", clauses: "Named fixture cases", phase: "output", grade: "R", cases: "FR-INT-04", needsSample: false, run: (context) => evidenceCheck("FR-INT-04", context) },
  { id: "FR-IF-02", fingerprint: "27890c864560f6bf6b0bed2aab4b71ed48e99bcaabeed604257655d9deb24c93", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-IF-02", needsSample: false, run: (context) => evidenceCheck("FR-IF-02", context) },
  { id: "FR-PLY-03", fingerprint: "1d522a7218358acca86dab407aada9c756544654ed279d948158c860bc1b9e64", clauses: "Named fixture cases", phase: "source", grade: "D", cases: "FR-PLY-03", needsSample: false, run: (context) => evidenceCheck("FR-PLY-03", context) },
  { id: "INT-003", fingerprint: "e2c8685245c0d983257e46052fd61492deb69c4ce3be8842d912775f080775c7", clauses: "Raw requirement IDs and gap table rows", phase: "source", run: intentIds },
  { id: "INT-006", fingerprint: "630302c0e7808dcd1ad12cb0d7b0e1f17d670035e13bef96560c8f241017da63", clauses: "Local companion command and state", phase: "source", run: companion },
  { id: "FR-REP-06", fingerprint: "1c537daeac209982e2b66232de751e6c7adbd9b03850f394e8bd67e34e2ba764", clauses: "Source quotes and reasons", phase: "output", run: quotes },
  { id: "FR-REP-08", fingerprint: "51c86e21f64e197acec82a76709f0fb2be8f2cbc9ead2e26954036453a208c2f", clauses: "Nested finding lists and gap table", phase: "output", run: lists },
  { id: "FR-REP-09", fingerprint: "dec1000ed9ef7031cc8bedaa2325e7be2ef8ec38cce277222e9a76a19d31effc", clauses: "Verification file instructions and fields", phase: "output", run: verification }
];

export async function runRegisteredCheck(context: Context, record: IntentRecord, self: boolean, phase: Check["phase"]): Promise<CheckResult | undefined> {
  if (!self || record.sourceFile !== "SRS.md") return undefined;
  const check = intentChecks.find(c => c.id === record.id && c.phase === phase);
  if (!check) return undefined;
  if (fingerprint(record.text) !== check.fingerprint) return unknown("The statement text changed after this check was written.");
  if ((check.needsSample ?? (check.phase === "output")) && context.sampleAvailable === false) return unknown("A verification sample from two earlier run folders is required.");
  if (check.grade && resolve(context.repo) !== resolve(dirname(fileURLToPath(import.meta.url)), "../..")) return unknown("The fixture check requires the running tool package root.");
  try { return await check.run(context, record); }
  catch (error) { return unknown("The check could not run: " + String(error)); }
}

export function checkBugLabels(existing: Array<{ ruleId: string; properties: Record<string, unknown> }>): CheckResult {
  const bugs = existing.filter(item => item.ruleId.startsWith("BUG-"));
  const decided = bugs.filter(item => item.properties.verdict !== "INDETERMINATE");
  const valid = decided.every(item => item.properties.verdict === "POTENTIAL" && typeof item.properties.evidence === "string" && item.properties.evidence.trim().length > 0);
  return { verdict: !decided.length ? "INDETERMINATE" : valid ? "PASS" : "FAIL", evidence: `${decided.length} bug findings were checked. ${bugs.length - decided.length} INDETERMINATE items were left out. Each decided finding must have POTENTIAL and evidence.` };
}
