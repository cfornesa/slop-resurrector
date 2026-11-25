import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import Parser from "web-tree-sitter";

export type SymbolRecord = {
  id: string;
  kind: "function" | "class" | "variable" | "structure";
  name: string;
  file: string;
  startLine: number;
  endLine: number;
  signature: string | null;
  source: string;
};

export type RelationRecord = {
  from: string;
  to: string;
  kind: "calls" | "reads" | "writes" | "imports";
  source: string;
  reason?: string;
};

type TreeNode = {
  type: string;
  text: string;
  startPosition: { row: number; column: number };
  endPosition: { row: number };
  children: TreeNode[];
  namedChildren: TreeNode[];
  parent: TreeNode | null;
};

const WASM_DIR = resolve(dirname(new URL(import.meta.url).pathname), "../../node_modules/tree-sitter-wasms/out");
const MAX_SOURCE_BYTES = 128 * 1024;
const MAX_FILES_PER_RUN = 100;
const EXTENSIONS: Record<string, string> = {
  ".js": "tree-sitter-javascript.wasm", ".jsx": "tree-sitter-javascript.wasm", ".mjs": "tree-sitter-javascript.wasm", ".cjs": "tree-sitter-javascript.wasm",
  ".ts": "tree-sitter-typescript.wasm", ".mts": "tree-sitter-typescript.wasm", ".cts": "tree-sitter-typescript.wasm",
  ".tsx": "tree-sitter-tsx.wasm", ".py": "tree-sitter-python.wasm"
};

function nodesOfTypes(node: TreeNode, types: string[]): TreeNode[] {
  const method = (node as unknown as { descendantsOfType: (type: string | string[]) => TreeNode[] }).descendantsOfType;
  return method.call(node, types);
}
function firstDescendant(node: TreeNode, test: (current: TreeNode) => boolean): TreeNode | undefined {
  return nodesOfTypes(node, ["formal_parameters", "parameters", "typed_parameter"]).find(test);
}

function line(node: TreeNode): number { return node.startPosition.row + 1; }
function column(node: TreeNode): number { return node.startPosition.column; }
function endLine(node: TreeNode): number { return node.endPosition.row + 1; }
function nodeName(node: TreeNode): string | null {
  const field = (node as unknown as { childForFieldName?: (name: string) => TreeNode | null }).childForFieldName;
  const found = field?.call(node, "name") ?? field?.call(node, "pattern");
  return found?.text.replace(/^['"]|['"]$/g, "") ?? null;
}
function nodeField(node: TreeNode, name: string): TreeNode | null {
  const field = (node as unknown as { childForFieldName?: (name: string) => TreeNode | null }).childForFieldName;
  return field?.call(node, name) ?? null;
}
function nodeKey(node: TreeNode): string {
  const indexed = node as unknown as { startIndex?: number; endIndex?: number };
  return `${node.type}:${indexed.startIndex}:${indexed.endIndex}`;
}
function parentSymbol(node: TreeNode, symbolsByNode: Map<string, SymbolRecord>): SymbolRecord | undefined {
  let current: TreeNode | null = node;
  while (current) {
    const symbol = symbolsByNode.get(nodeKey(current));
    if (symbol) return symbol;
    current = current.parent;
  }
  return undefined;
}

export async function collectTreeSitter(repo: string, files: string[]): Promise<{ symbols: SymbolRecord[]; relations: RelationRecord[]; filesParsed: number; errors: string[] }> {
  await Parser.init();
  const parser = new Parser();
  const languages = new Map<string, Awaited<ReturnType<typeof Parser.Language.load>>>();
  const symbols: SymbolRecord[] = [];
  const relations: RelationRecord[] = [];
  const relationKeys = new Set<string>();
  const addRelation = (relation: RelationRecord): void => {
    const key = `${relation.from}\0${relation.to}\0${relation.kind}\0${relation.source}\0${relation.reason ?? ""}`;
    if (relationKeys.has(key)) return;
    relationKeys.add(key);
    relations.push(relation);
  };
  const errors: string[] = [];
  let filesParsed = 0;

  const parsePriority = (file: string): number => {
    const parts = file.split("/");
    if (parts.some((part) => ["migration-data", "vendor", "dist", "build", "coverage", ".next"].includes(part) || part.startsWith(".phase"))) return 2;
    return ["src", "apps", "packages"].includes(parts[0] ?? "") ? 0 : 1;
  };
  const orderedFiles = files.slice().sort((a, b) => parsePriority(a) - parsePriority(b) || a.localeCompare(b));
  for (const file of orderedFiles.slice(MAX_FILES_PER_RUN)) errors.push(`${file}: This file is beyond the ${MAX_FILES_PER_RUN}-file parser limit. It was not parsed.`);

  for (const file of orderedFiles.slice(0, MAX_FILES_PER_RUN)) {
    const wasm = EXTENSIONS[extname(file).toLowerCase()];
    if (!wasm) continue;
    try {
      const sourcePath = join(repo, file);
      if ((await stat(sourcePath)).size > MAX_SOURCE_BYTES) {
        errors.push(`${file}: This source file is larger than 128 KiB. It was not parsed.`);
        continue;
      }
      const languagePath = join(WASM_DIR, wasm);
      let language = languages.get(wasm);
      if (!language) { language = await Parser.Language.load(languagePath); languages.set(wasm, language); }
      parser.setLanguage(language);
      const source = await readFile(sourcePath, "utf8");
      const tree = parser.parse(source);
      if (!tree) throw new Error("Parser returned no syntax tree.");
      filesParsed += 1;
      const root = tree.rootNode as unknown as TreeNode;
      const symbolsByNode = new Map<string, SymbolRecord>();
      const local: SymbolRecord[] = [];
      for (const node of nodesOfTypes(root, ["function_declaration", "generator_function_declaration", "function_definition", "method_definition", "class_declaration", "class_definition", "interface_declaration", "type_alias_declaration", "enum_declaration", "struct_item", "variable_declarator", "assignment", "arrow_function", "function_expression"])) {
        const type = node.type;
        let kind: SymbolRecord["kind"] | undefined;
        let name = nodeName(node);
        if (["function_declaration", "generator_function_declaration", "function_definition", "method_definition"].includes(type)) kind = "function";
        else if (["class_declaration", "class_definition"].includes(type)) kind = "class";
        else if (["interface_declaration", "type_alias_declaration", "enum_declaration", "struct_item"].includes(type)) kind = "structure";
        else if (type === "variable_declarator" || type === "assignment") {
          const value = nodeField(node, "value");
          kind = type === "variable_declarator" && value && ["arrow_function", "function_expression"].includes(value.type) ? "function" : "variable";
          if (type === "assignment") name = node.children[0]?.text ?? name;
        }
        else if (["arrow_function", "function_expression"].includes(type)) {
          if (node.parent?.type === "variable_declarator") continue;
          kind = "function";
          name = name ?? `anonymous-${line(node)}-${(node as unknown as { startPosition: { column: number } }).startPosition.column + 1}`;
        }
        if (!kind || !name) continue;
        const functionNode = type === "variable_declarator" ? nodeField(node, "value") : node;
        const signature = kind === "function" ? firstDescendant(functionNode ?? node, (child) => /parameters|formal_parameters/.test(child.type))?.text ?? null : null;
        const record: SymbolRecord = { id: `${file}:${line(node)}:${column(node)}:${name}`, kind, name, file, startLine: line(node), endLine: endLine(node), signature, source: "tree-sitter" };
        symbols.push(record);
        local.push(record);
        symbolsByNode.set(nodeKey(node), record);
      }

      const definitions = new Map<string, SymbolRecord[]>();
      for (const symbol of local) {
        const values = definitions.get(symbol.name) ?? [];
        values.push(symbol);
        definitions.set(symbol.name, values);
      }
      for (const node of nodesOfTypes(root, ["call_expression", "call", "import_statement", "import_from_statement", "import_declaration", "identifier"])) {
        const owner = parentSymbol(node.parent ?? node, symbolsByNode);
        if (node.type === "call_expression" || node.type === "call") {
          const callee = node.children[0]?.text.replace(/\(.*$/s, "");
          if (callee && owner) {
            const candidates = definitions.get(callee) ?? [];
            addRelation(candidates.length === 1
              ? { from: owner.id, to: candidates[0]!.id, kind: "calls", source: "tree-sitter" }
              : { from: owner.id, to: "UNRESOLVED", kind: "calls", source: "tree-sitter", reason: candidates.length ? "The call name has more than one possible target." : `No definition for ${callee} exists in this file.` });
          }
        }
        if (["import_statement", "import_from_statement", "import_declaration"].includes(node.type) && owner) {
          addRelation({ from: owner.id, to: "UNRESOLVED", kind: "imports", source: "tree-sitter", reason: "The imported module is not resolved by the local extractor." });
        }
        if (node.type === "identifier" && owner && !/function|class|method|call/.test(node.parent?.type ?? "")) {
          const name = node.text;
          const candidates = definitions.get(name) ?? [];
          const declaration = node.parent?.type === "variable_declarator" || node.parent?.type === "assignment";
          if (!declaration && candidates.length === 1 && candidates[0]!.kind === "variable") {
            addRelation({ from: owner.id, to: candidates[0]!.id, kind: "reads", source: "tree-sitter" });
          }
        }
      }
      tree.delete();
    } catch (error) {
      errors.push(`${file}: ${error instanceof Error ? error.message : "The parser failed."}`);
    }
  }
  parser.delete();
  return { symbols, relations, filesParsed, errors };
}
