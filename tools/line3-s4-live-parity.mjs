// S4 live host harness. Tokens are entered only by the owner in the page.
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
const cases = [
 ["sindresorhus/escape-string-regexp","a7f7dabaf336bda98d2166848af15d9168b10bcf"],
 ["inspect-js/hasown","65c9fc9cabca2f10170a5d037d2f7f9f6380e80f"],
 ["jashkenas/underscore","e4743ab712b8ab42ad4ccb48b155034d02394e4d"],
 ["cwbuecheler/node-tutorial-for-frontend-devs","5be3eef6850da6b7649b65671b91f494340b24d7"],
 ["benjaminp/six","c8e394065cd541a16c040515dc0afb85cf22a7c3"],
 ["kjd/idna","90dd38fc89ac02e34ca94e679f90b70945342149"],
 ["chardet/chardet","fa905b359cbcaba93a35fd6429ba9ec4b156c1c1"],
 ["psf/requests","c2b307dbefe21177af03f9feb37181a89a799fcc"],
 ["httpie/cli","42af2f786f4e3bf005636aca02e4442128f0115e"],
 ["pypa/packaging","914ad35fce39be11e4c997aea03cfb57537f60aa"],
 ["cfornesa/slop-resurrector","fe78ba7a2817063d81477d3a361b23610ae5ec6e"],
 ["cfornesa/slop-resurrector-parity-fixture","ffca5dc4f87e8655d07457074a6360a249462835"]
];
const label=process.argv[2] ?? "chrome";
const selected=process.argv[3] === "fixture" ? cases.slice(-1) : process.argv[3] === "self" ? cases.slice(-2,-1) : cases;
const browser=label==="chrome" ? await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:!process.env.HEADED}) :
 label==="firefox-engine" ? await firefox.launch() : await webkit.launch();
try {
 for(const [repo,pin] of selected) {
  const context=await browser.newContext();
  const page=await context.newPage();
  page.on("pageerror",e=>console.error("Page error",e.message));
  page.on("console",m=>{if(m.type()==="error") console.error("Page console",m.text().slice(0,250));});
  const monitor=setInterval(async()=>{try{console.log("Status",await page.locator("#status").textContent({timeout:1000}));}catch{}},15000);
  monitor.unref();
  const dir=resolve("runs/line3-s4",label,repo.replace("/","--"));
  await mkdir(dir,{recursive:true});
  let done, fail;
  const result=new Promise((r,j)=>{done=r;fail=j;});
  await page.exposeFunction("s4Failure",message=>{
   fail(new Error(message));
  });
  await page.exposeFunction("s4Result",async payload=>{
   for(const [name,data] of Object.entries(payload.files)) {
    if(name.includes("..") || name.startsWith("/")) throw Error("Invalid output path.");
    const path=join(dir,"web",name);
    await mkdir(resolve(path,".."),{recursive:true});
    await writeFile(path,Buffer.from(data,"base64"));
   }
   done({repo,pin,elapsed:payload.elapsed,readToReport:payload.readToReport,runToReport:payload.runToReport});
  });
  await page.addInitScript(({pin})=>{
   const originalFetch=globalThis.fetch;
   globalThis.fetch=(url,options)=>{
    if(typeof url==="string" && url.startsWith("https://api.github.com/") && /\/commits\/[^/?]+$/.test(url))
      url=url.replace(/\/commits\/[^/?]+$/,"/commits/"+pin);
    return originalFetch(url,options);
   };
   let readStart=0,runStart=0;
   document.addEventListener("click",e=>{
    if(e.target?.id==="load") readStart=performance.now();
    if(e.target?.id==="run") runStart=performance.now();
   },true);
   const Original=globalThis.Worker;
   globalThis.Worker=class extends Original {
    constructor(...args) {
     super(...args);
     this.addEventListener("message",e=>{
      if(e.data.type==="error") void globalThis.s4Failure(e.data.message);
      if(e.data.type==="result") {
       const files={};
       for(const [name,bytes] of Object.entries(e.data.files)) {
        let str="";
        for(let i=0;i<bytes.length;i+=8192) str+=String.fromCharCode(...bytes.subarray(i,i+8192));
        files[name]=btoa(str);
       }
       void globalThis.s4Result({files,elapsed:e.data.elapsed,readToReport:performance.now()-readStart,runToReport:performance.now()-runStart});
      }
     });
    }
   };
  },{pin});
  await page.goto("http://127.0.0.1:41739/");
  await page.waitForFunction(()=>!document.querySelector("#load").disabled,{},{timeout:30000});
  await page.locator("#repo").fill(repo);
  if(!repo.endsWith("parity-fixture")) {
   if(!process.env.HEADED) throw Error("Owner token entry requires HEADED=1.");
   console.log("OWNER ACTION: enter the token in the page and click Read repo for "+repo);
   await page.waitForFunction(()=>!document.querySelector("#run").disabled,{},{timeout:600000});
  } else {
   await page.locator("#load").click();
   await page.waitForFunction(()=>!document.querySelector("#run").disabled,{},{timeout:60000});
  }
  if(repo==="cfornesa/slop-resurrector") await page.locator("#intents input").evaluateAll(els=>els.find(e=>e.value==="SRS.md")?.click());
  await page.locator("#own").selectOption("no");
  await page.locator("#run").click();
  const record=await Promise.race([result,new Promise((_,reject)=>setTimeout(()=>reject(Error("Run did not complete.")),600000).unref())]);
  await writeFile(join(dir,"timing.json"),JSON.stringify(record,null,2));
  console.log(JSON.stringify(record));
  clearInterval(monitor);
  await context.close();
 }
} finally { await browser.close(); }
