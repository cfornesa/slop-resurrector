import { files, lstatSync, readlinkSync, realpathSync } from "../node-file-layer.js";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "../node-file-layer.js";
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
  return files.lock(path, surface, action);
}
export function readEvents(path:string): Event[] { return files.readEvents(path); }
export function append(path:string, event:Event): void { files.append(path, event); }

// A prompt is an output file. The event log remains the only state record.
export function writePrompt(eventsPath:string, tool:string, text:string): string {
  const path = join(dirname(eventsPath), `prompt-${tool}-${hash(text).slice(0,16)}.txt`);
  files.writePrompt(path, text);
  return path;
}
