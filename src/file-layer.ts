import type { Event } from "./play/types.js";

export type Entry = { path: string; kind: "file" | "folder"; size: number };
export interface FileLayer {
  list(folder: string): Entry[];
  kind(path: string): "file" | "folder" | "none";
  size(path: string): number;
  readBytes(path: string): Buffer;
  realPath(path: string): string;
  write(path: string, bytes: string | Uint8Array): void;
  makeFolder(path: string): void;
  asset(name: string): Buffer;
  sha256(data: string | Uint8Array): string;
  join(...paths: string[]): string;
  resolve(...paths: string[]): string;
  relative(from: string, to: string): string;
  basename(path: string): string;
  dirname(path: string): string;
  extname(path: string): string;
  readEvents(path: string): Event[];
  append(path: string, event: Event): void;
  lock<T>(path: string, surface: string, action: () => T): T;
  writePrompt(path: string, text: string): void;
  readonly toolRoot: string;
  readonly hostSentences: readonly string[];
}
