import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SymbolRecord } from "../collectors/tree-sitter.js";

export type DuplicateShare = {
  symbol: SymbolRecord;
  duplicatedLines: number;
  nonBlankLines: number;
  share: number;
  largestRun: Array<{ file: string; line: number }>;
};

type SourceLine = { file: string; line: number; text: string };
type Window = { file: string; start: number; lines: SourceLine[] };

function codeLines(file: string, source: string): SourceLine[] {
  let inBlockComment = false;
  return source.split(/\r?\n/).flatMap((raw, index) => {
    let text = raw.trim();
    if (file.endsWith(".py")) {
      if (text.startsWith("#")) return [];
    } else {
      if (inBlockComment) {
        const end = text.indexOf("*/");
        if (end < 0) return [];
        text = text.slice(end + 2).trim();
        inBlockComment = false;
      }
      while (text.startsWith("/*")) {
        const end = text.indexOf("*/", 2);
        if (end < 0) { inBlockComment = true; return []; }
        text = text.slice(end + 2).trim();
      }
      if (text.startsWith("//") || text.startsWith("*")) return [];
    }
    return text.length > 3 ? [{ file, line: index + 1, text }] : [];
  });
}

export async function measureDuplicateShare(repo: string, files: string[], functions: SymbolRecord[]): Promise<DuplicateShare[]> {
  const linesByFile = new Map<string, SourceLine[]>();
  const rawLinesByFile = new Map<string, string[]>();
  for (const file of files) {
    const source = await readFile(join(repo, file), "utf8");
    rawLinesByFile.set(file, source.split(/\r?\n/));
    linesByFile.set(file, codeLines(file, source));
  }
  const windows = new Map<string, Window[]>();
  for (const [file, lines] of linesByFile) {
    for (let index = 0; index + 6 <= lines.length; index += 1) {
      const group = lines.slice(index, index + 6);
      const key = createHash("sha256").update(group.map((line) => line.text).join("\n")).digest("hex");
      const matches = windows.get(key) ?? [];
      matches.push({ file, start: index, lines: group });
      windows.set(key, matches);
    }
  }
  const duplicated = new Set<string>();
  const repeated = new Map<string, Window[]>();
  for (const [key, candidates] of windows) {
    const selected: Window[] = [];
    for (const candidate of candidates) {
      if (selected.some((other) => other.file === candidate.file && Math.abs(other.start - candidate.start) < 6)) continue;
      selected.push(candidate);
    }
    if (selected.length < 2) continue;
    repeated.set(key, selected);
    for (const window of selected) for (const line of window.lines) duplicated.add(`${line.file}:${line.line}`);
  }
  return functions.map((symbol) => {
    const inFunction = (line: SourceLine): boolean => line.file === symbol.file && line.line >= symbol.startLine && line.line <= symbol.endLine;
    const nonBlankLines = (rawLinesByFile.get(symbol.file) ?? []).slice(symbol.startLine - 1, symbol.endLine).filter((line) => line.trim().length > 0).length;
    const duplicatedLines = [...duplicated].filter((item) => {
      const split = item.lastIndexOf(":");
      return item.slice(0, split) === symbol.file && Number(item.slice(split + 1)) >= symbol.startLine && Number(item.slice(split + 1)) <= symbol.endLine;
    }).length;
    let largest: Window[] = [];
    for (const group of repeated.values()) if (group.some((window) => window.lines.some(inFunction)) && group.length > largest.length) largest = group;
    const anchor = largest.find((window) => window.lines.some(inFunction));
    const largestRun = anchor ? largest.filter((window) => window !== anchor).slice(0, 5).map((window) => ({ file: window.file, line: window.lines[0]!.line })) : [];
    return { symbol, duplicatedLines, nonBlankLines, share: nonBlankLines ? duplicatedLines / nonBlankLines : 0, largestRun };
  });
}
