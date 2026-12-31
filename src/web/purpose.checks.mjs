import {chromium} from "playwright";
import {readFile,mkdir} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const dir=process.env.PURPOSE_WEB_DIR ?? "dist/web";
const shots=process.argv.includes("--shots");
const label=process.env.PURPOSE_SHOT_LABEL ?? "after";
const outDir="docs/s6-redesign-shots";
const assets = Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(dir + "/" + n)]))
);
const origin = "http://127.0.0.1:41742";
const pin = "8a56b63f0853620c3e87bac6e510d6c83975ad03";

// Deterministic stubbed repo using 82 files of this repo at the base commit.
function loadRepoFixture() {
  const r = spawnSync("git", ["ls-tree", "-r", "-l", "-z", pin], { maxBuffer: 50 * 1024 * 1024 });
  if (r.status !== 0) throw new Error("git ls-tree failed: " + r.stderr.toString());
  const files = {};
  for (const line of r.stdout.toString().split("\0").filter(Boolean)) {
    const m = line.match(/^(\d+) (\w+) ([a-f0-9]+)\s+(\d+|-)\t([\s\S]+)$/);
    if (!m || m[2] !== "blob") continue;
    const [, , , sha, size, path] = m;
    if (Number(size) > 250 * 1024 || path.startsWith("runs/") || path.startsWith("node_modules/")) continue;
    const b = spawnSync("git", ["cat-file", "blob", sha], { maxBuffer: 20 * 1024 * 1024 });
    if (b.status === 0) files[path] = b.stdout;
  }
  const keys = Object.keys(files).sort();
  const keep = new Set([
    "package.json", "package-lock.json", "LICENSE", "README.md", "SRS.md", "DESIGN.md", "AGENTS.md",
    ...keys.filter(k => k.startsWith("src/web/") || k.startsWith("src/play/") || k === "src/remote-file-layer.ts" || k === "src/cli.ts")
  ]);
  for (const k of keys) {
    if (keep.size >= 82) break;
    keep.add(k);
  }
  const subset = {};
  for (const k of [...keep].sort()) if (files[k]) subset[k] = files[k];
  return subset;
}

const contents = loadRepoFixture();
const blobs = new Map();
const tree = Object.entries(contents).map(([path, buf]) => {
  const sha = createHash("sha1").update("blob " + buf.length + "\0").update(buf).digest("hex");
  blobs.set(sha, buf);
  return { path, mode: "100644", type: "blob", sha, size: buf.length };
});

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true
});

async function newStubPage({ viewport, colorScheme = "light", blobGate, getBlobGate } = {}) {
  const context = await browser.newContext({ viewport, colorScheme });
  const page = await context.newPage();
  page.setDefaultTimeout(process.env.PURPOSE_WEB_DIR ? 2000 : 20000);
  await context.route("**/*", async route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) {
      const file = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
      if (!assets[file]) return route.abort();
      return route.fulfill({
        body: assets[file],
        contentType: file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "text/javascript" : "text/css"
      });
    }
    if (u.hostname !== "api.github.com") return route.abort();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "x-ratelimit-remaining,x-ratelimit-reset",
      "x-ratelimit-remaining": "5000",
      "x-ratelimit-reset": "1900000000"
    };
    const json = obj => route.fulfill({ json: obj, headers });
    const activeGate = getBlobGate ? getBlobGate() : blobGate;
    if (activeGate && u.pathname.includes("/git/blobs/")) await activeGate;
    if (u.pathname.includes("/git/blobs/")) {
      const body = blobs.get(u.pathname.split("/").at(-1));
      return body ? route.fulfill({ body, headers }) : route.abort();
    }
    if (u.pathname.includes("/git/trees/")) return json({ tree, truncated: false });
    if (u.pathname.includes("/commits/")) return json({ sha: pin, commit: { committer: { date: "2026-12-30" } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    if (u.pathname === "/user/repos") return json([
      { full_name: "cfornesa/slop-resurrector", private: false },
      { full_name: "cfornesa/emoji-generator", private: true }
    ]);
    return json({ id: 42, full_name: "cfornesa/slop-resurrector", name: "slop-resurrector", default_branch: "main" });
  });
  await page.goto(origin);
  await page.waitForFunction(() => !document.querySelector("#token").disabled);
  return { context, page };
}

async function start(page) {
  await page.locator("#token").fill("shot-test-token"); await page.locator("#grant").click();
  await page.locator("#repos").selectOption("cfornesa/slop-resurrector");
  await page.locator("#load").click(); await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
}
async function run(page) {
  await page.locator("#run").click(); await page.locator("#report-screen").waitFor({timeout:60000});
}
async function history(page) {
  return page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("slop-resurrector",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    return new Promise((resolve,reject)=>{const tx=db.transaction("history");const r=tx.objectStore("history").get("github:42");
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close();});
  });
}
let failed=0;
async function check(name,fn) {try{await fn();console.log("PASS",name);}catch(e){failed++;console.log("FAIL",name,e.message);}}
try {
  if(shots) await mkdir(outDir,{recursive:true});
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]) {
    const {context,page}=await newStubPage({viewport});
    try {
      await start(page);
      if(process.argv.includes("--base-shots")) {
        if(viewport.width===1280 || viewport.width===390)
          await page.screenshot({path:outDir+"/purpose-before-"+viewport.width+"-before.png"});
        if(viewport.width===1280) {
          await run(page);
          await page.locator("#licence").scrollIntoViewIfNeeded();
          for(const purpose of ["open","closed"]) await page.screenshot({path:outDir+"/purpose-licence-"+purpose+"-1280-before.png"});
          await page.locator('a[href="#item-screen"]').click();
          await page.locator('a[href="#show-screen"]').click();
          for(let n=1;n<=100;n++) {
            await page.locator("#number").fill(String(n)); await page.locator("#show").click();
            if(await page.locator("#prompt").isEnabled()) break;
            await page.locator('a[href="#show-screen"]').click();
          }
          await page.locator("#prompt").click();
          await page.evaluate(()=>window.scrollTo(0,0));
          await page.screenshot({path:outDir+"/purpose-group-prompt-1280-before.png"});
        }
        continue;
      }
      if(shots) await page.screenshot({path:outDir+"/purpose-before-"+viewport.width+"-"+label+".png"});
      await check("Purpose first and default "+viewport.width,async()=>{
        assert.equal(await page.locator("#purpose").inputValue(),"open");
        assert.equal(await page.locator("#purpose option").count(),7);
        assert.ok(await page.evaluate(()=>!!(document.querySelector("#purpose").compareDocumentPosition(document.querySelector("#own")) & Node.DOCUMENT_POSITION_FOLLOWING)));
        assert.ok((await page.locator("#purpose-assumption").textContent()).includes("share your source code"));
      });
      await check("Assumption follows choice "+viewport.width,async()=>{
        await page.locator("#purpose").selectOption("closed");
        assert.ok((await page.locator("#purpose-assumption").textContent()).includes("keep your source code private"));
      });
      if(viewport.width===390) continue;
      await page.locator("#purpose").selectOption("open").catch(()=>{});
      await run(page);
      if(shots) {await page.locator("#licence").scrollIntoViewIfNeeded();await page.screenshot({path:outDir+"/purpose-licence-open-1280-"+label+".png"});}
      await check("Run stores and prints purpose",async()=>{
        const rows=await history(page); assert.equal(rows.at(-1).purpose,"open");
        assert.ok((await page.locator("#run-line").textContent()).includes("Purpose:"));
        const html=await page.locator("#report").getAttribute("srcdoc");
        const field=await page.evaluate(h=>{const d=new DOMParser().parseFromString(h,"text/html");const e=d.querySelector("#run-summary dd[data-field=purpose]");return [e?.dataset.value,e?.textContent,!!d.querySelector("#licence-answer")];},html);
        assert.deepEqual(field,["open","Use it in my own open source app.",false]);
      });
      await check("Change purpose uses stored parts without a fetch",async()=>{
        const calls=[];page.on("request",r=>calls.push(r.url()));
        await page.locator("#licence select").selectOption("closed");
        await page.waitForFunction(()=>document.querySelector("#licence")?.textContent.includes("You picked: Use it in my own app."));
        assert.equal(calls.length,0);
        const rows=await history(page);assert.equal(rows.at(-1).purpose,"closed");
        assert.equal((rows.at(-1).actions??[]).length,0);
      });
      if(shots) {await page.locator("#licence").scrollIntoViewIfNeeded();await page.screenshot({path:outDir+"/purpose-licence-closed-1280-"+label+".png"});}
      await check("Run again pre-fills purpose",async()=>{
        await page.locator('a[href="#import-screen"]').click();await page.locator("#again").click();
        await page.locator("#before-screen").waitFor();assert.equal(await page.locator("#purpose").inputValue(),"closed");
      });
      await check("Fresh run equals recompute",async()=>{
        const old=(await history(page)).at(-1).licenceData; assert.ok(old,"Stored licence parts are required.");
        await run(page);const fresh=(await history(page)).at(-1).licenceData;
        assert.deepEqual(fresh,old);
      });
      await check("Group prompt and per-item prompt remain available",async()=>{
        const group=page.locator('#worklist button').filter({hasText:"Make one prompt for these"}).first();
        const details=group.locator("xpath=ancestor::details[1]"); await details.locator("summary").click();
        await group.click();await page.locator("#prompt-screen").waitFor();
        assert.equal(await page.locator("#group-scope").isVisible(),true);
        if(shots) {await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:outDir+"/purpose-group-prompt-1280-"+label+".png"});}
        await page.locator("#make").click();
        await page.waitForFunction(()=>document.querySelector("#prompt-text").value.length>0);
        assert.ok((await page.locator("#prompt-text").inputValue()).includes("Do one finding at a time"));
        await page.locator('a[href="#item-screen"]').click();
        assert.equal(await page.locator("#prompt").isEnabled(),true);
        await page.locator("#prompt").click(); await page.locator("#make").click();
        await page.waitForFunction(()=>document.querySelector("#prompt-text").value.length>0);
      });
      await check("Opening and prompting pay once per kind",async()=>{
        let rows=await history(page);const first=rows.at(-1).actions??[];
        assert.equal(first.filter(a=>a.type==="prompt-made").length,1);
        await page.locator('a[href="#report-screen"]').click();
        const group=page.locator('#worklist button').filter({hasText:"Make one prompt for these"}).first();
        await group.click();await page.locator("#make").click();
        await page.waitForTimeout(500);rows=await history(page);
        assert.deepEqual(rows.at(-1).actions,first);
      });
      await check("Old records have no change control",async()=>{
        await page.evaluate(async()=>{
          const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("slop-resurrector",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
          await new Promise((resolve,reject)=>{const tx=db.transaction("history","readwrite");const st=tx.objectStore("history");const r=st.get("github:42");
            r.onsuccess=()=>{const rows=r.result;delete rows.at(-1).licenceData;st.put(rows,"github:42");};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();
        });
        const rows=await history(page);assert.equal(rows.at(-1).licenceData,undefined);
        await page.locator("#new-repo").click();
        await page.locator("#load").click(); await page.locator("#commit-screen").waitFor();
        await page.locator('a[href="#report-screen"]').click();
        assert.ok((await page.locator("#licence").textContent()).includes("To check another purpose, run the tool again."));
        assert.equal(await page.locator("#licence select").count(),0);
      });
    } finally {await context.close();}
  }
} finally {await browser.close();}
if(failed) process.exitCode=1;
