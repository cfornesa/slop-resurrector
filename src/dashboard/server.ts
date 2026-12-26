import { createServer, type Server } from "node:http";
import { randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import { main, nextItem, orderedItems, promptText, status } from "../play/cli.js";
import { card, coverage } from "../play/campaign.js";
import { readEvents, statePath, withLock } from "../play/state.js";
import { compute } from "../play/progress.js";
import { id } from "../play/types.js";

export type RequestFacts = {
  method:string; path:string; host?:string; origin?:string; body?:string;
};
export type Dashboard = { repo:string; port:number; token:string };
export type ResponseFacts = { status:number; headers:Record<string,string>; body:string };
const headers = {
  "Content-Type":"text/plain; charset=utf-8",
  "Content-Security-Policy":"default-src 'none'; script-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "Cache-Control":"no-store",
  "Referrer-Policy":"no-referrer",
  "X-Content-Type-Options":"nosniff"
};
const response = (status:number,body:string):ResponseFacts => ({status,headers,body});
export function handleRequest(req:RequestFacts, dashboard:Dashboard):ResponseFacts {
  const address = "http://127.0.0.1:" + dashboard.port;
  const refuse = () => response(403,"Request refused. Nothing was saved.\n");
  if (req.host !== "127.0.0.1:" + dashboard.port) return refuse();
  if (req.method !== "GET" && req.method !== "POST") return refuse();
  if (req.method === "POST" && req.origin !== address) return refuse();
  const [path,query = ""] = req.path.split("?");
  const parts = path?.split("/") ?? [];
  if (parts.length !== 3 || parts[0] !== "" || parts[1] !== dashboard.token || !dashboard.token) return refuse();
  const route = parts[2]!;
  if (!["item","show","prompt","status","import","mode"].includes(route)) return refuse();
  if (req.method === "POST" && route === "status") return refuse();
  try {
    const fields = new URLSearchParams(req.method === "GET" ? query : req.body ?? "");
    if (req.method === "POST") {
      const runSeq = fields.get("run");
      if (runSeq === null || !/^\d+$/.test(runSeq)) return refuse();
      const key = fields.get("key") ?? undefined;
      let args:string[];
      if (route === "import") args = ["import",fields.get("folder") ?? ""];
      else if (route === "mode") args = ["mode",fields.get("mode") ?? ""];
      else if (route === "prompt") args = ["prompt",fields.get("number") ?? "","--tool",fields.get("tool") ?? ""];
      else if (route === "item" && fields.get("start") === "yes") args = ["next","--new"];
      else {
        if (!key) return refuse();
        args = ["judge",fields.get("number") ?? "",fields.get("call") ?? "","--reason",fields.get("reason") ?? ""];
      }
      return response(200,main(args,{repo:dashboard.repo,runSeq:Number(runSeq),itemKey:key}));
    }
    const path = statePath(dashboard.repo);
    return withLock(path,"dashboard",()=>{
      const events = readEvents(path);
      const p = compute(events);
      if (route === "status") return response(200,status(p,false));
      if (route === "import" || route === "mode") return response(200,route === "import" ? "Give the run folder.\n" : "Choose easy, medium or hard.\n");
      if (!p.run) return response(200,"No run has been imported.\n");
      const ordered = orderedItems(p,events);
      const number = fields.get("number") ?? "";
      const item = route === "item" ? nextItem(p,events) : /^[1-9]\d*$/.test(number) ? ordered[Number(number)-1] : undefined;
      if (!item) return response(200,route === "item" ? (p.session ? "This session is complete.\n" : "Start a session.\n") : "Give a valid item number.\n");
      if (route === "prompt") return response(200,promptText(item,fields.get("tool") ?? "codex"));
      return response(200,[...coverage(p),card(item,p.mode,ordered.findIndex(i=>id(i) === id(item))+1,p)].join("\n")+"\n");
    });
  } catch (error) {
    return response(409,(error instanceof Error ? error.message : "The request failed.")+"\n");
  }
}
export function startServer(repo:string, port = 0):Server {
  const token = randomBytes(32).toString("hex");
  const server = createServer((req,res)=>{
    let body = "";
    req.setEncoding("utf8");
    req.on("data",(chunk:string)=>{
      body += chunk;
      if (body.length > 65536) req.destroy();
    });
    req.on("end",()=>{
      const address = server.address();
      if (!address || typeof address === "string") { res.destroy(); return; }
      const result = handleRequest({method:req.method ?? "",path:req.url ?? "",host:req.headers.host,origin:req.headers.origin,body},
        {repo,port:address.port,token});
      res.writeHead(result.status,result.headers);
      res.end(result.body);
    });
  });
  server.listen(port,"127.0.0.1",()=>{
    const address = server.address();
    if (address && typeof address !== "string") process.stdout.write(`http://127.0.0.1:${address.port}/${token}/item\n`);
  });
  return server;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const port = args[0] === "--port" ? Number(args[1]) : 0;
  if (!Number.isInteger(port) || port < 0 || port > 65535 || (args.length && (args[0] !== "--port" || args.length !== 2))) {
    process.stderr.write("Give a valid port.\n"); process.exitCode = 1;
  } else startServer(process.env.SLOPRES_PLAY_REPO ?? process.cwd(),port);
}
