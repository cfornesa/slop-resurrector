import type { Concern, Licence, Part } from "./licence.js";
import type { Baseline } from "./licence-baseline.js";

export type ScoreRules = { passMark: number; badgeMarks: number[]; points: Record<Concern, number> };
type Row = { concern: Concern; count: number; value: number; points: number };
export type Score = {
  clear: number; total: number; rate: number | null; complete: boolean; passMark: number;
  passed: boolean; badgeLevel: number | null; nextLevel: { level: number; clearParts: number } | null; open: Row[]; openPoints: number;
  settled: Row[] | null; settledPoints: number | null;
};
export const classes: Concern[] = ["forbidden", "no-licence", "two-licences", "text-not-known", "unknown-name", "not-read"];
export const classWords: Record<Concern, string> = {
  forbidden: "Forbidden use", "no-licence": "No licence", "two-licences": "Two licences",
  "text-not-known": "Text not known", "unknown-name": "Unknown licence", "not-read": "Not read"
};
export const changes: Record<Concern, string> = {
  forbidden: "Remove or replace this part, or get a separate permission. The tool cannot see a separate permission.",
  "no-licence": "A later version of the part may add a licence. You may also remove or replace it.",
  "two-licences": "The part must state the same licence as its licence file. You may also remove or replace it.",
  "text-not-known": "A later version may ship a known text, or the tool may add this text after review.",
  "unknown-name": "The tool must add this licence to its list, or the part must change its licence.",
  "not-read": "Install the packages or fix the file, then run the command again."
};
export const judged = (p: Part, own: Licence["ownCode"]): boolean => !p.dev && !(p.kind === "root" && own === "yes");
export const fingerprint = (p: Pick<Part, "partialFingerprints">): string => p.partialFingerprints["licencePart/v1"];
export function clearPart(p: Part): boolean { return p.answer === "Allowed" || p.answer === "Allowed with conditions"; }
export function incompleteEntries(data: Licence): Licence["notRead"] {
  return data.notRead.filter(n => {
    const part = data.parts.find(p => p.path === n.path);
    if (n.reason === "not installed" && part) return false;
    if (part?.dev && n.reason !== "indirect packages are not listed") return false;
    return true;
  });
}
function rows(counts: Map<Concern, number>, rules: ScoreRules): Row[] {
  return classes.filter(c => counts.has(c)).map(concern => {
    const count = counts.get(concern)!;
    const value = rules.points[concern];
    return { concern, count, value, points: count * value };
  });
}
export function scoreLicence(data: Licence, baseline: Baseline | undefined, rules: ScoreRules): Score {
  const parts = data.parts.filter(p => judged(p, data.ownCode));
  const clear = parts.filter(clearPart).length;
  const total = parts.length;
  const complete = incompleteEntries(data).length === 0;
  const rate = total ? Math.floor(100 * clear / total) : null;
  const forbidden = parts.some(p => p.answer === "Not allowed");
  const passed = !!total && complete && !forbidden && 100 * clear >= rules.passMark * total;
  const badgeLevel = !passed ? null : rules.badgeMarks.reduce((level, mark, i) => 100 * clear >= mark * total ? i + 1 : level, 0) || null;
  const nextIndex = badgeLevel ?? 0;
  const nextLevel = total && complete && !forbidden && nextIndex < rules.badgeMarks.length
    ? { level: nextIndex + 1, clearParts: Math.ceil(rules.badgeMarks[nextIndex]! * total / 100) - clear } : null;
  const counts = new Map<Concern, number>();
  for (const p of parts) if (!clearPart(p) && p.concern) counts.set(p.concern, (counts.get(p.concern) ?? 0) + 1);
  const open = rows(counts, rules);
  let settled: Row[] | null = null;
  if (baseline && baseline.rulesVersion === data.rulesVersion && baseline.ownCode === data.ownCode && (baseline.purpose ? baseline.purpose === data.purpose : data.purpose === "open" || data.purpose === "adopt")) {
    const current = new Map(data.parts.map(p => [fingerprint(p), p]));
    const absent = new Set(baseline.absent.map(fingerprint));
    const reopened = new Set(parts.filter(p => p.baselineState === "new" && !clearPart(p)).map(p => JSON.stringify([p.name, p.concern])));
    const done = new Map<Concern, number>();
    for (const old of baseline.previousConcerns ?? []) {
      const now = current.get(fingerprint(old));
      const resolved = now ? judged(now, data.ownCode) && clearPart(now) : absent.has(fingerprint(old)) && !reopened.has(JSON.stringify([old.name, old.concern]));
      if (resolved) done.set(old.concern, (done.get(old.concern) ?? 0) + 1);
    }
    settled = rows(done, rules);
  }
  const sum = (list: Row[]): number => list.reduce((n, r) => n + r.points, 0);
  return { clear, total, rate, complete, passMark: rules.passMark, passed, badgeLevel, nextLevel,
    open, openPoints: sum(open), settled, settledPoints: settled === null ? null : sum(settled) };
}
export function scoreLines(data: Licence): string[] {
  const s = data.score!;
  const out: string[] = [];
  if (!s.total) out.push("There is no part to judge, so there is no rate.");
  else {
    out.push("Clear rate: " + s.clear + " of " + s.total + (s.total === 1 ? " part, " : " parts, ") + s.rate + "%.",
      "This is a clear rate, not an accuracy rate. It does not say how often the tool is right.",
      "Pass mark: " + s.passMark + "%.");
    if (!s.complete) out.push("The tool could not read everything. This rate covers only the listed parts, and no badge is given.");
    else if (data.parts.some(p => judged(p, data.ownCode) && p.answer === "Not allowed")) out.push("This report does not pass, because a part reads Not allowed.");
    else if (s.passed) out.push("This report passes and has badge level " + s.badgeLevel + " of 3.");
    else {
      const n = Math.ceil(s.passMark * s.total / 100) - s.clear;
      out.push("This report does not pass. " + n + (n === 1 ? " more clear part would pass." : " more clear parts would pass."));
    }
    if (s.nextLevel) {
      const n = s.nextLevel.clearParts;
      out.push(n + (n === 1 ? " more clear part would reach" : " more clear parts would reach") + " badge level " + s.nextLevel.level + ".");
    }
    if (s.badgeLevel) out.push("The badge does not change the answer. The answer is still " + data.answer + ".");
  }
  out.push("Open points: " + s.openPoints + ".");
  for (const r of s.open) out.push(classWords[r.concern] + ": " + r.count + " × " + r.value + " = " + r.points + ".");
  if (data.baseline) {
    if (s.settled === null) out.push("Points are not settled between these runs, because the rules, the purpose or the own-code answer changed.");
    else {
      out.push("Points settled since the baseline: " + s.settledPoints + ".");
      for (const r of s.settled) out.push(classWords[r.concern] + ": " + r.count + " × " + r.value + " = " + r.points + ".");
    }
  }
  return out;
}
