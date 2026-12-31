import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const bundle = process.env.INTENT_WEB_DIR ?? "dist/web";
const label = process.env.INTENT_SHOT_LABEL;
const assets = Object.fromEntries(await Promise.all(["index.html","start.js","style.css"].map(async n => [n,await readFile(bundle+"/"+n)])));
const tree = [], blobs = new Map();
const listing = spawnSync("git",["ls-tree","-r","-l","-z","a9837cc8abd807084f338a951cb65e0114b11fa7"],{maxBuffer:50*1024*1024});
if (listing.status !== 0) throw new Error("The snapshot tree could not be read.");
for (const line of listing.stdout.toString().split("\0").filter(Boolean)) {
  const m=line.match(/^(\d+) (\w+) ([a-f0-9]+)\s+(\d+|-)\t([\s\S]+)$/);
  if (!m || m[2]!=="blob") continue;
  const bytes=await readFile("runs/gate0-subject/"+m[5]);
  const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  tree.push({path:m[5],mode:m[1],type:"blob",sha,size:bytes.length}); blobs.set(sha,bytes);
}
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
const ctx=await browser.newContext({viewport:{width:1280,height:800}});
const page=await ctx.newPage();
page.setDefaultTimeout(60000);
const origin="http://127.0.0.1:41746";
await ctx.route("**/*",async route=>{
  const u=new URL(route.request().url());
  if(u.origin===origin) {
    const file=u.pathname==="/"?"index.html":u.pathname.slice(1);
    return assets[file]?route.fulfill({body:assets[file],contentType:file.endsWith(".html")?"text/html":file.endsWith(".js")?"text/javascript":"text/css"}):route.abort();
  }
  if(u.hostname!=="api.github.com") return route.abort();
  const headers={"access-control-allow-origin":"*","access-control-expose-headers":"x-ratelimit-remaining,x-ratelimit-reset","x-ratelimit-remaining":"5000","x-ratelimit-reset":"1900000000"};
  const json=obj=>route.fulfill({json:obj,headers});
  if(u.pathname.includes("/git/blobs/")) {
    const body=blobs.get(u.pathname.split("/").at(-1)); return body?route.fulfill({body,headers}):route.abort();
  }
  if(u.pathname.includes("/git/trees/")) return json({tree,truncated:false});
  if(u.pathname.includes("/commits/")) return json({sha:"a9837cc8abd807084f338a951cb65e0114b11fa7",commit:{committer:{date:"2026-12-31T08:00:00Z"}}});
  if(u.pathname.endsWith("/branches")) return json([{name:"main"}]);
  if(u.pathname==="/user/repos") return json([{full_name:"cfornesa/slop-resurrector",private:false}]);
  return json({id:42,full_name:"cfornesa/slop-resurrector",name:"slop-resurrector",default_branch:"main"});
});
async function history() {
  return page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("slop-resurrector",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    const rows=await new Promise((resolve,reject)=>{const r=db.transaction("history").objectStore("history").get("github:42");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    db.close();return rows;
  });
}
const checks=[];
async function check(name,fn) {
  try {await fn();checks.push({name,result:"PASS"});}
  catch(error) {checks.push({name,result:"FAIL",error:String(error)});}
}
try {
  await page.goto(origin);
  await page.waitForFunction(()=>!document.querySelector("#token").disabled);
  await page.locator("#token").fill("intent-shot-placeholder");
  await page.locator("#grant").click();
  await page.locator("#repos").selectOption("cfornesa/slop-resurrector");
  await page.locator("#load").click();
  await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
  await page.locator("#own").selectOption("yes");
  await page.locator("#run").click();
  await page.locator("#report-screen").waitFor();
  const row=(await history()).at(-1);
  const ids=row.run.intentVerdicts.filter(v=>v.id&&!/^INT-\d+$/.test(v.id));
  const pass=ids.filter(v=>v.verdict==="PASS").length, fail=ids.filter(v=>v.verdict==="FAIL").length;
  console.log(JSON.stringify({statements:row.run.intentVerdicts.length,pass,fail,notDecided:ids.length-pass-fail,noId:row.run.intentVerdicts.length-ids.length,banner:await page.locator("#intent-reason").isVisible(),reasons:row.run.intentVerdicts.filter(v=>v.verdict==="INDETERMINATE"&&!/^INT-\d+$/.test(v.id)).reduce((a,v)=>(a[v.id]=(a[v.id]??0)+1,a),{})}));
  if(label) {
    const section=page.locator('.worklist-section[data-class="INTENT GAP"]');
    await section.evaluate(e=>window.scrollTo(0,e.getBoundingClientRect().top+window.scrollY-80));
    await mkdir("docs/s6-redesign-shots",{recursive:true});
    await page.screenshot({path:"docs/s6-redesign-shots/intent-fixes-1280-"+label+".png"});
  } else {
    await check("F6 decided count includes PASS and FAIL",async()=>{
      const n=Number(await page.locator('[data-field="intent-fail-decided"]').getAttribute("data-value"));
      assert.equal(n,pass+fail);
    });
    await check("F10 banner does not stand when the repo has checked IDs",async()=>{
      assert.ok(pass+fail>0);assert.equal(await page.locator("#intent-reason").isVisible(),false);
    });
    await check("F11 opening and prompting a decided bug records once per kind",async()=>{
      const items=row.run.items;
      const index=items.findIndex(i=>i.class==="POTENTIAL BUG"&&i.verdict==="POTENTIAL"&&items.find(x=>x.ruleId===i.ruleId)?.verdict==="INDETERMINATE");
      assert.ok(index>=0,"A mixed bug rule is required.");
      await page.locator('details.worklist-class[data-class="POTENTIAL BUG"] > summary').click();
      const target=page.locator('.worklist-item-btn[data-item-number="'+(index+1)+'"]');
      const more=page.locator('.worklist-section[data-class="POTENTIAL BUG"] .worklist-more');
      while (!await target.count() && await more.count()) await more.click();
      await target.click();
      await page.waitForTimeout(500);
      await page.locator("#prompt").click();await page.locator("#make").click();
      await page.waitForTimeout(500);
      const actions=(await history()).at(-1).actions??[];
      const rule=items[index].ruleId;
      assert.equal(actions.filter(a=>a.ruleId===rule&&a.type==="item-opened").length,1);
      assert.equal(actions.filter(a=>a.ruleId===rule&&a.type==="prompt-made").length,1);
    });
  }
} finally {await browser.close();}
if(!label) {console.log(JSON.stringify(checks,null,2));if(checks.some(c=>c.result==="FAIL")) process.exitCode=1;}
