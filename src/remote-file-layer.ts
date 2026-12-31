import type { Entry, FileLayer } from "./file-layer.js";
import { browserFiles as browser } from "./browser-file-layer.js";
import * as path from "./web/posix.js";
import type { RemoteTree, TreeEntry } from "./web/repo-host.js";
import type { Event } from "./play/types.js";

class Bytes extends Uint8Array {
  toString(encoding = "utf8"): string {
    if (encoding !== "utf8" && encoding !== "utf-8") throw new Error("The encoding is not supported.");
    return new TextDecoder("utf-8", { ignoreBOM: true }).decode(this);
  }
}
const buffer = (b: Uint8Array): Buffer => new Bytes(b) as unknown as Buffer;
export function remoteFileLayer(remote: RemoteTree, outsideKinds: ReadonlyMap<string, "file" | "folder"> = new Map()): FileLayer & {
  readonly host: "github"; readonly repoId: number; readonly submodules: number; readonly project: string; isLink(path: string): boolean;
} {
  const project = path.join("/slopres", remote.name);
  const tree = new Map<string, TreeEntry>();
  const folders = new Set<string>([project, "/slopres", "/", project + "/.git"]);
  const memory = new Map<string, Uint8Array>();
  const locks = new Set<string>();
  for (const entry of remote.tree) {
    const parts = entry.path.split("/");
    if (parts.some(p => !p || p === "." || p === "..")) throw new Error("The tree path is not valid.");
    const full = path.join(project, ...parts);
    tree.set(full, entry);
    if (entry.type === "tree" || entry.type === "commit") folders.add(full);
    for (let dir = path.dirname(full); dir !== "/"; dir = path.dirname(dir)) folders.add(dir);
  }
  const children = new Map<string, Set<string>>();
  function index(full: string): void {
    const parent = path.dirname(full);
    if (parent === full) return;
    let entries = children.get(parent);
    if (!entries) { entries = new Set(); children.set(parent, entries); }
    entries.add(full);
  }
  for (const full of tree.keys()) index(full);
  for (const full of folders) index(full);
  const encode = (s: string) => new TextEncoder().encode(s);
  memory.set(project + "/.git/HEAD", encode(remote.commit + "\n"));
  index(project + "/.git/HEAD");
  function rawKind(p: string): "file" | "folder" | "none" {
    return memory.has(p) || tree.get(p)?.type === "blob" ? "file" : folders.has(p) ? "folder" : "none";
  }
  function blob(p: string): Uint8Array {
    const entry = tree.get(p);
    if (!entry) throw new Error("The path was not found: " + p);
    if ((entry.size ?? 0) > 2 * 1024 * 1024) throw new Error("The file is over 2 MiB: " + p);
    const bytes = remote.blobs.get(entry.sha);
    if (!bytes) throw new Error("The file was not found: " + p);
    return bytes;
  }
  function real(p: string, reportOutside = false): string {
    p = path.resolve(p);
    const seen = new Set<string>();
    for (;;) {
      const parts = p.split("/").filter(Boolean);
      let current = "", changed = false;
      for (let i = 0; i < parts.length; i++) {
        current += "/" + parts[i];
        if (tree.get(current)?.mode !== "120000") continue;
        if (seen.has(current)) throw new Error("The path was not found: " + p);
        seen.add(current);
        const target = new TextDecoder().decode(blob(current));
        const dest = path.resolve(path.dirname(current), target);
        if (target.startsWith("/") || (dest !== project && !dest.startsWith(project + "/"))) {
          if (reportOutside) return path.join(dest, ...parts.slice(i + 1));
          throw new Error("The link leaves the repo.");
        }
        p = path.join(dest, ...parts.slice(i + 1));
        changed = true; break;
      }
      if (!changed) break;
    }
    if (rawKind(p) === "none") throw new Error("The path was not found: " + p);
    return p;
  }
  function kind(p: string): "file" | "folder" | "none" {
    p = path.resolve(p);
    if (p.startsWith(browser.toolRoot + "/")) return browser.kind(p);
    try { return rawKind(real(p)); } catch {
      // Recorded hosts can identify an outside target without reading its bytes.
      try { return outsideKinds.get(real(p, true)) ?? "none"; } catch { return "none"; }
    }
  }
  function read(p: string): Buffer {
    p = path.resolve(p);
    if (p.startsWith(browser.toolRoot + "/")) return browser.readBytes(p);
    p = real(p);
    const bytes = memory.get(p) ?? blob(p);
    return buffer(bytes);
  }
  function writable(p: string): string {
    p = path.resolve(p);
    if (p !== "/slopres-run" && !p.startsWith("/slopres-run/")) throw new Error("The path is read only.");
    return p;
  }
  function makeFolder(p: string): void {
    for (let dir = writable(p); dir !== "/"; dir = path.dirname(dir)) { folders.add(dir); index(dir); }
  }
  function write(p: string, value: string | Uint8Array): void {
    p = writable(p);
    if (!folders.has(path.dirname(p))) throw new Error("The folder was not found.");
    if (typeof value === "string" && path.basename(p) === "licence-summary.md")
      value = value.replaceAll("For the longer report, type: slopres licence --repo <path>", browser.hostSentences[1]!);
    if (typeof value === "string" && path.basename(p) === "report.html") {
      value = value.replace("Install or configure jscpd, then rerun this audit.", "This browser version cannot run jscpd. The command line tool can.");
      value = value.replace("</header>", "<p>The browser version writes no graph database. The browser version runs no MCP server.</p></header>");
      value = value.replaceAll("If you wrote it, add --own-code yes to the command.", browser.hostSentences[0]!)
        .replaceAll("add --own-code yes", browser.hostSentences[0]!)
        .replaceAll("type: slopres licence", browser.hostSentences[1]!)
        .replaceAll("run this command again", browser.hostSentences[2]!)
        .replaceAll("rerun this audit", browser.hostSentences[3]!);
    }
    index(p);
    memory.set(p, typeof value === "string" ? encode(value) : value);
  }
  function size(p: string): number {
    p = path.resolve(p);
    if (p.startsWith(browser.toolRoot + "/")) return browser.size(p);
    if (tree.get(p)?.mode === "120000") {
      const target = real(p, true);
      if (target !== project && !target.startsWith(project + "/")) return tree.get(p)?.size ?? 0;
    }
    p = real(p);
    return memory.get(p)?.length ?? tree.get(p)?.size ?? 0;
  }
  function list(p: string): Entry[] {
    p = real(p);
    if (rawKind(p) !== "folder") throw new Error("The folder was not found: " + p);
    const result: Entry[] = [];
    for (const full of children.get(p) ?? []) {
      if (full === p || path.dirname(full) !== p) continue;
      const k = rawKind(full);
      if (k !== "none") result.push({ path: full, kind: k, size: (() => { try { return size(full); } catch { return 0; } })() });
    }
    return result;
  }
  return {
    host: remote.host, repoId: remote.repoId, project,
    isLink: p => tree.get(path.resolve(p))?.mode === "120000",
    submodules: remote.tree.filter(e => e.type === "commit").length,
    toolRoot: browser.toolRoot, hostSentences: browser.hostSentences,
    list, kind, size, readBytes: read, realPath: p => real(p, true), write, makeFolder,
    asset: browser.asset, sha256: browser.sha256,
    join: path.join, resolve: path.resolve, relative: path.relative,
    basename: path.basename, dirname: path.dirname, extname: path.extname,
    readEvents(p) {
      if (kind(p) === "none") return [];
      return read(p).toString("utf8").split("\n").filter(Boolean).map((line, i) => {
        const event = JSON.parse(line) as Event;
        if (event.seq !== i + 1) throw new Error("The event sequence is not valid.");
        return event;
      });
    },
    append(p, event) {
      makeFolder(path.dirname(p));
      write(p, (kind(p) === "file" ? read(p).toString("utf8") : "") + JSON.stringify(event) + "\n");
    },
    lock(p, _surface, action) {
      const lock = path.join(path.dirname(p), "events.lock");
      if (locks.has(lock)) throw new Error("Nothing was saved. Try again.");
      locks.add(lock); try { return action(); } finally { locks.delete(lock); }
    },
    writePrompt(p, text) { write(p, text); }
  };
}
