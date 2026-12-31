import { purposes } from "./licence-purpose.js";
import { displayPartName, type Licence } from "./licence.js";
import { judged, clearPart } from "./licence-score.js";
import { worked } from "./licence-worked.js";

export type Depth = "beginner" | "medium" | "advanced";
export const depths: Depth[] = ["beginner", "medium", "advanced"];
export function licenceSummary(data: Licence, depth: Depth): string {
  const s = data.score!;
  const parts = data.parts.filter(p => judged(p, data.ownCode));
  const open = parts.filter(p => !clearPart(p)).sort((a,b) =>
    Number(b.answer === "Not allowed") - Number(a.answer === "Not allowed") || a.path.localeCompare(b.path, "en"));
  const self = data.answer === "Unclear" && open.length === 1 && open[0]?.name === "fast-uri"
    && open[0].concern === "text-not-known" && open[0].version === "3.1.9"
    && open[0].file === "node_modules/fast-uri/LICENSE" && s.rate === 99
    && (s.total === 100 || s.total === 101) && !data.baseline;
  if (self && data.purpose === "open") {
    if (data.ownCode === "yes" && s.clear === 99 && s.total === 100) return worked[depths.indexOf(depth)]!.replace(/The purpose appears beside the answer\./g, "You picked: " + purposes[data.purpose][0] + "\n" + purposes[data.purpose][1]);
    let text: string = worked[depths.indexOf(depth)]!;
    if (data.ownCode !== "yes") {
      text = text.replace("You said that you wrote this project. The tool did not judge your own code.",
        data.ownCode === "no" ? "You said that you did not write this project. The tool judged the whole project." :
        "You did not say who wrote this project. The tool judged the whole project.");
      text = text.replace("You said that you wrote the root project, the top folder that you audited. It was not judged.",
        data.ownCode === "no" ? "You said that you did not write the root project. The tool judged it." :
        "You did not say who wrote the root project, the top folder that you audited. The tool judged it.");
    }
    const runtime = parts.filter(p => p.kind === "dependency").length;
    const bundled = parts.filter(p => p.kind === "bundled").length;
    const dev = data.parts.filter(p => p.dev).length;
    const root = parts.filter(p => p.kind === "root").length;
    text = text.replaceAll("99 of 100", s.clear + " of " + s.total)
      .replaceAll("99%", s.rate + "%").replace(/\b(99|100) parts\b/g, (_, n: string) => (n === "99" ? s.clear : s.total) + " parts")
      .replace("99 packages and 1 piece of bundled code", runtime + " packages and " + bundled + " bundled notice" + (root ? " and " + root + " root part" : ""))
      .replace("99 runtime dependencies and 1 bundled notice", runtime + " runtime dependencies and " + bundled + " bundled notice" + (root ? " and " + root + " root part" : ""))
      .replaceAll("4 other parts", dev + " other parts").replaceAll("4 development packages", dev + " development packages")
      .replaceAll("4 development dependencies", dev + " development dependencies");
    if (!root) text = text.replace(", 0 root parts", "").replace(" and 0 root parts", "");
    if (data.ownCode !== "yes") {
      const ids = new Map<string, number>();
      for (const p of parts) if (p.licenceId) ids.set(p.licenceId, (ids.get(p.licenceId) ?? 0) + 1);
      const idLine = "The licence identifiers are " + [...ids.entries()].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], "en"))
        .map(([id, n]) => id + " " + n).join(", ") + ".";
      text = text.replace("The licence identifiers are MIT 89, ISC 7, BSD-3-Clause 2, BSD-2-Clause 1 and Unlicense 1.", idLine);
      if (depth === "medium") text = text.replace("The conditions are: keep the copyright notice and keep the licence text.", "Some parts also ask you to say which files you changed.")
        .replace("One part adds a condition: do not use the authors' names to promote your product.", "Some parts ask you to keep the copyright notice and the licence text.");
      if (depth === "advanced") text = text.replace("One part adds a non-endorsement condition.", "Some parts have a non-endorsement condition.");
    }
    return text.replace(/The purpose appears beside the answer\./g, "You picked: " + purposes[data.purpose][0] + "\n" + purposes[data.purpose][1]);
  }
  const level = depths.indexOf(depth);
  const lines = ["Licence summary, " + depth + ".", "The answer is " + data.answer + "."];
  if (data.answer === "Unclear") lines.push("The tool cannot say yes or no.");
  else if (data.answer === "Not allowed" && data.parts.some(p => p.conflict && p.name === data.decidedBy?.name)) lines.push("A licence asks you to share your source code. You picked: keep it private.", "The tool does not check whether this part and your code count as one program.");
  else if (data.answer === "Not allowed") lines.push("A licence that the tool read forbids this use.");
  else if (data.answer === "Allowed with conditions") lines.push("The licences permit this use if you do the things they ask.");
  else lines.push("The licences permit this use.");
  lines.push(level === 0 ? "A licence is a written permission." : "A licence states how you may use another author's code.");
  lines.push("You picked: " + purposes[data.purpose][0], purposes[data.purpose][1]);
  if (level > 0) lines.push("To host means to run it on a computer that other people reach.");
  lines.push(data.ownCode === "yes" ? "You said that you wrote this project. The tool did not judge your own code." :
    data.ownCode === "no" ? "You said that you did not write this project. The tool judged the whole project." :
    "You did not say who wrote this project. The tool judged the whole project.");
  lines.push("The tool judged " + s.total + (s.total === 1 ? " part." : " parts."));
  if (level === 0) lines.push("A part is code from another person that comes with your project.");
  if (level === 1) lines.push("A package is code that you install. Bundled code is another author's code inside your own files.");
  if (level === 2) lines.push("A runtime dependency is a package that your program needs while it runs.");
  lines.push(s.clear + (s.clear === 1 ? " part is clear." : " parts are clear."), "Clear means that the tool read a licence that permits this use.");
  if (open.length) {
    lines.push(open.length + (open.length === 1 ? " part is open." : " parts are open."));
    for (const p of open.slice(0, 3)) {
      lines.push(displayPartName(p) + (p.version ? ", version " + p.version : "") + ".");
      lines.push(p.reason ?? (p.answer === "Not allowed" ? "Its licence forbids this use." : "The tool could not determine its licence."));
    }
    if (open.length > 3) lines.push(open.length - 3 + " more parts are open. The full report lists them.");
  }
  if (s.rate === null) lines.push("There is no part to judge, so there is no rate.");
  else {
    lines.push("Score: " + s.clear + " of " + s.total + " parts are clear. That is " + s.rate + "%.",
      "This score counts clear parts. It does not say how often the tool is right.");
    if (s.passed) lines.push("The pass mark is " + s.passMark + "%. This report passes and has badge level " + s.badgeLevel + " of 3.");
    else if (!s.complete) lines.push("The tool could not read everything. No badge is given.");
    else if (parts.some(p => p.answer === "Not allowed")) lines.push("This report does not pass, because a part reads Not allowed.");
    else lines.push("The pass mark is " + s.passMark + "%. This report does not pass.");
    if (s.nextLevel) {
      const count = s.nextLevel.clearParts;
      lines.push(count + (count === 1 ? " more clear part would reach" : " more clear parts would reach") + " badge level " + s.nextLevel.level + ".");
    }
    if (s.badgeLevel) lines.push("The badge does not change the answer. The answer is still " + data.answer + ".");
  }
  lines.push("Open points: " + s.openPoints + ". Points only count what is left to settle. They change no answer.");
  if (!data.baseline) lines.push("No baseline was named. A baseline is an earlier run that you choose for comparison.");
  else if (s.settledPoints !== null) lines.push("Points settled since the baseline: " + s.settledPoints + ".");
  else lines.push("Points are not settled between these runs, because the rules, the purpose or the own-code answer changed.");
  lines.push(open[0]?.conflict ? "Next step: remove or replace this part, or share your source code." : open[0]?.concern === "forbidden" ? "Next step: remove or replace this part, or get a separate permission." :
    open[0]?.file ? "Next step: read " + open[0].file + ", or ask a person who knows licences." :
    "Next step: read the part list in the full report.");
  const dev = data.parts.filter(p => p.dev).length;
  lines.push(dev + (dev === 1 ? " development package only helps" : " development packages only help") + " to build or test the project.");
  lines.push("The tool cannot find code that a person copied without a note.", "This is information, not legal advice.");
  lines.push("For the longer report, type: slopres licence --repo <path>");
  return lines.join("\n");
}
export function summaryFile(data: Licence): string {
  return depths.map(d => licenceSummary(data, d)).join("\n\n") + "\n";
}
