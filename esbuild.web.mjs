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
await writeFile(out+"/index.html", `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:; style-src 'self' 'unsafe-inline'; connect-src https://api.github.com; form-action 'none'; base-uri 'none'; webrtc 'block'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Slop Resurrector</title><link rel="stylesheet" href="./style.css"><script defer src="./start.js"></script></head>
<body><main><h1>Slop Resurrector</h1>
<p>The checks run in your browser.</p>
<p>Your code goes from GitHub to your browser. No server of this project receives it.</p>
<p>This page has no account of its own. Private repos need a GitHub token that you make.</p>
<p>No AI model reads your code.</p>
<p>Your token stays in this tab. This page does not save it.</p>
<label>GitHub token <input id="token" type="password" autocomplete="off" disabled></label>
<p>Make a read-only token. Choose only the repos you want checked.</p>
<p><a href="https://github.com/settings/personal-access-tokens/new?name=Slop%20Resurrector&amp;contents=read" target="_blank" rel="noopener noreferrer">Make a token on GitHub</a></p>
<p>This link opens another site. Your code is not sent with it.</p>
<label>Repo (owner/name) <input id="repo" placeholder="owner/name" disabled></label>
<button id="load" disabled>Read repo</button>
<fieldset><legend>Intent files</legend><div id="intents"></div></fieldset>
<label>Did you write this code? <select id="own"><option value="not answered">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select></label>
<button id="run" disabled>Run</button><button id="save" disabled>Save report</button>
<p id="status" role="status">Testing the network limit.</p>
<iframe id="report" title="Read-only report" sandbox=""></iframe>
</main></body></html>`);
await writeFile(out+"/style.css", `body{font:16px system-ui,sans-serif;margin:0;color:#182431;background:#f7f8fa}main{max-width:70rem;margin:auto;padding:1rem}label{display:block;margin:.6rem 0}input,select,button{font:inherit;padding:.65rem;max-width:100%;box-sizing:border-box}button{margin:.3rem 0;cursor:pointer}fieldset{min-width:0;overflow-wrap:anywhere}iframe{width:100%;height:70vh;border:1px solid #8b98a5;background:white}#status{overflow-wrap:anywhere}@media(max-width:600px){button,input:not([type=checkbox]),select{width:100%}}
`);
const notices=["LICENSE","node_modules/web-tree-sitter/LICENSE","node_modules/tree-sitter-wasms/LICENSE"];
const notice=(await Promise.all(notices.map(async p=>"=== "+p+" ===\n"+await readFile(p,"utf8")))).join("\n\n");
await writeFile(out+"/style.css","\n/* "+notice.replaceAll("*/","* /")+" */\n",{flag:"a"});
