import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { checkBounds, fetchRepo, gitBlobHash, limits, RepoFailure, type TreeEntry } from "./repo-host.js";
import { remoteFileLayer } from "../remote-file-layer.js";

const data = new TextEncoder().encode("hello");
const hash = createHash("sha1").update("blob 5\0").update(data).digest("hex");
const commit = "a".repeat(40);
const entry = (path: string, size = 5, mode = "100644"): TreeEntry => ({path, size, mode, type:"blob", sha:hash});
const fails = (kind: string) => (e: unknown) => e instanceof RepoFailure && e.kind === kind;
function response(body: unknown, status = 200, headers: Record<string,string> = {}) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {status, headers});
}
function recorder(tree: TreeEntry[], special?: (url: string) => Response | undefined) {
  const calls: string[] = [];
  const request: typeof fetch = async (url, init) => {
    const u = String(url); calls.push(u);
    assert.ok(u.startsWith("https://api.github.com/"));
    assert.equal(init?.method, "GET");
    const override = special?.(u);
    if (override) return override;
    if (u.includes("/commits/")) return response({sha:commit});
    if (u.includes("/git/trees/")) return response({tree, truncated:false}, 200, {"x-ratelimit-remaining":"5000"});
    if (u.includes("/git/blobs/")) return new Response(data);
    return response({id:42, full_name:"Owner/Repo", name:"Repo", default_branch:"main"});
  };
  return {request, calls};
}
test("Remote bounds use the exact limits", () => {
  assert.equal(checkBounds(Array.from({length:2000}, (_,i)=>entry(String(i),0)),false,true).length,2000);
  assert.throws(()=>checkBounds(Array.from({length:2001}, (_,i)=>entry(String(i),0)),false,true),fails("bound"));
  assert.equal(checkBounds(Array.from({length:25}, (_,i)=>entry(String(i),limits.file)),false,true).length,25);
  assert.throws(()=>checkBounds([...Array.from({length:25}, (_,i)=>entry(String(i),limits.file)),entry("x",1)],false,true),fails("bound"));
  assert.throws(()=>checkBounds([],true,true),fails("truncated"));
  assert.equal(checkBounds(Array.from({length:50},(_,i)=>entry(String(i))),false,false,50).length,50);
  assert.throws(()=>checkBounds(Array.from({length:51},(_,i)=>entry(String(i))),false,false),fails("public-bound"));
  assert.throws(()=>checkBounds([entry("x")],false,false,0,1),fails("rate"));
  assert.equal(checkBounds([entry("large",limits.file+1)],false,true).length,0);
});
test("Remote fetch verifies raw bytes and canonical name", async () => {
  const r=recorder([entry("a")]);
  assert.equal(await gitBlobHash(data),hash);
  const tree=await fetchRepo("old","name",{request:r.request,token:"test"});
  assert.equal(tree.name,"Repo"); assert.equal(tree.commit,commit);
  assert.equal(r.calls[2],"https://api.github.com/repos/Owner/Repo/git/trees/"+commit+"?recursive=1");
  assert.equal(tree.blobs.size,1);
  const bad=recorder([{...entry("a"),sha:"0".repeat(40)}]);
  await assert.rejects(fetchRepo("a","b",{request:bad.request}),fails("transfer"));
});
test("Remote response failure sentences", async () => {
  for (const [status,headers,body,kind,message] of [
    [401,{},"","token","GitHub did not accept the token. It may be expired or deleted."],
    [404,{},"","not-found","GitHub shows no repo here. It may be private, or the token may not include it."],
    [403,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"1"},"","rate","GitHub's hourly limit is used up. Try again after 1970-01-01T00:00:01.000Z."],
    [429,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"1"},"","rate","GitHub's hourly limit is used up. Try again after 1970-01-01T00:00:01.000Z."],
    [403,{"x-github-sso":"required"},"","sso","Your organization has not allowed this token. Allow it in GitHub, then try again."],
    [409,{},"Git Repository is empty","empty","This repo has no commit."]
  ] as const) {
    const r=recorder([],()=>response(body,status,headers));
    await assert.rejects(fetchRepo("a","b",{request:r.request}),e=>e instanceof RepoFailure && e.kind===kind && e.message===message);
  }
  await assert.rejects(fetchRepo("a","b",{request:async()=>{throw Error("offline");}}),fails("transfer"));
});
test("Secondary limits wait and retry", async () => {
  let once=true; const waits:number[]=[], notices:string[]=[];
  const r=recorder([],()=>{if(once){once=false;return response("",429,{"retry-after":"2"});}return undefined;});
  await fetchRepo("a","b",{request:r.request,sleep:async ms=>{waits.push(ms);},notice:s=>notices.push(s)});
  assert.deepEqual(waits,[2000]); assert.deepEqual(notices,["GitHub asked the page to slow down. Waiting 2 seconds."]);
});
test("Remote adapter resolves links and serves virtual files", () => {
  const bytes=new Map<string,Uint8Array>();
  const make=(p:string,s:string,mode="100644")=>{
    const sha=createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
    bytes.set(sha,new TextEncoder().encode(s)); return {...entry(p,Buffer.byteLength(s),mode),sha};
  };
  const tree=[make("a.ts","a"),make("inside","a.ts","120000"),make("outside","../a","120000"),
    make("loop","loop","120000"),make("broken","missing","120000"),make("node_modules/x/index.js","x"),
    {...entry("large",limits.file+1)}, {path:"sub",mode:"160000",type:"commit",sha:commit}];
  const f=remoteFileLayer({host:"github",repoId:42,fullName:"O/R",name:"R",commit,tree,blobs:bytes});
  assert.equal(f.submodules,1); assert.equal(f.realPath(f.project+"/inside"),f.project+"/a.ts");
  for(const p of ["loop","broken"]) assert.throws(()=>f.realPath(f.project+"/"+p));
  assert.equal(f.realPath(f.project+"/outside"),"/slopres/a"); assert.throws(()=>f.readBytes(f.project+"/outside"));
  assert.equal(f.kind(f.project+"/sub"),"folder"); assert.deepEqual(f.list(f.project+"/sub"),[]);
  assert.equal(f.kind(f.project+"/node_modules"),"folder");
  assert.equal(f.size(f.project+"/large"),limits.file+1); assert.throws(()=>f.readBytes(f.project+"/large"));
  assert.equal(f.readBytes(f.project+"/.git/HEAD").toString("utf8"),commit+"\n");
  assert.throws(()=>f.write(f.project+"/a.ts","x"));
  f.makeFolder("/slopres-run/test"); f.write("/slopres-run/test/x","y");
  assert.equal(f.readBytes("/slopres-run/test/x").toString("utf8"),"y");
});
test("Only the repo host and the fence use the network door", () => {
  function scan(dir:string):string[] {
    return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?scan(join(dir,e.name)):
      /\.(ts|mjs)$/.test(e.name)&&!e.name.includes(".checks.")? [join(dir,e.name)]:[]);
  }
  const matches=scan("src").filter(p=>{
    const source=ts.createSourceFile(p,readFileSync(p,"utf8"),ts.ScriptTarget.Latest,true);
    let found=false;
    function visit(n:ts.Node) {
      if((ts.isCallExpression(n) && n.expression.getText(source)==="fetch") ||
        (ts.isPropertyAccessExpression(n) && n.getText(source)==="globalThis.fetch")) found=true;
      ts.forEachChild(n,visit);
    }
    visit(source);
    return found;
  });
  assert.deepEqual(matches.sort(),[join("src","web","repo-host.ts"),join("src","web","start-test.ts")]);
  const host=readFileSync("src/web/repo-host.ts","utf8");
  assert.equal((host.match(/https:\/\/api\.github\.com/g) ?? []).length,1);
  assert.match(host,/request\("https:\/\/api\.github\.com" \+ path,/);
  assert.deepEqual([...host.matchAll(/method:\s*"([^"]+)"/g)].map(m=>m[1]),["GET"]);
  const fence=readFileSync("src/web/start-test.ts","utf8");
  assert.match(fence,/fetch\(address, \{ cache: "no-store" \}\)/);
});
test("Remote workers cap concurrency and the rolling minute", async () => {
  let clock=0, active=0, peak=0;
  const starts:number[]=[], waits:number[]=[];
  const tree=Array.from({length:801},(_,i)=>entry("f"+i));
  const base=recorder(tree);
  const request:typeof fetch=async (url,init)=>{
    starts.push(clock); active++; peak=Math.max(peak,active);
    await Promise.resolve();
    try { return await base.request(url,init); } finally { active--; }
  };
  await fetchRepo("a","b",{token:"test",request,now:()=>clock,sleep:async ms=>{waits.push(ms);clock+=ms;}});
  assert.ok(peak<=8);
  assert.ok(waits.length>0);
  for(const t of starts) assert.ok(starts.filter(s=>s>t-60000 && s<=t).length<=800);
});
test("Bounds stop before any blob request", async () => {
  for(const [tree,token,kind] of [
    [Array.from({length:2001},(_,i)=>entry(String(i),0)),"test","bound"],
    [Array.from({length:26},(_,i)=>entry(String(i),limits.file)),"test","bound"],
    [Array.from({length:51},(_,i)=>entry(String(i))),undefined,"public-bound"]
  ] as const) {
    const r=recorder(tree);
    await assert.rejects(fetchRepo("a","b",{request:r.request,token}),fails(kind));
    assert.equal(r.calls.length,3);
  }
  const r=recorder([entry("a")],u=>u.includes("/git/trees/")?
    response({tree:[entry("a")],truncated:true}):undefined);
  await assert.rejects(fetchRepo("a","b",{request:r.request}),fails("truncated"));
  assert.equal(r.calls.length,3);
  const q=recorder([entry("a")],u=>u.includes("/git/trees/")?
    response({tree:[entry("a")],truncated:false},200,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"1"}):undefined);
  await assert.rejects(fetchRepo("a","b",{request:q.request}),fails("rate"));
  assert.equal(q.calls.length,3);
});

test("Bound and transfer messages match the design", async () => {
  const cases: Array<[TreeEntry[],boolean,boolean,string]> = [
    [Array.from({length:2001},(_,i)=>entry(String(i))),false,true,"This repo is too large for the web page. It has 2001 files. The command line tool can read it."],
    [[],true,true,"GitHub did not list every file. No run started. The command line tool can read this repo."],
    [Array.from({length:51},(_,i)=>entry(String(i))),false,false,"Without a token this page can read 50 files. This repo has 51. Add a token."]
  ];
  for(const [tree,truncated,token,message] of cases)
    assert.throws(()=>checkBounds(tree,truncated,token),e=>e instanceof RepoFailure && e.message===message);
  const bad=recorder([{...entry("a"),sha:"0".repeat(40)}]);
  await assert.rejects(fetchRepo("a","b",{request:bad.request}),e=>e instanceof RepoFailure &&
    e.message==="A file did not arrive whole. No run started. Try again.");
  const noRate=recorder([entry("a")],u=>u.includes("/git/trees/")?response({tree:[entry("a")],truncated:false}):undefined);
  await assert.rejects(fetchRepo("a","b",{request:noRate.request}),fails("transfer"));
  assert.equal(noRate.calls.length,3);
});
