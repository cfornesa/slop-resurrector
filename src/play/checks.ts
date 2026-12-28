import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { conceptRules, hash } from "./import.js";
import { conceptRules as replayConceptRules } from "./groups.js";
import { readRun } from "./import.js";
import { campaign, card, servedResources } from "./campaign.js";
import { status, main, orderedItems } from "./cli.js";
import { handleRequest } from "../dashboard/server.js";
import { statePath, readEvents } from "./state.js";
import { compare, compute, metrics } from "./progress.js";
import { id, type Event, type Item, type Mode, type Run } from "./types.js";

const item = (changes:Partial<Item> = {}):Item => ({
  matchKey:"a",ordinal:1,ruleId:"SPG-PARAMS",class:"SPAGHETTI CODE",verdict:null,likelihood:null,
  file:"a.ts",scope:"f",message:"f has 6 parameters.",quote:"function f() {",evidence:"6 parameters",
  anchors:["a.ts"],runFindingId:"F-1",suggestion:null,effect:null,pseudo:[],matches:[],prompts:{},...changes
});
const run = (seq:number,items:Item[] = [item()]):Run => ({
  type:"run-imported",seq,importedAt:"now",repoPath:"/subject",toolVersion:"1",runDate:"today",runFolder:"/run",
  intentFiles:["SRS.md"],collectors:[{name:"tree-sitter",status:"ok"}],dependencyState:{},
  filesRead:["a.ts"],failedFiles:[],unresolvedCounts:{imports:0,calls:0},intentVerdicts:[],items
});
const judge = (seq:number,call:"confirm"|"dispute"|"defer"|"note",i=item()):Event =>
  ({type:"judged",seq,decidedAt:"now",matchKey:i.matchKey,ordinal:i.ordinal,runSeq:1,call,reason:"test",actTool:null});
const empty = (seq:number) => run(seq,[]);
const temp = () => mkdtempSync(join(tmpdir(),"slop-play-test-"));
const write = (p:string,data:unknown) => writeFileSync(p,JSON.stringify(data));
function fixture(root:string) {
  const repo = join(root,"repo"), folder = join(root,"run");
  mkdirSync(repo); mkdirSync(folder);
  execFileSync("git",["init","-q",repo]);
  writeFileSync(join(repo,"a.ts"),"function f() {\n}\n");
  const raw = {ruleId:"SPG-PARAMS",message:{text:"f has 6 parameters."},
    locations:[{physicalLocation:{artifactLocation:{uri:"a.ts"},region:{startLine:1}}}],
    properties:{class:"SPAGHETTI CODE",symbol:"f",findingId:"F-1",sourceLine:[{file:"a.ts",line:1,text:"function f() {"}]}};
  write(join(folder,"run.json"),{repoPath:repo,toolVersion:"1",runDate:"today",intentFiles:[],filesRead:["a.ts"],collectors:[{name:"tree-sitter",status:"ok",errors:[]}],dependencyState:{}});
  write(join(folder,"findings.sarif"),{runs:[{results:[raw]}]});
  write(join(folder,"symbols.json"),{symbols:[{kind:"function",name:"f",file:"a.ts",startLine:1,endLine:2}]});
  write(join(folder,"pseudocode.json"),{functions:[]});
  write(join(folder,"gap-table.json"),{statements:[]});
  write(join(folder,"suggestions.json"),{suggestions:[]});
  write(join(folder,"relations.json"),{relations:[]});
  return {repo,folder,raw};
}
test("T1 same run twice has identical keys and no delta",() => {
  const root=temp(); try {
    const {folder}=fixture(root); const a=readRun(folder,1), b=readRun(folder,2);
    assert.deepEqual(a.items.map(id),b.items.map(id));
    const d=compare(a,b); assert.equal(d.added.length,0); assert.ok(d.states.every(s=>s.state==="Open"));
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T2 unrelated file preserves all earlier keys",() => {
  const root=temp(); try {
    const {folder}=fixture(root); const a=readRun(folder,1);
    const data=JSON.parse(readFileSync(join(folder,"run.json"),"utf8")); data.filesRead.push("z.ts"); write(join(folder,"run.json"),data);
    const b=readRun(folder,2); assert.deepEqual(a.items.map(id),b.items.map(id));
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T3 inserted lines preserve the key",() => {
  const root=temp(); try {
    const {folder,raw}=fixture(root); const a=readRun(folder,1);
    raw.locations[0]!.physicalLocation.region.startLine=3; write(join(folder,"findings.sarif"),{runs:[{results:[raw]}]});
    assert.equal(id(a.items[0]!),id(readRun(folder,2).items[0]!));
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T4 unparsed file, version change and new indeterminate stay Unknown",() => {
  const a=run(1);
  const cases=[{...empty(2),failedFiles:["a.ts"]},{...empty(2),toolVersion:"2"},
    run(2,[item({matchKey:"u",verdict:"INDETERMINATE"})])];
  for(const b of cases) assert.equal(compare(a,b).states[0]!.state,"Unknown");
});
test("T5 R1 first judgment gives one point",() => assert.equal(compute([run(1),judge(2,"confirm")]).points,1));
test("T5 R2 dispute gives the same point",() => assert.equal(compute([run(1),judge(2,"dispute")]).points,1));
test("T5 R3 defer gives zero",() => assert.equal(compute([run(1),judge(2,"defer")]).points,0));
test("T5 R4 changed judgment gives zero additional points",() => assert.equal(compute([run(1),judge(2,"confirm"),judge(3,"dispute")]).points,1));
test("T5 R5 quality judgment gives zero",() => {
  const q=item({class:"QUALITY"}); assert.equal(compute([run(1,[q]),judge(2,"confirm",q)]).points,0);
});
test("T5 R6 resolved points require prior confirmation",() => {
  assert.equal(compute([run(1),empty(2)]).points,0);
  assert.equal(compute([run(1),judge(2,"confirm"),empty(3)]).points,31);
});
test("T5 R7 resolved points are paid once",() => {
  const again={...run(4),deletedFiles:[]};
  const events:Event[]=[run(1),judge(2,"confirm"),empty(3),again,
    {type:"judged",seq:5,decidedAt:"now",matchKey:"a",ordinal:1,runSeq:4,call:"confirm",reason:"again",actTool:null},empty(6)];
  assert.equal(compute(events).points,31);
});
test("T5 R8 indeterminate gives zero",() => {
  const u=item({verdict:"INDETERMINATE"}); assert.equal(compute([run(1,[u]),judge(2,"confirm",u),empty(3)]).points,0);
});
test("T5 R9 disputed leaves metrics and resolved points",() => {
  const p=compute([run(1),judge(2,"dispute"),empty(3)]);
  assert.equal(p.points,1); assert.equal(metrics(p).quality[0]!.resolved,0);
});
test("T5 R12 level uses whole points divided by 50",() => {
  const items=Array.from({length:50},(_,n)=>item({matchKey:String(n)}));
  const events:Event[]=[run(1,items),...items.map((i,n)=>judge(n+2,"confirm",i))];
  assert.equal(1+Math.floor(compute(events).points/50),2);
});
test("T5 R14 only import changes health",() => {
  const p=compute([run(1),empty(2),{type:"mode-set",seq:3,decidedAt:"now",mode:"hard"}]);
  assert.equal(p.health.length,1);
});
test("T5 R15 health counts decided spaghetti and bugs",() => {
  const b=item({matchKey:"b",class:"POTENTIAL BUG",verdict:"POTENTIAL",ruleId:"BUG-NULL-USE"});
  const p=compute([run(1),run(2,[b])]); assert.equal(p.health[0]!.resolved,1); assert.equal(p.health[0]!.new,1);
});
test("T5 R16 incomparable health has a reason",() => {
  const p=compute([run(1),{...empty(2),toolVersion:"2"}]); assert.equal(p.health[0]!.comparable,false); assert.ok(p.health[0]!.reason);
});
test("T5 R17 import and mode do not pay points",() => {
  assert.equal(compute([run(1),run(2),{type:"mode-set",seq:3,decidedAt:"now",mode:"medium"},{type:"session-started",seq:4,decidedAt:"now",mode:"medium"}]).points,0);
});
const cli=resolve("dist/play/cli.js");
function command(args:string[],repo:string,home:string,extra:Record<string,string>={}) {
  return execFileSync(process.execPath,[cli,...args],{cwd:repo,encoding:"utf8",env:{...process.env,SLOPRES_PLAY_HOME:home,...extra}});
}
const gitStatus=(repo:string) => execFileSync("git",["status","--porcelain"],{cwd:repo,encoding:"utf8"});
test("T6 source has no network API or model client",() => {
  const dir=resolve("src/play");
  const forbidden=new RegExp(["\\bfetch\\s*\\(","node:"+"https?","node:"+"net","https?\\.request","open"+"ai","anthro"+"pic"].join("|"),"i");
  for(const f of readdirSync(dir).filter(f=>f.endsWith(".ts"))) { const text=readFileSync(join(dir,f),"utf8"); assert.doesNotMatch(text,forbidden,f); if(f!=="checks.ts") assert.ok(!text.includes("child_"+"process"),f); }
});
test("T7 every command leaves audited git status unchanged",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state"), before=gitStatus(repo);
    for(const args of [["import",folder],["next"],["show","1"],["judge","1","confirm","--reason","reviewed"],
      ["prompt","1","--tool","codex"],["status"],["status","--md"],["mode","hard"],["next","--new"]]) {
      command(args,repo,home); assert.equal(gitStatus(repo),before,args.join(" "));
    }
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T8 commands run in zsh and bash",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state");
    for(const shell of ["zsh","bash"]) {
      const env={...process.env,SLOPRES_PLAY_HOME:home,PLAY_CLI:cli,PLAY_RUN:folder};
      for(const args of ["import \"$PLAY_RUN\"","next","show 1","judge 1 defer --reason later","prompt 1 --tool codex","status --md","mode easy","next --new"])
        execFileSync(shell,["-c",`node "$PLAY_CLI" ${args}`],{cwd:repo,env,stdio:"pipe"});
    }
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T9 mode changes no finding, judgment, points or metric",() => {
  const base:Event[]=[run(1),judge(2,"confirm")];
  const a=compute(base), b=compute([...base,{type:"mode-set",seq:3,decidedAt:"now",mode:"hard"}]);
  assert.deepEqual(a.run,b.run); assert.deepEqual(a.calls,b.calls); assert.equal(a.points,b.points);
  assert.deepEqual(metrics(a),metrics(b)); assert.deepEqual(campaign(a),campaign(b));
});
test("T10 resource links are displayed without opening or fetching",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root),home=join(root,"state"),pre=join(root,"guard.cjs");
    const blocked=["fe"+"tch","open","request"];
    writeFileSync(pre,`const m=require("node:module"); const fail=()=>{throw Error("External access blocked")}; globalThis[${JSON.stringify(blocked[0])}]=fail; const cp=require("node:child_process"); for(const k of ["exec","execFile","spawn","execSync","execFileSync","spawnSync"]) cp[k]=fail; for(const n of ["node:"+"ht"+"tp","node:"+"ht"+"tps"]) {const x=require(n); x[${JSON.stringify(blocked[2])}]=fail; x.get=fail;} m.syncBuiltinESMExports();`);
    const extra={NODE_OPTIONS:"--require "+pre};
    command(["import",folder],repo,home,extra);
    const screen=command(["show","1"],repo,home,extra);
    assert.match(screen,/https:\/\//);
    for(const args of [["next"],["status"],["mode","hard"],["prompt","1","--tool","codex"],["judge","1","defer","--reason","later"]]) command(args,repo,home,extra);
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T11 proof metrics equal hand counts from run files and events",{skip:!process.env.SLOPRES_PROOF_RUN_1},() => {
  const paths=[process.env.SLOPRES_PROOF_RUN_1,process.env.SLOPRES_PROOF_RUN_2].filter((p):p is string=>!!p);
  if(!paths.length) { assert.ok(true); return; }
  const events:Event[]=readFileSync(process.env.SLOPRES_PROOF_EVENTS!,"utf8").trim().split("\n").map(s=>JSON.parse(s));
  for (let n=0;n<paths.length;n++) {
    const folder=paths[n]!;
    const prefix=events.slice(0,events.findIndex(e=>e.type==="run-imported" && e.runFolder===folder)+1);
    assert.ok(prefix.length);
    const shown=status(compute(prefix),true);
    const statements=JSON.parse(readFileSync(join(folder,"gap-table.json"),"utf8")).statements as Array<{verdict:string}>;
    const pass=statements.filter(s=>s.verdict==="PASS").length;
    const fail=statements.filter(s=>s.verdict==="FAIL").length;
    const undecided=statements.filter(s=>s.verdict==="INDETERMINATE").length;
    assert.ok(shown.includes(`Intent alignment: ${Math.round(100*pass/(pass+fail))}%`));
    assert.ok(shown.includes(`${undecided} of ${statements.length} statements`));
    const results=JSON.parse(readFileSync(join(folder,"findings.sarif"),"utf8")).runs[0].results as Array<{ruleId:string;properties:{class:string;verdict?:string}}>;
    const spaghetti=results.filter(i=>i.properties.class==="SPAGHETTI CODE" && i.properties.verdict!=="INDETERMINATE").length;
    const bugs=results.filter(i=>i.properties.class==="POTENTIAL BUG" && i.properties.verdict==="POTENTIAL").length;
    assert.ok(shown.includes(`SPAGHETTI CODE: ${spaghetti} open, ${n ? 1 : 0} resolved`));
    assert.ok(shown.includes(`POTENTIAL BUG: ${bugs} open, 0 resolved`));
    assert.ok(shown.includes("QUALITY, confirmed by you: 0 open, 0 resolved"));
    // The proof contains one confirmation of a spaghetti finding and no disputes.
    const confirms=prefix.filter(e=>e.type==="judged" && e.call==="confirm").length;
    assert.ok(shown.includes(`Points: ${confirms + (n ? 10 : 0)}.`));
  }
  const p=compute(events), m=metrics(p);
  const gap=JSON.parse(readFileSync(join(paths.at(-1)!,"gap-table.json"),"utf8")).statements as Array<{verdict:string}>;
  const disputed=events.filter(e=>e.type==="judged" && e.call==="dispute");
  assert.equal(disputed.length,0);
  for(const [v,n] of [["PASS",m.pass],["FAIL",m.fail],["INDETERMINATE",m.undecided]] as const)
    assert.equal(gap.filter(s=>s.verdict===v).length,n);
  const raw=JSON.parse(readFileSync(join(paths.at(-1)!,"findings.sarif"),"utf8")).runs[0].results as Array<{ruleId:string;properties:{class:string;verdict?:string;findingId:string}}>;
  for(const q of m.quality) {
    const count=raw.filter(i=>i.properties.class===q.class && i.properties.verdict!=="INDETERMINATE" && i.ruleId!=="QUAL-HOTSPOT" &&
      (q.class!=="POTENTIAL BUG" || i.properties.verdict==="POTENTIAL") &&
      (q.class!=="QUALITY" || p.calls.get(id(p.run!.items.find(x=>x.runFindingId===i.properties.findingId)!))==="confirm"));
    assert.equal(q.open,count.length);
  }
  // Each resolved class count is the set of earlier decided items absent from the later comparable run.
  if(paths.length===2) {
    const a=readRun(paths[0]!,1), b=readRun(paths[1]!,2);
    const d=compare(a,b);
    for(const q of m.quality) {
      const n=d.states.filter(s=>s.state==="Resolved" && s.item.class===q.class && q.class!=="QUALITY").length;
      assert.equal(q.resolved,n);
    }
  }
});

test("T12 a dangling event log link into the repo stops the command",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state");
    const previous=process.env.SLOPRES_PLAY_HOME;
    process.env.SLOPRES_PLAY_HOME=home;
    let path:string;
    try { path=statePath(repo); } finally {
      if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
      else process.env.SLOPRES_PLAY_HOME=previous;
    }
    mkdirSync(resolve(path,".."),{recursive:true});
    const target=join(repo,"missing.jsonl");
    symlinkSync(target,path);
    const before=gitStatus(repo);
    assert.throws(() => command(["import",folder],repo,home),/The event log points into the audited repo. The command cannot run./);
    assert.equal(existsSync(target),false);
    assert.equal(gitStatus(repo),before);
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T13 a linked state folder outside the repo works",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state"), outside=join(root,"outside");
    const previous=process.env.SLOPRES_PLAY_HOME;
    process.env.SLOPRES_PLAY_HOME=home;
    let path:string;
    try { path=statePath(repo); } finally {
      if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
      else process.env.SLOPRES_PLAY_HOME=previous;
    }
    mkdirSync(home); mkdirSync(outside);
    symlinkSync(outside,resolve(path,".."),"dir");
    const before=gitStatus(repo);
    assert.match(command(["import",folder],repo,home),/Imported run/);
    assert.match(command(["judge","1","confirm","--reason","reviewed"],repo,home),/saved/);
    assert.equal(existsSync(join(outside,"events.jsonl")),true);
    assert.equal(gitStatus(repo),before);
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("T14 a version change pays no points",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state");
    const file=join(folder,"run.json"), data=JSON.parse(readFileSync(file,"utf8"));
    data.toolVersion="0.6.0"; write(file,data);
    command(["import",folder],repo,home);
    assert.match(command(["status"],repo,home),/Points: 0/);
    data.toolVersion="0.7.0"; write(file,data);
    command(["import",folder],repo,home);
    const shown=command(["status"],repo,home);
    assert.match(shown,/Points: 0/);
    assert.match(shown,/The tool version changed/);
  } finally {rmSync(root,{recursive:true,force:true});}
});

test("51 numbers name the screens after a dispute",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state");
    command(["import",folder],repo,home);
    const path=join(home,readdirSync(home)[0]!,"events.jsonl");
    const intent=(key:string,label:string) => item({matchKey:key,class:"INTENT GAP",ruleId:"INTENT-FAIL",
      verdict:"FAIL",file:"intent.md",quote:label});
    const items=[intent("a","NFR-01"),intent("b","FR-IF-01"),intent("c","NFR-04"),
      ...Array.from({length:4},(_,n)=>item({matchKey:"s"+n,file:"m"+n+".js",quote:"join"+n}))];
    writeFileSync(path,JSON.stringify({...run(1,items),repoPath:repo})+"\n");
    const screens=["1","2","3"].map(n=>command(["show",n],repo,home));
    assert.match(screens[0]!,/NFR-01/); assert.match(screens[1]!,/FR-IF-01/);
    for(const [n,call] of [["1","dispute"],["2","confirm"],["3","defer"]])
      command(["judge",n!,call!,"--reason","reviewed"],repo,home);
    const events=readFileSync(path,"utf8").trim().split("\n").map(s=>JSON.parse(s) as Event);
    assert.deepEqual(events.filter(e=>e.type==="judged").map(e=>e.matchKey),["a","b","s0"]);
    for(const [n,label] of [["1","NFR-01"],["2","FR-IF-01"],["3","join0"]])
      assert.ok(command(["show",n!],repo,home).includes(label!));
  } finally {rmSync(root,{recursive:true,force:true});}
});

test("P1 disputes name findings and intent statements",() => {
  const a=item(), b=item({matchKey:"b",class:"INTENT GAP",ruleId:"INTENT-FAIL",intentKey:"k"});
  const first=compute([run(1,[a,b]),judge(2,"dispute",a)]);
  assert.match(status(first,false),/Disputed findings in total: 1\. Disputed intent statements: 0\./);
  const second=compute([run(1,[a,b]),judge(2,"dispute",a),judge(3,"dispute",b)]);
  assert.match(status(second,false),/Disputed findings in total: 2\. Disputed intent statements: 1\./);
  assert.equal(metrics(second).total,0);
  assert.match(card(a,"easy",1,second),/Disputed findings of this rule in the newest run: 1 of 1\./);
});

test("P2 resolved pairs exclude disputes and feed class counts",() => {
  const a=item(), b=item({matchKey:"b"}), q=item({matchKey:"q",class:"QUALITY"});
  const p=compute([run(1,[a,b,q]),judge(2,"dispute",b),empty(3)]);
  assert.deepEqual(p.pairResolved.map(id),[id(a),id(q)]);
  assert.equal(metrics(p).quality[0]!.resolved,1);
  assert.equal(p.health[0]!.resolved,1);
});

test("P3 Health names its class scope",() => {
  const q=item({class:"QUALITY"});
  const p=compute([run(1,[q]),empty(2)]);
  assert.equal(p.pairResolved.length,1);
  assert.match(status(p,false),/Spaghetti code and potential bugs only: 0 resolved, 0 new/);
});

test("P4 quality resolved requires confirmation",() => {
  const q=item({class:"QUALITY"});
  const a=compute([run(1,[q]),empty(2)]);
  const b=compute([run(1,[q]),judge(2,"confirm",q),empty(3)]);
  assert.equal(a.pairResolved.length,1);
  assert.equal(metrics(a).quality[2]!.resolved,0);
  assert.equal(metrics(b).quality[2]!.resolved,1);
});

test("P5 import and Health use ordinals without changing event sequences",() => {
  const root=temp(); try {
    const {repo,folder}=fixture(root), home=join(root,"state");
    assert.match(command(["import",folder],repo,home),/Imported run 1 \(folder run\)\./);
    command(["next"],repo,home);
    assert.match(command(["import",folder],repo,home),/Imported run 2 \(folder run\)\./);
    assert.match(command(["status"],repo,home),/Run 1 to 2\./);
    const events=readFileSync(join(home,readdirSync(home)[0]!,"events.jsonl"),"utf8").trim().split("\n").map(s=>JSON.parse(s) as Event);
    assert.equal(events.at(-1)!.seq,3);
    assert.equal(events.at(-1)!.type,"run-imported");
  } finally {rmSync(root,{recursive:true,force:true});}
});

// Each change to the served set requires a review of this list.
const allowedPairs: Array<[string, Mode, string]> = [
  [
    "SPG-CYCLE-IMPORT",
    "easy",
    "Circular dependency"
  ],
  [
    "SPG-CYCLE-IMPORT",
    "medium",
    "JavaScript modules"
  ],
  [
    "SPG-CYCLE-IMPORT",
    "hard",
    "Dependency inversion principle"
  ],
  [
    "SPG-CYCLE-CALL",
    "easy",
    "Circular dependency"
  ],
  [
    "SPG-CYCLE-CALL",
    "hard",
    "Dependency inversion principle"
  ],
  [
    "SPG-SHARED-STATE",
    "easy",
    "Global variable"
  ],
  [
    "SPG-SHARED-STATE",
    "medium",
    "Variable scope, closure"
  ],
  [
    "SPG-SHARED-STATE",
    "hard",
    "Reading 8: Mutability & Immutability"
  ],
  [
    "SPG-VERBOSE-LENGTH",
    "easy",
    "Long Method"
  ],
  [
    "SPG-VERBOSE-LENGTH",
    "medium",
    "Extract Method"
  ],
  [
    "SPG-VERBOSE-LENGTH",
    "hard",
    "Replace Nested Conditional with Guard Clauses"
  ],
  [
    "SPG-VERBOSE-BRANCHES",
    "easy",
    "Long Method"
  ],
  [
    "SPG-VERBOSE-BRANCHES",
    "medium",
    "Extract Method"
  ],
  [
    "SPG-VERBOSE-BRANCHES",
    "hard",
    "Replace Nested Conditional with Guard Clauses"
  ],
  [
    "SPG-VERBOSE-NESTING",
    "easy",
    "Long Method"
  ],
  [
    "SPG-VERBOSE-NESTING",
    "medium",
    "Extract Method"
  ],
  [
    "SPG-VERBOSE-NESTING",
    "hard",
    "Replace Nested Conditional with Guard Clauses"
  ],
  [
    "SPG-VERBOSE-DUPLICATE",
    "easy",
    "Duplicate Code"
  ],
  [
    "SPG-VERBOSE-DUPLICATE",
    "medium",
    "Reading 4: Code Review"
  ],
  [
    "SPG-VERBOSE-DUPLICATE",
    "hard",
    "Beck Design Rules"
  ],
  [
    "QUAL-DUPLICATES",
    "easy",
    "Duplicate Code"
  ],
  [
    "QUAL-DUPLICATES",
    "medium",
    "Reading 4: Code Review"
  ],
  [
    "QUAL-DUPLICATES",
    "hard",
    "Beck Design Rules"
  ],
  [
    "SPG-PARAMS",
    "easy",
    "Long Parameter List"
  ],
  [
    "SPG-PARAMS",
    "medium",
    "Introduce Parameter Object"
  ],
  [
    "SPG-PARAMS",
    "hard",
    "More on Functions"
  ],
  [
    "BUG-CALL-SIGNATURE-MISMATCH",
    "hard",
    "More on Functions"
  ],
  [
    "BUG-CALL-SIGNATURE-MISMATCH",
    "easy",
    "Functions"
  ],
  [
    "BUG-CALL-SIGNATURE-MISMATCH",
    "medium",
    "Functions"
  ],
  [
    "BUG-THROW-WITHOUT-HANDLER",
    "easy",
    "Error handling, \"try...catch\""
  ],
  [
    "BUG-THROW-WITHOUT-HANDLER",
    "medium",
    "Control flow and error handling"
  ],
  [
    "BUG-THROW-WITHOUT-HANDLER",
    "hard",
    "Errors"
  ],
  [
    "BUG-NULL-USE",
    "easy",
    "Null"
  ],
  [
    "BUG-NULL-USE",
    "medium",
    "Optional chaining '?.'"
  ],
  [
    "BUG-NULL-USE",
    "hard",
    "Narrowing"
  ],
  [
    "QUAL-DEAD-CODE",
    "easy",
    "Dead Code"
  ],
  [
    "QUAL-DEAD-CODE",
    "medium",
    "no-unused-vars"
  ],
  [
    "QUAL-DEAD-CODE",
    "hard",
    "Knip"
  ],
  [
    "QUAL-UNUSED-VARIABLE",
    "easy",
    "Dead Code"
  ],
  [
    "QUAL-UNUSED-VARIABLE",
    "medium",
    "no-unused-vars"
  ],
  [
    "QUAL-UNUSED-VARIABLE",
    "hard",
    "Knip"
  ],
  [
    "INTENT-FAIL",
    "easy",
    "Automated testing with Mocha"
  ],
  [
    "INTENT-FAIL",
    "medium",
    "Reading 6: Specifications"
  ],
  [
    "INTENT-FAIL",
    "hard",
    "6.005 Software Construction"
  ]
];

test("P7 served lessons match the pinned rule, mode and title list",() => {
  const actual = Object.values(conceptRules).flat().flatMap(rule =>
    (["easy","medium","hard"] as const).flatMap(mode =>
      servedResources(rule,mode).map(r => [rule,mode,r.title])));
  const sorted = (rows: unknown[]) => rows.map(row => JSON.stringify(row)).sort();
  assert.deepEqual(sorted(actual),sorted(allowedPairs));
  assert.deepEqual(servedResources("QUAL-HOTSPOT","easy"),[]);
  assert.deepEqual(servedResources("INTENT-INDETERMINATE","easy"),[]);
});

const ik = (value:string) => hash(JSON.stringify(["intent.md",value]));
const gap = (sid = "NFR-01") => item({class:"INTENT GAP",ruleId:"INTENT-FAIL",file:"intent.md",
  matchKey:"finding-"+sid,intentKey:ik(sid),verdict:"FAIL",message:"FAIL: "+sid+": old"});
const ir = (seq:number, rows:Array<[string,string,string]>, items:Item[] = []):Run => ({
  ...run(seq,items),intentFiles:["/subject/intent.md"],
  intentVerdicts:rows.map(([sid,text,verdict]) => ({key:ik(sid),sourceFile:"intent.md",id:sid,text,verdict}))
});
const beforeGap = () => ir(1,[["NFR-01","old","FAIL"]],[gap()]);
const stateOf = (a:Run,b:Run) => compare(a,b).states[0]!.state;
test("I1 fixed markdown intent resolves and pays once",() => {
  const a=beforeGap(), b=ir(3,[["NFR-01","old","PASS"]]);
  assert.equal(stateOf(a,b),"Resolved");
  const p=compute([a,judge(2,"confirm",a.items[0]!),b,{...b,seq:4}]);
  assert.equal(p.points,25); assert.equal(p.ledger.filter(l=>l.kind==="resolved").length,1);
  assert.equal(compute([a,judge(2,"confirm",a.items[0]!),b]).pairResolved.length,1);
});
test("I2 missing or unreadable intent stays unknown",() => {
  const a=beforeGap(), b=ir(2,[]);
  for(const r of [{...b,intentFiles:[]},{...b,collectors:[{name:"intent",status:"failed"}]}])
    assert.equal(stateOf(a,r),"Unknown");
});
test("I3 edits change and removals do not resolve",() => {
  const a=beforeGap();
  assert.equal(stateOf(a,ir(2,[["NFR-01","new","PASS"]])),"Changed");
  assert.ok(["Removed","Unknown"].includes(stateOf(a,ir(2,[]))));
  assert.equal(stateOf(a,ir(2,[["NFR-01","new","FAIL"]],[gap()])),"Changed");
});
test("I4 a new failing statement does not replace a fixed one",() => {
  const d=compare(beforeGap(),ir(2,[["NFR-01","old","PASS"],["NFR-02","other","FAIL"]],[gap("NFR-02")]));
  assert.equal(d.states[0]!.state,"Resolved"); assert.equal(d.added[0]!.intentKey,ik("NFR-02"));
});
test("I5 unchanged failing intent stays open",() => {
  assert.equal(stateOf(beforeGap(),ir(2,[["NFR-01","old","FAIL"]],[gap()])),"Open");
});
test("I6 saved text keys read fixes, edits and removals safely",() => {
  const old=gap(); old.intentKey=ik("old");
  const a={...beforeGap(),items:[old],intentVerdicts:[{key:ik("old"),verdict:"FAIL"}]};
  assert.equal(stateOf(a,ir(2,[["NFR-01","old","PASS"]])),"Resolved");
  assert.equal(stateOf(a,ir(2,[["NFR-01","new","PASS"]])),"Changed");
  assert.ok(["Removed","Unknown"].includes(stateOf(a,ir(2,[]))));
  assert.equal(stateOf(a,{...ir(2,[["NFR-01","old","PASS"]]),toolVersion:"2"}),"Unknown");
});
test("I7 unlabelled text survives renumbering and a written ID",() => {
  const old=gap("INT-002"), a=ir(1,[["INT-002","old","FAIL"]],[old]);
  for(const sid of ["INT-001","NFR-01"]) {
    assert.equal(stateOf(a,ir(2,[[sid,"old","PASS"]])),"Resolved");
    assert.equal(stateOf(a,ir(2,[[sid,"old","FAIL"]],[gap(sid)])),"Open");
  }
});

test("T53.1 slide does not move a judgment or resolve the survivor", () => {
  const a=item({context:"a"}), b=item({ordinal:2,context:"b"}), survivor=item({context:"c"});
  const p=compute([run(1,[a,b]),judge(2,"confirm",b),run(3,[survivor])]);
  assert.equal(p.calls.size,0); assert.equal(p.points,1);
  assert.ok(p.delta!.states.every(s=>s.state==="Unknown")); assert.equal(p.pairResolved.length,0);
});
test("T53.2 separate removal keeps the survivor judgment", () => {
  const a=item({context:"a"}), b=item({ordinal:2,context:"b"}), survivor=item({context:"b"});
  const p=compute([run(1,[a,b]),judge(2,"confirm",b),run(3,[survivor])]);
  assert.equal(p.calls.get(id(survivor)),"confirm");
  assert.deepEqual(p.delta!.states.map(s=>s.state),["Unknown","Open"]);
});
test("T53.3 changed context reads Unknown", () => {
  const a=item({context:"a"}), b=item({ordinal:2,context:"b"});
  const d=compare(run(1,[a,b]),run(2,[item({context:"c"}),b]));
  assert.deepEqual(d.states.map(s=>s.state),["Unknown","Open"]); assert.equal(d.comparable,false);
});
test("T53.4 old shared state drops judgments when count changes", () => {
  const a=item(), b=item({ordinal:2});
  const p=compute([run(1,[a,b]),judge(2,"confirm",a),run(3,[a])]);
  assert.equal(p.calls.size,0); assert.equal(p.points,1);
  assert.ok(p.delta!.states.every(s=>s.state==="Unknown"));
});

test("D2 simultaneous writers leave a valid log",async()=>{
  const root=temp(), previous=process.env.SLOPRES_PLAY_HOME;
  try {
    const {repo}=fixture(root), home=join(root,"state");
    const script = `
      import { main } from ${JSON.stringify(new URL("./cli.js",import.meta.url).href)};
      for (let n=0;n<20;n++) {
        for (;;) {
          try { main(["mode","easy"]); break; }
          catch (e) {
            if (!String(e).includes("using the play log now")) throw e;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,2);
          }
        }
      }`;
    const writer = () => new Promise<void>((resolve,reject)=>{
      const child=spawn(process.execPath,["--input-type=module","-e",script],{
        env:{...process.env,SLOPRES_PLAY_HOME:home,SLOPRES_PLAY_REPO:repo},stdio:["ignore","ignore","pipe"]});
      let error="";
      child.stderr.on("data",chunk=>{error+=String(chunk);});
      child.on("error",reject);
      child.on("close",code=>code===0 ? resolve() : reject(new Error(error)));
    });
    await Promise.all([writer(),writer()]);
    process.env.SLOPRES_PLAY_HOME=home;
    assert.equal(readEvents(statePath(repo)).length,40);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
    else process.env.SLOPRES_PLAY_HOME=previous;
    rmSync(root,{recursive:true,force:true});
  }
});

test("D2 left-over lock refuses in CLI and dashboard",()=>{
  const root=temp(), previous=process.env.SLOPRES_PLAY_HOME, oldRepo=process.env.SLOPRES_PLAY_REPO;
  try {
    const {repo}=fixture(root);
    process.env.SLOPRES_PLAY_HOME=join(root,"state"); process.env.SLOPRES_PLAY_REPO=repo;
    const path=statePath(repo), lock=join(resolve(path,".."),"events.lock");
    mkdirSync(resolve(path,".."),{recursive:true});
    const record=JSON.stringify({surface:"CLI",pid:123,time:"old"});
    writeFileSync(lock,record);
    const message=`The CLI is using the play log now. Nothing was saved. Try again. If no slopres program runs, delete this file: ${lock}.`;
    assert.throws(()=>main(["mode","hard"]),{message});
    const result=handleRequest({method:"POST",path:"/t/mode",host:"127.0.0.1:1234",origin:"http://127.0.0.1:1234",body:"run=0&mode=hard"},{repo,port:1234,token:"t"});
    assert.equal(result.body,message+"\n");
    assert.equal(existsSync(path),false); assert.equal(readFileSync(lock,"utf8"),record);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME; else process.env.SLOPRES_PLAY_HOME=previous;
    if (oldRepo === undefined) delete process.env.SLOPRES_PLAY_REPO; else process.env.SLOPRES_PLAY_REPO=oldRepo;
    rmSync(root,{recursive:true,force:true});
  }
});

test("D2 reads do not append and a judgment appends once",()=>{
  const root=temp(), previous=process.env.SLOPRES_PLAY_HOME;
  try {
    const {repo,folder}=fixture(root);
    process.env.SLOPRES_PLAY_HOME=join(root,"state");
    main(["import",folder],{repo});
    const path=statePath(repo), events=readEvents(path), p=compute(events);
    const key=id(orderedItems(p,events)[0]!);
    const config={repo,port:1234,token:"t"};
    for (const route of ["item","status","show"]) {
      const result=handleRequest({method:"GET",path:"/t/"+route+"?number=1",host:"127.0.0.1:1234"},config);
      assert.equal(result.status,200);
    }
    assert.deepEqual(readEvents(path),events);
    const result=handleRequest({method:"POST",path:"/t/show",host:"127.0.0.1:1234",origin:"http://127.0.0.1:1234",
      body:new URLSearchParams({run:String(p.run!.seq),key,number:"1",call:"confirm",reason:"reviewed carefully"}).toString()},config);
    assert.equal(result.status,200);
    const after=readEvents(path);
    assert.equal(after.length,events.length+1);
    assert.equal(after.at(-1)!.type,"judged");
    assert.equal((after.at(-1) as Extract<Event,{type:"judged"}>).reason,"reviewed carefully");
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME; else process.env.SLOPRES_PLAY_HOME=previous;
    rmSync(root,{recursive:true,force:true});
  }
});

test("D2 stale browser judgment writes nothing",()=>{
  const root=temp(), previous=process.env.SLOPRES_PLAY_HOME;
  try {
    const {repo,folder}=fixture(root);
    process.env.SLOPRES_PLAY_HOME=join(root,"state");
    main(["import",folder],{repo});
    const path=statePath(repo), events=readEvents(path), key=id(orderedItems(compute(events),events)[0]!);
    main(["import",folder],{repo});
    const before=readEvents(path);
    const result=handleRequest({method:"POST",path:"/t/show",host:"127.0.0.1:1234",origin:"http://127.0.0.1:1234",
      body:new URLSearchParams({run:"1",key,number:"1",call:"confirm",reason:"reviewed"}).toString()},{repo,port:1234,token:"t"});
    assert.equal(result.status,409);
    assert.match(result.body,/A new run was imported after this page opened/);
    assert.deepEqual(readEvents(path),before);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME; else process.env.SLOPRES_PLAY_HOME=previous;
    rmSync(root,{recursive:true,force:true});
  }
});

test("T-a imported evidence records the bounded PASS count", () => {
  const root=temp(); try {
    const {folder}=fixture(root);
    write(join(folder,"gap-table.json"),{statements:[
      {sourceFile:"SRS.md",id:"A",verdict:"PASS",evidence:"Bounded search. Searched: files."},
      {sourceFile:"SRS.md",id:"B",verdict:"PASS",evidence:"A direct check."},
      {sourceFile:"SRS.md",id:"C",verdict:"FAIL",evidence:"Bounded search."}
    ]});
    const r=readRun(folder,1);
    assert.deepEqual(r.intentVerdicts.map(v=>v.bounded),[true,false,true]);
    const lines=status(compute([r]),false).split("\n");
    assert.equal(lines[2],"1 of the 2 statements with PASS hold inside a stated bound only.");
  } finally {rmSync(root,{recursive:true,force:true});}
});

test("T-b old imports do not report a bounded count", () => {
  const r={...run(1),intentVerdicts:[{key:"a",verdict:"PASS"}]};
  assert.equal(status(compute([r]),false).split("\n")[2],
    "The tool does not know how many PASS statements have a stated bound. Import a new run to see this number.");
});

test("T-c decided share excludes defers and hotspots", () => {
  const a=item(), b=item({matchKey:"b"}), c=item({matchKey:"c"});
  const h=item({matchKey:"h",ruleId:"QUAL-HOTSPOT"});
  const p=compute([run(1,[a,b,c,h]),judge(2,"confirm",a),judge(3,"dispute",b),judge(4,"defer",c)]);
  assert.equal(status(p,false).split("\n")[3],"You have decided 2 of 3 items that the tool decided.");
});

test("T-d no engine-decided non-hotspot items", () => {
  const p=compute([run(1,[item({ruleId:"QUAL-HOTSPOT"}),item({matchKey:"u",verdict:"INDETERMINATE"})])]);
  assert.equal(status(p,false).split("\n")[3],"The tool decided no item in this run.");
});

test("E4 T-a card shows the latest call and reason", () => {
  const i = item();
  const p = compute([run(1),judge(2,"dispute"),judge(3,"confirm")]);
  assert.ok(card(i,"easy",1,p).endsWith("Your call: Confirm.\nYour reason: test"));
});

test("E4 T-b card shows a call without a reason and preserves an unjudged card", () => {
  const i = item({ruleId:"UNKNOWN"});
  const judgment = {...judge(2,"dispute",i),reason:""} as Event;
  const plain = card(i,"easy",1,compute([run(1,[i])]));
  assert.equal(plain,[
    "Your source line (a.ts):"," > ".trimStart() + "function f() {",
    "Item 1 · UNKNOWN","Location: a.ts","The tool could not map this rule.",
    "The tool measured this. In the last check, 10 of 10 items like this were correct.",
    "This is the pattern the tool saw. Your code can have a good reason for it.",
    "Check the evidence with your agent.","What did this check measure?",
    "Pseudocode: NOT RESOLVED.","Disputed findings of this rule in the newest run: 0 of 1."
  ].join("\n"));
  assert.equal(card(i,"easy",1,compute([run(1,[i]),judgment])),plain.replace("0 of 1.","1 of 1.") + "\nYour call: Dispute.");
});

test("E4 T-d CLI show carries the saved call and reason", () => {
  const root = temp();
  try {
    const {repo,folder} = fixture(root), home = join(root,"state");
    command(["import",folder],repo,home);
    command(["judge","1","confirm","--reason","Checked carefully"],repo,home);
    assert.ok(command(["show","1"],repo,home).endsWith("Your call: Confirm.\nYour reason: Checked carefully\n"));
  } finally { rmSync(root,{recursive:true,force:true}); }
});

test("R10 R11 R13 clear and first proof require a confirmed comparable resolution",() => {
  const events:Event[] = [run(1),judge(2,"confirm"),empty(3)];
  const p=compute(events);
  assert.deepEqual([...p.cleared], [["Clear function inputs",{eventSeq:3,runSeq:3}]]);
  assert.equal(p.firstProof?.eventSeq,3);
  assert.deepEqual(p.ledger.filter(l=>l.kind==="concept").map(l=>[l.points,l.ruleRef]),[[20,"R10"]]);
  assert.deepEqual(compute(events).ledger,p.ledger);
  const third=compute([...events,empty(4)]);
  assert.deepEqual(third.ledger,p.ledger);
  assert.equal(compute([run(1),empty(2)]).cleared.size,0);
  assert.equal(compute([run(1),empty(2)]).firstProof,undefined);
});
test("R10 waits for disputes and blocks confirmed, deferred and unjudged items",() => {
  const other=item({matchKey:"b",file:"b.ts",scope:"g",quote:"function g() {",message:"g has many inputs."});
  for (const call of [undefined,"confirm","defer"] as const) {
    const events:Event[]=[run(1,[item(),other]),judge(2,"confirm"),run(3,[other])];
    if (call) events.push({type:"judged",seq:4,decidedAt:"now",matchKey:"b",ordinal:1,runSeq:3,call,reason:"test",actTool:null});
    assert.equal(compute(events).cleared.size,0);
    events.push({type:"judged",seq:5,decidedAt:"now",matchKey:"b",ordinal:1,runSeq:3,call:"dispute",reason:"test",actTool:null});
    assert.equal(compute(events).cleared.get("Clear function inputs")?.eventSeq,5);
  }
});
test("R11 a new item is shown without another clear payment",() => {
  const events:Event[]=[run(1),judge(2,"confirm"),empty(3),run(4,[item({matchKey:"new"})])];
  const p=compute(events);
  assert.equal(p.ledger.filter(l=>l.kind==="concept").length,1);
  assert.match(status(p,false),/The newest run has 1 open item/);
});
test("R13 no achievement comes from a version change",() => {
  const p=compute([run(1),judge(2,"confirm"),{...empty(3),toolVersion:"2"}]);
  assert.equal(p.cleared.size,0); assert.equal(p.firstProof,undefined);
});
test("Clearing text and dashboard status use the same lines",() => {
  const root=temp(), previous=process.env.SLOPRES_PLAY_HOME;
  try {
    const {repo,folder}=fixture(root);
    process.env.SLOPRES_PLAY_HOME=join(root,"state");
    main(["import",folder],{repo});
    main(["judge","1","confirm","--reason","test"],{repo});
    const file=join(folder,"findings.sarif");
    write(file,{runs:[{results:[]}]});
    const imported=main(["import",folder],{repo});
    assert.match(imported,/First proof:/);
    assert.match(imported,/Concept cleared:/);
    const cli=main(["status"],{repo});
    const page=handleRequest({method:"GET",path:"/t/status",host:"127.0.0.1:1234"},{repo,port:1234,token:"t"});
    assert.equal(page.status,200);
    for (const line of cli.split("\n").filter(l=>l.startsWith("Concept") || l.startsWith("First proof"))) {
      assert.ok(page.body.includes(line),line);
      assert.doesNotMatch(line,/clean|passed/i);
      if (!line.includes("does not prove the code is safe")) assert.doesNotMatch(line,/safe/i);
    }
    assert.doesNotMatch(main(["import",folder],{repo}),/First proof:|Concept cleared:/);
  } finally {
    if (previous===undefined) delete process.env.SLOPRES_PLAY_HOME; else process.env.SLOPRES_PLAY_HOME=previous;
    rmSync(root,{recursive:true,force:true});
  }
});

test("Replay and import use the same concept rules",() => assert.deepEqual(replayConceptRules,conceptRules));

test("Licence version gap has no resolution or clear",() => {
  const before = {...run(1), toolVersion:"0.25.0"};
  const after = {...empty(3), toolVersion:"0.26.0"};
  const p = compute([before,judge(2,"confirm"),after]);
  assert.equal(compare(before,after).reason,"The tool version changed.");
  assert.equal(p.health.length,1);
  assert.equal(p.health[0]?.reason,"The tool version changed.");
  assert.ok(p.delta?.states.every(s => s.state !== "Resolved"));
  assert.equal(p.ledger.filter(l => l.kind === "resolved" || l.kind === "concept").length,0);
  assert.equal(p.firstProof,undefined);
  assert.equal(p.cleared.size,0);
  const next = compute([before,judge(2,"confirm"),after,{...empty(4),toolVersion:"0.26.0"}]);
  assert.equal(next.health[1]?.comparable,true);
});
