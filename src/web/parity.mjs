import { createServer } from "node:http";
import { readFile, readdir, mkdir, writeFile, rm, copyFile } from "node:fs/promises";
import { resolve, join, basename, extname } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { runAudit } from "../../dist/cli.js";
process.env.PLAYWRIGHT_BROWSERS_PATH=resolve("runs/pw-browsers");
const { chromium, firefox, webkit }=await import("playwright");
const root=resolve("dist/web");
const server=createServer(async (req,res)=>{
  const name=new URL(req.url,"http://localhost").pathname;
  if(!["/","/start.js"].includes(name)) { res.writeHead(404).end(); return; }
  try {
    res.setHeader("Content-Type",name==="/"?"text/html":"text/javascript");
    res.end(await readFile(join(root,name==="/"?"index.html":"start.js")));
  } catch { res.writeHead(500).end(); }
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const address="http://127.0.0.1:"+server.address().port+"/";
const engines={chrome:()=>chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true}),
  firefox:()=>firefox.launch({headless:true}),webkit:()=>webkit.launch({headless:true})};
const records=["symbols.json","relations.json","pseudocode.json","intent.json","gap-table.json","findings.sarif","suggestions.json","licence.json","licence-summary.md","run.json","report.html"];
async function walk(dir,prefix="") {
  const result=[];
  for(const e of await readdir(dir,{withFileTypes:true})) {
    const name=prefix+e.name;
    if(e.isDirectory()) result.push(...await walk(join(dir,e.name),name+"/"));
    else if(e.isFile()) result.push(name);
  }
  return result;
}
function normalize(text,rootPath,outPath,browser=false) {
  text=text.replaceAll(outPath,"/slopres-run/current").replaceAll(rootPath,"/slopres/"+basename(rootPath));
  if(browser) {
    for(const name of ["jscpd","opengrep","scip-typescript"])
      text=text.replaceAll(name+" does not run in the browser.",name+" is not installed.");
    text=text.replaceAll("<p>The browser version writes no graph database. The browser version runs no MCP server.</p>","");
    text=text.replaceAll("This browser version cannot run jscpd. The command line tool can.","Install or configure jscpd, then rerun this audit.");
    text=text.replaceAll("For the longer report, Read the licence summary in this run. --repo &lt;path&gt;",
      "For the longer report, type: slopres licence --repo &lt;path&gt;");
    for(const [web,node] of [["Answer Yes if you wrote this code.","add --own-code yes"],["Read the licence summary in this run.","For the longer report, type: slopres licence --repo <path>"],["Run the tool again.","run this command again"],["Run it again.","rerun this audit"]])
      text=text.replaceAll(web,node);
    if(text.trimStart().startsWith("{")) {
      const obj=JSON.parse(text);
      if(obj.host==="browser") { delete obj.host;delete obj.notRun;return JSON.stringify(obj); }
    }
  }
  return text;
}
function compare(name,a,b) {
  if(name.endsWith(".json") || name.endsWith(".sarif")) {
    try { return isDeepStrictEqual(JSON.parse(a),JSON.parse(b)); } catch { return false; }
  }
  return a===b;
}
async function gaps(dir,prefix="") {
  const empty=[],links=[];
  const entries=await readdir(dir,{withFileTypes:true});
  if(!entries.length && prefix) empty.push(prefix.slice(0,-1));
  for(const e of entries) {
    const name=prefix+e.name;
    if(e.isSymbolicLink()) links.push(name);
    else if(e.isDirectory()) {
      const child=await gaps(join(dir,e.name),name+"/");
      empty.push(...child.empty);links.push(...child.links);
    }
  }
  return {empty,links};
}
async function trace(repo,out,label,files,differences) {
  const gap=await gaps(repo);
  if(!gap.empty.length && !gap.links.length) return null;
  const visible=resolve("runs/parity/visible",label), result=resolve("runs/parity/visible-node",label);
  await rm(visible,{recursive:true,force:true});await rm(result,{recursive:true,force:true});
  await mkdir(visible,{recursive:true});await mkdir(result,{recursive:true});
  for(const path of files) {
    const target=join(visible,path);
    await mkdir(resolve(target,".."),{recursive:true});await copyFile(join(repo,path),target);
  }
  await runAudit({repo:visible,out:result,intent:label==="slop-resurrector"?["SRS.md"]:label==="html"?["intent.md"]:[],ownCode:"no"});
  const changed=[];
  for(const name of new Set([...records,...(await walk(out)).filter(n=>n.startsWith("prompts/"))])) {
    let a,b;
    try {a=await readFile(join(out,name),"utf8");b=await readFile(join(result,name),"utf8");} catch {continue;}
    if(!compare(name,normalize(a,repo,out),normalize(b,visible,result))) changed.push(name);
  }
  return {gap,visible,result,changed};
}
const browsers=new Map();
try {
for(const input of process.argv.slice(2)) {
  const repo=resolve(input), label=basename(repo), out=resolve("runs/parity/node",label);
  await rm(out,{recursive:true,force:true});
  await mkdir(out,{recursive:true});
  await runAudit({repo,out,intent:label==="slop-resurrector"?["SRS.md"]:label==="html"?["intent.md"]:[],ownCode:"no"});
  const nodeFiles=[...records,...(await walk(out)).filter(n=>n.startsWith("prompts/"))];
  for(const [engine,launch] of Object.entries(engines)) {
    if(process.env.SLOPRES_ENGINE && engine!==process.env.SLOPRES_ENGINE) continue;
    for(let attempt=0;attempt<2;attempt++) {
    const browser=browsers.get(engine)??await launch();
    browsers.set(engine,browser);
    const page=await browser.newPage({locale:process.env.SLOPRES_LOCALE??"en-US"});
    try {
      const unexpected=[];
      let loaded=false;
      page.context().on("request",r=>{
        if(!r.url().startsWith("blob:") && (loaded || r.url()!==address && r.url()!==address+"start.js")) unexpected.push(r.url());
      });
      await page.addInitScript(()=>{
        const Original=window.Worker;
        window.Worker=class extends Original {
          constructor(...args){super(...args);this.addEventListener("message",e=>{
            if(e.data.type==="result" || e.data.type==="error") window.__slopresResult=e.data;
          });}
        };
      });
      await page.goto(address); loaded=true;
      await page.locator("#folder").waitFor({state:"visible"});
      await page.waitForFunction(()=>!document.querySelector("#folder").disabled,{},{timeout:60000});
      if(engine==="webkit") {
        // WebKit's directory upload drops hidden paths in the test driver.
        // Supply the same regular files and their relative paths explicitly.
        const names=await walk(repo);
        for(let i=0;i<names.length;i+=100) {
          const batch=await Promise.all(names.slice(i,i+100).map(async name=>({name:label+"/"+name,bytes:(await readFile(join(repo,name))).toString("base64")})));
          await page.evaluate(batch=>{
            const input=document.querySelector("#folder"), transfer=new DataTransfer();
            Object.defineProperty(File.prototype,"webkitRelativePath",{configurable:true,get(){return this.name;}});
            for(const file of input.files) transfer.items.add(file);
            for(const item of batch) {
              const bytes=Uint8Array.from(atob(item.bytes),c=>c.charCodeAt(0));
              const file=new File([bytes],item.name);
              transfer.items.add(file);
            }
            input.files=transfer.files;
          },batch);
        }
        const picked=await page.locator("#folder").evaluate(e=>Array.from(e.files).map(f=>f.webkitRelativePath));
        if(picked.length!==names.length || picked.some(p=>!p.startsWith(label+"/")))
          throw new Error("The test folder paths were not loaded: "+label);
        await page.locator("#folder").dispatchEvent("change");
      } else await page.locator("#folder").setInputFiles(repo);
      if(label==="slop-resurrector") await page.locator('input[name="intent"][value="SRS.md"]').check();
      if(label==="html") await page.locator('input[name="intent"][value="intent.md"]').check();
      await page.locator("#own").selectOption("no");
      const pickedPaths=await page.locator("#folder").evaluate(e=>Array.from(e.files).map(f=>f.webkitRelativePath.split("/").slice(1).join("/")));
      const clickStart=performance.now();
      await page.locator("#run").click();
      await page.waitForFunction(()=>!!window.__slopresResult,{},{timeout:300000});
      const wallMs=performance.now()-clickStart;
      const data=await page.evaluate(()=>{
        const r=window.__slopresResult;
        if(r.type==="error") return r;
        const decoder=new TextDecoder();
        return {type:r.type,elapsed:r.elapsed,files:Object.fromEntries(Object.entries(r.files).map(([k,v])=>[k,decoder.decode(v)]))};
      });
      if(data.type==="error") throw new Error(data.message);
      const dest=resolve("runs/parity",engine,label);
      await rm(dest,{recursive:true,force:true});
      await mkdir(dest,{recursive:true});
      for(const [name,text] of Object.entries(data.files)) {
        const target=join(dest,name);
        await mkdir(resolve(target,".."),{recursive:true}); await writeFile(target,text);
      }
      const differences=[];
      for(const name of new Set([...nodeFiles,...Object.keys(data.files)])) {
        let a;
        try { a=await readFile(join(out,name),"utf8"); } catch { differences.push(name+": missing on Node");continue; }
        const b=data.files[name];
        if(b===undefined) {differences.push(name+": missing in browser");continue;}
        if(!compare(name,normalize(a,repo,out),normalize(b,repo,out,true))) differences.push(name);
      }
      const nodeLicence=JSON.parse(await readFile(join(out,"licence.json"),"utf8"));
      const browserLicence=JSON.parse(data.files["licence.json"]);
      const rank={"Allowed":0,"Allowed with conditions":1,"Unclear":2,"Not allowed":3};
      const better=[];
      if(rank[browserLicence.answer]<rank[nodeLicence.answer]) better.push("total");
      for(const part of browserLicence.parts) {
        const ref=nodeLicence.parts.find(p=>p.partialFingerprints["licencePart/v1"]===part.partialFingerprints["licencePart/v1"]);
        if(ref && rank[part.answer]<rank[ref.answer]) better.push(part.name);
      }
      let a7=null,links=null,untraced=[...differences];
      if(differences.length) {
        const t=await trace(repo,out,label,pickedPaths,differences);
        if(t) {
          const mismatch=[];
          for(const name of new Set([...nodeFiles,...Object.keys(data.files)])) {
            let a;
            try {a=await readFile(join(t.result,name),"utf8");} catch {mismatch.push(name);continue;}
            if(data.files[name]===undefined || !compare(name,normalize(a,t.visible,t.result),normalize(data.files[name],repo,out,true))) mismatch.push(name);
          }
          const permitted=t.changed.every(n=>["licence.json","licence-summary.md","run.json","report.html"].includes(n));
          if(!mismatch.length && t.gap.links.length) {
            links={paths:t.gap.links,empty:t.gap.empty,differences,visibleDifferences:t.changed};untraced=[];
          } else if(!mismatch.length && t.gap.empty.length && permitted) {
            a7={folders:t.gap.empty,differences,visibleDifferences:t.changed,
              licence:[nodeLicence.answer,browserLicence.answer]};untraced=[];
          }
        }
      }
      console.log(JSON.stringify({input:repo,engine,elapsedMs:data.elapsed,wallMs,unexpected,differences,better,a7,links,untraced}));
      if(untraced.length || unexpected.length || better.length)
        throw new Error("Parity stopped at "+label+" on "+engine+".");
    } catch(error) {
      if(attempt===0 && /Target page, context or browser has been closed|Target closed/i.test(String(error))) {
        console.error("Retrying closed page:",repo,engine);
        if(!browser.isConnected()) browsers.delete(engine);
        continue;
      }
      throw error;
    } finally { await page.close().catch(()=>{}); }
    break;
    }
  }
}
} finally { await Promise.all([...browsers.values()].map(b=>b.close())); server.close(); }
