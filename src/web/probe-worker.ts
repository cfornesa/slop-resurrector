import Parser from "web-tree-sitter";
import { files as fileLayer, setAssets, outputFiles, setRemoteLayer } from "../browser-file-layer.js";
import { remoteFileLayer } from "../remote-file-layer.js";
import type { RemoteTree } from "./repo-host.js";
declare const PARSER_BYTES: string;
declare const ASSET_DATA: Record<string,string>;
const decode = (s: string): Uint8Array => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
type Request = { type:"start" } | { type:"run"; remote:RemoteTree; intent:string[]; ownCode:"yes"|"no"|"not answered" };
let ready=false;
globalThis.onmessage = async (event: MessageEvent<Request>): Promise<void> => {
  try {
    const request=event.data;
    if (request.type==="start") {
      await Parser.init({wasmBinary:decode(PARSER_BYTES)});
      setAssets(Object.fromEntries(Object.entries(ASSET_DATA).map(([name,data])=>[name,decode(data)])));
      JSON.parse(fileLayer.asset("src/play/families.json").toString("utf8"));
      const { runAudit } = await import("../cli.js");
      void runAudit;
      ready=true; postMessage({type:"ready"}); return;
    }
    if (!ready) throw new Error("The start test did not finish.");
    postMessage({type:"progress",message:"The tool is preparing the repo."});
    const layer=remoteFileLayer(request.remote);
    setRemoteLayer(layer);
    const repo=layer.project;
    const {runAudit}=await import("../cli.js");
    const start=performance.now();
    postMessage({type:"progress",message:"The tool is checking the repo."});
    const out=await runAudit({repo,intent:request.intent,out:"/slopres-run/current",ownCode:request.ownCode});
    postMessage({type:"progress",message:"The tool is preparing the report."});
    const files = outputFiles(out);
    const html = new TextDecoder().decode(files["report.html"]);
    const block = /<section id="licence-answer">[\s\S]*?<\/section>/;
    if (!block.test(html)) throw new Error("The licence display could not be hidden.");
    const display = html.replace(block, "<p>This version does not show a licence answer. Its licence test has not passed.</p>");
    postMessage({type:"result",repo,elapsed:performance.now()-start,files,display});
  } catch(error) { postMessage({type:"error",message:String(error)}); }
};
