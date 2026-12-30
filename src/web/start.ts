import { testBlockingRule } from "./start-test.js";
declare const WORKER_SOURCE: string;
const status=document.querySelector<HTMLElement>("#status")!;
const folder=document.querySelector<HTMLInputElement>("#folder")!;
const run=document.querySelector<HTMLButtonElement>("#run")!;
const save=document.querySelector<HTMLButtonElement>("#save")!;
const intents=document.querySelector<HTMLElement>("#intents")!;
const result=document.querySelector<HTMLElement>("#result")!;
let report:Uint8Array|undefined;
let picked:File[]=[];
async function start():Promise<void> {
  await testBlockingRule(location.href);
  const url=URL.createObjectURL(new Blob([WORKER_SOURCE],{type:"text/javascript"}));
  const worker=new Worker(url);
  worker.onmessage=event=>{
    const message=event.data;
    if(message.type==="ready") {
      URL.revokeObjectURL(url); status.textContent="The blocking rule passed. You can turn off your network now. The tool still works.";
      folder.disabled=false;
    } else if(message.type==="error") {
      status.textContent=message.message; run.disabled=!picked.length;
    } else if(message.type==="result") {
      report=message.files["report.html"] as Uint8Array;
      status.textContent="The run is complete. Coverage is reduced. The browser version writes no graph database. The browser version runs no MCP server.";
      result.textContent=new TextDecoder().decode(message.files["licence-summary.md"])+"\n"+new TextDecoder().decode(message.files["run.json"]);
      save.disabled=!report; run.disabled=false;
    }
  };
  worker.onerror=event=>{status.textContent=String(event.message);};
  worker.postMessage({type:"start",address:location.href});
  folder.onchange=()=>{
    picked=Array.from(folder.files??[]); intents.replaceChildren();
    for(const file of picked.filter(f=>f.name.toLowerCase().endsWith(".md"))) {
      const label=document.createElement("label"), box=document.createElement("input");
      box.type="checkbox"; box.value=file.webkitRelativePath.split("/").slice(1).join("/");
      box.name="intent"; label.append(box,document.createTextNode(box.value)); intents.append(label,document.createElement("br"));
    }
    run.disabled=!picked.length;
  };
  run.onclick=()=>{
    run.disabled=true; save.disabled=true; status.textContent="The tool is running.";
    const selected=Array.from(intents.querySelectorAll<HTMLInputElement>("input:checked")).map(x=>x.value);
    const ownCode=document.querySelector<HTMLSelectElement>("#own")!.value;
    worker.postMessage({type:"run",files:picked,paths:picked.map(f=>f.webkitRelativePath),intent:selected,ownCode});
  };
  save.onclick=()=>{
    if(!report) return;
    const url=URL.createObjectURL(new Blob([new Uint8Array(report)],{type:"text/html"}));
    const link=document.createElement("a"); link.href=url; link.download="report.html"; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}
void start().catch(()=>{status.textContent="This browser did not apply the blocking rule. The tool stopped. No file was read.";});
