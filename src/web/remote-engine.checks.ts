import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { remoteFileLayer } from "../remote-file-layer.js";
import { setRemoteLayer, readdirSync, realpathSync, statSync } from "../browser-file-layer.js";

test("Remote directory entries do not follow broken links", () => {
  const layer = remoteFileLayer({host:"github",repoId:1,fullName:"fixture/test",name:"test",
    commit:"0".repeat(40),tree:[{path:"broken-link",mode:"120000",type:"blob",sha:"1",size:11}],
    blobs:new Map([["1",new TextEncoder().encode("missing.txt")]])});
  setRemoteLayer(layer);
  const entry = readdirSync(layer.project,{withFileTypes:true})[0]!;
  assert.equal(entry.isFile(),false);
  assert.equal(entry.isSymbolicLink(),true);
  assert.equal(entry.isDirectory(),false);
  assert.equal(layer.kind(layer.project+"/broken-link"),"none");
});

test("Remote engine matches the recorded link unread entries", () => {
  const result=spawnSync(process.execPath,["src/web/remote-engine-check.mjs"],{encoding:"utf8",env:{...process.env,NODE_TEST_CONTEXT:undefined}});
  assert.equal(result.status,0,result.stdout+result.stderr);
});

test("Remote outside link has no stat target and retains its resolved path", () => {
  const bytes=new TextEncoder().encode("../outside.txt");
  const layer=remoteFileLayer({host:"github",repoId:1,fullName:"fixture/test",name:"test",
    commit:"0".repeat(40),tree:[{path:"outside-link",mode:"120000",type:"blob",sha:"1",size:bytes.length}],
    blobs:new Map([["1",bytes]])});
  setRemoteLayer(layer);
  const p=layer.project+"/outside-link";
  assert.equal(layer.kind(p),"none");
  assert.equal(realpathSync(p),"/slopres/outside.txt");
  assert.throws(()=>statSync(p));
});
