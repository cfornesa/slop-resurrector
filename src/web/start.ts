import { purposes, defaultPurpose, type Purpose } from "../collectors/licence-purpose.js";
import { hasPrompt } from "../adapters/group-prompts.js";
import type { Licence } from "../collectors/licence.js";
import type { Action, Item, Run } from "../play/types.js";
import { testNetworkLimit } from "./start-test.js";
import { catalog, fetchRepo, limits, type TreeEntry } from "./repo-host.js";
import { svgIcon, badgeShield, type IconName } from "./icons.js";
import { renderLicenceCard, buildLicenceBreakdown, formatExcludedReason, type LicenceBreakdown } from "./licence-view.js";
import { decidableIds } from "../intent/decidable-ids.js";
import { buildSavedReportHtml, countFindings, countNoIdIntent, isNoIdIntentItem, renderRunLineBlock } from "./report-format.js";

declare const WORKER_SOURCE: string;
declare const FAMILY_DATA: { families: Record<string, string>; rules: Record<string, { family: string; concept: string }> };

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => el<HTMLInputElement>(id);
const select = (id: string) => el<HTMLSelectElement>(id);
const button = (id: string) => el<HTMLButtonElement>(id);
const text = (id: string, value: string) => { el(id).textContent = value; };

const screens = ["grant", "repo", "commit", "before", "running", "report", "item", "show", "prompt", "status", "import"];

const claim = "The licence check passed a test on ten repos, read without installed packages.";
const coverage1 = "Licence coverage: this run read the files in the repo only. Installed packages were not read.";
const coverage2 = "A local run with installed packages can give a different answer, including Not allowed.";

type LicenceSummary = {
  answer: string;
  score?: {
    clear: number;
    total: number;
    rate: number | null;
    complete: boolean;
    passMark: number;
    passed: boolean;
    badgeLevel: number | null;
    nextLevel?: { level: number; clearParts: number } | null;
  };
  hasNotAllowed: boolean;
  breakdown?: LicenceBreakdown;
};

type OwnCode = "yes" | "no" | "not answered";

type RecordData = {
  host: string;
  repoId: number;
  repo: string;
  branch: string;
  commit: string;
  date: string;
  intent: string[];
  ownCode?: OwnCode;
  purpose?: Purpose;
  licenceData?: Licence;
  actions?: Action[];
  html: string;
  sarif: any[];
  run: any;
  judgments?: any[];
  summary?: string;
  delta?: { comparable: boolean; reason: string; states: Array<{ state: string }>; added: unknown[] };
  licence?: LicenceSummary;
};

type ScoreHealth =
  | { kind: "need-second" }
  | { kind: "gap"; reason: string }
  | { kind: "comparable"; resolved: number; open: number; added: number };

type ScoreState = {
  repoPoints: number;
  runPoints: number;
  health: ScoreHealth;
  status: string;
  intent: { pass: number; fail: number; undecided: number; total: number };
};

let credential = "", owner = "", name = "", branch = "", ref = "", repoId = 0, tree: TreeEntry[] = [], worker: Worker | undefined;
let controller: AbortController | undefined;
let current: RecordData | undefined, items: any[] = [], itemIndex = 0;
let selected: string[] = [], pending: RecordData | undefined;
let historyAvailable = true;
let scoreRequestId = 0;
let lastScore: ScoreState | undefined;
let stepList:Array<{rule:string;n:number;quality:boolean;steps:boolean[];prompt:boolean}>=[];
let currentRows: RecordData[] = [];
let renderedRecord: RecordData | undefined;
let groupItems: Item[] | undefined;
let groupPart = 1;
function setPurpose(p:Purpose) {
  const elp=select("purpose");
  if (!elp.options.length) for (const [key,[label]] of Object.entries(purposes)) {
    const opt=document.createElement("option"); opt.value=key; opt.textContent=label; elp.append(opt);
  }
  elp.value=p; text("purpose-assumption",purposes[p][1]);
}
select("purpose").onchange=()=>setPurpose(select("purpose").value as Purpose);
setPurpose(defaultPurpose);
let repoCatalog: Array<{ fullName: string; isPrivate: boolean }> = [];

function setStatus(msg: string, kind: "info" | "error" = "info") {
  const bar = el("status-bar");
  const p = el("status");
  const iconWrap = el("status-icon");
  p.textContent = msg;
  p.dataset.kind = kind;
  bar.dataset.kind = kind;
  bar.hidden = !msg;
  iconWrap.replaceChildren(svgIcon(kind === "error" ? "cross" : "info"));
}

function message(e: unknown) {
  setStatus(e instanceof Error ? e.message : "The operation failed.", "error");
}

function updateNav(active: string) {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Pages"] a[href^="#"]')) {
    const target = a.getAttribute("href")!.slice(1).replace(/-screen$/, "");
    if (target === active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

function screen(name: string) {
  for (const s of screens) el(s + "-screen").hidden = s !== name;
  history.replaceState(null, "", "#" + name + "-screen");
  window.scrollTo(0, 0);
  document.body.classList.toggle("wide-report", name === "report");
  updateNav(name);
  if (name === "report") {
    el("report-empty").hidden = !!current;
    el("report-content").hidden = !current;
  }
  if (name !== "status") text("status-empty-text", "");
  if (name === "import" || name === "status") void historyView();
}

const key = () => "github:" + repoId;

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("slop-resurrector", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("history");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function historyOp(action: "get" | "put" | "delete", value?: RecordData[]): Promise<RecordData[]> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("history", action === "get" ? "readonly" : "readwrite");
    const store = tx.objectStore("history");
    const req = action === "get" ? store.get(key()) : action === "put" ? store.put(value, key()) : store.delete(key());
    let result: RecordData[] = [];
    req.onsuccess = () => { if (action === "get") result = req.result ?? []; };
    tx.oncomplete = () => { db.close(); resolve(result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

function download(data: string, file: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function options(id: string, values: string[], first?: string) {
  select(id).replaceChildren();
  if (first !== undefined) select(id).add(new Option(first, ""));
  for (const v of values) select(id).add(new Option(v, v));
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace(/\.0$/, "") + " KiB";
  return (bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "") + " MiB";
}

function setAll(checked: boolean) {
  el("intents").querySelectorAll<HTMLInputElement>("input").forEach(b => { b.checked = checked; });
  el("no-intent").hidden = !!el("intents").querySelector("input:checked");
}

function storedOwnCode(record?: RecordData): OwnCode {
  if (record?.ownCode === "yes" || record?.ownCode === "no" || record?.ownCode === "not answered") {
    return record.ownCode;
  }
  const html = record?.html ?? "";
  if (/You said (?:that )?you wrote this code\./.test(html)) return "yes";
  if (/You said (?:that )?you did not write this code\./.test(html)) return "no";
  return "not answered";
}

function intentList(preset?: string[]) {
  const entries = tree.filter(e => e.type === "blob" && /\.md$/i.test(e.path));
  const chosen = preset !== undefined ? new Set(preset) : undefined;
  const container = el("intents");
  container.replaceChildren();
  const makeRow = (entry: TreeEntry) => {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = entry.path;
    box.checked = chosen ? chosen.has(entry.path) : true;
    box.onchange = () => { el("no-intent").hidden = !!container.querySelector("input:checked"); };
    label.append(box, document.createTextNode(entry.path));
    return label;
  };
  const visible = entries.length > 5 ? entries.slice(0, 3) : entries;
  const hidden = entries.length > 5 ? entries.slice(3) : [];
  for (const entry of visible) container.append(makeRow(entry));
  if (hidden.length) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = `Show ${hidden.length} more`;
    details.append(summary);
    for (const entry of hidden) details.append(makeRow(entry));
    container.append(details);
  }
  el("no-markdown").hidden = entries.length !== 0;
  el("no-intent").hidden = !!container.querySelector("input:checked");
}

function setStage(stage: "fetch" | "check" | "report") {
  const order = ["fetch", "check", "report"];
  const idx = order.indexOf(stage);
  for (const [i, name] of order.entries()) {
    el("step-" + name).dataset.state = i < idx ? "done" : i === idx ? "active" : "pending";
  }
  if (stage !== "fetch") el("fetch-progress").hidden = true;
}

function setFieldValue(target: HTMLElement, field: string, value: string | number) {
  target.dataset.field = field;
  target.dataset.value = String(value);
}

function pluralPoints(n: number): string {
  return n === 1 ? "1 point" : `${n} points`;
}

function meterBar(ratio: number, label: string, passStyle = false, markRatio?: number): HTMLElement {
  const clamped = Math.max(0, Math.min(1, ratio));
  const track = document.createElement("div");
  track.className = "meter-track";
  track.setAttribute("role", "img");
  track.setAttribute("aria-label", label);
  const fill = document.createElement("div");
  fill.className = passStyle ? "meter-fill pass-fill" : "meter-fill";
  fill.style.width = `${Math.round(clamped * 100)}%`;
  track.append(fill);
  if (markRatio !== undefined) {
    const mark = document.createElement("div");
    mark.className = "meter-mark";
    mark.style.left = `${Math.max(0, Math.min(100, markRatio * 100))}%`;
    track.append(mark);
  }
  return track;
}

function makeScoreEl<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, value?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function renderScoreCard() {
  const container = el("score");
  container.replaceChildren();
  container.dataset.block = "score";
  container.append(makeScoreEl("h3", undefined, "Your score"));

  if (!current) return;

  const grid = makeScoreEl("div", "score-grid");

  // 1. This run
  const runTile = makeScoreEl("div", "score-tile score-tile-points");
  const runHead = makeScoreEl("div", "score-tile-head");
  runHead.append(svgIcon("coin", "icon score-icon"));
  const runPoints = lastScore ? lastScore.runPoints : 0;
  const runNum = makeScoreEl("span", "stat-large", String(runPoints));
  setFieldValue(runNum, "run-points", runPoints);
  runHead.append(runNum);
  runTile.append(runHead, makeScoreEl("p", "score-line", `This run: ${pluralPoints(runPoints)}.`));
  if (runPoints === 0) {
    runTile.append(makeScoreEl("p", "small-note", "Confirm or dispute a decided item to earn a point."));
  }
  grid.append(runTile);

  // 2. Repo total
  const repoTile = makeScoreEl("div", "score-tile score-tile-points");
  if (!historyAvailable) {
    repoTile.append(makeScoreEl("p", "score-line", "History is not available. This score covers this run only."));
  } else {
    const repoHead = makeScoreEl("div", "score-tile-head");
    repoHead.append(svgIcon("coins", "icon score-icon"));
    const repoPoints = lastScore ? lastScore.repoPoints : 0;
    const repoNum = makeScoreEl("span", "stat-large", String(repoPoints));
    setFieldValue(repoNum, "repo-points", repoPoints);
    repoHead.append(repoNum);
    repoTile.append(
      repoHead,
      makeScoreEl("p", "score-line", `This repo: ${pluralPoints(repoPoints)}.`),
      makeScoreEl("p", "small-note", "This total lives in this browser.")
    );
  }
  grid.append(repoTile);

  // 3. Change since the last run
  const changeTile = makeScoreEl("div", "score-tile score-tile-wide");
  const health = lastScore?.health ?? { kind: "need-second" as const };
  if (health.kind === "need-second") {
    changeTile.append(
      makeScoreEl("p", "score-line", "A second run is needed."),
      meterBar(0, "A second run is needed.")
    );
  } else if (health.kind === "gap") {
    const gap = makeScoreEl("div", "gap-note");
    gap.append(svgIcon("question"), makeScoreEl("p", undefined, `Gap: ${health.reason}`));
    changeTile.append(gap);
  } else {
    const summaryText = `Code problems since the last run: ${health.resolved} resolved, ${health.open} open, ${health.added} new.`;
    const p = makeScoreEl("p", "score-line");
    p.append(document.createTextNode("Code problems since the last run: "));
    const rSpan = makeScoreEl("span", undefined, String(health.resolved));
    setFieldValue(rSpan, "code-resolved", health.resolved);
    const oSpan = makeScoreEl("span", undefined, String(health.open));
    setFieldValue(oSpan, "code-open", health.open);
    const nSpan = makeScoreEl("span", undefined, String(health.added));
    setFieldValue(nSpan, "code-new", health.added);
    p.append(rSpan, " resolved, ", oSpan, " open, ", nSpan, " new.");
    changeTile.append(p);
    if (health.resolved + health.open > 0) {
      changeTile.append(meterBar(health.resolved / (health.resolved + health.open), summaryText, true));
    }
    if (health.added > 0) {
      const chip = makeScoreEl("span", "chip chip-new");
      chip.append(svgIcon("info"), document.createTextNode(`${health.added} new`));
      changeTile.append(chip);
    }
  }
  grid.append(changeTile);

  // 4. Badge (from licence.json stored on the run record)
  const lic = current.licence;
  if (lic?.score) {
    const badgeTile = makeScoreEl("div", "score-tile score-tile-wide");
    const s = lic.score;
    const row = makeScoreEl("div", "badge-row");
    const copy = makeScoreEl("div", "badge-copy");

    if (!s.total) {
      copy.append(makeScoreEl("p", "score-line", "There is no part to judge, so there is no rate."));
    } else {
      const rateP = makeScoreEl("p", "small-note");
      const clearSpan = makeScoreEl("span", undefined, String(s.clear));
      setFieldValue(clearSpan, "licence-clear", s.clear);
      const totalSpan = makeScoreEl("span", undefined, String(s.total));
      setFieldValue(totalSpan, "licence-total", s.total);
      const rateSpan = makeScoreEl("span", undefined, `${s.rate}%`);
      setFieldValue(rateSpan, "licence-rate", s.rate ?? 0);
      rateP.append("Clear rate: ", clearSpan, " of ", totalSpan, s.total === 1 ? " scored part, " : " scored parts, ", rateSpan, ".");

      if (!s.complete) {
        row.append(badgeShield("dashed"));
        copy.append(makeScoreEl("p", "score-line", "The tool could not read everything. This rate covers only the listed parts, and no badge is given."));
      } else if (lic.hasNotAllowed) {
        row.append(badgeShield("cross"));
        copy.append(makeScoreEl("p", "score-line", "This report does not pass, because a part reads Not allowed."));
      } else if (s.passed && s.badgeLevel) {
        row.append(badgeShield("passed", s.badgeLevel));
        const passP = makeScoreEl("p", "score-line");
        passP.append("This report passes and has badge level ");
        const lvl = makeScoreEl("span", undefined, String(s.badgeLevel));
        setFieldValue(lvl, "badge-level", s.badgeLevel);
        passP.append(lvl, " of 3.");
        copy.append(
          passP,
          makeScoreEl("p", "small-note", `The badge does not change the answer. The answer is still ${lic.answer}.`)
        );
      } else {
        row.append(badgeShield("dashed"));
        const needed = Math.ceil(s.passMark * s.total / 100) - s.clear;
        const msg = `This report does not pass. ${needed} ${needed === 1 ? "more clear part would pass." : "more clear parts would pass."}`;
        copy.append(
          makeScoreEl("p", "score-line", msg),
          meterBar(s.clear / s.total, `${s.clear} of ${s.total} clear parts; pass mark ${s.passMark}%.`, false, s.passMark / 100)
        );
      }

      copy.append(rateP);
      if (lic.breakdown && lic.breakdown.excludedTotal > 0) {
        const b = lic.breakdown;
        const exText = formatExcludedReason(b.excludedDev, b.excludedOwnCode);
        const note = `${b.excludedTotal} ${b.excludedTotal === 1 ? "part is" : "parts are"} not scored` +
          (exText ? ` (${exText})` : "") +
          `; ${b.totalListed} listed in total.`;
        copy.append(makeScoreEl("p", "small-note", note));
      }
      copy.append(makeScoreEl("p", "small-note", "This is a clear rate, not an accuracy rate. It does not say how often the tool is right."));
    }

    row.append(copy);
    badgeTile.append(row);
    grid.append(badgeTile);
  }

  container.append(grid);
  if (stepList.length) {
    const done=stepList.reduce((n,r)=>n+r.steps.filter(Boolean).length,0);
    const all=stepList.reduce((n,r)=>n+r.steps.length,0);
    const next=stepList.find(r=>r.steps.some(v=>!v));
    if(next) {
      const step=next.steps.findIndex(v=>!v);
      const label=step===0?"look at":step===1?"judge":next.prompt && step===2?"make a prompt for":"check the fix for";
      container.append(makeScoreEl("p","small-note","Next: "+label+" Item "+next.n+"."));
    }
    const details=makeScoreEl("details","more-details");
    details.append(makeScoreEl("summary",undefined,"Your list: "+done+" of "+all+" steps done."));
    const rows=makeScoreEl("div");
    const add=(start:number,end:number)=>{for(const r of stepList.slice(start,end)) {
      const labels=r.prompt?["Look","Judge","Make a prompt","Fix"]:["Look","Judge","Fix"];
      rows.append(makeScoreEl("p","small-note",r.rule+" · "+labels.map((l,i)=>l+" "+(r.steps[i]?"✓":"○")).join(" · ")+(r.quality?" · No coin":"")));
    }};
    add(0,3); details.append(rows);
    if(stepList.length>3) {
      const more=makeScoreEl("button","btn-secondary btn-small","Show "+(stepList.length-3)+" more");
      more.onclick=()=>{add(3,stepList.length);more.remove();};details.append(more);
    }
    container.append(details);
  }
}

const WORKLIST_CHUNK = 25;

function renderWorklist() {
  const container = el("worklist");
  container.replaceChildren();
  container.dataset.block = "worklist";
  container.append(makeScoreEl("h3", undefined, "What needs work"));
  if (!current) return;

  const sarif = current.sarif ?? [];
  const counts = countFindings(sarif, current.run?.intentVerdicts);
  const collapsedNoId = countNoIdIntent(sarif);
  const specs: Array<{ key: keyof typeof counts; label: string; icon: IconName; field: string }> = [
    { key: "INTENT GAP", label: "INTENT GAP", icon: "checklist", field: "intent-fail" },
    { key: "POTENTIAL BUG", label: "POTENTIAL BUG", icon: "cross", field: "potential-bug" },
    { key: "SPAGHETTI CODE", label: "SPAGHETTI CODE", icon: "branch", field: "spaghetti" },
    { key: "QUALITY", label: "QUALITY", icon: "item", field: "quality" }
  ];

  const grouped = new Map<keyof typeof counts, Array<{ item: any; num: number; undecided: boolean }>>();
  for (const spec of specs) grouped.set(spec.key, []);
  for (const [idx, item] of sarif.entries()) {
    const cls = String(item?.properties?.class ?? "") as keyof typeof counts;
    if (!grouped.has(cls)) continue;
    if (isNoIdIntentItem(item)) continue;
    const undecided = item?.properties?.verdict === "INDETERMINATE";
    grouped.get(cls)!.push({ item, num: idx + 1, undecided });
  }

  const rowsEl = makeScoreEl("div", "worklist-rows");
  for (const spec of specs) {
    const c = counts[spec.key];
    const classItems = grouped.get(spec.key)!;
    const section = makeScoreEl("div", "worklist-section");
    section.dataset.class = spec.key;

    const details = document.createElement("details");
    details.className = "worklist-class";
    details.dataset.class = spec.key;

    const summary = document.createElement("summary");
    summary.className = "worklist-row";
    const nameEl = makeScoreEl("span", "worklist-name");
    nameEl.append(svgIcon(spec.icon), document.createTextNode(spec.label));

    const chips = makeScoreEl("span", "worklist-counts");
    const decidedChip = makeScoreEl("span", "chip");
    const dVal = makeScoreEl("span", undefined, String(c.decided));
    setFieldValue(dVal, `${spec.field}-decided`, c.decided);
    decidedChip.append(dVal, " decided");

    const undecidedChip = makeScoreEl("span", "chip chip-unsure");
    undecidedChip.append(svgIcon("question"));
    const uVal = makeScoreEl("span", undefined, String(c.notDecided));
    setFieldValue(uVal, `${spec.field}-not-decided`, c.notDecided);
    undecidedChip.append(uVal, " not decided");

    chips.append(decidedChip, undecidedChip);
    summary.append(nameEl, chips);
    details.append(summary);

    const body = makeScoreEl("div", "worklist-body");
    if (!classItems.length) {
      body.append(makeScoreEl("p", "small-note", "No items in this class."));
    } else {
      const list = makeScoreEl("ul", "worklist-items decided-preview");
      const pager = makeScoreEl("div", "worklist-pager");
      const shownNote = makeScoreEl("span", "small-note worklist-shown");
      let shown = 0;

      const seenRules=new Set<string>();
      const appendChunk = () => {
        const end = Math.min(classItems.length, shown + WORKLIST_CHUNK);
        for (let i = shown; i < end; i++) {
          const entry = classItems[i]!;
          const file = entry.item.locations?.[0]?.physicalLocation?.artifactLocation?.uri ?? "";
          if (!["QUALITY","SPAGHETTI CODE"].includes(spec.key) && !entry.undecided && !seenRules.has(entry.item.ruleId)) {
            seenRules.add(entry.item.ruleId);
            const group=promptGroup(entry.item.ruleId);
            if (group.length) {
              const heading=document.createElement("li");
              heading.append(makeScoreEl("p","small-note",String(entry.item.ruleId)));
              const action=document.createElement("button"); action.className="btn-secondary btn-small";
              action.textContent="Make one prompt for these "+group.length;
              action.onclick=()=>{itemIndex=entry.num-1;openGroup(entry.item.ruleId);};
              heading.append(action); list.append(heading);
            }
          }
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "worklist-item-btn mono-line";
          btn.dataset.itemNumber = String(entry.num);
          if (entry.undecided) btn.dataset.undecided = "true";
          btn.textContent = `Item ${entry.num}. ${String(entry.item.ruleId)}. ${file}`;
          btn.onclick = () => showItem(entry.num);
          li.append(btn);
          list.append(li);
        }
        shown = end;
        shownNote.textContent = `Showing ${shown} of ${classItems.length} ${classItems.length === 1 ? "item" : "items"}.`;
      };

      appendChunk();
      pager.append(shownNote);
      if (shown < classItems.length) {
        const moreBtn = makeScoreEl("button", "btn-secondary btn-small worklist-more", "Show more");
        moreBtn.type = "button";
        moreBtn.onclick = () => {
          appendChunk();
          if (shown >= classItems.length) moreBtn.remove();
        };
        pager.append(moreBtn);
      }
      body.append(list, pager);
    }
    details.append(body);
    section.append(details);

    if (spec.key === "INTENT GAP" && collapsedNoId > 0) {
      const summaryText = collapsedNoId === 1
        ? "1 intent statement carries no requirement ID. The tool cannot judge it."
        : `${collapsedNoId} intent statements carry no requirement ID. The tool cannot judge them.`;
      const note = makeScoreEl("p", "small-note intent-collapsed-note", summaryText);
      setFieldValue(note, "intent-no-id-collapsed", collapsedNoId);
      section.append(note);
    }

    rowsEl.append(section);
  }
  container.append(rowsEl);
  container.append(makeScoreEl("p", "small-note", "Open Item to judge one."));
}

function renderFamilyChips(id: string, rules: string[]) {
  const names = [...new Set(rules.map(r => FAMILY_DATA.rules[r]?.family).filter(Boolean))];
  const box = el(id);
  box.replaceChildren();
  for (const n of names) {
    const label = FAMILY_DATA.families[n!] ?? "";
    if (!label) continue;
    const chip = makeScoreEl("span", "chip");
    chip.append(svgIcon("checklist"), document.createTextNode(label));
    box.append(chip);
  }
  box.hidden = !names.length;
}

function renderStatusVisual(rows: RecordData[]) {
  const emptyEl = el("status-empty");
  const cardEl = el("status-card");
  const visual = el("status-visual");
  visual.replaceChildren();

  if (!rows.length) {
    emptyEl.hidden = false;
    text("status-empty-text", el("status-screen").hidden ? "" : "No history yet. Run the tool to start.");
    cardEl.hidden = true;
    return;
  }
  emptyEl.hidden = true;
  text("status-empty-text", "");
  cardEl.hidden = false;

  const intent = lastScore?.intent;
  const repoPoints = lastScore?.repoPoints ?? 0;
  const grid = makeScoreEl("div", "status-metrics");

  const alignTile = makeScoreEl("div", "status-tile");
  alignTile.append(makeScoreEl("span", "status-tile-label", "Intent alignment"));
  if (intent && intent.pass + intent.fail > 0) {
    const pct = Math.round(100 * intent.pass / (intent.pass + intent.fail));
    alignTile.append(
      makeScoreEl("span", "stat-large", `${pct}%`),
      meterBar(intent.pass / (intent.pass + intent.fail), `Intent alignment ${pct}%: ${intent.pass} PASS, ${intent.fail} FAIL.`, true)
    );
  } else {
    alignTile.append(makeScoreEl("span", "stat-large", "No number"));
  }
  grid.append(alignTile);

  const ptsTile = makeScoreEl("div", "status-tile status-tile-reward");
  const lbl = makeScoreEl("span", "status-tile-label");
  lbl.append(svgIcon("coin"), document.createTextNode("Points"));
  ptsTile.append(lbl, makeScoreEl("span", "stat-large", String(repoPoints)));
  grid.append(ptsTile);

  visual.append(grid);
}

function renderImportChange(rows: RecordData[]) {
  const box = el("import-change");
  box.replaceChildren();
  const historyEl = el("history");
  historyEl.className = "";

  if (!rows.length) {
    box.hidden = true;
    historyEl.className = "empty-card";
    return;
  }
  const latest = rows[rows.length - 1]!;
  if (rows.length >= 2 && latest.delta && !latest.delta.comparable) {
    box.hidden = true;
    historyEl.className = "gap-note";
    return;
  }
  const health = lastScore?.health;
  if (health?.kind === "comparable" && health.resolved + health.open > 0) {
    box.hidden = false;
    box.append(meterBar(
      health.resolved / (health.resolved + health.open),
      `Code problems since the last run: ${health.resolved} resolved, ${health.open} open, ${health.added} new.`,
      true
    ));
  } else {
    box.hidden = true;
  }
}

function requestScore(rows: RecordData[]) {
  currentRows = rows;
  if (!worker || !rows.length) return;
  worker.postMessage({
    type: "score",
    requestId: ++scoreRequestId,
    rows: rows.map(r => ({ run: r.run, judgments: r.judgments, actions:r.actions }))
  });
}

function syncRepoSelection(selectedName: string) {
  for (const btn of el("repo-list").querySelectorAll<HTMLButtonElement>(".repo-option")) {
    const match = btn.dataset.repo === selectedName;
    btn.classList.toggle("selected", match);
    btn.setAttribute("aria-pressed", match ? "true" : "false");
  }
}

function renderRepoList(query: string) {
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? repoCatalog.filter(r => r.fullName.toLowerCase().includes(needle))
    : repoCatalog;
  const listEl = el("repo-list");
  listEl.replaceChildren();
  const currentVal = input("repo").value.trim();
  const sel = select("repos");
  sel.replaceChildren();
  sel.add(new Option("Choose a repo", ""));
  for (const r of filtered) {
    const tagWord = r.isPrivate ? "Private" : "Public";
    sel.add(new Option(`${r.fullName} (${tagWord})`, r.fullName));
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "repo-option";
    btn.dataset.repo = r.fullName;
    const isSel = r.fullName === currentVal;
    btn.classList.toggle("selected", isSel);
    btn.setAttribute("aria-pressed", isSel ? "true" : "false");

    const nameSpan = document.createElement("span");
    nameSpan.className = "repo-option-name path";
    nameSpan.textContent = r.fullName;

    const tagSpan = document.createElement("span");
    tagSpan.className = "chip repo-tag";
    tagSpan.dataset.visibility = r.isPrivate ? "private" : "public";
    tagSpan.append(svgIcon(r.isPrivate ? "lock" : "globe"), document.createTextNode(tagWord));

    btn.append(nameSpan, tagSpan);
    btn.onclick = () => {
      input("repo").value = r.fullName;
      sel.value = r.fullName;
      syncRepoSelection(r.fullName);
    };
    li.append(btn);
    listEl.append(li);
  }
  el("repo-filter-empty").hidden = !(repoCatalog.length > 0 && filtered.length === 0);
}

async function grant(publicOnly: boolean) {
  repoId = 0;
  current = undefined;
  items = [];
  lastScore = undefined;
  currentRows = [];
  repoCatalog = [];
  input("repo-search").value = "";
  el("repo-picker").hidden = true;
  el("repo-filter-empty").hidden = true;
  credential = publicOnly ? "" : input("token").value.trim();
  input("token").value = "";
  if (!publicOnly && !credential) {
    setStatus("Enter a token or choose Public repo, no token.", "error");
    return;
  }
  options("repos", [], "Choose a repo");
  el("repo-list").replaceChildren();
  el("repo-empty").hidden = false;
  try {
    if (credential) {
      const list = await catalog("/user/repos?per_page=100", credential) as Array<{ full_name: string; private?: boolean }>;
      repoCatalog = Array.isArray(list)
        ? list.map(r => ({ fullName: r.full_name, isPrivate: Boolean(r.private) }))
        : [];
      renderRepoList("");
      el("repo-picker").hidden = repoCatalog.length === 0;
      el("repo-empty").hidden = repoCatalog.length > 0;
    }
    setStatus("");
    screen("repo");
  } catch (e) {
    credential = "";
    message(e);
  }
}

button("new-repo").onclick = () => { if (credential || repoId) screen("repo"); else screen("grant"); };
button("new-grant").onclick = () => {
  credential = "";
  input("token").value = "";
  repoCatalog = [];
  input("repo-search").value = "";
  el("repo-picker").hidden = true;
  screen("grant");
};
button("grant").onclick = () => void grant(false);
button("public").onclick = () => void grant(true);
select("repos").onchange = () => {
  input("repo").value = select("repos").value;
  syncRepoSelection(select("repos").value);
};
input("repo-search").oninput = () => renderRepoList(input("repo-search").value);
input("repo").oninput = () => syncRepoSelection(input("repo").value.trim());

button("load").onclick = async () => {
  const parts = input("repo").value.trim().split("/");
  if (parts.length !== 2 || !parts.every(p => /^[A-Za-z0-9_.-]+$/.test(p) && p !== "." && p !== "..")) {
    setStatus("Give the repo as owner/name.", "error");
    return;
  }
  try {
    const r = await catalog("/repos/" + parts.join("/"), credential);
    [owner, name] = String(r.full_name).split("/");
    repoId = r.id;
    const branches = await catalog("/repos/" + owner + "/" + name + "/branches?per_page=100", credential) as { name: string }[];
    options("branches", [r.default_branch, ...branches.map(b => b.name).filter(b => b !== r.default_branch)].filter(Boolean));
    text("repo-name", owner + "/" + name);
    input("hash").value = "";
    current = undefined;
    items = [];
    lastScore = undefined;
    try {
      const rows = await historyOp("get");
      historyAvailable = true;
      currentRows = rows;
      if (rows.length) {
        current = rows.at(-1);
        items = current!.sarif;
        branch = current!.branch;
      }
    } catch {
      historyAvailable = false;
      currentRows = [];
    }
    setStatus("");
    screen("commit");
  } catch (e) { message(e); }
};

async function prepare(opts: { targetBranch?: string; targetRef?: string; presetIntent?: string[]; presetOwnCode?: OwnCode; presetPurpose?: Purpose } = {}) {
  branch = opts.targetBranch ?? select("branches").value;
  ref = opts.targetRef ?? (input("hash").value.trim() || branch);
  if (!ref) { setStatus("This repo has no commit.", "error"); return; }
  try {
    const base = "/repos/" + owner + "/" + name;
    const c = await catalog(base + "/commits/" + encodeURIComponent(ref), credential);
    const listing = await catalog(base + "/git/trees/" + c.sha + "?recursive=1", credential);
    if (listing.truncated) throw Error("GitHub did not list every file. No run started. The command line tool can read this repo.");
    if (!Array.isArray(listing.tree) || !/^[a-f0-9]{40}$/.test(c.sha)) throw Error("A file did not arrive whole. No run started. Try again.");
    tree = listing.tree;
    ref = c.sha;
    const files = tree.filter(e => e.type === "blob");
    const bytes = files.reduce((n, e) => n + (e.size ?? 0), 0);
    if (files.length > limits.files || bytes > limits.bytes) throw Error("This repo is too large for the web page. It has " + files.length + " files. The command line tool can read it.");
    if (!credential && files.length > limits.publicFiles) throw Error("Without a token this page can read 50 files. This repo has " + files.length + ". Add a token.");
    text("summary", "Repo: " + owner + "/" + name);
    text("commit-info", "Commit: " + ref.slice(0, 7) + " " + String(c.commit?.committer?.date ?? ""));
    text("cost", files.length + " files. " + bytes + " bytes. Up to " + (files.length + 3) + " GitHub requests.");
    text("stat-files", String(files.length));
    text("stat-bytes", formatBytes(bytes));
    text("stat-requests", String(files.length + 3));
    setPurpose(opts.presetPurpose ?? defaultPurpose);
    intentList(opts.presetIntent);
    select("own").value = opts.presetOwnCode ?? "not answered";
    setStatus("");
    screen("before");
  } catch (e) { message(e); }
}

button("commit").onclick = () => void prepare();
button("select-all").onclick = () => setAll(true);
button("deselect-all").onclick = () => setAll(false);

async function execute() {
  selected = Array.from(el("intents").querySelectorAll<HTMLInputElement>("input:checked")).map(b => b.value);
  const ownCode = select("own").value as OwnCode;
  const purpose=select("purpose").value as Purpose;
  controller = new AbortController();
  screen("running");
  setStatus("");
  setStage("fetch");
  const meter = el<HTMLProgressElement>("fetch-progress");
  meter.hidden = false;
  meter.value = 0;
  meter.max = 1;
  text("progress", "The page is reading the repo.");
  try {
    const remote = await fetchRepo(owner, name, {
      token: credential,
      ref,
      signal: controller.signal,
      notice: s => text("progress", s),
      progress: (n, total) => {
        meter.max = Math.max(1, total);
        meter.value = n;
        text("progress", "Fetched " + n + " of " + total + " files.");
      }
    });
    if (controller.signal.aborted) return;
    pending = {
      host: "github",
      repoId,
      repo: remote.fullName,
      branch,
      commit: remote.commit,
      date: new Date().toISOString(),
      intent: selected,
      ownCode, purpose,
      html: "",
      sarif: [],
      run: {}
    };
    setStage("check");
    text("progress", "The tool is checking the repo.");
    let rows: RecordData[] = [];
    try { rows = await historyOp("get"); historyAvailable = true; }
    catch { historyAvailable = false; }
    worker!.postMessage({
      type: "run",
      remote,
      previous: rows.at(-1)?.run,
      intent: selected.map(p => "/slopres/" + remote.name + "/" + p),
      ownCode, purpose
    });
  } catch (e) {
    if (!controller.signal.aborted) { message(e); screen("before"); }
  }
}

button("run").onclick = () => void execute();
button("stop").onclick = () => {
  controller?.abort();
  worker?.terminate();
  worker = undefined;
  pending = undefined;
  setStatus("The run stopped. Nothing was saved. Your repo was not changed.", "info");
  screen("before");
  startWorker();
};

function render() {
  renderedRecord=current;
  if (!current) {
    el("report-empty").hidden = false;
    el("report-content").hidden = true;
    return;
  }
  el("report-empty").hidden = true;
  el("report-content").hidden = false;
  items = current.sarif;

  el("run-line").replaceWith(renderRunLineBlock(document, current, false));
  const uncovered=current.purpose && !["open","adopt"].includes(current.purpose);
  renderLicenceCard(el("licence"), current.html, claim+(uncovered?" That test did not check the purpose you picked.":""), coverage1, coverage2, current.licence?.breakdown);
  const card=el("licence");
  if (current.licenceData && Array.isArray(current.licenceData.parts) && current.licenceData.rulesVersion==="9") {
    const label=makeScoreEl("label",undefined,"Change purpose ");
    const control=document.createElement("select");
    for (const [key,[name]] of Object.entries(purposes)) {
      const opt=document.createElement("option"); opt.value=key; opt.textContent=name; control.append(opt);
    }
    control.value=current.purpose ?? "open";
    control.onchange=()=>worker?.postMessage({type:"purpose",licence:current!.licenceData,purpose:control.value});
    label.append(control); card.insertBefore(label,card.querySelector(".licence-core"));
  } else card.append(makeScoreEl("p","small-note","To check another purpose, run the tool again."));
  renderScoreCard();
  const ids = (current.run.intentVerdicts as Run["intentVerdicts"]).map(v => v.id ?? "").filter(id => id && !/^INT-\d+$/.test(id));
  el("intent-reason").hidden = ids.some(id => decidableIds.has(id));
  renderFamilyChips("families-report", items.map(i => i.ruleId));
  renderWorklist();

  el<HTMLIFrameElement>("report").srcdoc = buildSavedReportHtml(current, claim, coverage1, coverage2);
  el<HTMLDetailsElement>("report-details").open = false;
  screen("report");
}

function compareHistory(rows: RecordData[]) {
  if (rows.length < 2) return "A second run is needed.";
  const a = rows[rows.length - 2]!, b = rows[rows.length - 1]!;
  if (!b.delta) return "The tool could not compare these runs.";
  if (!b.delta.comparable) return "Gap: " + b.delta.reason;
  return "Run " + a.commit.slice(0, 7) + " to " + b.commit.slice(0, 7) + ": " +
    b.delta.states.filter(s => s.state === "Resolved").length + " resolved, " + b.delta.added.length + " new.";
}

async function historyView() {
  if (!repoId) {
    text("history", "No history yet. Run the tool to start.");
    text("history-status", "");
    renderStatusVisual([]);
    renderImportChange([]);
    return;
  }
  try {
    const rows = await historyOp("get");
    historyAvailable = true;
    currentRows = rows;
    text("history", rows.length ? compareHistory(rows) : "No history yet. Run the tool to start.");
    const statusText = lastScore?.status ?? rows.at(-1)?.summary ?? "";
    text("history-status", rows.length + " runs in this browser.\n" + statusText);
    renderStatusVisual(rows);
    renderImportChange(rows);
    if (rows.length) requestScore(rows);
  } catch (e) {
    historyAvailable = false;
    message(e);
  }
}

function startWorker() {
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  worker = new Worker(url);
  worker.onmessage = async event => {
    const m = event.data;
    if (m.type === "ready") {
      URL.revokeObjectURL(url);
      if (currentRows.length) requestScore(currentRows);
      return;
    }
    if (m.type === "progress") {
      if (m.message === "The tool is preparing the report.") setStage("report");
      else if (m.message === "The tool is checking the repo.") setStage("check");
      text("progress", m.message);
      return;
    }
    if (m.type === "purpose" && current) {
      const lic=m.licence as Licence;
      current.licenceData=lic; current.purpose=lic.purpose;
      const doc=new DOMParser().parseFromString(current.html,"text/html");
      const block=doc.getElementById("licence-answer");
      if (block) {
        block.replaceChildren();
        for (const line of m.lines as string[]) { const p=doc.createElement("p"); p.textContent=line; block.append(p); }
        current.html="<!doctype html>"+doc.documentElement.outerHTML;
      }
      current.licence={answer:lic.answer,score:lic.score,hasNotAllowed:lic.parts.some(p=>!p.dev && !(p.kind==="root" && lic.ownCode==="yes") && p.answer==="Not allowed"),breakdown:buildLicenceBreakdown(lic)};
      const rows=await historyOp("get");
      const idx=rows.findIndex(r=>r.date===current!.date && r.commit===current!.commit && r.repo===current!.repo);
      if (idx>=0) { rows[idx]=current; await historyOp("put",rows); currentRows=rows; }
      render(); return;
    }
    if (m.type === "group") {
      el<HTMLTextAreaElement>("prompt-text").value=m.text;
      button("make").className="btn-secondary"; button("copy").className="btn-primary"; return;
    }
    if (m.type === "detail" && m.index === itemIndex) {
      renderItemCard(m.card);
      if (current) current.summary = m.status;
      return;
    }
    if (m.type === "score") {
      stepList=m.steps ?? [];
      if (m.requestId !== scoreRequestId) return;
      lastScore = {
        repoPoints: m.repoPoints,
        runPoints: m.runPoints,
        health: m.health,
        status: m.status,
        intent: m.intent
      };
      if (current) {
        current.summary = m.status;
        renderScoreCard();
      }
      if (!el("status-screen").hidden) {
        text("history-status", currentRows.length + " runs in this browser.\n" + m.status);
        renderStatusVisual(currentRows);
      }
      if (!el("import-screen").hidden) {
        renderImportChange(currentRows);
      }
      return;
    }
    if (m.type === "error") {
      setStatus(m.message, "error");
      screen("before");
      return;
    }
    if (m.type === "result" && pending) {
      const decode = (n: string) => new TextDecoder().decode(m.files[n]);
      pending.html = decode("report.html");
      pending.sarif = JSON.parse(decode("findings.sarif")).runs[0].results;
      pending.run = m.run;
      pending.delta = m.delta;
      pending.summary = m.summary;
      if (m.files["licence.json"]) {
        try {
          const lic = JSON.parse(decode("licence.json"));
          const hasNotAllowed = Array.isArray(lic.parts) && lic.parts.some((p: any) =>
            !p.dev && !(p.kind === "root" && lic.ownCode === "yes") && p.answer === "Not allowed");
          pending.licenceData=lic;
          pending.licence = { answer: lic.answer, score: lic.score, hasNotAllowed, breakdown: buildLicenceBreakdown(lic) };
        } catch { /* Leave licence summary absent if unparseable. */ }
      }
      current = pending;
      pending = undefined;
      let rows: RecordData[] = [];
      try {
        rows = await historyOp("get");
        rows.push(current);
        await historyOp("put", rows);
        historyAvailable = true;
      } catch (e) {
        historyAvailable = false;
        rows = [current];
        message(e);
      }
      lastScore = {
        repoPoints: 0,
        runPoints: 0,
        health: rows.length < 2 ? { kind: "need-second" } : current.delta && !current.delta.comparable ? { kind: "gap", reason: current.delta.reason } : { kind: "need-second" },
        status: current.summary ?? "",
        intent: { pass: 0, fail: 0, undecided: 0, total: 0 }
      };
      render();
      requestScore(rows);
    }
  };
  worker.onerror = e => { setStatus(e.message, "error"); screen("before"); };
  worker.postMessage({ type: "start" });
}

function renderItemCard(cardText: string) {
  const container = el("item-text");
  container.replaceChildren();
  const lines = cardText.split("\n");
  if (!lines.length) return;

  // Source line stays first in a mono box.
  const sourceLines: string[] = [];
  let i = 0;
  if (lines[i]?.startsWith("Your source line")) {
    sourceLines.push(lines[i++]!);
    while (i < lines.length && lines[i]?.startsWith("> ")) sourceLines.push(lines[i++]!);
  }
  if (sourceLines.length) {
    container.append(makeScoreEl("pre", "source-box", sourceLines.join("\n")));
  }

  let groupEl = makeScoreEl("div", "item-group");
  for (; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.startsWith("Resource (")) {
      if (groupEl.childNodes.length) { container.append(groupEl); groupEl = makeScoreEl("div", "item-group"); }
      const res = makeScoreEl("div", "resource-block");
      res.append(makeScoreEl("p", undefined, line));
      while (i + 1 < lines.length && !lines[i + 1]!.startsWith("Resource (") && !lines[i + 1]!.startsWith("Your call:")) {
        res.append(makeScoreEl("p", "small-note path", lines[++i]!));
      }
      container.append(res);
      continue;
    }
    if (line.startsWith("Item ") || line.startsWith("Location: ") || line.startsWith("Pattern: ") || line.startsWith("Evidence: ") || line.startsWith("Your call:") || line.startsWith("Disputed findings")) {
      if (groupEl.childNodes.length) { container.append(groupEl); groupEl = makeScoreEl("div", "item-group"); }
    }
    const isMeta = line.startsWith("Location: ");
    groupEl.append(makeScoreEl("p", isMeta ? "small-note path" : undefined, line));
  }
  if (groupEl.childNodes.length) container.append(groupEl);
}

button("back-to-report").onclick = () => {
  if (current && !el("worklist").childElementCount) {
    render();
    return;
  }
  screen("report");
};
button("save").onclick = () => { if (current) download(el<HTMLIFrameElement>("report").srcdoc, "report.html", "text/html"); };
button("again").onclick = () => {
  if (!current) { setStatus("Run the tool to start.", "info"); return; }
  const targetBranch = current.branch || branch;
  if (!owner || !name) {
    const parts = current.repo.split("/");
    if (parts.length === 2) [owner, name] = parts as [string, string];
  }
  void prepare({
    targetBranch,
    targetRef: targetBranch || current.commit,
    presetIntent: Array.isArray(current.intent) ? current.intent : [],
    presetPurpose: current.purpose ?? defaultPurpose,
    presetOwnCode: storedOwnCode(current)
  });
};
button("save-history").onclick = async () => { if (repoId) download(JSON.stringify(await historyOp("get")), "history.json", "application/json"); };
button("clear-history").onclick = async () => {
  if (repoId) {
    await historyOp("delete");
    lastScore = undefined;
    currentRows = [];
    if (current) {
      current.judgments = [];
      renderScoreCard();
    }
    await historyView();
  }
};

function showItem(n: number) {
  const item = items[n - 1];
  const errBox = el("show-error");
  if (!item) {
    errBox.hidden = false;
    text("show-result", "Give a valid item number.");
    return;
  }
  errBox.hidden = true;
  text("show-result", "");
  itemIndex = n - 1;

  const uncertain = item.properties?.verdict === "INDETERMINATE";
  const info = item.ruleId === "QUAL-HOTSPOT";
  const canEarnPoint = !uncertain && !info && item.properties?.class !== "QUALITY";

  el("item-card").classList.toggle("card-unsure", uncertain);
  const header = el("item-header");
  header.replaceChildren(
    makeScoreEl("h3", undefined, `Item ${n}`),
    makeScoreEl("span", uncertain ? "chip chip-unsure" : "chip", String(item.ruleId))
  );
  const fileLoc = item.locations?.[0]?.physicalLocation?.artifactLocation?.uri ?? "";
  if (fileLoc) header.append(makeScoreEl("span", "small-note path", fileLoc));

  text("item-text", "Item " + n + ". " + String(item.ruleId) + ". " + String(item.message?.text ?? ""));
  if (current) worker?.postMessage({ type: "detail", run: current.run, index: itemIndex, judgments: current.judgments });
  renderFamilyChips("families-item", [item.ruleId]);

  const pointsNote = el("item-points-note");
  pointsNote.replaceChildren(
    svgIcon("coin"),
    document.createTextNode(canEarnPoint ? "Confirm or Dispute adds 1 point." : "This item gives no points.")
  );

  const has=!!current?.run.items[itemIndex] && hasPrompt(current.run.items[itemIndex]);
  button("prompt").disabled = !has;
  const group=promptGroup(item.ruleId);
  button("group-prompt").hidden=!has || group.length<2;
  button("group-prompt").textContent="Make a prompt for all "+group.length+" of this kind";
  button("group-prompt").onclick=()=>openGroup(item.ruleId);
  if (!uncertain && !info) void recordAction("item-opened",current?.run.items[itemIndex]);
  for (const id of ["confirm", "dispute"]) button(id).hidden = uncertain || info;
  button("note").hidden = !uncertain || info;
  button("defer").hidden = info;

  button("confirm").className = uncertain ? "btn-secondary" : "btn-primary";
  button("dispute").className = "btn-danger";
  button("defer").className = "btn-secondary";
  button("note").className = uncertain ? "btn-primary" : "btn-secondary";

  el<HTMLTextAreaElement>("reason").value = "";
  screen("item");
}

button("show").onclick = () => showItem(Number(input("number").value));
function promptGroup(rule:string):Item[] {
  return (current?.run.items ?? []).filter((i:Item)=>i.ruleId===rule && hasPrompt(i) && !(current?.judgments ?? []).filter(j=>j.matchKey===i.matchKey && j.ordinal===i.ordinal).at(-1)?.call?.includes("dispute"))
    .sort((a:Item,b:Item)=>a.file.localeCompare(b.file) || (a.anchors[0] ?? "").localeCompare(b.anchors[0] ?? "",undefined,{numeric:true}));
}
function openGroup(rule:string) {
  groupItems=promptGroup(rule);
  if (!groupItems.length) return;
  groupPart=1;
  const sel=select("group-scope"); sel.replaceChildren();
  const choices=["All files","Only this file",...Array.from({length:groupItems.length>25 ? Math.ceil(groupItems.length/25) : 0},(_,i)=>"Part "+(i+1)+" of "+Math.ceil(groupItems!.length/25))];
  choices.forEach((v,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=v;sel.append(o);});
  sel.value="0"; el("group-label").hidden=false;
  el<HTMLTextAreaElement>("prompt-text").value="";
  button("make").className="btn-primary"; screen("prompt");
}
async function recordAction(type:Action["type"],item:Item | undefined) {
  if (!current) return;
  const ruleId=item?.ruleId;
  if (!item || !ruleId || item.verdict==="INDETERMINATE" || (type==="prompt-made" && !hasPrompt(item))) return;
  const actions=current.actions ??= [];
  if (actions.some(a=>a.type===type && a.ruleId===ruleId)) return;
  actions.push({type,ruleId,seq:actions.length+2,runSeq:1});
  const rows=await historyOp("get");
  const idx=rows.findIndex(r=>r.date===current!.date && r.commit===current!.commit && r.repo===current!.repo);
  if (idx>=0) { rows[idx]=current; await historyOp("put",rows); currentRows=rows; requestScore(rows); }
}
button("prompt").onclick = () => {
  groupItems=undefined; el("group-label").hidden=true;
  el<HTMLTextAreaElement>("prompt-text").value = "";
  button("make").className = "btn-primary";
  button("copy").className = "btn-secondary";
  screen("prompt");
};
button("make").onclick = () => {
  if (groupItems?.length) {
    const choice=Number(select("group-scope").value);
    const all=choice===1 ? groupItems.filter(i=>i.file===current?.run.items[itemIndex]?.file) : groupItems;
    const parts=Math.ceil(all.length/25);
    const part=choice>=2 ? choice-1 : 1;
    const chunk=all.slice((part-1)*25,part*25);
    worker?.postMessage({type:"group",items:chunk,tool:select("tool").value,part,parts,total:all.length});
    void recordAction("prompt-made",groupItems[0]);
    return;
  }
  const prompt = current?.run.items[itemIndex]?.prompts?.[select("tool").value];
  el<HTMLTextAreaElement>("prompt-text").value = prompt ?? "This item has no repair prompt.";
  if (prompt) {
    void recordAction("prompt-made",current!.run.items[itemIndex]);
    button("make").className = "btn-secondary";
    button("copy").className = "btn-primary";
  } else {
    button("make").className = "btn-primary";
    button("copy").className = "btn-secondary";
  }
};

for (const call of ["confirm", "dispute", "defer", "note"]) {
  button(call).onclick = async () => {
    const reason = el<HTMLTextAreaElement>("reason").value.trim();
    if (!reason) { setStatus("Write your reason.", "error"); return; }
    if (!current) return;
    const item = current.run.items[itemIndex];
    if (!item) return;
    const judgments = current.judgments ??= [];
    judgments.push({
      type: "judged",
      seq: judgments.length + 2,
      decidedAt: new Date().toISOString(),
      matchKey: item.matchKey,
      ordinal: item.ordinal,
      runSeq: 1,
      call,
      reason,
      actTool: null
    });
    try {
      const rows = await historyOp("get");
      if (rows.length) {
        rows[rows.length - 1] = current;
        await historyOp("put", rows);
        currentRows = rows;
      }
      historyAvailable = true;
      setStatus("Your call was saved.", "info");
      worker?.postMessage({ type: "detail", run: current.run, index: itemIndex, judgments });
      requestScore(rows.length ? rows : [current]);
    } catch (e) {
      historyAvailable = false;
      message(e);
    }
  };
}

button("download-prompt").onclick = () => download(el<HTMLTextAreaElement>("prompt-text").value, "prompt.txt", "text/plain");
button("copy").onclick = () => { void navigator.clipboard.writeText(el<HTMLTextAreaElement>("prompt-text").value); };

for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
  a.onclick = e => {
    e.preventDefault();
    const target = a.getAttribute("href")!.slice(1).replace(/-screen$/, "");
    if (target === "item") {
      if (items.length) showItem(itemIndex + 1);
      else {
        screen("show");
        el("show-error").hidden = false;
        text("show-result", "No items yet. Run the tool to start.");
      }
    } else if (target==="report" && current && renderedRecord!==current) render();
    else screen(target);
  };
}

async function start() {
  el("status-icon").replaceChildren(svgIcon("info"));
  updateNav("grant");
  if (!await testNetworkLimit(location.href)) throw Error("Fence failed.");
  input("token").disabled = false;
  button("grant").disabled = false;
  button("public").disabled = false;
  setStatus("");
  startWorker();
}

void start().catch(() => setStatus("This browser did not apply the network limit. Do not enter a token.", "error"));
