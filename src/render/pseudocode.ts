import { files } from "../node-file-layer.js";
import { readFile } from "../node-file-layer.js";
import { dirname, extname, join, resolve } from "../node-file-layer.js";
import Parser from "web-tree-sitter";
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

async function joinedStatements(file: string, source: string): Promise<Map<number, { text: string; end: number }>> {
  const grammars: Record<string, string> = { ".js": "javascript", ".jsx": "javascript", ".mjs": "javascript", ".cjs": "javascript", ".ts": "typescript", ".mts": "typescript", ".cts": "typescript", ".tsx": "tsx", ".py": "python" };
  const result = new Map<number, { text: string; end: number }>();
  const grammar = grammars[extname(file).toLowerCase()];
  if (!grammar) return result;
  await Parser.init();
  const parser = new Parser();
  try {
    const dir = "node_modules/tree-sitter-wasms/out";
    parser.setLanguage(await Parser.Language.load(files.asset(join(dir, `tree-sitter-${grammar}.wasm`))));
    const tree = parser.parse(source);
    if (!tree) throw new Error("The parser returned no syntax tree.");
    const visit = (node: Parser.SyntaxNode): void => {
      const headers = ["if_statement", "elif_clause", "while_statement"];
      const statements = ["lexical_declaration", "variable_declaration", "expression_statement", "return_statement", "assignment"];
      const unsupported = ["for_statement", "for_in_statement", "throw_statement", "raise_statement"];
      const header = headers.includes(node.type);
      const body = header || unsupported.includes(node.type) ? (node.childForFieldName("consequence") ?? node.childForFieldName("body")) : null;
      const end = body ? body.startIndex : node.endIndex;
      const raw = source.slice(node.startIndex, end).trimEnd();
      const startLine = node.startPosition.row + 1;
      const endLine = startLine + (raw.match(/\n/g)?.length ?? 0);
      if (endLine > startLine && (header || statements.includes(node.type) || unsupported.includes(node.type))) {
        const block = !header && (unsupported.includes(node.type) || node.descendantsOfType(["statement_block", "block"]).length > 0);
        const comments = node.descendantsOfType("comment").filter(c => c.startIndex < end);
        let clean = raw;
        for (const comment of comments.reverse()) {
          clean = clean.slice(0, comment.startIndex - node.startIndex) + clean.slice(comment.endIndex - node.startIndex);
        }
        const parts = clean.split(/\r?\n/).map(part => part.trim().replace(/\\$/, "").trim()).filter(Boolean);
        const joined = parts.reduce((text, part) => text + (!text || /[.(\[]$/.test(text) || /^[.,)\]]/.test(part) ? "" : " ") + part, "");
        result.set(startLine, { text: block ? "NOT RESOLVED" : joined, end: block && !unsupported.includes(node.type) ? startLine : endLine });
      }
      for (const child of node.namedChildren) visit(child);
      // An inline body shares the header anchor. Do not render either part alone.
      if (node.type === "if_statement" && body && body.type !== "statement_block" && body.type !== "block" &&
          body.startPosition.row === node.startPosition.row) {
        result.set(startLine, { text: "NOT RESOLVED", end: body.endPosition.row + 1 });
      }
    };
    visit(tree.rootNode);
    tree.delete();
    return result;
  } finally { parser.delete(); }
}

export async function renderPseudocode(repo: string, symbols: SymbolRecord[]): Promise<PseudocodeFunction[]> {
  const functions: PseudocodeFunction[] = [];
  const sourceLines = new Map<string, string[]>();
  const joins = new Map<string, Map<number, { text: string; end: number }>>();
  for (const symbol of symbols.filter((item) => item.kind === "function")) {
    let source = sourceLines.get(symbol.file);
    if (!source) {
      source = (await readFile(join(repo, symbol.file), "utf8")).split(/\r?\n/);
      sourceLines.set(symbol.file, source);
      joins.set(symbol.file, await joinedStatements(symbol.file, source.join("\n")));
    }
    const lines: PseudocodeLine[] = [];
    for (let index = symbol.startLine; index <= symbol.endLine; index += 1) {
      const joined = joins.get(symbol.file)?.get(index);
      const text = joined?.text === "NOT RESOLVED" ? "NOT RESOLVED" : sentenceFor(joined?.text ?? source[index - 1] ?? "");
      if (text) lines.push({ text, file: symbol.file, line: index, anchor: `${symbol.file}:${index}` });
      if (joined) index = joined.end;
    }
    if (!lines.length) lines.push({ text: "NOT RESOLVED", file: symbol.file, line: symbol.startLine, anchor: `${symbol.file}:${symbol.startLine}` });
    functions.push({ id: symbol.id, name: symbol.name, file: symbol.file, startLine: symbol.startLine, endLine: symbol.endLine, lines });
  }
  return functions;
}
