import { testNetworkLimit } from "./start-test.js";
import { catalog, fetchRepo, limits, type TreeEntry } from "./repo-host.js";
declare const WORKER_SOURCE: string;
declare const FAMILY_DATA: { families: Record<string,string>; rules: Record<string,{family:string;concept:string}> };
const el = <T extends HTMLElement>(id:string) => document.getElementById(id) as T;
const input = (id:string) => el<HTMLInputElement>(id);
const select = (id:string) => el<HTMLSelectElement>(id);
const button = (id:string) => el<HTMLButtonElement>(id);
const text = (id:string, value:string) => { el(id).textContent=value; };
const screens = ["grant","repo","commit","before","running","report","item","show","prompt","status","import"];
function screen(name:string) {
  for (const s of screens) el(s+"-screen").hidden=s!==name;
  location.hash=name+"-screen";
  if (name==="import" || name==="status") void historyView();
}
function message(e:unknown) { text("status",e instanceof Error ? e.message : "The operation failed."); }
let credential="", owner="", name="", branch="", ref="", repoId=0, tree:TreeEntry[]=[], worker:Worker|undefined;
let controller:AbortController|undefined;
let current:RecordData|undefined, items:any[]=[], itemIndex=0;
type RecordData = { host:string; repoId:number; repo:string; branch:string; commit:string; date:string; intent:string[]; html:string; sarif:any[]; run:any; judgments?:any[]; summary?:string; delta?: {comparable:boolean;reason:string;states:Array<{state:string}>;added:unknown[]} };
const key = () => "github:"+repoId;
function database():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open("slop-resurrector",1);
    r.onupgradeneeded=()=>r.result.createObjectStore("history");
    r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
  });
}
async function historyOp(action:"get"|"put"|"delete", value?:RecordData[]):Promise<RecordData[]> {
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("history",action==="get"?"readonly":"readwrite");
    const store=tx.objectStore("history");
    const req=action==="get"?store.get(key()):action==="put"?store.put(value,key()):store.delete(key());
    let result:RecordData[]=[];
    req.onsuccess=()=>{ if(action==="get") result=req.result??[]; };
    tx.oncomplete=()=>{db.close();resolve(result);};
    tx.onerror=()=>{db.close();reject(tx.error);};
  });
}
function download(data:string, file:string, type:string) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement("a"); a.href=url;a.download=file;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function options(id:string, values:string[], first?:string) {
  select(id).replaceChildren();
  if(first!==undefined) select(id).add(new Option(first,""));
  for(const v of values) select(id).add(new Option(v,v));
}
function setAll(checked:boolean) {
  el("intents").querySelectorAll<HTMLInputElement>("input").forEach(b=>{ b.checked=checked; });
  el("no-intent").hidden=!!el("intents").querySelector("input:checked");
}
function intentList() {
  const entries=tree.filter(e=>e.type==="blob" && /\.md$/i.test(e.path));
  el("intents").replaceChildren();
  for(const entry of entries) {
    const label=document.createElement("label"), box=document.createElement("input");
    box.type="checkbox";box.value=entry.path;box.checked=true;
    box.onchange=()=>{el("no-intent").hidden=!!el("intents").querySelector("input:checked");};
    label.append(box,document.createTextNode(entry.path));el("intents").append(label);
  }
  el("no-markdown").hidden=entries.length!==0;
  el("no-intent").hidden=entries.length!==0;
}
async function grant(publicOnly:boolean) {
  repoId=0;current=undefined;items=[];credential=publicOnly?"":input("token").value.trim(); input("token").value="";
  if(!publicOnly && !credential) { text("status","Enter a token or choose Public repo, no token.");return; }
  options("repos",[],"Choose a repo");el("repo-empty").hidden=false;
  try {
    if(credential) {
      const list=await catalog("/user/repos?per_page=100",credential) as {full_name:string}[];
      const names=Array.isArray(list)?list.map(r=>r.full_name):[];
      options("repos",names,"Choose a repo");el("repo-empty").hidden=names.length>0;
    }
    text("status","");screen("repo");
  } catch(e) { credential="";message(e); }
}
button("new-repo").onclick=()=>{if(credential || repoId) screen("repo");else screen("grant");};
button("new-grant").onclick=()=>{credential="";input("token").value="";screen("grant");};
button("grant").onclick=()=>void grant(false);
button("public").onclick=()=>void grant(true);
select("repos").onchange=()=>{input("repo").value=select("repos").value;};
button("load").onclick=async()=>{
  const parts=input("repo").value.trim().split("/");
  if(parts.length!==2 || !parts.every(p=>/^[A-Za-z0-9_.-]+$/.test(p)&&p!=="."&&p!=="..")) {
    text("status","Give the repo as owner/name.");return;
  }
  try {
    const r=await catalog("/repos/"+parts.join("/"),credential);
    [owner,name]=String(r.full_name).split("/");
    repoId=r.id;
    const branches=await catalog("/repos/"+owner+"/"+name+"/branches?per_page=100",credential) as {name:string}[];
    options("branches",[r.default_branch,...branches.map(b=>b.name).filter(b=>b!==r.default_branch)].filter(Boolean));
    text("repo-name",owner+"/"+name);input("hash").value="";current=undefined;items=[];
    const rows=await historyOp("get");
    if(rows.length) {
      current=rows.at(-1);items=current!.sarif;branch=current!.branch;
    }
    text("status","");screen("commit");
  } catch(e) {message(e);}
};
async function prepare() {
  branch=select("branches").value;ref=input("hash").value.trim()||branch;
  if(!ref) {text("status","This repo has no commit.");return;}
  try {
    const base="/repos/"+owner+"/"+name;
    const c=await catalog(base+"/commits/"+encodeURIComponent(ref),credential);
    const listing=await catalog(base+"/git/trees/"+c.sha+"?recursive=1",credential);
    if(listing.truncated) throw Error("GitHub did not list every file. No run started. The command line tool can read this repo.");
    if(!Array.isArray(listing.tree) || !/^[a-f0-9]{40}$/.test(c.sha)) throw Error("A file did not arrive whole. No run started. Try again.");
    tree=listing.tree;ref=c.sha;
    const files=tree.filter(e=>e.type==="blob");
    const bytes=files.reduce((n,e)=>n+(e.size??0),0);
    if(files.length>limits.files || bytes>limits.bytes) throw Error("This repo is too large for the web page. It has "+files.length+" files. The command line tool can read it.");
    if(!credential && files.length>limits.publicFiles) throw Error("Without a token this page can read 50 files. This repo has "+files.length+". Add a token.");
    text("summary","Repo: "+owner+"/"+name);
    text("commit-info","Commit: "+ref.slice(0,7)+" "+String(c.commit?.committer?.date??""));
    text("cost",files.length+" files. "+bytes+" bytes. Up to "+(files.length+3)+" GitHub requests.");
    intentList();text("status","");screen("before");
  } catch(e) {message(e);}
}
button("commit").onclick=()=>void prepare();
button("select-all").onclick=()=>setAll(true);
button("deselect-all").onclick=()=>setAll(false);
let selected:string[]=[], pending:RecordData|undefined;
async function execute(again=false) {
  selected=again && current ? current.intent : Array.from(el("intents").querySelectorAll<HTMLInputElement>("input:checked")).map(b=>b.value);
  controller=new AbortController();
  screen("running");text("status","");text("progress","The page is reading the repo.");
  try {
    const remote=await fetchRepo(owner,name,{token:credential,ref:again?branch:ref,signal:controller.signal,
      notice:s=>text("progress",s),progress:(n,total)=>text("progress","Fetched "+n+" of "+total+" files.")});
    if(controller.signal.aborted) return;
    pending={host:"github",repoId,repo:remote.fullName,branch,commit:remote.commit,date:new Date().toISOString(),
      intent:selected,html:"",sarif:[],run:{}};
    text("progress","The tool is checking the repo.");
    const rows=await historyOp("get");
    worker!.postMessage({type:"run",remote,previous:rows.at(-1)?.run,intent:selected.map(p=>"/slopres/"+remote.name+"/"+p),ownCode:select("own").value});
  } catch(e) {if(!controller.signal.aborted) {message(e);screen("before");}}
}
button("run").onclick=()=>void execute();
button("stop").onclick=()=>{
  controller?.abort();worker?.terminate();worker=undefined;pending=undefined;
  text("status","The run stopped. Nothing was saved. Your repo was not changed.");
  screen("before");startWorker();
};
const claim="The licence check passed a test on ten repos, read without installed packages.";
const coverage1="Licence coverage: this run read the files in the repo only. Installed packages were not read.";
const coverage2="A local run with installed packages can give a different answer, including Not allowed.";
function family(id:string, rules:string[]) {
  const names=[...new Set(rules.map(r=>FAMILY_DATA.rules[r]?.family).filter(Boolean))];
  text(id,names.map(n=>FAMILY_DATA.families[n!]??"").join(" · "));
  el(id).hidden=!names.length;
}
function render() {
  if(!current) return;
  items=current.sarif;
  const licence=current.html.match(/<section id="licence-answer">[\s\S]*?<\/section>/)?.[0]??"";
  const parsed=new DOMParser().parseFromString(licence,"text/html");
  const box=el("licence");box.replaceChildren();
  for(const line of [claim,...Array.from(parsed.querySelectorAll("p"),p=>p.textContent??""),coverage1,coverage2]) {
    const p=document.createElement("p");p.textContent=line;box.append(p);
  }
  el("intent-reason").hidden=!/<td[^>]*>INDETERMINATE<\/td>/.test(current.html);
  family("families-report",items.map(i=>i.ruleId));
  el<HTMLIFrameElement>("report").srcdoc=current.html.replace(
    /<section id="licence-answer">[\s\S]*?<\/section>/,
    "<section><p>"+claim+"</p><p>"+coverage1+"</p><p>"+coverage2+"</p></section>");
  screen("report");
}
function compareHistory(rows:RecordData[]) {
  if(rows.length<2) return "A second run is needed.";
  const a=rows[rows.length-2]!, b=rows[rows.length-1]!;
  if(!b.delta) return "The tool could not compare these runs.";
  if(!b.delta.comparable) return "Gap: "+b.delta.reason;
  return "Run "+a.commit.slice(0,7)+" to "+b.commit.slice(0,7)+": "+
    b.delta.states.filter(s=>s.state==="Resolved").length+" resolved, "+b.delta.added.length+" new.";
}
async function historyView() {
  if(!repoId) {text("history","No history yet. Run the tool to start.");return;}
  try {
    const rows=await historyOp("get");
    text("history",rows.length?compareHistory(rows):"No history yet. Run the tool to start.");
    text("history-status",rows.length+" runs in this browser.\n"+(rows.at(-1)?.summary??""));
  } catch(e) {message(e);}
}
function startWorker() {
  const url=URL.createObjectURL(new Blob([WORKER_SOURCE],{type:"text/javascript"}));
  worker=new Worker(url);
  worker.onmessage=async event=>{
    const m=event.data;
    if(m.type==="ready") {URL.revokeObjectURL(url);return;}
    if(m.type==="progress") {text("progress",m.message);return;}
    if(m.type==="detail" && m.index===itemIndex) {
      text("item-text",m.card);
      if(current) current.summary=m.status;
      return;
    }
    if(m.type==="error") {text("status",m.message);screen("before");return;}
    if(m.type==="result" && pending) {
      const decode=(n:string)=>new TextDecoder().decode(m.files[n]);
      pending.html=decode("report.html");
      pending.sarif=JSON.parse(decode("findings.sarif")).runs[0].results;
      pending.run=m.run;pending.delta=m.delta;pending.summary=m.summary;
      current=pending;pending=undefined;
      try {const rows=await historyOp("get");rows.push(current);await historyOp("put",rows);}
      catch(e) {message(e);}
      render();
    }
  };
  worker.onerror=e=>{text("status",e.message);screen("before");};
  worker.postMessage({type:"start"});
}
button("save").onclick=()=>{if(current) download(el<HTMLIFrameElement>("report").srcdoc,"report.html","text/html");};
button("again").onclick=()=>{if(current) void execute(true);else text("status","Run the tool to start.");};
button("save-history").onclick=async()=>{if(repoId) download(JSON.stringify(await historyOp("get")),"history.json","application/json");};
button("clear-history").onclick=async()=>{if(repoId) {await historyOp("delete");await historyView();}};
function showItem(n:number) {
  const item=items[n-1];
  if(!item) {text("show-result","Give a valid item number.");return;}
  itemIndex=n-1;text("item-text","Item "+n+". "+String(item.ruleId)+". "+String(item.message?.text??""));
  if(current) worker?.postMessage({type:"detail",run:current.run,index:itemIndex,judgments:current.judgments});
  family("families-item",[item.ruleId]);
  const uncertain=item.properties?.verdict==="INDETERMINATE";
  const info=item.ruleId==="QUAL-HOTSPOT";
  button("prompt").disabled=uncertain || info;
  for(const id of ["confirm","dispute"]) {button(id).hidden=uncertain||info;}
  button("note").hidden=!uncertain||info;
  button("defer").hidden=info;
  el<HTMLTextAreaElement>("reason").value="";
  screen("item");
}
button("show").onclick=()=>showItem(Number(input("number").value));
button("prompt").onclick=()=>{el<HTMLTextAreaElement>("prompt-text").value="";screen("prompt");};
button("make").onclick=()=>{
  const item=items[itemIndex];
  const prompt=current?.run.items[itemIndex]?.prompts?.[select("tool").value];
  el<HTMLTextAreaElement>("prompt-text").value=prompt??"This item has no repair prompt.";
};
for(const call of ["confirm","dispute","defer","note"]) button(call).onclick=async()=>{
  const reason=el<HTMLTextAreaElement>("reason").value.trim();
  if(!reason) {text("status","Write your reason.");return;}
  if(!current) return;
  const item=current.run.items[itemIndex];
  if(!item) return;
  const judgments=current.judgments??=[];
  judgments.push({type:"judged",seq:judgments.length+2,decidedAt:new Date().toISOString(),
    matchKey:item.matchKey,ordinal:item.ordinal,runSeq:1,call,reason,actTool:null});
  try {
    const rows=await historyOp("get");
    if(rows.length) {rows[rows.length-1]=current;await historyOp("put",rows);}
    text("status","Your call was saved.");
    worker?.postMessage({type:"detail",run:current.run,index:itemIndex,judgments});
  } catch(e) {message(e);}
};
button("download-prompt").onclick=()=>download(el<HTMLTextAreaElement>("prompt-text").value,"prompt.txt","text/plain");
button("copy").onclick=()=>{void navigator.clipboard.writeText(el<HTMLTextAreaElement>("prompt-text").value);};
for(const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) a.onclick=e=>{
  e.preventDefault();
  const target=a.getAttribute("href")!.slice(1).replace(/-screen$/,"");
  if(target==="item") {if(items.length) showItem(itemIndex+1);else {screen("show");text("show-result","No items yet. Run the tool to start.");}}
  else screen(target);
};
async function start() {
  if(!await testNetworkLimit(location.href)) throw Error("Fence failed.");
  input("token").disabled=false;button("grant").disabled=false;button("public").disabled=false;
  text("status","");startWorker();
}
void start().catch(()=>text("status","This browser did not apply the network limit. Do not enter a token."));
