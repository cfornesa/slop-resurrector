// Run with the Stage 3 input directory as the first argument. Outputs stay in runs/.
import { build } from "esbuild";
import { readFile, readdir, readlink, mkdir, rm, writeFile, cp } from "node:fs/promises";
import { resolve, join, basename } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";
import { runAudit as reference } from "../../dist/cli.js";
import { readRun as referenceImport } from "../../dist/play/import.js";

const root=process.cwd(), inputs=resolve(process.argv[2] ?? ".");
const assets={};
async function pack(p) { assets[p]=new Uint8Array(await readFile(p)); }
async function packTree(p) {
  for(const e of await readdir(p,{withFileTypes:true}))
    if(e.isDirectory()) await packTree(join(p,e.name)); else await pack(join(p,e.name));
}
await pack("src/collectors/licence-rules.json"); await packTree("src/collectors/licence-texts");
await pack("src/play/families.json"); await pack("src/play/resources.json"); await packTree("templates/prompts");
for(const g of ["javascript","typescript","tsx","python"]) await pack("node_modules/tree-sitter-wasms/out/tree-sitter-"+g+".wasm");
const plugin={name:"remote-host",setup(b) {
  b.onLoad({filter:/dist\/browser-file-layer\.js$/},async a=>{
    let s=await readFile(a.path,"utf8");
    s=s.replace("let assets = {};", "let assets = "+'{"src/collectors/licence-rules.json":new Uint8Array('+JSON.stringify(Array.from(assets["src/collectors/licence-rules.json"]))+')}'.replace(/\]}/g,"]}")+";");
    s=s.replace("export const files = {","const localFiles = {");
    const end=s.indexOf("\n};",s.indexOf("const localFiles = {"));
    if(end<0) throw Error("The browser layer changed.");
    s=s.slice(0,end+3)+'\nexport {localFiles}; export const files = new Proxy(localFiles,{get(t,k){return globalThis.__remote?.[k] ?? t[k];}});'+s.slice(end+3);
    s=s.replace(/export function realpathSync\(p\) \{[\s\S]*?\n\}/, "export function realpathSync(p) { return files.realPath(p); }");
    s=s.replace("isFile: () => e.kind === \"file\"", 'isFile: () => e.kind === "file" && !globalThis.__remote?.isLink?.(e.path)');
    return {contents:s,loader:"js"};
  });
  b.onLoad({filter:/dist\/remote-file-layer\.js$/},async a=>{
    const s=(await readFile(a.path,"utf8")).replace('files as browser','localFiles as browser');
    return {contents:s,loader:"js",resolveDir:resolve("dist")};
  });
  b.onLoad({filter:/dist\/cli\.js$/},async a=>{
    const s=await readFile(a.path,"utf8");
    return {contents:s.slice(0,s.lastIndexOf("\nif (import.meta.url === pathToFileURL")),loader:"js",resolveDir:resolve("dist")};
  });
  b.onLoad({filter:/dist\/checkers\/absence-checks\.js$/},async a=>{
    const s=await readFile(a.path,"utf8");
    return {contents:s.slice(s.indexOf("export const dashboardEntry"),s.indexOf("export async function inventory"))+'export async function absenceCheck(){throw Error("The tool root is not available.");}',loader:"js"};
  });
  b.onLoad({filter:/dist\/checkers\/evidence-checks\.js$/},()=>({contents:'const unavailable=()=>{throw Error("The tool root is not available.");}; export {unavailable as definitionCheck,unavailable as pseudoCheck,unavailable as evidenceCheck};',loader:"js"}));
  b.onLoad({filter:/dist\/checkers\/guards\.js$/},async a=>{
    const s=await readFile(a.path,"utf8");
    return {contents:'import {files} from "../node-file-layer.js";\n'+s.replace("Parser.Language.load(join(WASM_DIR, wasm))",'Parser.Language.load(files.asset("node_modules/tree-sitter-wasms/out/"+wasm))'),loader:"js",resolveDir:resolve("dist/checkers")};
  });
  b.onResolve({filter:/.*/},a=>{
    if(a.path.endsWith("node-file-layer.js")) return {path:resolve("dist/browser-file-layer.js")};
    if(a.path.endsWith("graph/store.js") || a.path.endsWith("collectors/subprocess.js")) return {path:resolve("dist/web/host.js")};
    const shims={"node:path":"posix","node:crypto":"crypto","node:url":"host","node:readline/promises":"host"};
    if(shims[a.path]) return {path:resolve("dist/web/"+shims[a.path]+".js")};
  });
}};
const dir=resolve("runs/remote-parity"); await mkdir(dir,{recursive:true});
await build({stdin:{contents:'export {runAudit} from "./dist/cli.js"; export {remoteFileLayer} from "./dist/remote-file-layer.js"; export {setAssets} from "./dist/browser-file-layer.js"; export {readRun} from "./dist/play/import.js";',resolveDir:root},
  bundle:true,platform:"node",format:"esm",outfile:join(dir,"engine.mjs"),external:["web-tree-sitter","fs","path"],plugins:[plugin]});
const engine=await import(join(dir,"engine.mjs")); engine.setAssets(assets);
async function record(dir,name) {
  const tree=[],blobs=new Map();
  async function walk(folder,prefix) {
    for(const e of await readdir(folder,{withFileTypes:true})) {
      if(e.name===".git") continue;
      const p=join(folder,e.name), rel=prefix+e.name;
      if(e.isDirectory()) { tree.push({path:rel,mode:"040000",type:"tree",sha:""}); await walk(p,rel+"/"); continue; }
      if(!e.isFile() && !e.isSymbolicLink()) continue;
      const bytes=e.isSymbolicLink()?new TextEncoder().encode(await readlink(p)):await readFile(p);
      const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
      tree.push({path:rel,mode:e.isSymbolicLink()?"120000":"100644",type:"blob",sha,size:bytes.length});
      if(bytes.length<=2*1024*1024) blobs.set(sha,bytes);
    }
  }
  await walk(dir,"");
  return {host:"github",repoId:1,fullName:"fixture/"+name,name,commit:"0".repeat(40),tree,blobs};
}
async function walk(dir,prefix="") {
  const out=[];
  for(const e of await readdir(dir,{withFileTypes:true})) {
    const p=prefix+e.name;
    if(e.isDirectory()) out.push(...await walk(join(dir,e.name),p+"/")); else if(e.isFile()) out.push(p);
  }
  return out;
}
function normalize(text,repo,out,web) {
  text=text.replaceAll(repo,"/slopres/"+basename(repo)).replaceAll(out,"/slopres-run/current");
  if(web) {
    for(const n of ["jscpd","opengrep","scip-typescript"]) text=text.replaceAll(n+" does not run in the browser.",n+" is not installed.");
    text=text.replaceAll("<p>The browser version writes no graph database. The browser version runs no MCP server.</p>","")
      .replaceAll("This browser version cannot run jscpd. The command line tool can.","Install or configure jscpd, then rerun this audit.")
      .replaceAll("For the longer report, Read the licence summary in this run. --repo &lt;path&gt;","For the longer report, type: slopres licence --repo &lt;path&gt;");
    for(const [a,b] of [["Answer Yes if you wrote this code.","add --own-code yes"],["Read the licence summary in this run.","For the longer report, type: slopres licence --repo <path>"],["Run the tool again.","run this command again"],["Run it again.","rerun this audit"]]) text=text.replaceAll(a,b);
  }
  if(text.trimStart().startsWith("{")) {
    const obj=JSON.parse(text);
    if("runDate" in obj) obj.runDate="DATE";
    if(web && obj.host==="browser") { delete obj.host; delete obj.notRun; }
    if(web && "repoCommit" in obj) obj.repoCommit=null; // These fixture directories have no Git metadata.
    return obj;
  }
  return text;
}
const cases=[];
for(const group of ["licence","limits","final"]) {
  for(const e of await readdir(join(inputs,group),{withFileTypes:true}))
    if(e.isDirectory()) cases.push([group+"/"+e.name,join(inputs,group,e.name)]);
}
// The repo fixture is a clean checkout supplied by Stage 3.
cases.push(["self",join(inputs,"slop-resurrector")]);
cases.sort(([a],[b])=>Number(b==="self")-Number(a==="self") || Number(b==="final/slop-resurrector")-Number(a==="final/slop-resurrector"));
let failed=0;
for(const [label,input] of cases) {
  // The two full repos load large parser tables. Use a fresh process for each.
  if(!process.env.S2_CASE && (label==="self" || label==="final/slop-resurrector")) {
    const child=spawnSync(process.execPath,[new URL(import.meta.url).pathname,inputs],{
      env:{...process.env,S2_CASE:label},encoding:"utf8",maxBuffer:10*1024*1024});
    process.stdout.write(child.stdout ?? "");
    if(child.status!==0) { failed++; process.stderr.write(child.stderr ?? ""); }
    continue;
  }
  if(process.env.S2_CASE && label!==process.env.S2_CASE) continue;
  let source=input;
  const name=label==="self"?"slop-resurrector":basename(source);
  if(label==="self" || label==="final/slop-resurrector") {
    source=join(dir,"clean",label,name);
    await rm(source,{recursive:true,force:true});
    await cp(input,source,{recursive:true,filter:p=>!["node_modules",".git","dist","runs"].includes(basename(p))});
  }
  const out=join(dir,"node",label);
  await rm(out,{recursive:true,force:true});
  const intent=label==="self"?["SRS.md"]:[];
  await reference({repo:source,out,intent,ownCode:"no"});
  const layer=engine.remoteFileLayer(await record(source,name));
  const output=new Map();
  globalThis.__remote={...layer,write(p,v){layer.write(p,v);output.set(p,typeof v==="string"?v:new TextDecoder().decode(v));},
    writePrompt(p,v){layer.writePrompt(p,v);output.set(p,v);}};
  try { await engine.runAudit({repo:layer.project,out:"/slopres-run/current",intent,ownCode:"no"}); }
  catch(e) { failed++; console.log(JSON.stringify({label,error:String(e)})); continue; }
  if(process.env.S2_DEBUG) for(const [p,v] of output) {
    const dest=join(dir,"debug",p.slice("/slopres-run/current/".length));
    await mkdir(resolve(dest,".."),{recursive:true}); await writeFile(dest,v);
  }
  const differences=[];
  const eventA=referenceImport(out,1);
  const eventB=engine.readRun("/slopres-run/current",1);
  eventA.importedAt=eventB.importedAt="DATE";
  const aEvent=normalize(JSON.stringify(eventA),source,out,false);
  // Source quotations and match lines must retain their exact text.
  const bEvent=normalize(JSON.stringify(eventB),layer.project,"/slopres-run/current",false);
  for(const item of bEvent.items) {
    for(const key of ["message","evidence","suggestion"])
      if(typeof item[key]==="string") item[key]=normalize(item[key],layer.project,"/slopres-run/current",true);
    for(const key of Object.keys(item.prompts))
      item.prompts[key]=normalize(item.prompts[key],layer.project,"/slopres-run/current",true);
  }
  if(!isDeepStrictEqual(aEvent,bEvent)) {
    differences.push("run-imported event");
    if(process.env.S2_DEBUG) {
      await writeFile(join(dir,"event-node.json"),JSON.stringify(aEvent,null,2));
      await writeFile(join(dir,"event-remote.json"),JSON.stringify(bEvent,null,2));
    }
  }
  const names=await walk(out);
  for(const f of new Set([...names.filter(n=>n!=="graph.db"),...[...output.keys()].map(p=>p.slice("/slopres-run/current/".length))])) {
    let a; try {a=await readFile(join(out,f),"utf8");} catch {differences.push(f+": missing on Node");continue;}
    const b=output.get("/slopres-run/current/"+f);
    if(b===undefined) {differences.push(f+": missing on remote");continue;}
    const x=normalize(a,source,out,false), y=normalize(b,layer.project,"/slopres-run/current",true);
    if(!isDeepStrictEqual(x,y)) differences.push(f);
  }
  if(differences.length) failed++;
  console.log(JSON.stringify({label,differences}));
  delete globalThis.__remote;
}
console.log(JSON.stringify({cases:cases.length,failed}));
if(failed) process.exitCode=1;
