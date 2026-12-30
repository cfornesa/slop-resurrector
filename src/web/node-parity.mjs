import { readdir, readFile, mkdir, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import Database from "better-sqlite3";
import { runAudit as branch } from "../../dist/cli.js";
import { runAudit as pin } from "../../runs/installed/node_modules/slop-resurrector/dist/cli.js";
const repo=resolve("../slop-resurrector-line3-stage3-inputs/slop-resurrector");
async function walk(dir,prefix="") {
  const names=[];
  for(const e of await readdir(dir,{withFileTypes:true})) {
    const name=prefix+e.name;
    if(e.isDirectory()) names.push(...await walk(join(dir,e.name),name+"/"));
    else if(e.isFile()) names.push(name);
  }
  return names;
}
function normalize(value,out) {
  if(typeof value==="string") return value.replaceAll(out,"/slopres-run/current");
  if(Array.isArray(value)) return value.map(v=>normalize(v,out));
  if(value && typeof value==="object") return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,
    k==="toolVersion"?"VERSION":k==="runDate"?"DATE":normalize(v,out)]));
  return value;
}
function graph(path) {
  const db=new Database(path,{readonly:true});
  try {
    return Object.fromEntries(db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(({name})=>{
      const rows=db.prepare('SELECT * FROM "'+name.replaceAll('"','""')+'" ORDER BY rowid').all();
      return [name,rows.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,k==="tool_version"?"VERSION":k==="started_at"?"DATE":v])))];
    }));
  } finally { db.close(); }
}
for(const sample of [false,true]) {
  const base=resolve("runs/node-parity",sample?"sample":"plain");
  const a=join(base,"pin"), b=join(base,"branch");
  await rm(base,{recursive:true,force:true});await mkdir(base,{recursive:true});
  const options={repo,intent:sample?["samples/first-run-intent.md"]:[],ownCode:"no"};
  await pin({...options,out:a});await branch({...options,out:b});
  const filesA=await walk(a),filesB=await walk(b),diff=[];
  for(const file of new Set([...filesA,...filesB])) {
    if(!filesA.includes(file)||!filesB.includes(file)) {diff.push(file+": missing");continue;}
    if(file==="graph.db") {
      if(!isDeepStrictEqual(graph(join(a,file)),graph(join(b,file)))) diff.push(file);
      continue;
    }
    const x=await readFile(join(a,file),"utf8"),y=await readFile(join(b,file),"utf8");
    if(file.endsWith(".json")||file.endsWith(".sarif")) {
      if(!isDeepStrictEqual(normalize(JSON.parse(x),a),normalize(JSON.parse(y),b))) diff.push(file);
    } else if(x.replaceAll(a,"/slopres-run/current")!==y.replaceAll(b,"/slopres-run/current")) diff.push(file);
  }
  console.log(JSON.stringify({sample,files:filesA.length,differences:diff}));
}
