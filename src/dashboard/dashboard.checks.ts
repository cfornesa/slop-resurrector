import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { handleRequest, startServer, type RequestFacts } from "./server.js";
import { statePath } from "../play/state.js";

test("B1 loopback binding only",async()=>{
  const server = startServer(process.cwd());
  try {
    await once(server,"listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    assert.equal(address.address,"127.0.0.1");
  } finally { server.close(); }
});

function refused(request:Partial<RequestFacts>) {
  const root = mkdtempSync(join(tmpdir(),"dashboard-check-"));
  const previous = process.env.SLOPRES_PLAY_HOME;
  try {
    const repo = join(root,"repo");
    mkdirSync(repo);
    process.env.SLOPRES_PLAY_HOME = join(root,"state");
    const path = statePath(repo);
    const result = handleRequest({method:"POST",path:"/secret/mode",host:"127.0.0.1:1234",
      origin:"http://127.0.0.1:1234",body:"run=0&mode=hard",...request},{repo,port:1234,token:"secret"});
    assert.equal(result.status,403);
    assert.equal(existsSync(path),false);
    assert.doesNotMatch(result.body,/function f|source line/i);
    assert.ok(result.headers["Content-Security-Policy"]);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
    else process.env.SLOPRES_PLAY_HOME = previous;
    rmSync(root,{recursive:true,force:true});
  }
}
test("B2 Host refusal",()=>refused({host:"localhost:1234"}));
test("B3 Origin refusal",()=>refused({origin:"http://elsewhere"}));
test("B4 token refusal",()=>refused({path:"/mode"}));
test("B5 fixed routes and methods",()=>{
  refused({path:"/secret/other"});
  refused({method:"DELETE"});
  refused({method:"POST",path:"/secret/status"});
  checkSources();
});

function forbidden(text:string, named:boolean):boolean {
  if (named) text = text.replace(/import\s*\{\s*createServer\s*,\s*type\s+Server\s*\}\s*from\s*["']node:http["'];?/, "");
  const modules = ["http","https","http2","net","tls","dgram","axios","node-fetch","undici"].join("|");
  const network = new RegExp('["\\\'](?:node:)?(?:'+modules+')["\\\']',"i");
  const calls = new RegExp(["\\bfe"+"tch\\s*\\(","https?\\.request","open"+"ai","anthro"+"pic"].join("|"),"i");
  return network.test(text) || calls.test(text);
}
function checkSources() {
  const dir = resolve("src/dashboard");
  assert.ok(forbidden('import x from "node:'+'net";',false));
  for (const file of readdirSync(dir).filter(f=>f.endsWith(".ts") && f !== "dashboard.checks.ts")) {
    assert.equal(forbidden(readFileSync(join(dir,file),"utf8"),file === "server.ts"),false,file);
  }
}

import { append } from "../play/state.js";
import { compute } from "../play/progress.js";
import { card } from "../play/campaign.js";
import { id, type Item, type Run } from "../play/types.js";
import { itemPage, showPage } from "./pages.js";

function screenFixture(action:(repo:string, item:Item, run:Run, request:(route:string,method?:string,body?:string)=>ReturnType<typeof handleRequest>)=>void) {
  const root = mkdtempSync(join(tmpdir(),"dashboard-pages-"));
  const previous = process.env.SLOPRES_PLAY_HOME;
  try {
    const repo = join(root,"repo");
    mkdirSync(repo);
    process.env.SLOPRES_PLAY_HOME = join(root,"state");
    const item:Item = {matchKey:"a",ordinal:1,ruleId:"SPG-PARAMS",class:"SPAGHETTI CODE",
      verdict:null,likelihood:null,file:"a.ts",scope:"f",message:"A finding.",quote:"</script><b>test</b>",
      evidence:"Evidence.",anchors:["a.ts"],runFindingId:"F-1",suggestion:null,effect:null,pseudo:[],matches:[],
      prompts:{codex:"Prompt </script><b>test</b>"}};
    const run:Run = {type:"run-imported",seq:1,importedAt:"now",repoPath:repo,toolVersion:"1",
      runDate:"today",runFolder:root,intentFiles:[],collectors:[],dependencyState:{},
      filesRead:["a.ts"],failedFiles:[],unresolvedCounts:{imports:0,calls:0},intentVerdicts:[],items:[item]};
    append(statePath(repo),run);
    append(statePath(repo),{type:"session-started",seq:2,decidedAt:"now",mode:"easy"});
    const request = (route:string,method = "GET",body?:string) => handleRequest({
      method,path:"/secret/"+route,host:"127.0.0.1:1234",origin:"http://127.0.0.1:1234",body
    },{repo,port:1234,token:"secret"});
    action(repo,item,run,request);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
    else process.env.SLOPRES_PLAY_HOME = previous;
    rmSync(root,{recursive:true,force:true});
  }
}
test("T-a card and code are escaped",()=>screenFixture((_repo,item,run)=>{
  const p = compute([run]);
  for (const html of [itemPage("/secret",p,item,1),showPage("/secret",p,item,1)]) {
    assert.ok(html.includes("&lt;/script&gt;&lt;b&gt;test&lt;/b&gt;"));
    assert.doesNotMatch(html,/<\/script>|<b>/);
  }
  assert.match(showPage("/secret",p,item,1),/<pre>/);
}));
test("T-b card lines retain CLI words and order",()=>screenFixture((_repo,item,run)=>{
  const p = compute([run]);
  const html = itemPage("/secret",p,item,1);
  const rows = [...html.matchAll(/<div class="line">([^<]*)<\/div>/g)].map(m=>m[1]);
  const expected = card(item,p.mode,1,p).split("\n").map(s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"));
  assert.deepEqual(rows.slice(-expected.length),expected);
  assert.doesNotMatch(html,/<h[1-6]/);
}));
test("T-c judgment form carries the guard and calls",()=>screenFixture((_repo,item,_run,request)=>{
  const html = request("item").body;
  assert.match(html,/method="post" action="\/secret\/item"/);
  assert.ok(html.includes('name="key" value="'+id(item)+'"'));
  assert.match(html,/name="run" value="1"/);
  assert.match(html,/name="reason" required/);
  for (const call of ["Confirm","Dispute","Defer"]) assert.ok(html.includes('value="'+call.toLowerCase()+'">'+call+'</button>'));
}));
test("T-d only the prompt has a script and pages load no outside content",()=>screenFixture((_repo,item,_run,request)=>{
  for (const route of ["item","show?number=1","status","import","mode"]) {
    const html = request(route).body;
    assert.doesNotMatch(html,/<script|<link|<img|<iframe|<frame|\ssrc=/i);
  }
  const prompt = request("prompt","POST",new URLSearchParams({run:"1",key:id(item),number:"1",tool:"codex"}).toString());
  assert.equal(prompt.status,200);
  assert.match(prompt.body,/<script>/);
  assert.match(prompt.body,/Prompt &lt;\/script&gt;/);
  assert.doesNotMatch(prompt.body,/<link|<img|<iframe|\ssrc=/i);
}));
test("T-e reads do not write and a judgment writes once",()=>screenFixture((repo,item,_run,request)=>{
  const path = statePath(repo);
  const before = readFileSync(path,"utf8");
  assert.equal(request("item").status,200);
  assert.equal(readFileSync(path,"utf8"),before);
  const result = request("item","POST",new URLSearchParams({run:"1",key:id(item),number:"1",call:"confirm",reason:"Checked."}).toString());
  assert.equal(result.status,200);
  assert.match(result.body,/Your judgment was saved/);
  assert.match(result.body,/Next item/);
  const added = readFileSync(path,"utf8").slice(before.length).trim().split("\n");
  assert.equal(added.length,1);
  assert.equal(JSON.parse(added[0]!).type,"judged");
}));

test("E4 T-c dashboard pages show the shared judgment card",()=>screenFixture((repo,item,_run,request)=>{
  const result = request("item","POST",new URLSearchParams({run:"1",key:id(item),number:"1",call:"confirm",reason:"Checked carefully"}).toString());
  assert.equal(result.status,200);
  const html = request("show?number=1").body;
  assert.ok(html.includes('<div class="line">Your call: Confirm.</div><div class="line">Your reason: Checked carefully</div>'));
}));

test("Import shows the sample run guidance",()=>screenFixture((_repo,_item,_run,request)=>{
  const html = request("import").body;
  const guidance = "New here? Make the sample run first. The Start here section of the README shows the one command. Then import its folder: samples/first-run.";
  assert.ok(html.includes(guidance));
  assert.ok(html.indexOf(guidance) < html.indexOf('name="folder"'));
}));

test("Import accepts the browser origin at the refusal gate",()=>screenFixture((repo)=>{
  const result = handleRequest({method:"POST",path:"/secret/import",host:"127.0.0.1:1234",
    origin:"http://127.0.0.1:1234",body:"run=1&folder="},{repo,port:1234,token:"secret"});
  assert.equal(result.status,409);
  assert.match(result.body,/Give the run folder/);
  const page = handleRequest({method:"GET",path:"/secret/import",host:"127.0.0.1:1234"},
    {repo,port:1234,token:"secret"});
  assert.equal(page.headers["Referrer-Policy"],"same-origin");
}));
test("Import refuses a missing origin",()=>refused({method:"POST",path:"/secret/import",origin:undefined}));
test("Import refuses a foreign origin",()=>refused({method:"POST",path:"/secret/import",origin:"http://elsewhere"}));
test("Import refuses a wrong host",()=>refused({method:"POST",path:"/secret/import",host:"localhost:1234"}));
test("Import refuses the opaque browser origin",()=>refused({method:"POST",path:"/secret/import",origin:"null"}));
