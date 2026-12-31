import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { sha256 } from "./sha256.js";
import * as paths from "./posix.js";
import { files, setAssets, outputFiles } from "../browser-file-layer.js";

test("Browser SHA-256 matches Node for text and bytes",()=>{
  for(const input of ["","abc","é\\ufeff","x".repeat(1000),new Uint8Array([0,255,128])])
    assert.equal(sha256(input),createHash("sha256").update(input).digest("hex"));
});
test("Browser paths follow POSIX rules without a working folder",()=>{
  for(const [a,b] of [["/a/b","../c"],["/a","/b"],["/a/b","./c"]]) {
    assert.equal(paths.join(a!,b!),posix.join(a!,b!));
    assert.equal(paths.resolve(a!,b!),posix.resolve(a!,b!));
    assert.equal(paths.relative(a!,b!),posix.relative(paths.resolve(a!),paths.resolve(b!)));
  }
  assert.equal(paths.resolve("a"),"/a");
});
test("Browser writes stay in run memory",()=>{
  assert.throws(()=>files.makeFolder("/slopres/project"));
  files.makeFolder("/slopres-run/test");
  files.write("/slopres-run/test/run.json","abc");
  assert.equal(files.readBytes("/slopres-run/test/run.json").toString("utf8"),"abc");
  assert.equal(new TextDecoder().decode(outputFiles("/slopres-run/test")["run.json"]),"abc");
});
test("Browser assets retain the byte order mark",()=>{
  setAssets({"test.txt":new Uint8Array([239,187,191,65])});
  assert.equal(files.asset("test.txt").toString("utf8"),String.fromCharCode(0xfeff)+"A");
  assert.throws(()=>files.asset("missing"));
});
test("Browser family rules have one known primary family",()=>{
  const data=JSON.parse(readFileSync("src/play/families.json","utf8")) as {families:Record<string,string>;rules:Record<string,{family:string}>};
  assert.equal(Object.keys(data.families).length,4);
  for(const rule of Object.values(data.rules)) assert.ok(rule.family in data.families);
  for(const id of ["QUAL-DUPLICATES","INTENT-FAIL","QUAL-HOTSPOT","BUG-AI-KEY-IN-SOURCE","BUG-AI-STOP-NOT-CHECKED"])
    assert.ok(data.rules[id],id);
});

test("The built page has the exact network policy and no folder picker", async () => {
  const { execFileSync } = await import("node:child_process");
  execFileSync(process.execPath, ["esbuild.web.mjs"]);
  const html = readFileSync("dist/web/index.html", "utf8");
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  assert.equal(policy, "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:; style-src 'self' 'unsafe-inline'; connect-src https://api.github.com; form-action 'none'; base-uri 'none'; webrtc 'block'");
  assert.doesNotMatch(html, /type="file"|webkitdirectory|upload|You can turn off your network now|Your code never leaves your computer/i);
});
