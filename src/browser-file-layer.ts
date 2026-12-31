import type { FileLayer, Entry } from "./file-layer.js";
import type { Event } from "./play/types.js";
import * as path from "./web/posix.js";
import { sha256 } from "./web/sha256.js";
export * from "./web/posix.js";
export { sha256 };
export const TOOL_ROOT = "/slopres-tool";
class Bytes extends Uint8Array {
  toString(encoding = "utf8"): string {
    if (encoding !== "utf8" && encoding !== "utf-8") throw new Error("The encoding is not supported.");
    return new TextDecoder("utf-8", { ignoreBOM: true }).decode(this);
  }
}
const buffer = (b: Uint8Array): Buffer => new Bytes(b) as unknown as Buffer;
const memory = new Map<string, Uint8Array>();
const folders = new Set<string>(), locks = new Set<string>();
let assets: Record<string, Uint8Array> = {};
export function setAssets(data: Record<string, Uint8Array>): void { assets = data; }
function kind(p: string): "file" | "folder" | "none" {
  p = path.resolve(p);
  return memory.has(p) || p.startsWith(TOOL_ROOT + "/") && !!assets[p.slice(TOOL_ROOT.length+1)] ? "file" : folders.has(p) ? "folder" : "none";
}
function read(p: string): Buffer {
  p = path.resolve(p);
  const bytes = memory.get(p) ?? (p.startsWith(TOOL_ROOT + "/") ? assets[p.slice(TOOL_ROOT.length+1)] : undefined);
  if (bytes) return buffer(bytes);
  throw new Error("The file was not found: " + p);
}
function writable(p: string): string {
  p = path.resolve(p);
  if (p !== "/slopres-run" && !p.startsWith("/slopres-run/")) throw new Error("The path is read only.");
  return p;
}
function makeFolder(p: string): void {
  for (let dir = writable(p); dir !== "/"; dir = path.dirname(dir)) folders.add(dir);
}
function write(p: string, value: string | Uint8Array): void {
  p = writable(p);
  if (!folders.has(path.dirname(p))) throw new Error("The folder was not found.");
  if (typeof value === "string" && path.basename(p) === "licence-summary.md") {
    value = value.replaceAll("For the longer report, type: slopres licence --repo <path>", files.hostSentences[1]!);
  }
  if (typeof value === "string" && path.basename(p) === "report.html") {
    value = value.replace("Install or configure jscpd, then rerun this audit.", "This browser version cannot run jscpd. The command line tool can.");
    value = value.replace("</header>", "<p>The browser version writes no graph database. The browser version runs no MCP server.</p></header>");
    value = value.replaceAll("add --own-code yes", files.hostSentences[0]!)
      .replaceAll("type: slopres licence", files.hostSentences[1]!)
      .replaceAll("run this command again", files.hostSentences[2]!)
      .replaceAll("rerun this audit", files.hostSentences[3]!);
  }
  memory.set(p, typeof value === "string" ? new TextEncoder().encode(value) : value);
}
function list(folder: string): Entry[] {
  folder = path.resolve(folder);
  if (kind(folder) !== "folder") throw new Error("The folder was not found: " + folder);
  const result: Entry[] = [];
  for (const p of new Set([...memory.keys(), ...folders]))
    if (p !== folder && path.dirname(p) === folder)
      result.push({ path:p, kind:kind(p) as "file"|"folder", size:memory.get(p)?.length ?? 0 });
  return result;
}
const localFiles: FileLayer = {
  toolRoot: TOOL_ROOT,
  hostSentences: ["Answer Yes if you wrote this code.", "Read the licence summary in this run.", "Run the tool again.", "Run it again."],
  list, kind, size(p) {
    if (kind(p) === "none") throw new Error("The path was not found: " + p);
    return memory.get(path.resolve(p))?.length ?? (kind(p) === "file" ? read(p).length : 0);
  },
  readBytes: read, realPath: p => p, write, makeFolder,
  asset: name => read(path.join(TOOL_ROOT, name)), sha256,
  join:path.join, resolve:path.resolve, relative:path.relative,
  basename:path.basename, dirname:path.dirname, extname:path.extname,
  readEvents(p) {
    if (kind(p) === "none") return [];
    return read(p).toString("utf8").split("\n").filter(Boolean).map((line,i) => {
      const event = JSON.parse(line) as Event;
      if (event.seq !== i+1) throw new Error("The event sequence is not valid.");
      return event;
    });
  },
  append(p,event) { makeFolder(path.dirname(p)); write(p,(kind(p)==="file"?read(p).toString("utf8"):"")+JSON.stringify(event)+"\n"); },
  lock(p,_surface,action) {
    const lock=path.join(path.dirname(p),"events.lock");
    if (locks.has(lock)) throw new Error("Nothing was saved. Try again.");
    locks.add(lock); try { return action(); } finally { locks.delete(lock); }
  },
  writePrompt(p,text) { write(p,text); }
};
let remoteLayer: FileLayer | undefined;
export { localFiles as browserFiles };
export function setRemoteLayer(layer: FileLayer | undefined): void { remoteLayer = layer; }
export function getRemoteLayer(): FileLayer | undefined { return remoteLayer; }
export const files: FileLayer = new Proxy(localFiles, {
  get(target, key, receiver) {
    return Reflect.get(remoteLayer ?? target, key, receiver);
  }
});
export const existsSync = (p: string): boolean => files.kind(p)!=="none";
export function realpathSync(p: string): string {
  if (!remoteLayer && !existsSync(p)) throw new Error("The path was not found: " + p);
  return files.realPath(p);
}
export function statSync(p: string) {
  const k=files.kind(p);
  if(k==="none") throw new Error("The path was not found: " + p);
  return {size:files.size(p),isDirectory:()=>k==="folder",isFile:()=>k==="file",isSymbolicLink:()=>false};
}
export function lstatSync(p:string) {
  const stat=statSync(p);
  const link=(remoteLayer as (FileLayer & { isLink?: (p: string) => boolean }) | undefined)?.isLink?.(p) ?? false;
  return {...stat,isFile:()=>stat.isFile() && !link,isSymbolicLink:()=>link};
}
export function readlinkSync(p:string):string {
  if (!(remoteLayer as (FileLayer & { isLink?: (p: string) => boolean }) | undefined)?.isLink?.(p))
    throw new Error("The path is not a link.");
  return path.relative(path.dirname(p), files.realPath(p));
}
export function readFileSync(p:string,encoding:BufferEncoding):string;
export function readFileSync(p:string):Buffer;
export function readFileSync(p:string,encoding?:BufferEncoding):string|Buffer {
  const b=files.readBytes(p); return encoding?b.toString(encoding):b;
}
export function readdirSync(p:string):string[];
export function readdirSync(p:string,options:{withFileTypes:true}):Array<{name:string;isDirectory():boolean;isFile():boolean;isSymbolicLink():boolean}>;
export function readdirSync(p:string,options?:{withFileTypes:true}): string[] | Array<{name:string;isDirectory():boolean;isFile():boolean;isSymbolicLink():boolean}> {
  const entries=files.list(p);
  const isLink = (p: string) => (remoteLayer as (FileLayer & { isLink?: (p: string) => boolean }) | undefined)?.isLink?.(p) ?? false;
  return options?entries.map(e=>({name:path.basename(e.path),isDirectory:()=>e.kind==="folder",isFile:()=>e.kind==="file" && !isLink(e.path),isSymbolicLink:()=>isLink(e.path)})):entries.map(e=>path.basename(e.path));
}
export async function readFile(p:string,encoding:BufferEncoding):Promise<string>;
export async function readFile(p:string):Promise<Buffer>;
export async function readFile(p:string,encoding?:BufferEncoding):Promise<string|Buffer> { return encoding?readFileSync(p,encoding):readFileSync(p); }
export async function readdir(p:string,options:{withFileTypes:true}):Promise<Array<{name:string;isDirectory():boolean;isFile():boolean;isSymbolicLink():boolean}>>;
export async function readdir(p:string):Promise<string[]>;
export async function readdir(p:string,options?:{withFileTypes:true}) { return options?readdirSync(p,options):readdirSync(p); }
export async function stat(p:string) { return statSync(p); }
export async function access(p:string):Promise<void> { if(!existsSync(p)) throw new Error("The path was not found: "+p); }
export async function mkdir(p:string):Promise<void> { files.makeFolder(p); }
export async function writeFile(p:string,value:string|Uint8Array):Promise<void> { files.write(p,value); }
export function outputFiles(root: string): Record<string, Uint8Array> {
  const result: Record<string, Uint8Array> = {};
  function collect(folder: string): void {
    for (const entry of files.list(folder)) {
      if (entry.kind === "folder") collect(entry.path);
      else result[entry.path.slice(root.length+1)] = files.readBytes(entry.path);
    }
  }
  collect(root);
  return result;
}
