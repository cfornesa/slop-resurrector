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
/*
MIT License

Copyright (c) 2020 Simple.css (Kev Quirk)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const style = `/*! Simple.css v2.3.9 | MIT | Copyright (c) 2020 Simple.css (Kev Quirk) */
:root{--sans-font:-apple-system,BlinkMacSystemFont,"Avenir Next",Avenir,"Nimbus Sans L",Roboto,"Noto Sans","Segoe UI",Arial,Helvetica,"Helvetica Neue",sans-serif;--serif-font:ui-serif,Georgia,Cambria,"Times New Roman",Times,serif;--mono-font:Consolas,Menlo,Monaco,"Andale Mono","Ubuntu Mono",monospace;--standard-border-radius:5px;--border-width:1px;--bg:#fff;--accent-bg:#f5f7ff;--text:#212121;--text-light:#585858;--border:#898EA4;--accent:#0d47a1;--accent-hover:#1266e2;--accent-text:var(--bg);--code:#d81b60;--preformatted:#444;--marked:#ffdd33;--disabled:#efefef}@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#212121;--accent-bg:#2b2b2b;--text:#dcdcdc;--text-light:#ababab;--accent:#ffb300;--accent-hover:#ffe099;--accent-text:var(--bg);--code:#f06292;--preformatted:#ccc;--disabled:#111}img,video{opacity:0.8}}*,*::before,*::after{box-sizing:border-box}textarea,select,input,progress{appearance:none;-webkit-appearance:none;-moz-appearance:none}html{font-family:var(--sans-font);scroll-behavior:smooth}body{color:var(--text);background-color:var(--bg);font-size:1.15rem;line-height:1.5;display:grid;grid-template-columns:1fr min(45rem,90%) 1fr;margin:0}body>*{grid-column:2}body>header{background-color:var(--accent-bg);border-bottom:var(--border-width) solid var(--border);text-align:center;padding:0 0.5rem 2rem 0.5rem;grid-column:1 / -1}body>header>*:only-child{margin-block-start:2rem}body>header h1{max-width:1200px;margin:1rem auto}body>header p{max-width:40rem;margin:1rem auto}main{padding-top:1.5rem}body>footer{margin-top:4rem;padding:2rem 1rem 1.5rem 1rem;color:var(--text-light);font-size:0.9rem;text-align:center;border-top:var(--border-width) solid var(--border)}h1{font-size:3rem}h2{font-size:2.6rem;margin-top:3rem}h3{font-size:2rem;margin-top:3rem}h4{font-size:1.44rem}h5{font-size:1.15rem}h6{font-size:0.96rem}p{margin:1.5rem 0}p,h1,h2,h3,h4,h5,h6{overflow-wrap:break-word}h1,h2,h3{line-height:1.1}@media only screen and (max-width:720px){h1{font-size:2.5rem}h2{font-size:2.1rem}h3{font-size:1.75rem}h4{font-size:1.25rem}}a,a:visited{color:var(--accent)}a:hover{text-decoration:none}button,.button,a.button,input[type="submit"],input[type="reset"],input[type="button"]{border:var(--border-width) solid var(--accent);background-color:var(--accent);color:var(--accent-text);padding:0.5em;text-decoration:none;line-height:normal}.button[aria-disabled="true"],input:disabled,textarea:disabled,select:disabled,button[disabled]{cursor:not-allowed;background-color:var(--disabled);border-color:var(--disabled);color:var(--text-light)}input[type="range"]{padding:0}abbr[title]{cursor:help;text-decoration-line:underline;text-decoration-style:dotted}button:enabled:hover,.button:not([aria-disabled="true"]):hover,input[type="submit"]:enabled:hover,input[type="reset"]:enabled:hover,input[type="button"]:enabled:hover{background-color:var(--accent-hover);border-color:var(--accent-hover);cursor:pointer}.button:focus-visible,button:focus-visible:where(:enabled),input:enabled:focus-visible:where( [type="submit"],[type="reset"],[type="button"] ){outline:2px solid var(--accent);outline-offset:1px}header nav{font-size:1rem;line-height:2;padding:1rem 0 0 0}header nav ul,header nav ol{align-content:space-around;align-items:center;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:center;list-style-type:none;margin:0;padding:0}header nav ul li,header nav ol li{display:inline-block}header nav a,header nav a:visited{margin:0 0.5rem 1rem 0.5rem;border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);color:var(--text);display:inline-block;padding:0.1rem 1rem;text-decoration:none}header nav a:hover,header nav a.current,header nav a[aria-current="page"],header nav a[aria-current="true"]{background:var(--bg);border-color:var(--accent);color:var(--accent);cursor:pointer}@media only screen and (max-width:720px){header nav a{border:none;padding:0;text-decoration:underline;line-height:1}header nav a.current{background:none}}aside,details,pre,progress{background-color:var(--accent-bg);border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);margin-bottom:1rem}aside{font-size:1rem;width:30%;padding:0 15px;margin-inline-start:15px;float:right}*[dir="rtl"] aside{float:left}@media only screen and (max-width:720px){aside{width:100%;float:none;margin-inline-start:0}}article,fieldset,dialog{border:var(--border-width) solid var(--border);padding:1rem;border-radius:var(--standard-border-radius);margin-bottom:1rem}article h2:first-child,section h2:first-child,article h3:first-child,section h3:first-child{margin-top:1rem}section{border-top:var(--border-width) solid var(--border);border-bottom:var(--border-width) solid var(--border);padding:2rem 1rem;margin:3rem 0}section+section,section:first-child{border-top:0;padding-top:0}section+section{margin-top:0}section:last-child{border-bottom:0;padding-bottom:0}details{padding:0.7rem 1rem}summary{cursor:pointer;font-weight:bold;padding:0.7rem 1rem;margin:-0.7rem -1rem;word-break:break-word}details[open]>summary+*{margin-top:0}details[open]>summary{margin-bottom:0.5rem}details[open]>:last-child{margin-bottom:0}details h2:first-of-type{margin-top:0}table{border-collapse:collapse;margin:1.5rem 0}figure>table{width:max-content;margin:0}td,th{border:var(--border-width) solid var(--border);text-align:start;padding:0.5rem}th{background-color:var(--accent-bg);font-weight:bold}tr:nth-child(even){background-color:var(--accent-bg)}table caption{font-weight:bold;margin-bottom:0.5rem}textarea,select,input,button,.button{font-size:inherit;font-family:inherit;padding:0.5em;margin-bottom:0.5rem;border-radius:var(--standard-border-radius);box-shadow:none;max-width:100%;display:inline-block}textarea,select,input{color:var(--text);background-color:var(--bg);border:var(--border-width) solid var(--border)}label{display:block}textarea:not([cols]){width:100%}select:not([multiple]){background-image:linear-gradient(45deg,transparent 49%,var(--text) 51%),linear-gradient(135deg,var(--text) 51%,transparent 49%);background-position:calc(100% - 15px),calc(100% - 10px);background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-inline-end:25px}*[dir="rtl"] select:not([multiple]){background-position:10px,15px}input[type="checkbox"],input[type="radio"]{vertical-align:middle;position:relative;width:min-content}input[type="checkbox"]+label,input[type="radio"]+label{display:inline-block}input[type="radio"]{border-radius:100%}input[type="checkbox"]:checked,input[type="radio"]:checked{background-color:var(--accent)}input[type="checkbox"]:checked::after{content:" ";width:0.2em;height:0.4em;border-radius:0;position:absolute;top:0.04em;left:0.18em;background-color:transparent;border-right:solid var(--bg) 0.08em;border-bottom:solid var(--bg) 0.08em;font-size:1.8em;transform:rotate(45deg)}input[type="radio"]:checked::after{content:" ";width:0.3em;height:0.3em;border-radius:100%;position:absolute;top:0.125em;background-color:var(--bg);left:0.125em;font-size:1.8em}@media only screen and (max-width:720px){textarea,select,input{width:100%}}input[type="color"]{height:2.5rem;padding:0.2rem}input[type="file"]{border:0}hr{border:none;height:var(--border-width);background:var(--border);margin:1rem auto}mark{padding:2px 5px;border-radius:var(--standard-border-radius);background-color:var(--marked);color:black}mark a{color:var(--accent)}img,video{max-width:100%;height:auto;border-radius:var(--standard-border-radius)}figure{margin:0;display:block;overflow-x:auto}figure>img,figure>picture>img,figure>a>img,figure>a>picture>img{display:block;margin-inline:auto}figcaption{position:sticky;left:0;text-align:center;font-size:0.9rem;color:var(--text-light);margin-block:1rem}blockquote{margin-inline-start:2rem;margin-inline-end:0;margin-block:2rem;padding:0.4rem 0.8rem;border-inline-start:0.35rem solid var(--accent);color:var(--text-light);font-style:italic}cite{font-size:0.9rem;color:var(--text-light);font-style:normal}dt{color:var(--text-light)}code,pre,pre span,kbd,samp{font-family:var(--mono-font);color:var(--code)}kbd{color:var(--preformatted);border:var(--border-width) solid var(--preformatted);border-bottom:3px solid var(--preformatted);border-radius:var(--standard-border-radius);padding:0.1rem 0.4rem}pre{padding:1rem 1.4rem;max-width:100%;overflow:auto;color:var(--preformatted)}pre code{color:var(--preformatted);background:none;margin:0;padding:0}a:has(>code),a:visited:has(>code){color:var(--code)}progress{width:100%}progress:indeterminate{background-color:var(--accent-bg)}progress::-webkit-progress-bar{border-radius:var(--standard-border-radius);background-color:var(--accent-bg)}progress::-webkit-progress-value{border-radius:var(--standard-border-radius);background-color:var(--accent)}progress::-moz-progress-bar{border-radius:var(--standard-border-radius);background-color:var(--accent);transition-property:width;transition-duration:0.3s}progress:indeterminate::-moz-progress-bar{background-color:var(--accent-bg)}dialog{background-color:var(--bg);max-width:40rem;margin:auto}dialog::backdrop{background-color:var(--bg);opacity:0.8}dialog h2:first-of-type{margin-top:0}@media only screen and (max-width:720px){dialog{max-width:calc(100vw - 2rem)}}sup,sub{vertical-align:baseline;position:relative}sup{top:-0.4em}sub{top:0.3em}.notice{background:var(--accent-bg);border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);padding:1.5rem;margin:2rem 0}div.notice p:first-of-type{margin-top:0}div.notice p:last-of-type{margin-bottom:0}@media print{@page{margin:1cm}body{display:block}body>header{background-color:unset}body>header nav,body>footer{display:none}article{border:none;padding:0}a[href^=http]::after{content:" <" attr(href) ">"}abbr[title]:after{content:" (" attr(title) ")"}a{text-decoration:none}p{widows:3;orphans:3}hr{border-top:var(--border-width) solid var(--border)}mark{border:var(--border-width) solid var(--border)}figure{break-inside:avoid}pre code{white-space:pre-wrap}}
/* Additions for the play dashboard. They follow the Simple.css sheet, so they win ties. */
:root{--danger:#a4161a;--space-1:.25rem;--space-2:.5rem;--space-3:1rem;--space-4:1.5rem;--space-5:2rem}
@media (prefers-color-scheme:dark){:root{--danger:#ff9a9a}}

/* Text size: the browser sets it (DASHBOARD-DESIGN rule 3). */
body{font-size:1rem}
body>*{min-width:0}
p{margin:var(--space-3) 0}
.line,pre{white-space:pre-wrap;overflow-wrap:anywhere}
.line:empty{min-height:1.5em}

/* Top links and mode control. */
body>nav{margin:var(--space-3) 0 var(--space-2);padding-bottom:var(--space-2);border-bottom:1px solid var(--border)}
a{display:inline-block;padding:var(--space-1) 0;overflow-wrap:anywhere}
body>form{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-2);margin:0}
body>p{margin:var(--space-1) 0}
body>p:last-of-type{color:var(--text-light)}
main{padding-top:var(--space-3);margin-top:var(--space-2);border-top:1px solid var(--border);margin-bottom:var(--space-5)}

/* Controls. */
label:has(>input[type=radio]){display:inline-flex;align-items:center;gap:var(--space-2);min-height:2.75rem;margin-right:var(--space-3);cursor:pointer}
input[type=radio]{margin:0}
button{min-height:2.75rem;min-width:2.75rem;padding:var(--space-2) var(--space-3);margin:0 var(--space-2) var(--space-2) 0;cursor:pointer}
textarea{display:block;width:100%;min-height:8rem;margin-top:var(--space-2)}
textarea[readonly]{min-height:16rem;font-family:var(--mono-font);background-color:var(--accent-bg)}
input[name=folder]{display:block;width:100%;margin:var(--space-2) 0}
input[name=number]{width:7rem;margin:0 var(--space-2)}

/* Secondary buttons: mode, Defer, Note, and the file button once a prompt is shown. */
body>form button,button[value=defer],button[value=note],main:has(#copy) form button{background-color:var(--bg);color:var(--accent)}
body>form button:enabled:hover,button[value=defer]:enabled:hover,button[value=note]:enabled:hover,main:has(#copy) form button:enabled:hover{background-color:var(--accent-bg);border-color:var(--accent)}
button[value=dispute]{background-color:var(--danger);border-color:var(--danger)}
button[value=dispute]:enabled:hover{background-color:var(--danger);border-color:var(--text)}

/* Focus. */
a:focus-visible,button:enabled:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media (forced-colors:active){input[type=radio]{appearance:auto;-webkit-appearance:auto}input[type=radio]:checked::after{content:none}}

/* Grouping. */
.coverage{color:var(--text-light);margin-bottom:var(--space-3)}
.card{background-color:var(--accent-bg);border:1px solid var(--border);border-radius:var(--standard-border-radius);padding:var(--space-3);margin-bottom:var(--space-3)}
.saved{border:1px solid var(--border);border-left:.35rem solid var(--accent);border-radius:var(--standard-border-radius);padding:var(--space-3)}
main form:has(textarea[name=reason]){border-top:1px solid var(--border);margin-top:var(--space-4)}`;
export function frame(base:string, mode:Mode, run:number, body:string, prompt = false):string {
  const radios = (["easy","medium","hard"] as const).map(m =>
    `<label><input type="radio" name="mode" value="${escape(m)}"${mode === m ? " checked" : ""}>${escape(m)}</label>`).join(" ");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Play dashboard</title><style>${style}</style></head><body>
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
  return `<div class="coverage">${lines(coverage(p).join("\n"))}</div><div class="card">${lines(card(item,p.mode,number,p))}</div>` +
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
  return lines(repo) + "<p>New here? Make the sample run first. The Start here section of the README shows the one command. Then import its folder: samples/first-run.</p>" + `<form ${action(base,"import")}>${hidden("run",run)}<label>Which run folder do you want to load? <input name="folder" required></label><button>Load this run</button></form>` + (result ? `<div class="card">${lines(result.replace(/\n$/,""))}</div>` : lines(""));
}
export function savedPage(base:string):string {
  return `<p class="saved">Your judgment was saved. ${link(base,"item","Next item")}</p>`;
}
export function startPage(base:string, run:number, complete:boolean):string {
  return (complete ? "This session is complete." : "Start a session.") +
    `<form ${action(base,"item")}>${hidden("run",run)}${hidden("start","yes")}<button>${complete ? "Start another session" : "Start a session"}</button></form>`;
}
