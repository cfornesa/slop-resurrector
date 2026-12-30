import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { sha256 } from "./sha256.js";
import * as paths from "./posix.js";
import { files, pickFiles, setAssets, outputFiles } from "../browser-file-layer.js";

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
test("Browser folder entries use the supplied paths",()=>{
  const original=(globalThis as unknown as {FileReaderSync?:unknown}).FileReaderSync;
  class Reader { readAsArrayBuffer() {return new Uint8Array([65]).buffer;} }
  Object.assign(globalThis,{FileReaderSync:Reader});
  try {
    const file={size:1} as File;
    const root=pickFiles([file],["project/src/a.ts"]);
    assert.equal(root,"/slopres/project");
    assert.deepEqual(files.list(root).map(e=>e.path),["/slopres/project/src"]);
    assert.equal(files.readBytes(root+"/src/a.ts").toString("utf8"),"A");
    assert.throws(()=>files.write(root+"/src/a.ts","B"));
  } finally { Object.assign(globalThis,{FileReaderSync:original}); }
});
test("Browser family rules have one known primary family",()=>{
  const data=JSON.parse(readFileSync("src/play/families.json","utf8")) as {families:Record<string,string>;rules:Record<string,{family:string}>};
  assert.equal(Object.keys(data.families).length,4);
  for(const rule of Object.values(data.rules)) assert.ok(rule.family in data.families);
  for(const id of ["QUAL-DUPLICATES","INTENT-FAIL","QUAL-HOTSPOT","BUG-AI-KEY-IN-SOURCE","BUG-AI-STOP-NOT-CHECKED"])
    assert.ok(data.rules[id],id);
});
