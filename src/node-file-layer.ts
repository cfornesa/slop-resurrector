import * as fs from "node:fs";
import * as path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import type { Dirent } from "node:fs";
import type { Entry, FileLayer } from "./file-layer.js";
import type { Event } from "./play/types.js";

const toolRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entries = new WeakMap<Entry, Dirent>();

export const files: FileLayer = {
  toolRoot,
  hostSentences: ["add --own-code yes", "type: slopres licence", "run this command again", "rerun this audit"],
  list(folder) {
    return fs.readdirSync(folder, { withFileTypes: true }).map(dirent => {
      const full = path.join(folder, dirent.name);
      const entry: Entry = { path: full, kind: dirent.isDirectory() ? "folder" : "file", size: 0 };
      // A directory entry can be a broken link. Its name must remain visible.
      try { entry.size = fs.statSync(full).size; } catch { /* The caller can read the entry to get its error. */ }
      entries.set(entry, dirent);
      return entry;
    });
  },
  kind(p) {
    try {
      const stat = fs.statSync(p);
      return stat.isFile() ? "file" : stat.isDirectory() ? "folder" : "none";
    } catch { return "none"; }
  },
  size: p => fs.statSync(p).size,
  readBytes: p => fs.readFileSync(p),
  realPath: p => fs.realpathSync(p),
  write: (p, bytes) => { fs.writeFileSync(p, bytes); },
  makeFolder: p => { fs.mkdirSync(p, { recursive: true }); },
  asset: name => fs.readFileSync(path.resolve(toolRoot, name)),
  sha256: data => createHash("sha256").update(data).digest("hex"),
  join: path.join, resolve: path.resolve, relative: path.relative,
  basename: path.basename, dirname: path.dirname, extname: path.extname,
  readEvents(p) {
    if (!fs.existsSync(p)) return [];
    return fs.readFileSync(p, "utf8").split("\n").filter(Boolean).map((line, index) => {
      const event = JSON.parse(line) as Event;
      if (event.seq !== index + 1) throw new Error("The event sequence is not valid.");
      return event;
    });
  },
  append(p, event) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.appendFileSync(p, JSON.stringify(event) + "\n", "utf8");
  },
  lock(p, surface, action) {
    const folder = path.dirname(p);
    fs.mkdirSync(folder, { recursive: true });
    const lock = path.join(folder, "events.lock");
    let fd: number;
    try { fd = fs.openSync(lock, "wx"); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") {
        let owner = "surface";
        try { owner = JSON.parse(fs.readFileSync(lock, "utf8")).surface || owner; } catch { /* The record can be incomplete or removed. */ }
        throw new Error(`The ${owner} is using the play log now. Nothing was saved. Try again. If no slopres program runs, delete this file: ${lock}.`);
      }
      throw error;
    }
    try {
      fs.writeFileSync(fd, JSON.stringify({ surface, pid: process.pid, time: new Date().toISOString() }));
      return action();
    } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
  },
  writePrompt(p, text) {
    try { fs.writeFileSync(p, text, { encoding: "utf8", flag: "wx" }); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST" ||
          fs.realpathSync(p) !== p || fs.readFileSync(p, "utf8") !== text) throw error;
    }
  }
};

// Preserve directory entry kinds for callers that must distinguish links from files.
export function readdirSync(folder: string): string[];
export function readdirSync(folder: string, options: { withFileTypes: true }): Dirent[];
export function readdirSync(folder: string, options?: { withFileTypes: true }): string[] | Dirent[] {
  const list = files.list(folder);
  const result = list.map(entry => entries.get(entry)!);
  return options ? result : result.map(entry => entry.name);
}
export function readFileSync(p: string, encoding: BufferEncoding): string;
export function readFileSync(p: string): Buffer;
export function readFileSync(p: string, encoding?: BufferEncoding): string | Buffer {
  const bytes = files.readBytes(p);
  return encoding ? bytes.toString(encoding) : bytes;
}
export async function readFile(p: string, encoding: BufferEncoding): Promise<string>;
export async function readFile(p: string): Promise<Buffer>;
export async function readFile(p: string, encoding?: BufferEncoding): Promise<string | Buffer> {
  return encoding ? readFileSync(p, encoding) : readFileSync(p);
}
export async function readdir(p: string, options: { withFileTypes: true }): Promise<Dirent[]>;
export async function readdir(p: string): Promise<string[]>;
export async function readdir(p: string, options?: { withFileTypes: true }): Promise<string[] | Dirent[]> {
  return options ? readdirSync(p, options) : readdirSync(p) as string[];
}
export const existsSync = fs.existsSync;
export const realpathSync = files.realPath;
export const statSync = fs.statSync;
export const lstatSync = fs.lstatSync;
export const readlinkSync = fs.readlinkSync;
export async function access(p: string): Promise<void> { fs.accessSync(p); }
export async function stat(p: string): Promise<fs.Stats> { return fs.statSync(p); }
export async function mkdir(p: string, _options?: { recursive: true }): Promise<void> { files.makeFolder(p); }
export async function writeFile(p: string, data: string | Uint8Array): Promise<void> { files.write(p, data); }
export const sha256 = files.sha256;
export const { join, resolve, relative, basename, dirname, extname } = files;
export { isAbsolute, sep } from "node:path";
