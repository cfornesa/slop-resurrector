import { card, coverage, servedResources } from "../play/campaign.js";
import { status } from "../play/cli.js";
import { hotspot, uncertain, type Progress } from "../play/progress.js";
import { id, type Item, type Mode } from "../play/types.js";

export const escape = (value:string | number):string => String(value).replace(/[&<>"']/g,
  c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]!);
const lines = (text:string) => text.split("\n").map(line => `<div class="line">${escape(line)}</div>`).join("");
const hidden = (name:string, value:string | number) => `<input type="hidden" name="${escape(name)}" value="${escape(value)}">`;
const action = (base:string, route:string) => `method="post" action="${escape(base + "/" + route)}"`;
const link = (base:string, route:string, label:string) => `<a href="${escape(base + "/" + route)}">${escape(label)}</a>`;
export function frame(base:string, mode:Mode, run:number, body:string, prompt = false):string {
  const radios = (["easy","medium","hard"] as const).map(m =>
    `<label><input type="radio" name="mode" value="${escape(m)}"${mode === m ? " checked" : ""}>${escape(m)}</label>`).join(" ");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Play dashboard</title><style>body{max-width:70rem;margin:1rem auto;padding:0 1rem} .line,pre{white-space:pre-wrap;overflow-wrap:anywhere} form,nav{margin:1rem 0} label{margin-right:.5rem} textarea{width:95%;min-height:8rem}</style></head><body>
<nav>${link(base,"item","Item")} · ${link(base,"status","Status")} · ${link(base,"import","Import")}</nav>
<form ${action(base,"mode")}>${hidden("run",run)}${radios} <button>Set the mode</button></form>
<p>Current mode: ${escape(mode)}.</p><p>The mode changes how much you read and which links you see. It does not change a finding or a number.</p>
<main>${body}</main>${prompt ? '<script>document.getElementById("copy").addEventListener("click",()=>navigator.clipboard.writeText(document.getElementById("prompt-text").value));</script>' : ""}</body></html>`;
}
function judgment(base:string, item:Item, number:number, run:number):string {
  if (hotspot(item)) return "<p>This item is for information only.</p>";
  const calls = uncertain(item) ? ["Note","Defer"] : ["Confirm","Dispute","Defer"];
  return `<form ${action(base,"item")}>${hidden("run",run)}${hidden("key",id(item))}${hidden("number",number)}
<p>What is your call on this item?</p><label>Write your reason. <textarea name="reason" required></textarea></label>
${calls.map(c => `<button name="call" value="${escape(c.toLowerCase())}">${escape(c)}</button>`).join(" ")}</form>` +
    (uncertain(item) ? "" : `<a href="${escape(base + "/prompt?number=" + number)}">Make a prompt</a>`);
}
export function itemPage(base:string, p:Progress, item:Item, number:number):string {
  const resources = uncertain(item) ? [] : servedResources(item.ruleId,p.mode);
  return lines(coverage(p).join("\n")) + lines(card(item,p.mode,number,p)) +
    resources.map(r => `<p><a href="${escape(r.url)}" rel="noreferrer">${escape(r.title)}</a></p>`).join("") +
    judgment(base,item,number,p.run?.seq ?? 0);
}
export function showPage(base:string, p:Progress, item:Item | undefined, number:number):string {
  const form = `<form method="get" action="${escape(base + "/show")}"><label>Item number <input name="number" type="number" min="1" required></label><button>Show</button></form>`;
  return form + (item ? itemPage(base,p,item,number) + `<pre>${escape(item.quote)}</pre>` : "Give a valid item number.");
}
export function promptPage(base:string, item:Item | undefined, number:number, run:number, text?:string):string {
  if (!item) return "Give a valid item number.";
  if (uncertain(item) || hotspot(item)) return "This item has no repair prompt.";
  const tools = ["codex","claude-code","opencode","vibe"].map((t,n) =>
    `<label><input type="radio" name="tool" value="${escape(t)}"${n === 0 ? " checked" : ""}>${escape(t)}</label>`).join("");
  return lines(`Item ${number}\n${item.ruleId}\n${item.file}`) +
    `<form ${action(base,"prompt")}>${hidden("run",run)}${hidden("key",id(item))}${hidden("number",number)}
<p>Which agent tool do you use?</p>${tools}<button>Make the prompt file</button></form>` +
    (text === undefined ? "" : `<textarea id="prompt-text" readonly>${escape(text)}</textarea><button id="copy" type="button">Copy</button>`);
}
export const statusPage = (p:Progress) => lines(status(p,false).replace(/\n$/,""));
export function importPage(base:string, repo:string, run:number, result = ""):string {
  return lines(repo) + "<p>New here? Make the sample run first. The Start here section of the README shows the one command. Then import its folder: samples/first-run.</p>" + `<form ${action(base,"import")}>${hidden("run",run)}<label>Which run folder do you want to load? <input name="folder" required></label><button>Load this run</button></form>` + lines(result.replace(/\n$/,""));
}
export function savedPage(base:string):string {
  return "Your judgment was saved. " + link(base,"item","Next item");
}
export function startPage(base:string, run:number, complete:boolean):string {
  return (complete ? "This session is complete." : "Start a session.") +
    `<form ${action(base,"item")}>${hidden("run",run)}${hidden("start","yes")}<button>${complete ? "Start another session" : "Start a session"}</button></form>`;
}
