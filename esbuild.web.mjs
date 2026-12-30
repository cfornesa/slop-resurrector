import { build } from "esbuild";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root=process.cwd(), out="dist/web";
await mkdir(out,{recursive:true});
const assets={};
async function pack(path) { assets[path]=(await readFile(path)).toString("base64"); }
async function tree(path) {
  for (const e of await readdir(path,{withFileTypes:true})) {
    const p=path+"/"+e.name;
    if(e.isDirectory()) await tree(p); else await pack(p);
  }
}
await pack("src/collectors/licence-rules.json");
await tree("src/collectors/licence-texts");
await pack("src/play/families.json");
await pack("src/play/resources.json");
await tree("templates/prompts");
for (const g of ["javascript","typescript","tsx","python"]) await pack("node_modules/tree-sitter-wasms/out/tree-sitter-"+g+".wasm");
const parser=(await readFile("node_modules/web-tree-sitter/tree-sitter.wasm")).toString("base64");
const shim={"node:path":"dist/web/posix.js","node:crypto":"dist/web/crypto.js","node:url":"dist/web/host.js","node:readline/promises":"dist/web/host.js"};
const plugin={name:"browser-host",setup(b) {
  b.onLoad({filter:/[\\/]dist[\\/]cli\.js$/},async args=>{
    const source=await readFile(args.path,"utf8"), entry=source.lastIndexOf("\nif (import.meta.url === pathToFileURL");
    if(entry<0) throw new Error("The CLI entry was not found.");
    return {contents:source.slice(0,entry),loader:"js",resolveDir:resolve(root,"dist")};
  });
  b.onLoad({filter:/[\\/]dist[\\/]checkers[\\/]absence-checks\.js$/},async args=>{
    const source=await readFile(args.path,"utf8"), start=source.indexOf("export const dashboardEntry"), end=source.indexOf("export async function inventory");
    if(start<0 || end<start) throw new Error("The network check contract changed.");
    return {contents:source.slice(start,end)+'export async function absenceCheck(){throw new Error("This fixture needs the Node tool root.");}',loader:"js"};
  });
  b.onLoad({filter:/[\\/]dist[\\/]checkers[\\/]evidence-checks\.js$/},()=>{
    return {contents:'const unavailable=()=>{throw new Error("This fixture needs the Node tool root.");}; export {unavailable as definitionCheck,unavailable as pseudoCheck,unavailable as evidenceCheck};',loader:"js"};
  });
  b.onLoad({filter:/[\\/]dist[\\/]checkers[\\/]guards\.js$/},async args=>{
    const source=await readFile(args.path,"utf8");
    return {contents:'import {files} from "../node-file-layer.js";\n'+source.replace("Parser.Language.load(join(WASM_DIR, wasm))",'Parser.Language.load(files.asset("node_modules/tree-sitter-wasms/out/"+wasm))'),loader:"js",resolveDir:resolve(root,"dist/checkers")};
  });
  b.onResolve({filter:/.*/},args=>{
    if(args.path.endsWith("node-file-layer.js")) return {path:resolve(root,"dist/browser-file-layer.js")};
    if(args.path.endsWith("graph/store.js") || args.path.endsWith("collectors/subprocess.js")) return {path:resolve(root,"dist/web/host.js")};
    if(shim[args.path]) return {path:resolve(root,shim[args.path])};
  });
}};
const worker=await build({entryPoints:["dist/web/probe-worker.js"],bundle:true,platform:"browser",format:"iife",
  write:false,external:["fs","path"],plugins:[plugin],
  define:{"import.meta.url":JSON.stringify("file:///slopres-tool/dist/checkers/intent-checks.js"),
    PARSER_BYTES:JSON.stringify(parser),ASSET_DATA:JSON.stringify(assets),process:"globalThis.slopresProcess"},
  banner:{js:'globalThis.slopresProcess={argv:[],env:{},pid:0,cwd:()=>"/"};'}});
await build({entryPoints:["dist/web/start.js"],bundle:true,platform:"browser",format:"iife",allowOverwrite:true,outfile:out+"/start.js",define:{WORKER_SOURCE:JSON.stringify(worker.outputFiles[0].text)}});
await writeFile(out+"/index.html",`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'; webrtc 'block'">
<title>Slop Resurrector</title><script defer src="./start.js"></script></head>
<body><h1>Slop Resurrector</h1><p id="status">Testing the blocking rule.</p>
<p>Your code stays on this computer. This page does not send it anywhere.</p>
<p>Your browser may use the word upload. The files stay on this computer.</p>
<p>No account. No sign-in. No AI model reads your code.</p>
<label>Choose your project folder <input id="folder" type="file" webkitdirectory multiple disabled></label>
<div id="intents"></div><label>Did you write this code? <select id="own"><option value="not answered">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select></label>
<button id="run" disabled>Run</button><button id="save" disabled>Save report</button><pre id="result"></pre>
</body></html>`);
const notices=["LICENSE","node_modules/web-tree-sitter/LICENSE","node_modules/tree-sitter-wasms/LICENSE"];
await writeFile(out+"/LICENSE-NOTICES.txt",(await Promise.all(notices.map(async p=>"=== "+p+" ===\n"+await readFile(p,"utf8")))).join("\n\n"));
