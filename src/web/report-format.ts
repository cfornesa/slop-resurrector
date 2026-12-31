import { purposes } from "../collectors/licence-purpose.js";

export type ClassCount = {
  decided: number;
  notDecided: number;
};

export type WorkCounts = {
  "INTENT GAP": ClassCount;
  "POTENTIAL BUG": ClassCount;
  "SPAGHETTI CODE": ClassCount;
  QUALITY: ClassCount;
};

export type ReportRecordInput = {
  repo?: string;
  commit?: string;
  date?: string;
  intent?: string[];
  purpose?: import("../collectors/licence-purpose.js").Purpose;
  html: string;
  sarif: any[];
  run?: {
    toolVersion?: string;
    filesRead?: string[];
    failedFiles?: string[];
    runDate?: string;
    intentVerdicts?: Array<{ id?: string; verdict: string }>;
  };
};

export function isNoIdIntentItem(item: any): boolean {
  if (String(item?.properties?.class ?? "") !== "INTENT GAP") return false;
  if (item?.properties?.verdict !== "INDETERMINATE") return false;
  const intentId = String(item?.properties?.intentId ?? "").trim();
  return !intentId || /^INT-\d+$/.test(intentId);
}

export function countNoIdIntent(sarif: any[]): number {
  let total = 0;
  for (const item of sarif) {
    if (isNoIdIntentItem(item)) total++;
  }
  return total;
}

export function countFindings(sarif: any[], verdicts?: Array<{ id?: string; verdict: string }>): WorkCounts {
  const counts: WorkCounts = {
    "INTENT GAP": { decided: 0, notDecided: 0 },
    "POTENTIAL BUG": { decided: 0, notDecided: 0 },
    "SPAGHETTI CODE": { decided: 0, notDecided: 0 },
    QUALITY: { decided: 0, notDecided: 0 }
  };
  for (const item of sarif) {
    const cls = String(item?.properties?.class ?? "");
    if (!(cls in counts)) continue;
    if (isNoIdIntentItem(item)) continue;
    const verdict = item?.properties?.verdict;
    const undecided = verdict === "INDETERMINATE" || cls === "INDETERMINATE";
    if (undecided) counts[cls as keyof WorkCounts].notDecided++;
    else counts[cls as keyof WorkCounts].decided++;
  }
  if (verdicts) {
    const ids = new Set<string>();
    counts["INTENT GAP"] = { decided: 0, notDecided: 0 };
    for (const row of verdicts) {
      if (!row.id || /^INT-\d+$/.test(row.id) || ids.has(row.id)) continue;
      ids.add(row.id);
      if (row.verdict === "PASS" || row.verdict === "FAIL") counts["INTENT GAP"].decided++;
      else counts["INTENT GAP"].notDecided++;
    }
  }
  return counts;
}

export type RunLineField = {
  field: string;
  label: string;
  display: string;
  value: string;
  mono?: boolean;
};

export function formatRunDateTime(date?: string, fallbackDate?: string): string {
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(date)) {
    return `${date.slice(0, 10)} ${date.slice(11, 19)} UTC`;
  }
  return resolved(date ?? fallbackDate);
}

export function getRunLineFields(record: ReportRecordInput, fullCommit: boolean): RunLineField[] {
  const repoVal = resolved(record.repo);
  const commitVal = resolved(record.commit);
  const commitDisplay = fullCommit
    ? commitVal
    : (commitVal === "NOT RESOLVED" ? commitVal : commitVal.slice(0, 7));
  const dateVal = resolved(record.date ?? record.run?.runDate);
  const dateDisplay = formatRunDateTime(record.date, record.run?.runDate);
  const filesReadVal = Array.isArray(record.run?.filesRead)
    ? String(record.run.filesRead.length)
    : "NOT RESOLVED";
  const fields: RunLineField[] = [
    { field: "repo", label: "Repo", display: repoVal, value: repoVal, mono: true },
    { field: "commit", label: "Commit", display: commitDisplay, value: commitVal, mono: true },
    { field: "run-date", label: "Run", display: dateDisplay, value: dateVal },
    { field: "files-read", label: "Files read", display: filesReadVal, value: filesReadVal }
  ];
  if (Array.isArray(record.run?.failedFiles) && record.run.failedFiles.length > 0) {
    const failedVal = String(record.run.failedFiles.length);
    fields.push({ field: "files-not-read", label: "Files not read", display: failedVal, value: failedVal });
  }
  if (record.purpose) fields.push({field:"purpose",label:"Purpose",display:purposes[record.purpose][0],value:record.purpose});
  else if (record.run) fields.push({field:"purpose",label:"Purpose",display:"not asked. This run used the old use: change the code, then give it, sell it, or host it for others.",value:"legacy"});
  return fields;
}

export function renderRunLineBlock(doc: Document, record: ReportRecordInput, fullCommit: boolean): HTMLElement {
  const bar = doc.createElement("div");
  bar.id = "run-line";
  bar.className = "run-line-bar";
  bar.dataset.block = "run-line";
  for (const item of getRunLineFields(record, fullCommit)) {
    const wrap = doc.createElement("span");
    wrap.className = "run-line-item";
    const lbl = doc.createElement("span");
    lbl.className = "run-line-label";
    lbl.textContent = `${item.label}: `;
    const val = doc.createElement("span");
    val.className = item.mono ? "run-line-val mono-line" : "run-line-val";
    val.dataset.field = item.field;
    val.dataset.value = item.value;
    val.textContent = item.display;
    wrap.append(lbl, val);
    bar.append(wrap);
  }
  return bar;
}

const REPORT_STYLE = `
:root{
  --bg:#ffffff;--paper:#fffaf0;--card:#ffffff;--accent-bg:#f5f7ff;
  --accent:#0d47a1;--text:#212121;--text-light:#585858;--border:#898EA4;
  --pass:#176b36;--danger:#a4161a;--unsure:#585858;
  --space-1:.25rem;--space-2:.5rem;--space-3:1rem;--space-4:1.5rem;
  --mono-font:Consolas,Menlo,Monaco,"Andale Mono","Ubuntu Mono",monospace;
}
@media (prefers-color-scheme:dark){
  :root{
    color-scheme:dark;
    --bg:#212121;--paper:#212121;--card:#2b2b2b;--accent-bg:#2b2b2b;
    --accent:#ffb300;--text:#dcdcdc;--text-light:#ababab;--border:#6c7286;
    --pass:#7fd69a;--danger:#ff9a9a;--unsure:#ababab;
  }
}
*,*::before,*::after{box-sizing:border-box}
html{font-size:16px}
body{
  font:1rem/1.5 -apple-system,BlinkMacSystemFont,"Avenir Next",Avenir,"Segoe UI",Roboto,Arial,sans-serif;
  max-width:68rem;margin:0 auto;padding:var(--space-3);
  background:var(--paper);color:var(--text);overflow-wrap:anywhere;
}
h1,h2,h3{line-height:1.2;margin:0 0 var(--space-2)}
h1{font-size:1.6rem}h2{font-size:1.25rem}h3{font-size:1rem}
p{margin:0 0 var(--space-2);max-width:65ch}
#run-summary,.summary,section>details{
  background:var(--card);border:1px solid var(--border);border-radius:12px;
  padding:var(--space-3);margin:0 0 var(--space-3);
}
#run-summary dl{
  display:grid;grid-template-columns:minmax(11rem,16rem) minmax(0,1fr);
  gap:var(--space-1) var(--space-3);margin:var(--space-2) 0 0;
}
.run-line-bar{
  display:flex;flex-wrap:wrap;gap:var(--space-1) var(--space-3);
  padding:var(--space-1) var(--space-3);margin:var(--space-2) 0;
  background:var(--accent-bg);border:1px solid var(--border);border-radius:8px;
  font-size:.875rem;line-height:1.35;
}
.run-line-label{color:var(--text-light);font-weight:600}
.run-line-val{overflow-wrap:anywhere}
.mono-line{font-family:var(--mono-font)}
#run-summary dt{font-size:.875rem;color:var(--text-light);font-weight:600}
#run-summary dd{margin:0;font-family:var(--mono-font);font-size:.875rem;overflow-wrap:anywhere}
.counts{display:flex;gap:var(--space-2);flex-wrap:wrap;margin:var(--space-2) 0}
.counts span{
  border:1px solid var(--border);border-radius:999px;padding:.15rem .65rem;
  font-size:.875rem;background:var(--accent-bg);
}
.pass{color:var(--pass);font-weight:600}
.fail{color:var(--danger);font-weight:600}
.indeterminate{color:var(--unsure);font-weight:600}
section>details>summary{
  cursor:pointer;font-weight:700;font-size:1.1rem;min-height:2.75rem;
  display:flex;align-items:center;list-style-position:inside;
}
section>details>summary h2{display:inline;margin:0;font-size:1.1rem}
section>details>summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:6px}
section>details[open]>summary{margin-bottom:var(--space-3);border-bottom:1px solid var(--border);padding-bottom:var(--space-2)}
table{border-collapse:collapse;width:100%;margin:var(--space-2) 0;table-layout:fixed}
th,td{border:1px solid var(--border);padding:var(--space-2);text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:var(--accent-bg);font-size:.875rem}
.anchor{color:var(--text-light);font-family:var(--mono-font);font-size:.875rem;overflow-wrap:anywhere}
q{
  display:block;font-family:var(--mono-font);font-size:.875rem;
  background:var(--accent-bg);border:1px solid var(--border);border-radius:8px;
  padding:var(--space-2);margin:var(--space-1) 0;white-space:pre-wrap;overflow-wrap:anywhere;
}
q::before,q::after{content:""}
ul.findings-list,#quality-findings>details>ul,#potential-bug-findings>details>ul,#spaghetti-code-findings>details>ul:last-of-type{
  list-style:none;padding:0;margin:var(--space-2) 0 0;display:grid;gap:var(--space-3);
}
#quality-findings>details>ul>li,
#potential-bug-findings>details>ul>li,
#spaghetti-code-findings>details>ul:last-of-type>li{
  background:var(--card);border:1px solid var(--border);border-radius:12px;
  padding:var(--space-3);margin:0;
}
#quality-findings>details>ul>li>strong,
#potential-bug-findings>details>ul>li>strong,
#spaghetti-code-findings>details>ul:last-of-type>li>strong{
  display:block;margin-bottom:var(--space-2);
}
#quality-findings>details>ul>li>ul,
#potential-bug-findings>details>ul>li>ul,
#spaghetti-code-findings>details>ul:last-of-type>li>ul{
  margin:0;padding-left:1.1rem;font-size:.9375rem;
}
.explanation{
  border-left:4px solid var(--accent);background:var(--accent-bg);
  padding:var(--space-2) var(--space-3);margin:var(--space-2) 0;border-radius:0 8px 8px 0;
}
#pseudocode article{
  background:var(--accent-bg);border:1px solid var(--border);border-radius:12px;
  padding:var(--space-3);margin:0 0 var(--space-3);overflow-wrap:anywhere;
}
#pseudocode ol{padding-left:1.4rem;margin:var(--space-2) 0 0}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media (max-width:720px){
  body{padding:var(--space-2)}
  #run-summary dl{grid-template-columns:1fr}
  #gap-table table,#gap-table thead,#gap-table tbody,#gap-table tr,#gap-table td{display:block;width:100%}
  #gap-table thead{display:none}
  #gap-table tr{
    border:1px solid var(--border);border-radius:12px;padding:var(--space-2);
    margin:0 0 var(--space-3);background:var(--card);
  }
  #gap-table td{border:0;border-bottom:1px solid var(--border);padding:var(--space-1) 0}
  #gap-table td:last-child{border-bottom:0}
  #gap-table td:nth-child(1)::before{content:"ID: ";font-weight:700;color:var(--text-light)}
  #gap-table td:nth-child(2)::before{content:"Intent statement: ";font-weight:700;color:var(--text-light)}
  #gap-table td:nth-child(3)::before{content:"Class: ";font-weight:700;color:var(--text-light)}
  #gap-table td:nth-child(4)::before{content:"Verdict: ";font-weight:700;color:var(--text-light)}
  #gap-table td:nth-child(5)::before{content:"Evidence and explanation: ";display:block;font-weight:700;color:var(--text-light)}
}
@media (forced-colors:active){
  #run-summary,.summary,section>details,.explanation,q,tr{border:1px solid CanvasText}
}
`;

function resolved(value: string | number | undefined | null): string {
  if (value === undefined || value === null || value === "") return "NOT RESOLVED";
  return String(value);
}

function countSectionEntries(section: Element, id: string): number {
  if (id === "gap-table") {
    const rows = Array.from(section.querySelectorAll("tbody tr"));
    return rows.filter(r => !r.querySelector("td[colspan]")).length;
  }
  if (id === "pseudocode") {
    return section.querySelectorAll(":scope > article").length;
  }
  const uls = section.querySelectorAll(":scope > ul");
  const last = uls.item(uls.length - 1);
  if (!last) return 0;
  const items = Array.from(last.querySelectorAll(":scope > li"));
  return items.filter(li => !/^No (quality|potential bug|spaghetti code) findings\.$/.test((li.textContent ?? "").trim())).length;
}

export function buildSavedReportHtml(record: ReportRecordInput, claim: string, coverage1: string, coverage2: string): string {
  const doc = new DOMParser().parseFromString(record.html, "text/html");

  // Ruling 4: licence answer does NOT join the saved report; claim and coverage sentences stand.
  const licenceSection = doc.getElementById("licence-answer");
  if (licenceSection) {
    const replacement = doc.createElement("section");
    for (const line of [claim, coverage1, coverage2]) {
      const p = doc.createElement("p");
      p.textContent = line;
      replacement.append(p);
    }
    licenceSection.replaceWith(replacement);
  }

  // Replace engine stylesheet with Section 5 report palette stylesheet.
  const head = doc.head || doc.documentElement.insertBefore(doc.createElement("head"), doc.body);
  for (const s of Array.from(head.querySelectorAll("style"))) s.remove();
  const style = doc.createElement("style");
  style.textContent = REPORT_STYLE;
  head.append(style);

  // Wrap each engine section in a closed <details> with heading + entry count.
  const sectionIds = ["gap-table", "quality-findings", "potential-bug-findings", "spaghetti-code-findings", "pseudocode"];
  for (const id of sectionIds) {
    const section = doc.getElementById(id);
    if (!section) continue;
    const h2 = section.querySelector(":scope > h2");
    const title = h2?.textContent?.trim() ?? id;
    const count = countSectionEntries(section, id);
    const details = doc.createElement("details");
    const summary = doc.createElement("summary");
    summary.textContent = `${title} (${count})`;
    if (h2) h2.remove();
    while (section.firstChild) details.append(section.firstChild);
    details.prepend(summary);
    section.append(details);
  }

  // Remove any scripts or fragment links defensively (keep sandbox="" safe).
  for (const script of Array.from(doc.querySelectorAll("script"))) script.remove();
  for (const a of Array.from(doc.querySelectorAll('a[href^="#"]'))) {
    const span = doc.createElement("span");
    span.textContent = a.textContent ?? "";
    a.replaceWith(span);
  }

  // Insert machine-readable run summary as the very first section of <body>.
  const counts = countFindings(record.sarif ?? [], record.run?.intentVerdicts);
  const intentFilesVal = Array.isArray(record.intent)
    ? (record.intent.length ? record.intent.join(", ") : "None.")
    : "NOT RESOLVED";
  const filesReadVal = Array.isArray(record.run?.filesRead)
    ? String(record.run.filesRead.length)
    : "NOT RESOLVED";

  const fields: Array<[string, string]> = [
    ["repo", resolved(record.repo)],
    ["commit", resolved(record.commit)],
    ["run-date", resolved(record.run?.runDate ?? record.date)],
    ["tool-version", resolved(record.run?.toolVersion)],
    ["intent-files", resolved(intentFilesVal)],
    ["files-read", filesReadVal],
    ["intent-fail-decided", String(counts["INTENT GAP"].decided)],
    ["intent-fail-not-decided", String(counts["INTENT GAP"].notDecided)],
    ["potential-bug-decided", String(counts["POTENTIAL BUG"].decided)],
    ["potential-bug-not-decided", String(counts["POTENTIAL BUG"].notDecided)],
    ["spaghetti-decided", String(counts["SPAGHETTI CODE"].decided)],
    ["spaghetti-not-decided", String(counts["SPAGHETTI CODE"].notDecided)],
    ["quality-decided", String(counts.QUALITY.decided)],
    ["quality-not-decided", String(counts.QUALITY.notDecided)],
    ...(record.purpose ? [["purpose",record.purpose] as [string,string]] : [])
  ];

  const summary = doc.createElement("section");
  summary.id = "run-summary";
  const heading = doc.createElement("h2");
  heading.textContent = "Run summary";
  summary.append(heading);
  summary.append(renderRunLineBlock(doc, record, true));
  const dl = doc.createElement("dl");
  for (const [field, value] of fields) {
    const dt = doc.createElement("dt");
    dt.textContent = field;
    const dd = doc.createElement("dd");
    dd.dataset.field = field;
    dd.dataset.value = value;
    dd.textContent = field === "purpose" && record.purpose ? purposes[record.purpose][0] : value;
    dl.append(dt, dd);
  }
  summary.append(dl);
  doc.body.prepend(summary);

  return "<!doctype html>\n" + doc.documentElement.outerHTML;
}
