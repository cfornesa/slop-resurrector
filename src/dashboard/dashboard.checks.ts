import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { handleRequest, startServer, type RequestFacts } from "./server.js";
import { statePath } from "../play/state.js";

test("B1 loopback binding only",async()=>{
  const server = startServer(process.cwd());
  try {
    await once(server,"listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    assert.equal(address.address,"127.0.0.1");
  } finally { server.close(); }
});

function refused(request:Partial<RequestFacts>) {
  const root = mkdtempSync(join(tmpdir(),"dashboard-check-"));
  const previous = process.env.SLOPRES_PLAY_HOME;
  try {
    const repo = join(root,"repo");
    mkdirSync(repo);
    process.env.SLOPRES_PLAY_HOME = join(root,"state");
    const path = statePath(repo);
    const result = handleRequest({method:"POST",path:"/secret/mode",host:"127.0.0.1:1234",
      origin:"http://127.0.0.1:1234",body:"run=0&mode=hard",...request},{repo,port:1234,token:"secret"});
    assert.equal(result.status,403);
    assert.equal(existsSync(path),false);
    assert.doesNotMatch(result.body,/function f|source line/i);
    assert.ok(result.headers["Content-Security-Policy"]);
  } finally {
    if (previous === undefined) delete process.env.SLOPRES_PLAY_HOME;
    else process.env.SLOPRES_PLAY_HOME = previous;
    rmSync(root,{recursive:true,force:true});
  }
}
test("B2 Host refusal",()=>refused({host:"localhost:1234"}));
test("B3 Origin refusal",()=>refused({origin:"http://elsewhere"}));
test("B4 token refusal",()=>refused({path:"/mode"}));
test("B5 fixed routes and methods",()=>{
  refused({path:"/secret/other"});
  refused({method:"DELETE"});
  refused({method:"POST",path:"/secret/status"});
  checkSources();
});

function forbidden(text:string, named:boolean):boolean {
  if (named) text = text.replace(/import\s*\{\s*createServer\s*,\s*type\s+Server\s*\}\s*from\s*["']node:http["'];?/, "");
  const modules = ["http","https","http2","net","tls","dgram","axios","node-fetch","undici"].join("|");
  const network = new RegExp('["\\\'](?:node:)?(?:'+modules+')["\\\']',"i");
  const calls = new RegExp(["\\bfe"+"tch\\s*\\(","https?\\.request","open"+"ai","anthro"+"pic"].join("|"),"i");
  return network.test(text) || calls.test(text);
}
function checkSources() {
  const dir = resolve("src/dashboard");
  assert.ok(forbidden('import x from "node:'+'net";',false));
  for (const file of readdirSync(dir).filter(f=>f.endsWith(".ts") && f !== "dashboard.checks.ts")) {
    assert.equal(forbidden(readFileSync(join(dir,file),"utf8"),file === "server.ts"),false,file);
  }
}
