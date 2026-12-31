import Parser from "web-tree-sitter";
import { files as fileLayer, setAssets, outputFiles, setRemoteLayer } from "../browser-file-layer.js";
import { remoteFileLayer } from "../remote-file-layer.js";
import { readRun } from "../play/import.js";
import { compare, compute, metrics } from "../play/progress.js";


import type { Event, Run, Judgment } from "../play/types.js";
import type { RemoteTree } from "./repo-host.js";
declare const PARSER_BYTES: string;
declare const ASSET_DATA: Record<string,string>;
const decode = (s: string): Uint8Array => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
type HistoryRowInput = { run: Run; judgments?: Judgment[] };
type Request =
  | { type:"detail"; run:Run; index:number; judgments?:Judgment[] }
  | { type:"score"; requestId?:number; rows:HistoryRowInput[] }
  | { type:"start" }
  | { type:"run"; remote:RemoteTree; intent:string[]; previous?:Run; ownCode:"yes"|"no"|"not answered" };
function renumberEvents(rows: HistoryRowInput[]): { events: Event[]; lastRunIndex: number } {
  const events: Event[] = [];
  let seq = 0;
  let lastRunIndex = -1;
  for (const row of rows) {
    const runSeq = ++seq;
    lastRunIndex = events.length;
    events.push({ ...row.run, seq: runSeq });
    for (const j of row.judgments ?? []) {
      events.push({ ...j, seq: ++seq, runSeq });
    }
  }
  return { events, lastRunIndex };
}
function summaryText(p:ReturnType<typeof compute>):string {
  const verdicts=p.run?.intentVerdicts??[];
  const pass=verdicts.filter(v=>v.verdict==="PASS").length;
  const fail=verdicts.filter(v=>v.verdict==="FAIL").length;
  return ["Intent alignment: "+(pass+fail?Math.round(100*pass/(pass+fail))+"%":"No number"),
    "Statements with PASS divided by the sum of statements with PASS and statements with FAIL.",
    "The tool could not decide "+(verdicts.length-pass-fail)+" of "+verdicts.length+" statements.",
    "Points: "+p.points+".", "Mode: "+p.mode+"."].join("\n");
}
let ready=false;
globalThis.onmessage = async (event: MessageEvent<Request>): Promise<void> => {
  try {
    const request=event.data;
    if (request.type==="start") {
      await Parser.init({wasmBinary:decode(PARSER_BYTES)});
      setAssets(Object.fromEntries(Object.entries(ASSET_DATA).map(([name,data])=>[name,decode(data)])));
      JSON.parse(fileLayer.asset("src/play/families.json").toString("utf8"));
      const { runAudit } = await import("../cli.js");
      void runAudit;
      ready=true; postMessage({type:"ready"}); return;
    }
    if (request.type==="detail") {
      const {card}=await import("../play/campaign.js");
      const p=compute([request.run,...(request.judgments??[])]), item=request.run.items[request.index];
      postMessage({type:"detail",index:request.index,card:item?card(item,"medium",request.index+1,p):"",
        status:summaryText(p)});
      return;
    }
    if (request.type==="score") {
      const rows = request.rows;
      if (!rows.length) {
        postMessage({
          type: "score",
          requestId: request.requestId,
          repoPoints: 0,
          runPoints: 0,
          health: { kind: "need-second" },
          status: "",
          intent: { pass: 0, fail: 0, undecided: 0, total: 0 }
        });
        return;
      }
      const { events, lastRunIndex } = renumberEvents(rows);
      const total = compute(events);
      const before = lastRunIndex > 0 ? compute(events.slice(0, lastRunIndex)) : undefined;
      const repoPoints = total.points;
      const runPoints = repoPoints - (before?.points ?? 0);
      const m = metrics(total);
      const open = m.quality
        .filter(q => q.class === "SPAGHETTI CODE" || q.class === "POTENTIAL BUG")
        .reduce((sum, q) => sum + q.open, 0);
      const lastHealth = total.health.at(-1);
      const health = rows.length < 2 || !lastHealth
        ? { kind: "need-second" as const }
        : !lastHealth.comparable
          ? { kind: "gap" as const, reason: lastHealth.reason }
          : { kind: "comparable" as const, resolved: lastHealth.resolved, open, added: lastHealth.new };
      const verdicts = total.run?.intentVerdicts ?? [];
      const pass = verdicts.filter(v => v.verdict === "PASS").length;
      const fail = verdicts.filter(v => v.verdict === "FAIL").length;
      postMessage({
        type: "score",
        requestId: request.requestId,
        repoPoints,
        runPoints,
        health,
        status: summaryText(total),
        intent: { pass, fail, undecided: verdicts.length - pass - fail, total: verdicts.length }
      });
      return;
    }
    if (!ready) throw new Error("The start test did not finish.");
    postMessage({type:"progress",message:"The tool is preparing the repo."});
    const layer=remoteFileLayer(request.remote);
    setRemoteLayer(layer);
    const repo=layer.project;
    const {runAudit}=await import("../cli.js");
    const start=performance.now();
    postMessage({type:"progress",message:"The tool is checking the repo."});
    const out=await runAudit({repo,intent:request.intent,out:"/slopres-run/current",ownCode:request.ownCode});
    postMessage({type:"progress",message:"The tool is preparing the report."});
    const files = outputFiles(out);
    const html = new TextDecoder().decode(files["report.html"]);
    const block = /<section id="licence-answer">[\s\S]*?<\/section>/;
    if (!block.test(html)) throw new Error("The licence display could not be hidden.");
    const display = html.replace(block, "<p>This version does not show a licence answer. Its licence test has not passed.</p>");
    const run=readRun(out,1);
    const delta=request.previous ? compare(request.previous,run) : undefined;
    const summary=summaryText(compute([run]));
    postMessage({type:"result",repo,elapsed:performance.now()-start,files,display,run,delta,summary});
  } catch(error) { postMessage({type:"error",message:String(error)}); }
};
