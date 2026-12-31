import { resolve } from "../node-file-layer.js";
import { conceptRules, group, hotspot, uncertain } from "./groups.js";
export { hotspot, uncertain } from "./groups.js";
import { intentKey, id, type Call, type Delta, type Event, type Item, type Mode, type Run, type State } from "./types.js";

export const weights: Record<string, { judgment: number; resolved: number; accuracy: string }> = {
  "SPAGHETTI CODE": { judgment: 1, resolved: 10, accuracy: "10 of 10" },
  "POTENTIAL BUG": { judgment: 1, resolved: 6, accuracy: "9 of 10" },
  "INTENT GAP": { judgment: 1, resolved: 4, accuracy: "2 of 3" },
  "QUALITY": { judgment: 0, resolved: 2, accuracy: "4 of 20" }
};
export const size: Record<Mode,number> = {easy:3, medium:5, hard:10};
export const eligible = (i: Item, call?: Call): boolean => !uncertain(i) && !hotspot(i) && call !== "dispute" &&
  (i.class === "SPAGHETTI CODE" || (i.class === "POTENTIAL BUG" && i.verdict === "POTENTIAL") ||
  (i.class === "INTENT GAP" && i.verdict === "FAIL") || (i.class === "QUALITY" && call === "confirm"));
const normalized = (s: string): string => s.replace(/\d+/g,"#");

function statement(a: Run, b: Run, item: Item) {
  const prior = a.intentVerdicts.find(v => v.key === item.intentKey);
  const file = prior?.sourceFile ?? item.file;
  const sid = prior?.id ?? item.message.match(/^(?:FAIL|INDETERMINATE): (\S+?): /)?.[1];
  if (!a.intentVerdicts.some(v => v.sourceFile) && !b.intentVerdicts.some(v => v.sourceFile)) return {match:b.intentVerdicts.find(v => v.key === item.intentKey),changed:false,removable:false};
  const text = prior?.text;
  const next = b.intentVerdicts.filter(v => v.sourceFile === file);
  const sameText = next.find(v => text !== undefined ? v.text === text : v.text !== undefined && intentKey(file,v.text) === item.intentKey);
  const match = sid?.startsWith("INT-") ? sameText : next.find(v => v.id === sid) ?? sameText;
  return {match, changed: !!match && (text !== undefined ? match.text !== text : intentKey(file,match.text ?? "") !== item.intentKey), removable: !!sid && !sid.startsWith("INT-")};
}

export function compare(a: Run, b: Run): Delta {
  const differences: string[] = [];
  if (a.repoPath !== b.repoPath) differences.push("The repository path changed.");
  if (a.toolVersion !== b.toolVersion) differences.push("The tool version changed.");
  if (JSON.stringify(a.intentFiles) !== JSON.stringify(b.intentFiles)) differences.push("The intent file list changed.");
  const collectors = (r: Run) => JSON.stringify([...r.collectors].sort((x,y) => x.name.localeCompare(y.name)));
  if (collectors(a) !== collectors(b)) differences.push("The collector states changed.");
  if (JSON.stringify(a.dependencyState) !== JSON.stringify(b.dependencyState)) differences.push("The dependency state changed.");
  const used = new Set<number>();
  const states: Delta["states"] = [];
  const pending: Item[] = [];
  const pairs = new Map<Item, number>(), blocked = new Set<Item>(), sharedKeys = new Set<string>();
  for (const key of new Set(a.items.map(i => i.matchKey))) {
    const old = a.items.filter(i => i.matchKey === key);
    const next = b.items.map((item,index) => ({item,index})).filter(x => x.item.matchKey === key);
    if (old.length < 2 && next.length < 2) continue;
    sharedKeys.add(key);
    const legacy = old.some(i => !i.context) || next.some(x => !x.item.context);
    if (legacy) {
      for (const i of old) {
        const n = next.find(x => x.item.ordinal === i.ordinal);
        if (old.length === next.length && n) pairs.set(i,n.index);
        else if (next.length) blocked.add(i);
      }
      continue;
    }
    for (const i of old) {
      const matches = next.filter(x => x.item.context === i.context);
      if (matches.length === 1 && old.filter(x => x.context === i.context).length === 1)
        pairs.set(i,matches[0]!.index);
    }
    const remaining = next.some(x => ![...pairs.values()].includes(x.index));
    for (const i of old) if (!pairs.has(i) && (remaining || next.some(x => x.item.context === i.context))) blocked.add(i);
  }
  for (const old of a.items) {
    if (old.class === "INTENT GAP") {
      const {match,changed} = statement(a,b,old);
      const n = b.items.findIndex((x,j) => !used.has(j) && !!match && x.intentKey === match.key);
      if (n >= 0) { used.add(n); states.push({item:old,state:changed ? "Changed" : uncertain(b.items[n]!) ? "Unknown" : "Open"}); continue; }
    }
    const n = old.class === "INTENT GAP" || blocked.has(old) ? -1 : pairs.get(old) ?? (sharedKeys.has(old.matchKey) ? -1 : b.items.findIndex((x,j) => !used.has(j) && id(x) === id(old)));
    if (n >= 0) { used.add(n); states.push({item:old,state:"Open"}); }
    else { states.push({item:old,state:"Unknown"}); pending.push(old); }
  }
  for (const old of pending) {
    const entry = states.find(s => s.item === old)!;
    if (blocked.has(old)) continue;
    const same = b.items.findIndex((x,j) => !used.has(j) && x.ruleId === old.ruleId && x.file === old.file && x.scope === old.scope && old.class !== "INTENT GAP");
    if (same >= 0) { used.add(same); entry.state = uncertain(b.items[same]!) ? "Unknown" : "Changed"; continue; }
    const moved = b.items.findIndex((x,j) => !used.has(j) && x.ruleId === old.ruleId && normalized(x.message) === normalized(old.message) && x.quote.trim() === old.quote.trim() && old.class !== "INTENT GAP");
    if (moved >= 0) { used.add(moved); entry.state = uncertain(b.items[moved]!) ? "Unknown" : "Moved"; continue; }
    if (differences.some(d => old.class !== "INTENT GAP" || !["The dependency state changed.","The intent file list changed."].includes(d))) continue;
    if (old.class !== "INTENT GAP" && old.file && (b.failedFiles.includes(old.file) || (!b.filesRead.includes(old.file) && !b.deletedFiles?.includes(old.file)))) continue;
    if (b.items.some(x => uncertain(x) && x.ruleId === old.ruleId && x.file === old.file && x.scope === old.scope)) continue;
    if (old.class === "INTENT GAP") {
      if (!b.intentFiles.includes(resolve(b.repoPath,old.file)) || b.failedFiles.includes(old.file) || b.collectors.some(c => c.name === "intent" && c.status === "failed")) continue;
      const {match,changed,removable} = statement(a,b,old);
      if (!match) { if (removable) entry.state = "Removed"; continue; }
      if (changed) { entry.state = "Changed"; continue; }
      if (match.verdict !== "PASS") continue;
    }
    if (old.ruleId === "SPG-CYCLE-IMPORT" && b.unresolvedCounts.imports > a.unresolvedCounts.imports) continue;
    if (old.ruleId === "SPG-CYCLE-CALL" && b.unresolvedCounts.calls > a.unresolvedCounts.calls) continue;
    if (uncertain(old)) continue;
    if (old.class !== "INTENT GAP" && b.items.some(x => x.ruleId === old.ruleId && x.file === old.file && x.scope === old.scope)) continue;
    entry.state = "Resolved";
  }
  const unknown = states.some(s => s.state === "Unknown" && !uncertain(s.item));
  const reason = differences.join(" ") || (unknown ? "The tool cannot tell for one or more earlier items." : "");
  return {comparable: !reason, reason, states, added:b.items.filter((_,j) => !used.has(j))};
}

type Track = { item: Item; call?: Call; reason?: string; paid: boolean; confirmedAt?: number; resolved: boolean; rewarded: boolean };
export type Progress = {
  run?: Run; mode: Mode; session?: { mode: Mode; seq: number }; calls: Map<string,Call>; reasons: Map<string,string>;
  points: number; ledger: Array<{eventSeq:number; matchKey:string; kind:string; points:number; ruleRef:string; weightsVersion:string}>;
  health: Array<{fromRunSeq:number; toRunSeq:number; resolved:number; new:number; comparable:boolean; reason:string}>;
  cleared: Map<string,{eventSeq:number; runSeq:number}>; firstProof?: {eventSeq:number; item:Item};
  delta?: Delta; pairResolved: Item[]; resolved: Item[]; confirmedResolved: Item[]; unknown: Item[]; history: Run[];
};

export function compute(events: Event[]): Progress {
  const out: Progress = {mode:"easy", calls:new Map(), reasons:new Map(), points:0, ledger:[], health:[], pairResolved:[], resolved:[], confirmedResolved:[], unknown:[], history:[], cleared:new Map()};
  let current = new Map<string,Track>();
  const past = new Map<string,Track>();
  const award = (seq:number, item:Item, kind:string, points:number, ruleRef:string) => {
    if (!points) return;
    out.points += points;
    out.ledger.push({eventSeq:seq, matchKey:id(item), kind, points, ruleRef, weightsVersion:"2"});
  };
  const actions = new Set<string>();
  const proofs = new Map<string,Item>();
  let comparable = false;
  const checkClears = (seq:number) => {
    if (!out.run || !comparable) return;
    for (const [name,rules] of Object.entries(conceptRules)) {
      const proof = proofs.get(name);
      if (!proof || out.cleared.has(name)) continue;
      const open = [...current.values()].some(t => rules.includes(t.item.ruleId) &&
        group(t.item) < 3 && t.call !== "dispute");
      if (open) continue;
      out.cleared.set(name,{eventSeq:seq,runSeq:out.run.seq});
      award(seq,proof,"concept",20,"R10");
    }
  };
  for (const e of events) {
    if (e.type === "mode-set") { out.mode = e.mode; continue; }
    if (e.type === "session-started") { out.session = {mode:e.mode,seq:e.seq}; continue; }
    if (e.type === "item-opened" || e.type === "prompt-made") {
      if (!out.run || e.runSeq !== out.run.seq) continue;
      const item = out.run.items.find(i => i.ruleId === e.ruleId && !uncertain(i));
      const key = JSON.stringify([e.type,e.ruleId]);
      if (item && !actions.has(key) && (e.type !== "prompt-made" || ((item.class === "POTENTIAL BUG" && item.verdict === "POTENTIAL") || (item.class === "INTENT GAP" && item.verdict === "FAIL")))) {
        actions.add(key); award(e.seq,item,e.type,item.class === "QUALITY" ? 0 : 1,"R17");
      }
      continue;
    }
    if (e.type === "judged") {
      const t = current.get(e.matchKey + ":" + e.ordinal);
      if (!t || !out.run || e.runSeq !== out.run.seq) continue;
      const i = t.item;
      if (uncertain(i) || hotspot(i)) continue;
      if ((e.call === "confirm" || e.call === "dispute") && !t.paid && eligible(i, "confirm") && i.class !== "QUALITY") {
        award(e.seq,i,"judgment",weights[i.class]?.judgment ?? 0,"R1"); t.paid = true;
      }
      t.call = e.call;
      t.reason = e.reason;
      if (e.call === "confirm" && t.confirmedAt === undefined) t.confirmedAt = e.seq;
      if (e.call === "dispute") t.confirmedAt = undefined;
      checkClears(e.seq);
      continue;
    }
    if (e.type !== "run-imported") continue;
    const next = new Map<string,Track>();
    if (out.run) {
      const delta = compare(out.run,e); out.delta = delta; comparable = delta.comparable;
      out.pairResolved = delta.states.filter(s => s.state === "Resolved" && current.get(id(s.item))?.call !== "dispute").map(s => s.item);
      const relevant = (i:Item) => !uncertain(i) && !hotspot(i) && (i.class === "SPAGHETTI CODE" || i.class === "POTENTIAL BUG");
      out.health.push({fromRunSeq:out.run.seq,toRunSeq:e.seq,comparable:delta.comparable,reason:delta.reason,
        resolved:out.pairResolved.filter(relevant).length,
        new:delta.added.filter(relevant).length});
      out.unknown = [];
      for (const s of delta.states) {
        const t = current.get(id(s.item));
        if (!t) continue;
        if (out.pairResolved.includes(s.item)) {
          t.resolved = true;
          if (t.confirmedAt !== undefined && t.confirmedAt < e.seq && !t.rewarded && eligible(t.item,t.call)) {
            const points = weights[t.item.class]?.resolved ?? 0;
            award(e.seq,t.item,"resolved",points,"R6"); t.rewarded = true;
            if (comparable && points > 0) {
              out.firstProof ??= {eventSeq:e.seq,item:t.item};
              for (const [name,rules] of Object.entries(conceptRules))
                if (rules.includes(t.item.ruleId)) proofs.set(name,t.item);
            }
          }
        }
        if (s.state === "Unknown" && !uncertain(s.item)) out.unknown.push(s.item);
      }
      // Exact matches alone carry judgments to the new run.
      for (const i of e.items) {
        const shared = out.run!.items.filter(x => x.matchKey === i.matchKey).length > 1 ||
          e.items.filter(x => x.matchKey === i.matchKey).length > 1;
        const contextual = shared && out.run!.items.filter(x => x.matchKey === i.matchKey).every(x => !!x.context) &&
          e.items.filter(x => x.matchKey === i.matchKey).every(x => !!x.context);
        const exact = delta.states.find(s => s.state === "Open" && ((contextual ?
          s.item.matchKey === i.matchKey && s.item.context === i.context : id(s.item) === id(i)) ||
          (s.item.class === "INTENT GAP" && statement(out.run!,e,s.item).match?.key === i.intentKey)));
        const t = exact ? current.get(id(exact.item)) : undefined;
        const existing = t ?? past.get(id(i));
        const track: Track = existing ? {...existing,item:i,resolved:false,...(!t ? {call:undefined,reason:undefined,confirmedAt:undefined} : {})} :
          {item:i,paid:false,resolved:false,rewarded:false};
        const prior = past.get(id(i));
        if (prior?.resolved && prior !== t) past.set(id(i) + "@" + e.seq,prior);
        next.set(id(i),track); past.set(id(i),track);
      }
    } else for (const i of e.items) {
      const t: Track = {item:i,paid:false,resolved:false,rewarded:false};
      next.set(id(i),t); past.set(id(i),t);
    }
    current = next; out.run = e; out.history.push(e);
    checkClears(e.seq);
  }
  out.calls = new Map([...current].filter(([,t]) => t.call).map(([k,t]) => [k,t.call!]));
  out.reasons = new Map([...current].filter(([,t]) => t.call && t.reason).map(([k,t]) => [k,t.reason!]));
  const resolved = [...past.values()].filter(t => t.resolved && t.call !== "dispute");
  out.resolved = resolved.map(t => t.item);
  out.confirmedResolved = resolved.filter(t => t.confirmedAt !== undefined).map(t => t.item);
  return out;
}

export function disputes(p: Progress, ruleId?: string) {
  const items = p.run?.items ?? [];
  const findings = items.filter(i => p.calls.get(id(i)) === "dispute");
  const statements = new Set(findings.map(i => i.intentKey).filter((key): key is string => !!key));
  return {findings:findings.length, byRule:findings.filter(i => i.ruleId === ruleId).length,
    ruleTotal:items.filter(i => i.ruleId === ruleId).length, statements};
}

export function metrics(p: Progress) {
  const run = p.run;
  const disputed = disputes(p);
  const statements = (run?.intentVerdicts ?? []).filter(v => !disputed.statements.has(v.key));
  const pass = statements.filter(v => v.verdict === "PASS").length;
  const fail = statements.filter(v => v.verdict === "FAIL").length;
  const undecided = statements.filter(v => v.verdict === "INDETERMINATE").length;
  const all = run?.intentVerdicts ?? [];
  const passes = all.filter(v => v.verdict === "PASS");
  const decided = (run?.items ?? []).filter(i => !uncertain(i) && !hotspot(i));
  const share = decided.filter(i => ["confirm","dispute"].includes(p.calls.get(id(i)) ?? "")).length;
  const bounded = run && all.every(v => v.bounded !== undefined) ? {count:passes.filter(v => v.bounded).length, total:passes.length} : undefined;
  const classes = ["SPAGHETTI CODE","POTENTIAL BUG","QUALITY"];
  return {bounded,decided:decided.length,share,pass,fail,undecided,total:statements.length,disputed:disputed.statements.size, disputedFindings:disputed.findings,
    quality:classes.map(c => ({class:c,
      open:(run?.items ?? []).filter(i => i.class === c && eligible(i,p.calls.get(id(i))) && (c !== "POTENTIAL BUG" || i.verdict === "POTENTIAL")).length,
      resolved:(c === "QUALITY" ? p.confirmedResolved : p.resolved).filter(i => i.class === c).length,
      unknown:p.unknown.filter(i => i.class === c && !hotspot(i) && (c !== "QUALITY" || p.calls.get(id(i)) === "confirm")).length
    }))};
}
