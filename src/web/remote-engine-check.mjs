// Run with the Stage 3 input directory as the first argument. Outputs stay in runs/.
import { build } from "esbuild";
import { readFile, readdir, readlink, mkdir, rm, writeFile, cp } from "node:fs/promises";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";

const root=process.cwd();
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
    const source=await readFile(a.path,"utf8");
    const rules=Buffer.from(assets["src/collectors/licence-rules.json"]).toString("base64");
    return {contents:source.replace("let assets = {};",'let assets = {"src/collectors/licence-rules.json":Buffer.from('+JSON.stringify(rules)+',"base64")};'),loader:"js"};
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
const dir=resolve("runs/remote-engine-check"); await mkdir(dir,{recursive:true});
await build({stdin:{contents:'export {runAudit} from "./dist/cli.js"; export {remoteFileLayer} from "./dist/remote-file-layer.js"; export {setAssets,setRemoteLayer} from "./dist/browser-file-layer.js"; export {readRun} from "./dist/play/import.js";',resolveDir:root},
  bundle:true,platform:"node",format:"esm",outfile:join(dir,"engine.mjs"),external:["web-tree-sitter","fs","path"],plugins:[plugin]});
const engine=await import(join(dir,"engine.mjs")); engine.setAssets(assets);

import assert from "node:assert/strict";
import { test } from "node:test";
await test("Remote engine records a broken root link as unread", async () => {
  const bytes=new TextEncoder().encode("missing.txt");
  const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  const layer=engine.remoteFileLayer({host:"github",repoId:1,fullName:"fixture/test",name:"test",
    commit:"0".repeat(40),tree:[{path:"broken-link",mode:"120000",type:"blob",sha,size:bytes.length}],
    blobs:new Map([[sha,bytes]])});
  engine.setRemoteLayer(layer);
  const output=new Map();
  engine.setRemoteLayer({...layer,write(p,v){layer.write(p,v);output.set(p,v);}});
  await engine.runAudit({repo:layer.project,out:"/slopres-run/current",intent:[],ownCode:"no"});
  const licence=JSON.parse(output.get("/slopres-run/current/licence.json"));
  assert.ok(licence.notRead.some(e=>e.path==="broken-link" && e.reason==="file could not be opened"));
  assert.ok(output.has("/slopres-run/current/report.html"));
});

await test("Remote engine matches the recorded fixture unread entries", async () => {
  const tree=[],blobs=new Map();
  for(const [path,target] of [["broken-link","missing.txt"],["loop-a","loop-b"],["loop-b","loop-a"],["outside-link","../outside.txt"],["inside-link","src/index.js"]]) {
    const bytes=new TextEncoder().encode(target);
    const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
    tree.push({path,mode:"120000",type:"blob",sha,size:bytes.length}); blobs.set(sha,bytes);
  }
  const bytes=new TextEncoder().encode("export const x = 1;");
  const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  tree.push({path:"src/index.js",mode:"100644",type:"blob",sha,size:bytes.length}); blobs.set(sha,bytes);
  if(process.env.SLOPRES_RECORDED_FIXTURE) {
    tree.length=0; blobs.clear();
    async function walk(folder,prefix) {
      for(const entry of await readdir(folder,{withFileTypes:true})) {
        if(entry.name===".git") continue;
        const full=join(folder,entry.name), path=prefix+entry.name;
        if(entry.isDirectory()) { tree.push({path,mode:"040000",type:"tree",sha:""}); await walk(full,path+"/"); continue; }
        const bytes=entry.isSymbolicLink()?new TextEncoder().encode(await readlink(full)):await readFile(full);
        const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
        tree.push({path,mode:entry.isSymbolicLink()?"120000":"100644",type:"blob",sha,size:bytes.length});
        if(bytes.length<=2*1024*1024) blobs.set(sha,bytes);
      }
    }
    await walk(process.env.SLOPRES_RECORDED_FIXTURE,"");
  }
  const layer=engine.remoteFileLayer({host:"github",repoId:1,fullName:"fixture/test",name:"test",commit:"0".repeat(40),tree,blobs});
  const output=new Map();
  engine.setRemoteLayer({...layer,write(p,v){layer.write(p,v);output.set(p,v);}});
  await engine.runAudit({repo:layer.project,out:"/slopres-run/current",intent:[],ownCode:"no"});
  const unread=JSON.parse(output.get("/slopres-run/current/licence.json")).notRead;
  assert.deepEqual(unread,["broken-link","loop-a","loop-b","outside-link"].map(path=>({name:path,path,reason:"file could not be opened"})));
});
