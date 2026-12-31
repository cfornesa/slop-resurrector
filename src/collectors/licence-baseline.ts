import { sha256 } from "../node-file-layer.js";
import { readFileSync, realpathSync, statSync } from "../node-file-layer.js";
import { dirname, join, resolve } from "../node-file-layer.js";
import { scoreLicence, judged, clearPart } from "./licence-score.js";
import { scoreRules } from "./licence.js";
import type { Licence, Part } from "./licence.js";

export type Baseline = {
  sha256: string; toolVersion: string; rulesVersion: string; repoCommit: string | null; ownCode: Licence["ownCode"]; purpose?: Licence["purpose"];
  previousConcerns?: Array<{ partialFingerprints: Part["partialFingerprints"]; name: string; concern: NonNullable<Part["concern"]> }>;
  counts: { new: number; updated: number; unchanged: number; absent: number };
  absent: Array<{ partialFingerprints: Part["partialFingerprints"]; kind: Part["kind"]; name: string; path: string; answer: Part["answer"]; concern: Part["concern"] }>;
  unsure: Array<{ partialFingerprints: Part["partialFingerprints"]; kind: Part["kind"]; name: string; path: string; answer: Part["answer"]; concern: Part["concern"] }>;
};
type Saved = { data: Licence; sha256: string; fingerprints: boolean };
const fp = (p: Part): string => p.partialFingerprints?.["licencePart/v1"] ?? "";
export function readBaseline(path: string, output?: string): Saved {
  try {
    const target = realpathSync(resolve(path));
    if (output) {
      let out = resolve(output);
      try { out = realpathSync(out); } catch { /* The output need not exist yet. */ }
      if (target === out || target === join(out, "licence.json")) throw Error();
    }
    const file = statSync(target).isDirectory() ? join(target, "licence.json") : target;
    const bytes = readFileSync(file);
    const data = JSON.parse(bytes.toString("utf8")) as Licence;
    if (!data || !Array.isArray(data.parts) || !Array.isArray(data.notRead) || typeof data.toolVersion !== "string" || typeof data.rulesVersion !== "string" || !["yes", "no", "not answered"].includes(data.ownCode)) throw Error();
    const fingerprints = data.parts.length > 0 && data.parts.every(p => p && /^[a-f0-9]{64}$/.test(fp(p)));
    if (fingerprints && new Set(data.parts.map(fp)).size !== data.parts.length) throw Error();
    return { data, sha256: sha256(bytes), fingerprints };
  } catch {
    throw Error("The tool could not read the baseline: " + path + ".\nGive a baseline that is not the output folder.");
  }
}
const fields = ["version", "dev", "foundIn", "declaredLicenceId", "licenceId", "chosen", "file", "answer", "conditions", "reason", "evidenceHash"] as const;
const namedBaselines = new WeakMap<Licence, Saved>();
export function applyBaseline(current: Licence, saved: Saved): void {
  namedBaselines.set(current, saved);
  if (!saved.fingerprints || current.notRead.some(n => n.name === "licence inspection")) return;
  const old = new Map(saved.data.parts.map(p => [fp(p), p]));
  const counts: Baseline["counts"] = { new: 0, updated: 0, unchanged: 0, absent: 0 };
  for (const p of current.parts) {
    const prior = old.get(fp(p));
    const state = !prior ? "new" : fields.some(k => JSON.stringify(p[k]) !== JSON.stringify(prior[k])) ? "updated" : "unchanged";
    p.baselineState = state;
    counts[state]++;
    old.delete(fp(p));
  }
  const absent: Baseline["absent"] = [];
  const unsure: Baseline["unsure"] = [];
  for (const p of old.values()) {
    const entry = { partialFingerprints: p.partialFingerprints, kind: p.kind, name: p.name, path: p.path, answer: p.answer, concern: p.concern ?? null };
    const unread = current.notRead.some(n => {
      if (n.reason === "indirect packages are not listed") return p.kind === "dependency" && (n.path === "." || p.path.startsWith(n.path + "/"));
      const path = n.path.replace(/\/$/, "");
      return path === "." || p.path === path || p.path.startsWith(path + "/") || !!p.file && (p.file === path || p.file.startsWith(path + "/"));
    });
    if (unread) unsure.push(entry);
    else { absent.push(entry); counts.absent++; }
  }
  current.baseline = { sha256: saved.sha256, toolVersion: saved.data.toolVersion, rulesVersion: saved.data.rulesVersion,
    repoCommit: saved.data.repoCommit, ownCode: saved.data.ownCode, purpose: saved.data.purpose, counts, absent, unsure,
    previousConcerns: saved.data.parts.filter(p => judged(p, saved.data.ownCode) && !clearPart(p) && p.concern)
      .map(p => ({ partialFingerprints: p.partialFingerprints, name: p.name, concern: p.concern! }))
      .sort((a,b) => a.partialFingerprints["licencePart/v1"].localeCompare(b.partialFingerprints["licencePart/v1"], "en")) };
  current.score = scoreLicence(current, current.baseline, scoreRules);
}
export function baselineScreen(result: Licence, saved?: Saved): string[] {
  if (!saved) return ["No baseline was named. The tool compared nothing."];
  const b = result.baseline;
  if (!b) return ["The baseline has no part fingerprints. The tool compared nothing."];
  const out = ["Since the baseline: " + b.counts.new + " new, " + b.counts.updated + " changed, " + b.counts.absent + " gone, " + b.counts.unchanged + " unchanged."];
  const old = new Map(saved.data.parts.map(p => [fp(p), p]));
  for (const p of result.parts) {
    if (p.baselineState === "new") out.push(p.name + " is new. Its answer is " + p.answer + ".");
    if (p.baselineState === "updated") out.push(p.name + " changed. Its answer was " + old.get(fp(p))!.answer + " and is now " + p.answer + ".");
  }
  for (const p of b.absent) out.push(p.name + " is gone. Its answer was " + p.answer + ".");
  for (const p of b.unsure) out.push("The tool could not tell whether " + p.name + " is gone.");
  if (b.rulesVersion !== result.rulesVersion) out.push("The rules changed between the two runs. Some changes may come from the rules.");
  if (b.ownCode !== result.ownCode) out.push("The own-code answer differs between the two runs. Some changes may come from that answer.");
  return out;
}

export function screenBaseline(result: Licence): string[] {
  return baselineScreen(result, namedBaselines.get(result));
}
