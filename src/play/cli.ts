import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { campaign, card, coverage } from "./campaign.js";
import { readRun } from "./import.js";
import { conceptRules, group } from "./groups.js";
import { compute, hotspot, metrics, size, uncertain } from "./progress.js";
import { append, readEvents, statePath, withLock, writePrompt } from "./state.js";
import { id, type Call, type Event, type Item, type Mode } from "./types.js";

const help = "Commands: import <runFolder> | next [--new] | show <n> | judge <n> confirm|dispute|defer|note --reason <text> | prompt <n> --tool <name> | status [--md] | mode easy|medium|hard\n";
const modes = ["easy","medium","hard"];
const tools = ["codex","claude-code","opencode","vibe"];
export type WriteGuard = { repo:string; runSeq?:number; itemKey?:string };
export function main(args:string[], guard?:WriteGuard): string {
  const command = args[0];
  if (!command || command === "--help") return help;
  const repo = command === "import" && args[1] ? readRun(args[1],1).repoPath :
    resolve(guard?.repo ?? process.env.SLOPRES_PLAY_REPO ?? process.cwd());
  if (guard && resolve(repo) !== resolve(guard.repo)) throw new Error("This run is for a different repository. Nothing was saved.");
  return withLock(statePath(repo),guard ? "dashboard" : "CLI",()=>execute(args,repo,guard));
}
export function orderedItems(p:ReturnType<typeof compute>, events:Event[]): Item[] {
  if (!p.run) return [];
  return campaign(compute(events.filter(e => e.seq <= p.run!.seq))).ordered;
}
export function nextItem(p:ReturnType<typeof compute>, events:Event[]): Item | undefined {
  const ordered = orderedItems(p,events);
  const session = events.filter(e => e.type === "session-started").at(-1);
  if (!session || !("mode" in session)) return undefined;
  const before = compute(events.filter(e => e.seq < session.seq));
  const batch = campaign(before).ordered.filter(i => !before.calls.has(id(i)) && !hotspot(i)).slice(0,size[session.mode]);
  return batch.map(i => ordered.find(x => id(x) === id(i))).find(i => i && !p.calls.has(id(i)));
}
function execute(args:string[], repo:string, guard?:WriteGuard): string {
  const [command,...rest] = args;
  if (!command || command === "--help") return help;
  // Run commands from the audited repo, or select it with SLOPRES_PLAY_REPO.
  const path = statePath(repo);
  const events = readEvents(path);
  if (guard?.runSeq !== undefined) {
    const current = compute(events);
    if ((current.run?.seq ?? 0) !== guard.runSeq ||
        (guard.itemKey !== undefined && !orderedItems(current,events).some(i => id(i) === guard.itemKey))) {
      throw new Error("A new run was imported after this page opened. Nothing was saved. Read the item again.");
    }
    if ((command === "judge" || command === "prompt") &&
        (!orderedItems(current,events)[Number(rest[0])-1] || id(orderedItems(current,events)[Number(rest[0])-1]!) !== guard.itemKey))
      throw new Error("A new run was imported after this page opened. Nothing was saved. Read the item again.");
  }
  const seq = events.length+1;
  const now = new Date().toISOString();
  const save = (event:Event) => { append(path,event); events.push(event); };
  if (command === "import") {
    if (!rest[0]) throw new Error("Give the run folder.");
    const run = readRun(rest[0],seq);
    const before = compute(events);
    const previous = before.run;
    if (previous) run.deletedFiles = [...new Set(previous.items.map(i => i.file).filter(f => f && !existsSync(join(repo,f))))];
    save(run);
    const p = compute(events);
    return [...coverage(p),`Imported run ${p.history.length} (folder ${basename(run.runFolder)}).`,...groupSummary(p),...deltaText(p),...newAchievements(before,p)].join("\n")+"\n";
  }
  const p = compute(events);
  if (command === "mode") {
    if (!modes.includes(rest[0] ?? "")) throw new Error("Choose easy, medium or hard.");
    save({type:"mode-set",seq,decidedAt:now,mode:rest[0] as Mode});
    return `Mode: ${rest[0]}.\n`;
  }
  if (command === "status") return status(p,rest.includes("--md"));
  if (!p.run) throw new Error("Import a run first.");
  const ordered = orderedItems(p,events);
  const find = (n:string|undefined): Item => {
    if (!n || !/^[1-9]\d*$/.test(n) || !ordered[Number(n)-1]) throw new Error("Give a valid item number.");
    return ordered[Number(n)-1]!;
  };
  const screen = (i:Item) => [...coverage(p),card(i,p.mode,ordered.indexOf(i)+1,p)].join("\n")+"\n";
  if (command === "show") return screen(find(rest[0]));
  if (command === "next") {
    if (!p.session || rest.includes("--new")) save({type:"session-started",seq,decidedAt:now,mode:p.mode});
    const next = nextItem(p,events);
    if (!next) return "This session is complete. Use next --new to start another.\n";
    return screen(next);
  }
  if (command === "judge") {
    const i = find(rest[0]); const call = rest[1] as Call;
    if (!["confirm","dispute","defer","note"].includes(call)) throw new Error("Choose confirm, dispute, defer or note.");
    const at = rest.indexOf("--reason"); const reason = at < 0 ? "" : rest.slice(at+1).join(" ").trim();
    if (!reason) throw new Error("Give a reason with --reason.");
    if (uncertain(i) && call !== "note" && call !== "defer") throw new Error("Use note or defer when the tool could not decide.");
    if (!uncertain(i) && call === "note") throw new Error("Use confirm, dispute or defer for a decided item.");
    if (hotspot(i)) throw new Error("This item is for information only.");
    save({type:"judged",seq,decidedAt:now,matchKey:i.matchKey,ordinal:i.ordinal,runSeq:p.run.seq,call,reason,actTool:null});
    return "Your judgment was saved.\n";
  }
  if (command === "prompt") {
    const i = find(rest[0]); const tool = rest[rest.indexOf("--tool")+1];
    if (!tool || !tools.includes(tool)) throw new Error("Choose codex, claude-code, opencode or vibe with --tool.");
    if (uncertain(i) || hotspot(i)) throw new Error("This item has no repair prompt.");
    return `Prompt file: ${writePrompt(path,tool,promptText(i,tool))}\n`;
  }
  throw new Error("Unknown command. Use --help.");
}
export function promptText(i:Item, tool:string): string {
  if (!tools.includes(tool)) throw new Error("Choose codex, claude-code, opencode or vibe with --tool.");
  if (uncertain(i) || hotspot(i)) throw new Error("This item has no repair prompt.");
  if (i.prompts[tool]) return i.prompts[tool]!;
  const template = readFileSync(fileURLToPath(new URL(`../../templates/prompts/${tool}.md`,import.meta.url)),"utf8");
  const first = i.class === "QUALITY" ? "Prove that no use exists before you remove code.\n" : "";
  return first + template.replace("{{finding}}",[
    `Rule: ${i.ruleId}`,`Finding: ${i.message}`,`Anchors: ${i.anchors.join(", ")}`,
    `Source: ${i.quote || "NOT RESOLVED"}`,`Evidence: ${i.evidence}`,
    `Suggestion: ${i.suggestion ?? "No suggestion is available."}`,
    `Effect: ${JSON.stringify(i.effect)}`
  ].join("\n"));
}
function groupSummary(p:ReturnType<typeof compute>): string[] {
  const c = campaign(p);
  return ["Campaign groups:",...["Untangle","Check for breakage","Verify first","For information","Open questions"].map((name,n) => `${name}: ${c.groups[n]!.length}`),
    `Leading set: ${c.leading.length} items.`,"This is the part of the topic with the most effect on your code. It is not the whole topic.",
    ...c.leading.map(i => `${c.ordered.indexOf(i)+1}. ${i.ruleId} · ${i.file || "No location"}`)];
}
function deltaText(p:ReturnType<typeof compute>): string[] {
  if (!p.delta) return [];
  const d = p.delta;
  return [`Since the last run: ${p.pairResolved.length} resolved, ${d.states.filter(s => s.state === "Open").length} open, ${d.added.length} new, ${d.states.filter(s => s.state === "Unknown").length} unknown, ${d.states.filter(s => s.state === "Removed").length} removed.`,
    ...d.states.filter(s => s.state !== "Open" && (s.state !== "Resolved" || p.pairResolved.includes(s.item))).map(s => `${s.state}: ${s.item.ruleId} · ${s.item.file} · ${s.item.scope}`),
    ...d.added.map(i => `New: ${i.ruleId} · ${i.file} · ${i.scope}`)];
}
function newAchievements(before:ReturnType<typeof compute>,p:ReturnType<typeof compute>): string[] {
  return [
    ...(!before.firstProof && p.firstProof ? ["First proof: A finding has resolved in a comparable run."] : []),
    ...[...p.cleared.keys()].filter(name => !before.cleared.has(name)).map(name => `Concept cleared: ${name}. No open item of this topic is left in the newest run. This does not prove the code is safe.`)
  ];
}
function clearingStatus(p:ReturnType<typeof compute>): string[] {
  return [
    `Concepts cleared: ${p.cleared.size} of ${Object.keys(conceptRules).length}`,
    ...[...p.cleared].map(([name,clear]) => {
      const open = (p.run?.items ?? []).filter(i => conceptRules[name]!.includes(i.ruleId) &&
        group(i) < 3 && p.calls.get(id(i)) !== "dispute").length;
      const run = p.history.findIndex(r => r.seq === clear.runSeq)+1;
      return `Concept cleared: ${name} (run ${run}). ` + (open ?
        `The newest run has ${open} open item(s) of this topic.` :
        "No open item of this topic is left in the newest run. This does not prove the code is safe.");
    }),
    ...(p.firstProof ? ["First proof: A finding has resolved in a comparable run."] : [])
  ];
}
export function status(p:ReturnType<typeof compute>,md:boolean): string {
  const m = metrics(p);
  const prefix = md ? "# " : "";
  const lines = [`${prefix}Intent alignment: ${m.pass+m.fail ? Math.round(100*m.pass/(m.pass+m.fail))+"%" : "No number"}`,
    "Statements with PASS divided by the sum of statements with PASS and statements with FAIL.",
    m.bounded ? `${m.bounded.count} of the ${m.bounded.total} statements with PASS hold inside a stated bound only.` :
      "The tool does not know how many PASS statements have a stated bound. Import a new run to see this number.",
    m.decided ? `You have decided ${m.share} of ${m.decided} items that the tool decided.` : "The tool decided no item in this run.",
    `The tool could not decide ${m.undecided} of ${m.total} statements. Disputed findings in total: ${m.disputedFindings}. Disputed intent statements: ${m.disputed}.`];
  if (!m.pass && !m.fail) lines.push("No statements have a PASS or FAIL verdict.");
  lines.push(`${prefix}Code quality`,"Open is the number in the newest run that you did not dispute.",
    "Resolved is the number that a comparable later run no longer reports and that no newer run reports again.",
    ...m.quality.map(q => `${q.class === "QUALITY" ? "QUALITY, confirmed by you" : q.class}: ${q.open} open, ${q.resolved} resolved. Unknown: ${q.unknown}. The tool cannot tell for unknown items.`),
    ...clearingStatus(p),
    `${prefix}Points: ${p.points}. Level: ${1+Math.floor(p.points/50)}.`,
    `Mode: ${p.mode}.`,...coverage(p),"Health:");
  for (const h of p.health) {
    const from = p.history.findIndex(r => r.seq === h.fromRunSeq)+1;
    const to = p.history.findIndex(r => r.seq === h.toRunSeq)+1;
    lines.push(h.comparable ? `Run ${from} to ${to}. Spaghetti code and potential bugs only: ${h.resolved} resolved, ${h.new} new.` : `Gap: ${h.reason}`);
  }
  if (!p.health.length) lines.push("A second run is needed.");
  return lines.join("\n")+"\n";
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try { process.stdout.write(main(process.argv.slice(2))); }
  catch (e) { process.stderr.write((e instanceof Error ? e.message : "The command failed.")+"\n"); process.exitCode=1; }
}
