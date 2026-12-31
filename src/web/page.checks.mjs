// Run after npm run build:web. All host responses are made from the pinned Git objects.
import { chromium, webkit } from "playwright";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const pin = "2f2762e9454dfa90875787d5ee94a898bc2ac90a";
const origin = "http://127.0.0.1:41739";
function git(...args) {
  const r = spawnSync("git", args, { maxBuffer: 100 * 1024 * 1024 });
  if (r.status !== 0) throw Error(r.stderr.toString());
  return r.stdout;
}
const tree = [], blobs = new Map();
for (const line of git("ls-tree", "-r", "-l", "-z", pin).toString().split("\0").filter(Boolean)) {
  const m = line.match(/^(\d+) (\w+) ([a-f0-9]+)\s+(\d+|-)\t([\s\S]+)$/);
  if (!m) throw Error("The tree record is not valid.");
  const [,mode,type,sha,size,path] = m;
  tree.push({ mode,type,sha,path,...(size !== "-" ? {size:Number(size)} : {}) });
  if (type === "blob" && Number(size) <= 2 * 1024 * 1024 && !blobs.has(sha)) blobs.set(sha,git("cat-file","blob",sha));
}
const small = tree.filter(e=>e.type==="blob" && e.path.endsWith(".md")).slice(0,3);
const bytes = Buffer.alloc(50 * 1024 * 1024 / 2000, 120);
const sha = createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
const tail = Buffer.alloc(50 * 1024 * 1024 - bytes.length * 1999, 120);
const tailSha = createHash("sha1").update("blob " + tail.length + "\0").update(tail).digest("hex");
const bound = Array.from({length:2000},(_,i)=>({path:"data/f"+i+".txt",mode:"100644",type:"blob",sha:i===1999?tailSha:sha,size:i===1999?tail.length:bytes.length}));
const assets = Object.fromEntries(await Promise.all(["index.html","start.js","style.css"].map(async n=>[n,await readFile("dist/web/"+n)])));
const results = [];
async function exercise(browser, label, control = false, fixture = "repo") {
  const context = await browser.newContext();
  const page = await context.newPage();
  const requests = [], unexpected = [];
  page.setDefaultTimeout(30000);
  page.on("pageerror", e => console.error(label, "page error", e.message));
  page.on("console", m => { if(m.type()==="error") console.error(label, m.text().slice(0,300)); });
  console.log(label, fixture, control, "opening");
  // The worker must start and run with all network APIs replaced by failing stubs.
  await page.addInitScript((fixture) => {
    if (fixture === "bound") {
      const originalNow = Date.now, originalTimer = setTimeout;
      let offset = 0;
      Date.now = () => originalNow() + offset;
      globalThis.setTimeout = (fn, ms, ...args) => {
        if (ms >= 1000) { offset += ms; return originalTimer(fn, 1, ...args); }
        return originalTimer(fn, ms, ...args);
      };
    }
    const OriginalBlob = Blob;
    globalThis.Blob = class extends OriginalBlob {
      constructor(parts, options) {
        const stub = 'for(const n of ["fetch","XMLHttpRequest","WebSocket"]){globalThis[n]=function(){throw Error("Engine network call: "+n)}};\n';
        super(options?.type === "text/javascript" ? [stub,...parts] : parts, options);
      }
    };
  }, fixture);
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.protocol === "blob:" || url.protocol === "data:") return route.continue();
    if (url.origin === origin) {
      const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      if (!(file in assets)) { unexpected.push(req.url()); return route.abort(); }
      let body = assets[file];
      if (control && file === "index.html") body = Buffer.from(body.toString().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ""));
      return route.fulfill({status:200,contentType: file.endsWith(".html")?"text/html":file.endsWith(".js")?"text/javascript":"text/css",body});
    }
    if (url.hostname !== "api.github.com") { unexpected.push(req.url()); return route.abort(); }
    const headers = await req.allHeaders();
    requests.push({path:url.pathname, method:req.method(), token:!!headers.authorization});
    const current = fixture === "bound" ? bound : fixture === "public" ? small : tree;
    const json = obj => route.fulfill({status:200,json:obj,headers:{"access-control-allow-origin":"*","access-control-expose-headers":"x-ratelimit-remaining,x-ratelimit-reset","x-ratelimit-remaining":"5000","x-ratelimit-reset":"1900000000"}});
    if (url.pathname.includes("/git/blobs/")) {
      const hash = url.pathname.split("/").at(-1);
      const body = fixture === "bound" ? (hash===tailSha?tail:bytes) : blobs.get(hash);
      if (!body) throw Error("Missing recorded blob.");
      return route.fulfill({status:200,body,headers:{"access-control-allow-origin":"*","access-control-expose-headers":"x-ratelimit-remaining,x-ratelimit-reset","x-ratelimit-remaining":"5000"}});
    }
    if (url.pathname.includes("/git/trees/")) return json({tree:current,truncated:false});
    if (url.pathname.includes("/commits/")) return json({sha:pin});
    return json({id:1,full_name:"cfornesa/slop-resurrector",name:"slop-resurrector",default_branch:"main"});
  });
  try {
    await page.goto(origin+"/");
    if (control) {
      await page.getByText("This browser did not apply the network limit. Do not enter a token.").waitFor();
      assert.equal(await page.locator("#token").isDisabled(),true);
      assert.equal(requests.length,0);
      return {label,control:"refused to open",requests:0};
    }
    await page.locator("#token").waitFor({state:"visible"});
    await page.waitForFunction(()=>!document.querySelector("#token").disabled);
    assert.equal(requests.length,0);
    await page.locator("#repo").fill("cfornesa/slop-resurrector");
    if (fixture !== "public") await page.locator("#token").fill("test-secret-s3");
    await page.locator("#load").click();
    console.log(label, fixture, "loading");
    await page.waitForFunction(()=>!document.querySelector("#run").disabled,{},{timeout:45000});
    assert.equal(await page.locator("#token").inputValue(),"");
    assert.equal(await page.locator("#intents input:checked").count(),0);
    if (fixture !== "bound") await page.locator("#intents input").filter({visible:true}).count();
    if (fixture === "repo") await page.locator("#intents input").evaluateAll(els=>els.find(e=>e.value==="SRS.md")?.click());
    const responsive = await page.evaluate(()=>new Promise(r=>setTimeout(()=>r(true),10)));
    assert.equal(responsive,true);
    console.log(label, fixture, "running");
    await page.locator("#run").click();
    await page.waitForFunction(()=>!document.querySelector("#save").disabled,{},{timeout:12000});
    const report = await page.locator("#report").getAttribute("srcdoc");
    assert.ok(report?.includes("Gap table") && report.includes("Potential bug findings"));
    assert.ok(report.includes("This version does not show a licence answer. Its licence test has not passed."));
    const storage = await context.storageState({indexedDB:true});
    const session = await page.evaluate(()=>Object.entries(sessionStorage));
    assert.ok(!JSON.stringify({storage,session}).includes("test-secret-s3"));
    assert.deepEqual(unexpected,[]);
    assert.ok(requests.every(r=>r.method==="GET" && r.token===(fixture!=="public")));
    return {label,fixture,requests:requests.length,reportHash:createHash("sha256").update(report.replace(/Run date: [^<]+/g,"Run date: DATE")).digest("hex"),storage:"no token",responsive};
  } catch (error) {
    console.error(label, "status", await page.locator("#status").textContent(), "requests", requests.length, "unexpected", unexpected);
    throw error;
  } finally { await context.close(); }
}
const chrome = await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
try {
  if (!process.env.WEBKIT_ONLY) {
  results.push(await exercise(chrome,"Chrome"));
  results.push(await exercise(chrome,"Chrome",true));
  results.push(await exercise(chrome,"Chrome",false,"public"));
  if (process.argv.includes("--bound")) results.push(await exercise(chrome,"Chrome",false,"bound"));
  }
} finally { await chrome.close(); }
const wk = await webkit.launch({headless:true});
try { results.push(await exercise(wk,"WebKit engine build")); } finally { await wk.close(); }
if (!process.env.WEBKIT_ONLY) assert.equal(results[0].reportHash,results.at(-1).reportHash,"Chrome and WebKit reports must match after date normalization.");
await mkdir("runs/line3-s3",{recursive:true});
await writeFile("runs/line3-s3/page-proof.json",JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
