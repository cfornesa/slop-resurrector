import { closeSync, openSync, unlinkSync, appendFileSync, existsSync, lstatSync, readlinkSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { hash } from "./import.js";
import type { Event } from "./types.js";

function canonical(path:string, links = 0): string {
  const parent = dirname(path);
  if (parent === path) return realpathSync(path);
  const folder = canonical(parent,links);
  const target = join(folder,basename(path));
  let entry;
  try { entry = lstatSync(target); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return target;
    throw error;
  }
  if (!entry.isSymbolicLink()) return target;
  if (links >= 40) throw new Error("The state path has too many links.");
  const link = readlinkSync(target);
  return canonical(isAbsolute(link) ? link : folder + sep + link,links+1);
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
  if (inside(root,folder)) throw new Error("The state folder must be outside the audited repo.");
  if (inside(root,canonical(path))) throw new Error("The event log points into the audited repo. The command cannot run.");
  return path;
}
// Hold the record for one operation. Never remove a record made by another surface.
export function withLock<T>(path:string, surface:string, action:()=>T): T {
  const folder = dirname(path);
  mkdirSync(folder,{recursive:true});
  const lock = join(folder,"events.lock");
  let fd: number;
  try { fd = openSync(lock,"wx"); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      let owner = "surface";
      try { owner = JSON.parse(readFileSync(lock,"utf8")).surface || owner; } catch { /* The record can be incomplete or already removed. */ }
      throw new Error(`The ${owner} is using the play log now. Nothing was saved. Try again. If no slopres program runs, delete this file: ${lock}.`);
    }
    throw error;
  }
  try {
    writeFileSync(fd,JSON.stringify({surface,pid:process.pid,time:new Date().toISOString()}));
    return action();
  } finally {
    closeSync(fd);
    unlinkSync(lock);
  }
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
