import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SymbolRecord } from "../collectors/tree-sitter.js";

export type PseudocodeLine = { text: string; file: string; line: number; anchor: string };
export type PseudocodeFunction = { id: string; name: string; file: string; startLine: number; endLine: number; lines: PseudocodeLine[] };

function sentenceFor(raw: string): string | null {
  const rawTrimmed = raw.trim();
  if (/\b(?:await|async|lambda|yield)\b|=>/.test(rawTrimmed) || /;\s*(?:const|let|var)\b/.test(rawTrimmed)) return "NOT RESOLVED";
  const line = raw.trim().replace(/;\s*$/, "");
  if (!line || /^[{}]+$/.test(line) || /^\/\//.test(line) || /^#/.test(line)) return null;
  if (line.includes(";")) return "NOT RESOLVED";
  let match = line.match(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)/) ?? line.match(/^def\s+(\w+)/);
  if (match) return `Start ${match[1]}.`;
  match = line.match(/^if\s*\((.*)\)\s*\{?$/) ?? line.match(/^if\s+(.+):$/);
  if (match) return match[1]!.length < 80 && !/\b(?:this|super|new|await|async|typeof|instanceof|function|class)\b|=>|`|[{}]/.test(match[1]!) ? `Check condition ${match[1]}.` : "NOT RESOLVED";
  match = line.match(/^for\s*\(\s*(?:const|let|var)\s+(\w+)\s+of\s+(.+)\)\s*\{?$/);
  if (match) return match[2]!.length < 60 && !/\b(?:this|super|new|await|async|typeof|instanceof)\b|=>|`|[{}()]/.test(match[2]!) ? `For each ${match[1]} in ${match[2]}, repeat the following actions.` : "NOT RESOLVED";
  match = line.match(/^while\s*\((.*)\)\s*\{?$/);
  if (match) return match[1]!.length < 60 && !/\b(?:this|super|new|await|async|typeof|instanceof)\b|=>|`|[{}()]/.test(match[1]!) ? `Repeat the actions while ${match[1]}.` : "NOT RESOLVED";
  if (/^for\s*\(/.test(line)) return "NOT RESOLVED";
  const expression = line.replace(/^(?:const|let|var)\s+/, "");
  if (/\b(?:await|async|lambda|yield|let|const|var|def|function|class)\b/.test(expression)) return "NOT RESOLVED";
  if (/^try\s*\{?$/.test(line)) return "Attempt the next actions.";
  match = line.match(/^catch\s*(?:\(([^)]*)\))?\s*\{?$/);
  if (match) return match[1] ? `If an error occurs, handle error ${match[1]}.` : "If an error occurs, handle it.";
  match = line.match(/^else\s*(?:if\s*\((.*)\))?\s*\{?$/);
  if (match) return match[1] ? (!/\b(?:this|super|new|await|async|typeof|instanceof)\b|=>|`|[{}\[\]()]/.test(match[1]!) ? "NOT RESOLVED" : `Check the alternate condition ${match[1]}.`) : "Use the alternate path.";
  match = line.match(/^return\b\s*(.*)$/);
  if (match) return match[1] ? (match[1]!.length < 80 && !/\b(?:this|super|new|await|async|typeof|instanceof|function|class)\b|=>|`|[{}]/.test(match[1]!) && !/\w+\s*\(/.test(match[1]!) ? `Return ${match[1]}.` : "NOT RESOLVED") : "Return.";
  match = line.match(/^(?:(?:const|let|var)\s+)?([A-Za-z_$][\w$.[\]]*)\s*=\s*(.+)$/) ?? line.match(/^([A-Za-z_]\w*)\s*:\s*[^=]+\s*=\s*(.+)$/);
  if (match) return match[2]!.length < 80 && !/\b(?:this|super|new|await|async|typeof|instanceof|let|const|var|def|function|class|as)\b|=>|`|[{}\[\]]|\w+\s*\(/.test(`${match[1]} ${match[2]}`) ? `Set ${match[1]} to ${match[2]}.` : "NOT RESOLVED";
  match = line.match(/^([A-Za-z_$][\w$.[\]]*)\s*\((.*)\)\s*$/);
  if (match) return match[2] ? (match[2]!.length < 80 && !/\b(?:this|super|new|await|async|typeof|instanceof|let|const|var|def|function|class|as)\b|=>|`|[{}\[\]()]|\w+\s*\(/.test(`${match[1]} ${match[2]}`) ? `Call ${match[1]} with ${match[2]}.` : "NOT RESOLVED") : `Call ${match[1]}.`;
  return "NOT RESOLVED";
}

export async function renderPseudocode(repo: string, symbols: SymbolRecord[]): Promise<PseudocodeFunction[]> {
  const functions: PseudocodeFunction[] = [];
  const sourceLines = new Map<string, string[]>();
  for (const symbol of symbols.filter((item) => item.kind === "function")) {
    let source = sourceLines.get(symbol.file);
    if (!source) {
      source = (await readFile(join(repo, symbol.file), "utf8")).split(/\r?\n/);
      sourceLines.set(symbol.file, source);
    }
    const lines: PseudocodeLine[] = [];
    for (let index = symbol.startLine; index <= symbol.endLine; index += 1) {
      const text = sentenceFor(source[index - 1] ?? "");
      if (text) lines.push({ text, file: symbol.file, line: index, anchor: `${symbol.file}:${index}` });
    }
    if (!lines.length) lines.push({ text: "NOT RESOLVED", file: symbol.file, line: symbol.startLine, anchor: `${symbol.file}:${symbol.startLine}` });
    functions.push({ id: symbol.id, name: symbol.name, file: symbol.file, startLine: symbol.startLine, endLine: symbol.endLine, lines });
  }
  return functions;
}
