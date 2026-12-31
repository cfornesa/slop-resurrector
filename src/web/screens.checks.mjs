// Run after build:web. The argument selects the built page directory.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const dir=process.argv[2]??"dist/web";
const assets=Object.fromEntries(await Promise.all(["index.html","start.js","style.css"].map(async n=>[n,await readFile(dir+"/"+n)])));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
const origin="http://127.0.0.1:41740";
const secret="screen-test-secret";
const contents={"README.md":"# Example\n","SRS.md":"# Requirements\n\nA user can read a file.\n","src/a.ts":"export const value = 1;\n"};
const hash=b=>createHash("sha1").update("blob "+Buffer.byteLength(b)+"\0").update(b).digest("hex");
const tree=Object.entries(contents).map(([path,body])=>({path,mode:"100644",type:"blob",sha:hash(body),size:Buffer.byteLength(body)}));
const checks=[];
async function test(name,fn) {
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  await context.route("**/*",async route=>{
    const u=new URL(route.request().url());
    if(u.origin===origin) {
      const file=u.pathname==="/"?"index.html":u.pathname.slice(1);
      if(!assets[file]) return route.abort();
      return route.fulfill({body:assets[file],contentType:file.endsWith(".html")?"text/html":file.endsWith(".js")?"text/javascript":"text/css"});
    }
    if(u.hostname!=="api.github.com") return route.abort();
    const headers={"access-control-allow-origin":"*","access-control-expose-headers":"x-ratelimit-remaining,x-ratelimit-reset","x-ratelimit-remaining":"5000","x-ratelimit-reset":"1900000000"};
    const json=obj=>route.fulfill({json:obj,headers});
    if(u.pathname.includes("/git/blobs/")) {
      const t=tree.find(e=>e.sha===u.pathname.split("/").at(-1));
      return route.fulfill({body:contents[t.path],headers});
    }
    if(u.pathname.includes("/git/trees/")) return json({tree,truncated:false});
    if(u.pathname.includes("/commits/")) return json({sha:"a".repeat(40),commit:{committer:{date:"2026-12-30"}}});
    if(u.pathname.endsWith("/branches")) return json([{name:"main"}]);
    if(u.pathname==="/user/repos") return json([{full_name:"owner/repo"}]);
    return json({id:42,full_name:"owner/repo",name:"repo",default_branch:"main"});
  });
  try {
    await page.goto(origin);
    await page.waitForFunction(()=>!document.querySelector("#token").disabled);
    await fn(page,context);
    checks.push({name,result:"PASS"});
  } catch(e) {console.error(name,await page.locator("#status").textContent(),await page.locator("section:visible").allTextContents());checks.push({name,result:"FAIL",reason:String(e).split("\n")[0]});}
  finally {await context.close();}
}
async function before(page) {
  await page.locator("#token").fill(secret);
  await page.locator("#grant").click();
  await page.locator("#repos").selectOption("owner/repo");
  await page.locator("#load").click();
  await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
}
async function run(page) {
  await page.locator("#run").click();
  await page.locator("#report-screen").waitFor({timeout:60000});
}
try {
  await test("Intent candidates start selected",async p=>{
    await before(p);
    assert.equal(await p.locator("#intents input").count(),2);
    assert.equal(await p.locator("#intents input:checked").count(),2);
  });
  await test("Select all and Deselect all set the whole list",async p=>{
    await before(p);
    await p.locator("#deselect-all").click();
    assert.equal(await p.locator("#intents input:checked").count(),0);
    assert.equal(await p.locator("#no-intent").isVisible(),true);
    await p.locator("#select-all").click();
    assert.equal(await p.locator("#intents input:checked").count(),2);
  });
  await test("Report carries the licence claim and both coverage sentences",async p=>{
    await before(p);await run(p);
    const s=await p.locator("#licence").textContent();
    for(const line of ["The licence check passed a test on ten repos, read without installed packages.",
      "Licence coverage: this run read the files in the repo only. Installed packages were not read.",
      "A local run with installed packages can give a different answer, including Not allowed."]) assert.ok(s.includes(line));
  });
  await test("The whole page bundle has no 79 of 79 claim",async()=>{
    for(const b of Object.values(assets)) assert.doesNotMatch(b.toString(),/79\s+(?:of|\/)\s+79/);
  });
  await test("Intent results explain the limit",async p=>{
    await before(p);await run(p);
    assert.equal(await p.locator("#intent-reason").isVisible(),true);
    assert.match(await p.locator("#intent-reason").textContent(),/own requirement IDs/);
  });
  await test("No file input exists on any screen",async p=>{
    assert.equal(await p.locator('input[type="file"], [webkitdirectory]').count(),0);
    assert.doesNotMatch(assets["index.html"].toString(),/type=["']file/i);
  });
  await test("History save, run again, compare and clear write no token",async(p,c)=>{
    await before(p);await run(p);
    await p.locator('a[href="#import-screen"]').click();
    const download=p.waitForEvent("download");
    await p.locator("#save-history").click();
    assert.equal((await download).suggestedFilename(),"history.json");
    await p.locator("#again").click();
    await p.locator("#before-screen").waitFor();
    await p.locator("#run").click();
    await p.locator("#report-screen").waitFor({timeout:60000});
    await p.locator('a[href="#import-screen"]').click();
    await p.waitForFunction(()=>document.querySelector("#history").textContent.includes("resolved"));
    const storage=await c.storageState({indexedDB:true});
    const session=await p.evaluate(()=>Object.entries(sessionStorage));
    assert.ok(!JSON.stringify({storage,session}).includes(secret));
    await p.locator("#clear-history").click();
    await p.getByText("No history yet. Run the tool to start.").waitFor();
    assert.ok(!JSON.stringify(await c.storageState({indexedDB:true})).includes(secret));
  });
} finally {await browser.close();}
console.log(JSON.stringify(checks,null,2));
if(checks.some(c=>c.result==="FAIL")) process.exitCode=1;
