import { svgIcon, type IconName } from "./icons.js";

const ANSWER_MAP: Record<string, { role: string; icon: IconName }> = {
  "Allowed.": { role: "allowed", icon: "answer-allowed" },
  "Allowed with conditions.": { role: "conditions", icon: "answer-conditions" },
  "Not allowed.": { role: "not-allowed", icon: "answer-not-allowed" },
  "Unclear.": { role: "unclear", icon: "answer-unclear" }
};

const PART_HEADER = /^(.+) — (Allowed|Allowed with conditions|Not allowed|Unclear)\.$/;
const PART_GROUP_ORDER = ["Not allowed", "Unclear", "Allowed with conditions", "Allowed"] as const;
const SCORE_ROW = /^(Forbidden use|No licence|Two licences|Text not known|Unknown licence|Not read): \d+ × \d+ = \d+\.$/;

function makeEl<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function isScoreStart(line: string): boolean {
  return line.startsWith("Clear rate: ") ||
    line === "There is no part to judge, so there is no rate." ||
    line.startsWith("Open points: ");
}

function isTrailingStart(line: string): boolean {
  return /^\d+ packages? are not installed\./.test(line) ||
    line === "The tool could not list the packages that your packages use. It does not count them as allowed." ||
    line.startsWith("The tool could not read ") ||
    /^\d+ packages? are used only to build or test\./.test(line) ||
    line.startsWith("The tool reads licences and notices.") ||
    line === "No baseline was named. The tool compared nothing." ||
    line.startsWith("The baseline has no part fingerprints.") ||
    line.startsWith("Since the baseline: ");
}

function appendLabeledRow(dl: HTMLDListElement, prefix: string, line: string): boolean {
  if (!line.startsWith(prefix)) return false;
  dl.append(makeEl("dt", undefined, prefix), makeEl("dd", undefined, line.slice(prefix.length)));
  return true;
}

export function renderLicenceCard(container: HTMLElement, rawHtml: string, claim: string, coverage1: string, coverage2: string): void {
  container.replaceChildren();
  container.dataset.block = "licence";

  const licenceHtml = rawHtml.match(/<section id="licence-answer">[\s\S]*?<\/section>/)?.[0] ?? "";
  const parsed = new DOMParser().parseFromString(licenceHtml, "text/html");
  const lines = Array.from(parsed.querySelectorAll("p"), p => p.textContent ?? "");

  container.append(makeEl("h3", undefined, "Licence"));

  if (!lines.length) {
    container.append(makeEl("p", "small-note", claim));
    const note = makeEl("div", "info-note coverage-note");
    const body = makeEl("div");
    body.append(makeEl("p", undefined, coverage1), makeEl("p", undefined, coverage2));
    note.append(svgIcon("info"), body);
    container.append(note);
    return;
  }

  let idx = 0;
  const answerLine = lines[idx++] ?? "Unclear.";
  const meta = ANSWER_MAP[answerLine] ?? ANSWER_MAP["Unclear."]!;
  container.dataset.answer = meta.role;

  // 1. Claim sentence (small)
  container.append(makeEl("p", "licence-claim", claim));

  // 2. Answer at 2.5rem with shape
  const hero = makeEl("div", `licence-hero answer-${meta.role}`);
  hero.append(svgIcon(meta.icon, "answer-shape"));
  hero.append(makeEl("p", "stat-large licence-answer-text", answerLine));
  container.append(hero);

  // 3. Use assumption, reason/conditions, source, legal advice line
  const coreLines: string[] = [];
  while (idx < lines.length) {
    const line = lines[idx]!;
    coreLines.push(line);
    idx++;
    if (line === "This is information, not legal advice.") break;
    if (line.startsWith("You said ") || line.startsWith("You did not say ") || isScoreStart(line) || line === "What needs your eye" || PART_HEADER.test(line)) {
      coreLines.pop();
      idx--;
      break;
    }
  }
  const coreBox = makeEl("div", "licence-core");
  for (const line of coreLines) {
    coreBox.append(makeEl("p", line.startsWith("Source:") ? "small-note path" : undefined, line));
  }
  container.append(coreBox);

  // 4. Two coverage sentences in bordered info note (always visible)
  const coverage = makeEl("div", "info-note coverage-note");
  const covBody = makeEl("div");
  covBody.append(makeEl("p", undefined, coverage1), makeEl("p", undefined, coverage2));
  coverage.append(svgIcon("info"), covBody);
  container.append(coverage);

  // 5. Own-code lines
  const ownLines: string[] = [];
  while (idx < lines.length) {
    const line = lines[idx]!;
    if (isScoreStart(line) || line === "What needs your eye" || PART_HEADER.test(line) || isTrailingStart(line)) break;
    ownLines.push(line);
    idx++;
  }
  if (ownLines.length) {
    const ownBox = makeEl("div", "licence-own");
    for (const line of ownLines) ownBox.append(makeEl("p", undefined, line));
    container.append(ownBox);
  }

  // 6a. Licence score lines (at top of section 6 under h4 Licence score)
  const scoreLines: string[] = [];
  while (idx < lines.length) {
    const line = lines[idx]!;
    if (line === "What needs your eye" || PART_HEADER.test(line) || isTrailingStart(line)) break;
    scoreLines.push(line);
    idx++;
  }
  if (scoreLines.length) {
    const scoreWrap = makeEl("div", "licence-score-block");
    scoreWrap.append(makeEl("h4", undefined, "Licence score"));
    const list = makeEl("div", "licence-score-lines");
    for (const line of scoreLines) {
      const cls = SCORE_ROW.test(line)
        ? "small-note mono-line"
        : line.startsWith("Open points:") || line.startsWith("Points settled")
          ? "licence-points-line"
          : undefined;
      list.append(makeEl("p", cls, line));
    }
    scoreWrap.append(list);
    container.append(scoreWrap);
  }

  // 6b. Concern cards ("What needs your eye")
  const concerns: string[][] = [];
  while (idx < lines.length && lines[idx] === "What needs your eye") {
    const group: string[] = [lines[idx++]!];
    while (idx < lines.length && lines[idx] !== "What needs your eye" && !PART_HEADER.test(lines[idx]!) && !isTrailingStart(lines[idx]!)) {
      group.push(lines[idx++]!);
    }
    concerns.push(group);
  }
  if (concerns.length) {
    const eyeWrap = makeEl("div", "licence-concerns");
    eyeWrap.append(makeEl("h4", undefined, "What needs your eye"));
    const renderConcern = (group: string[]): HTMLElement => {
      const card = makeEl("div", "concern-card");
      // Preserve the exact "What needs your eye" line verbatim for completeness checks.
      card.append(makeEl("p", "sr-only", group[0]!));
      const title = group[1] ?? "";
      const isForbidden = group.some(l => l.includes("forbids this use"));
      if (isForbidden) card.dataset.role = "forbidden";
      card.append(makeEl("p", "concern-title", title));
      const dl = makeEl("dl", "concern-dl");
      for (const line of group.slice(2)) {
        const matched =
          appendLabeledRow(dl, "Why: ", line) ||
          appendLabeledRow(dl, "Source: ", line) ||
          appendLabeledRow(dl, "What would change the answer: ", line) ||
          appendLabeledRow(dl, "Points: ", line);
        if (!matched) {
          dl.append(makeEl("dt", "sr-only", "Detail"), makeEl("dd", undefined, line));
        }
      }
      card.append(dl);
      return card;
    };
    const visible = concerns.length > 5 ? concerns.slice(0, 3) : concerns;
    const hidden = concerns.length > 5 ? concerns.slice(3) : [];
    for (const group of visible) eyeWrap.append(renderConcern(group));
    if (hidden.length) {
      const details = makeEl("details", "more-details");
      details.append(makeEl("summary", undefined, `Show ${hidden.length} more`));
      for (const group of hidden) details.append(renderConcern(group));
      eyeWrap.append(details);
    }
    container.append(eyeWrap);
  }

  // 7. All parts (closed details, grouped by verdict in fixed order)
  const parts: Array<{ answer: string; lines: string[] }> = [];
  while (idx < lines.length) {
    const line = lines[idx]!;
    const match = line.match(PART_HEADER);
    if (!match) break;
    const groupLines: string[] = [line];
    idx++;
    while (idx < lines.length && !PART_HEADER.test(lines[idx]!) && !isTrailingStart(lines[idx]!)) {
      groupLines.push(lines[idx++]!);
    }
    parts.push({ answer: match[2]!, lines: groupLines });
  }
  if (parts.length) {
    const partsWrap = makeEl("div", "licence-parts");
    partsWrap.append(makeEl("h4", undefined, "All parts"));
    const details = makeEl("details", "licence-details");
    details.append(makeEl("summary", undefined, `Show ${parts.length} parts`));
    for (const groupAnswer of PART_GROUP_ORDER) {
      const groupItems = parts.filter(p => p.answer === groupAnswer);
      if (!groupItems.length) continue;
      const groupEl = makeEl("div", "part-group");
      groupEl.append(makeEl("p", "part-group-title", `${groupAnswer} (${groupItems.length})`));
      for (const item of groupItems) {
        const card = makeEl("div", "part-card");
        card.dataset.answer = groupAnswer.toLowerCase().replace(/\s+/g, "-");
        for (const [i, l] of item.lines.entries()) {
          card.append(makeEl("p", i === 0 ? "part-title" : l.startsWith("Source:") ? "small-note path" : "small-note", l));
        }
        groupEl.append(card);
      }
      details.append(groupEl);
    }
    partsWrap.append(details);
    container.append(partsWrap);
  }

  // 8. Limits of this check (closed details with all remaining lines verbatim)
  const remaining = lines.slice(idx);
  if (remaining.length) {
    const limitsWrap = makeEl("div", "licence-limits");
    limitsWrap.append(makeEl("h4", undefined, "Limits of this check"));
    const details = makeEl("details", "licence-details");
    details.append(makeEl("summary", undefined, `Show limits (${remaining.length})`));
    for (const line of remaining) {
      details.append(makeEl("p", "small-note", line));
    }
    limitsWrap.append(details);
    container.append(limitsWrap);
  }
}
