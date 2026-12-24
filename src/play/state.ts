import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { hash } from "./import.js";
import type { Event } from "./types.js";

function canonical(path:string): string {
  if (existsSync(path)) return realpathSync(path);
  const parent = dirname(path);
  if (parent === path) throw new Error("The state path cannot be resolved.");
  return join(canonical(parent),basename(path));
}
function inside(root:string, path:string): boolean {
  const r = relative(root,path);
  return !r || (r !== ".." && !r.startsWith(".." + sep) && !isAbsolute(r));
}
export function statePath(repo:string): string {
  const root = realpathSync(resolve(repo));
  const home = resolve(process.env.SLOPRES_PLAY_HOME ?? join(process.env.HOME ?? process.env.USERPROFILE ?? "",".slopres","play"));
  const folder = canonical(join(home,`${basename(root)}-${hash(root).slice(0,12)}`));
  const path = join(folder,"events.jsonl");
  if (inside(root,folder) || inside(root,canonical(path))) throw new Error("The state folder must be outside the audited repo.");
  return path;
}
export function readEvents(path:string): Event[] {
  if (!existsSync(path)) return [];
  return readFileSync(path,"utf8").split("\n").filter(Boolean).map((line,index) => {
    const e = JSON.parse(line) as Event;
    if (e.seq !== index+1) throw new Error("The event sequence is not valid.");
    return e;
  });
}
export function append(path:string, event:Event): void {
  mkdirSync(dirname(path),{recursive:true});
  appendFileSync(path,JSON.stringify(event) + "\n","utf8");
}

// A prompt is an output file. The event log remains the only state record.
export function writePrompt(eventsPath:string, tool:string, text:string): string {
  const path = join(dirname(eventsPath), `prompt-${tool}-${hash(text).slice(0,16)}.txt`);
  try { writeFileSync(path,text,{encoding:"utf8",flag:"wx"}); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST" ||
        realpathSync(path) !== path || readFileSync(path,"utf8") !== text) throw error;
  }
  return path;
}
