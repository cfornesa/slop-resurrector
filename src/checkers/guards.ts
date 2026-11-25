import { dirname, extname, join, resolve } from "node:path";
import Parser from "web-tree-sitter";

type Node = { type: string; text: string; startIndex: number; endIndex: number; startPosition: { row: number; column: number }; children: Node[]; namedChildren: Node[]; parent: Node | null; childForFieldName?: (name: string) => Node | null; descendantsOfType?: (type: string | string[]) => Node[] };
type Verdict = { guarded: boolean; indeterminate?: string };
const WASM_DIR = resolve(dirname(new URL(import.meta.url).pathname), "../../node_modules/tree-sitter-wasms/out");
const field = (n: Node, name: string): Node | null => n.childForFieldName?.(name) ?? null;
const desc = (n: Node, types: string[]): Node[] => n.descendantsOfType?.(types) ?? [];
const same = (a: Node | null, b: Node): boolean => !!a && a.startIndex === b.startIndex && a.endIndex === b.endIndex;
const isFn = (n: Node): boolean => ["function_declaration", "generator_function_declaration", "function_expression", "arrow_function", "method_definition"].includes(n.type);

function nameTest(n: Node | null, name: string): boolean {
  if (!n) return false;
  if (["parenthesized_expression", "expression_statement"].includes(n.type)) return nameTest(n.namedChildren[0] ?? null, name);
  const s = n.text.replace(/\s+/g, "");
  if (s === name) return true;
  if (n.type === "binary_expression" && /&&/.test(n.text)) return n.namedChildren.some(child => nameTest(child, name));
  if (["binary_expression", "comparison_expression"].includes(n.type)) {
    const bits = n.namedChildren; const op = n.children.find(c => !c.namedChildren.length && /^(?:!=|!==|==|===)$/.test(c.text))?.text;
    if (bits.length >= 2 && op && ((bits[0]!.text === name && /^(?:!=|!==)$/.test(op) && /^(?:null|undefined)$/.test(bits[1]!.text)) || (bits[1]!.text === name && /^(?:!=|!==)$/.test(op) && /^(?:null|undefined)$/.test(bits[0]!.text)))) return true;
    if (bits.length >= 2 && /^(?:!==|!=)$/.test(op ?? "") && bits[0]!.text.replace(/\s+/g, "") === `typeof${name}` && /["']undefined["']/.test(bits[1]!.text)) return true;
    if (bits.length >= 2 && /instanceof/.test(n.text) && bits[0]!.text === name) return true;
  }
  return false;
}
function nonNullValue(n: Node | null): boolean { return !!n && !/^(?:null|undefined)$/.test(n.text.trim()); }
function statements(block: Node): Node[] { return block.namedChildren; }
function assignmentOf(n: Node, name: string): boolean {
  if (["assignment_expression", "augmented_assignment", "assignment"].includes(n.type)) return (field(n, "left") ?? n.children[0])?.text.replace(/\s+/g, "") === name;
  if (["expression_statement", "statement"].includes(n.type)) return desc(n, ["assignment_expression", "augmented_assignment", "assignment"]).some(a => assignmentOf(a, name));
  return ["update_expression"].includes(n.type) && n.text.replace(/\+\+|--/g, "").trim() === name;
}
function exitsWhenGuardFails(n: Node, name: string): boolean {
  if (n.type !== "if_statement") return false;
  const condition = field(n, "condition"); const consequent = field(n, "consequence") ?? n.namedChildren.at(-1);
  const exit = !!consequent && [consequent, ...desc(consequent, ["return_statement", "throw_statement", "break_statement", "continue_statement"])].some(e => ["return_statement", "throw_statement", "break_statement", "continue_statement"].includes(e.type) && (() => { if (same(e, consequent)) return true; let p = e.parent; while (p && !same(p, consequent)) { if (isFn(p)) return false; p = p.parent; } return !!p; })());
  if (!exit || !condition) return false;
  const c = condition.text.replace(/[\s()]/g, "");
  return c === `!${name}` || c === `${name}==null` || c === `${name}===null` || c === `${name}==undefined` || c === `${name}===undefined` || c === `null==${name}` || c === `null===${name}`;
}

export async function readNullUseGuard(file: string, source: string, functionStartLine: number, declarationLine: number, useLine: number, name: string, useColumn?: number): Promise<Verdict> {
  const ext = extname(file).toLowerCase(); const wasm = ext === ".tsx" ? "tree-sitter-tsx.wasm" : [".js", ".jsx", ".mjs", ".cjs"].includes(ext) ? "tree-sitter-javascript.wasm" : "tree-sitter-typescript.wasm";
  let parser: Parser | undefined;
  try {
    await Parser.init(); parser = new Parser(); parser.setLanguage(await Parser.Language.load(join(WASM_DIR, wasm)));
    const tree = parser.parse(source); if (!tree) return { guarded: false, indeterminate: "the function syntax tree could not be read" };
    const root = tree.rootNode as unknown as Node;
    const fn = desc(root, ["function_declaration", "generator_function_declaration", "function_definition", "method_definition", "arrow_function", "function_expression"]).find(n => n.startPosition.row + 1 === functionStartLine);
    if (!fn) return { guarded: false, indeterminate: "the function construct could not be placed" };
    const identifiers = desc(fn, ["identifier", "property_identifier", "shorthand_property_identifier"]);
    const use = identifiers.find(n => n.text === name && n.startPosition.row + 1 === useLine && (useColumn === undefined || n.startPosition.column === useColumn) && ((n.parent && ["member_expression", "optional_member_expression", "call_expression"].includes(n.parent.type) && (same(field(n.parent, "object") ?? n.parent.children[0] ?? null, n) || same(field(n.parent, "function") ?? n.parent.children[0] ?? null, n))) || n.parent?.type === "binary_expression" && /\?\?/.test(n.parent.text) && same(field(n.parent, "left") ?? n.parent.namedChildren[0] ?? null, n)));
    if (!use) return { guarded: false, indeterminate: "the use construct could not be placed" };
    let p: Node | null = use.parent;
    while (p && !same(p, fn)) { if (isFn(p)) return { guarded: false, indeterminate: "the name can change before the callback runs" }; if (["switch_statement", "switch_case", "for_in_statement", "for_of_statement"].includes(p.type)) return { guarded: false, indeterminate: `the ${p.type} construct is not read by the guard set` }; p = p.parent; }
    const optional = use.parent?.text.includes("?.") || (use.parent?.type === "binary_expression" && /^\s*\w+\s*\?\?/.test(use.parent.text));
    if (optional) return { guarded: true };
    p = use.parent;
    while (p && !same(p, fn)) {
      if (["while_statement", "for_statement"].includes(p.type)) {
        const cond = field(p, "condition") ?? p.namedChildren.find(c => c.type !== "statement_block"); const body = field(p, "body") ?? p.namedChildren.at(-1);
        if (body && use.startIndex >= body.startIndex && use.endIndex <= body.endIndex && nameTest(cond ?? null, name)) {
          const mutation = desc(body, ["assignment_expression", "augmented_assignment", "assignment", "update_expression"]).find(a => assignmentOf(a, name) && a.endIndex <= use.startIndex);
          if (mutation) return { guarded: false };
        }
      }
      p = p.parent;
    }
    p = use.parent;
    while (p && !same(p, fn)) {
      if (p.type === "binary_expression" && /&&/.test(p.text)) {
        const left = field(p, "left") ?? p.namedChildren[0]; const right = field(p, "right") ?? p.namedChildren[1];
        if (left && right && use.startIndex >= right.startIndex && nameTest(left, name)) return { guarded: true };
      }
      if (p.type === "ternary_expression" || p.type === "conditional_expression") {
        const cond = field(p, "condition") ?? p.namedChildren[0]; const yes = field(p, "consequence") ?? field(p, "true_expression") ?? p.namedChildren[1];
        if (cond && yes && use.startIndex >= yes.startIndex && use.endIndex <= yes.endIndex && nameTest(cond, name)) return { guarded: true };
      }
      if (p.type === "if_statement") {
        const cond = field(p, "condition"); const cons = field(p, "consequence") ?? p.namedChildren[1];
        if (cons && use.startIndex >= cons.startIndex && use.endIndex <= cons.endIndex && nameTest(cond, name)) return { guarded: true };
      }
      if (["while_statement", "for_statement"].includes(p.type)) {
        const cond = field(p, "condition") ?? p.namedChildren.find(c => c.type !== "statement_block"); const body = field(p, "body") ?? p.namedChildren.at(-1);
        if (body && use.startIndex >= body.startIndex && use.endIndex <= body.endIndex && nameTest(cond ?? null, name)) {
          const mutation = desc(body, ["assignment_expression", "augmented_assignment", "assignment", "update_expression"]).find(a => assignmentOf(a, name) && a.endIndex <= use.startIndex);
          return { guarded: !mutation };
        }
      }
      if (["statement_block", "block"].includes(p.type)) {
        const list = statements(p); const at = list.findIndex(s => use.startIndex >= s.startIndex && use.endIndex <= s.endIndex);
        for (const stmt of list.slice(0, at)) {
          if (stmt.startPosition.row + 1 <= declarationLine) continue;
          if (exitsWhenGuardFails(stmt, name)) return { guarded: true };
          if (assignmentOf(stmt, name) && desc(stmt, ["assignment_expression", "augmented_assignment", "assignment"]).some(a => assignmentOf(a, name) && nonNullValue(field(a, "right") ?? a.namedChildren[1] ?? null))) return { guarded: true };
        }
      }
      p = p.parent;
    }
    return { guarded: false };
  } catch { return { guarded: false, indeterminate: "the syntax construct could not be read" }; }
  finally { parser?.delete(); }
}
