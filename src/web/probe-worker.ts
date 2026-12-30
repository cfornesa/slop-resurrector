import Parser from "web-tree-sitter";
import { files as fileLayer, setAssets, pickFiles, outputFiles } from "../browser-file-layer.js";
import { testBlockingRule } from "./start-test.js";
declare const PARSER_BYTES: string;
declare const ASSET_DATA: Record<string,string>;
const decode = (s: string): Uint8Array => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
type Request = { type:"start"; address:string } | { type:"run"; files:File[]; paths:string[]; intent:string[]; ownCode:"yes"|"no"|"not answered" };
let ready=false;
globalThis.onmessage = async (event: MessageEvent<Request>): Promise<void> => {
  try {
    const request=event.data;
    if (request.type==="start") {
      await testBlockingRule(request.address);
      await Parser.init({wasmBinary:decode(PARSER_BYTES)});
      setAssets(Object.fromEntries(Object.entries(ASSET_DATA).map(([name,data])=>[name,decode(data)])));
      JSON.parse(fileLayer.asset("src/play/families.json").toString("utf8"));
      const { runAudit } = await import("../cli.js");
      void runAudit;
      ready=true; postMessage({type:"ready"}); return;
    }
    if (!ready) throw new Error("The start test did not finish.");
    const repo=pickFiles(request.files,request.paths);
    const {runAudit}=await import("../cli.js");
    const start=performance.now();
    const out=await runAudit({repo,intent:request.intent,out:"/slopres-run/current",ownCode:request.ownCode});
    postMessage({type:"result",repo,elapsed:performance.now()-start,files:outputFiles(out)});
  } catch(error) { postMessage({type:"error",message:String(error)}); }
};
