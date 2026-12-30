import Parser from "web-tree-sitter";
import { testBlockingRule } from "./start-test.js";
declare const PARSER_BYTES: string;
declare const GRAMMAR_BYTES: string;
const bytes = (base64: string): Uint8Array => Uint8Array.from(atob(base64), c => c.charCodeAt(0));
globalThis.onmessage = async (event: MessageEvent<string>): Promise<void> => {
  try {
    await testBlockingRule(event.data);
    await Parser.init({ wasmBinary: bytes(PARSER_BYTES) });
    const parser = new Parser();
    parser.setLanguage(await Parser.Language.load(bytes(GRAMMAR_BYTES)));
    const tree = parser.parse("export function add(a: number, b: number) { return a + b; }");
    const result = tree.rootNode.toString();
    tree.delete();
    parser.delete();
    postMessage({ ok: result.includes("function_declaration"), result });
  } catch (error) { postMessage({ ok: false, result: String(error) }); }
};
