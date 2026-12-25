import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { SymbolRecord } from "../collectors/tree-sitter.js";
import { renderPseudocode } from "./pseudocode.js";

async function render(body: string, python = false): Promise<string[]> {
  const dir = await mkdtemp(join(tmpdir(), "pseudocode-"));
  const file = python ? "case.py" : "case.ts";
  const source = python
    ? `def example():\n${body.split("\n").map(s => "    " + s).join("\n")}\n`
    : `function example() {\n${body}\n}\n`;
  const symbol: SymbolRecord = { id: "example", kind: "function", name: "example", file,
    startLine: 1, endLine: source.split("\n").length - 1, signature: null, shape: "function",
    property: null, host: null, metrics: null, source: "tree-sitter" };
  try {
    await writeFile(join(dir, file), source);
    const [result] = await renderPseudocode(dir, [symbol]);
    return result!.lines.filter(line => line.line > 1).map(line => line.text);
  } finally { await rm(dir, { recursive: true, force: true }); }
}

const cases: [string, string, string, boolean?][] = [
  ["trailing operator", "const total = alpha +\n beta;", "Set total to alpha + beta."],
  ["leading operator", "const total = alpha\n + 42;", "Set total to alpha + 42."],
  ["ternary", "const total = alpha > 1\n ? 3 : 4;", "Set total to alpha > 1 ? 3 : 4."],
  ["member chain", "const total = alpha\n .beta;", "Set total to alpha.beta."],
  ["callback chain", "const names = items\n .map(x => x.name);", "NOT RESOLVED"],
  ["return parentheses", "return (\n alpha + beta\n);", "Return (alpha + beta)."],
  ["Python continuation", "total = alpha + \\\n beta", "Set total to alpha + beta.", true],
  ["comment", "const total = alpha + // first\n beta;", "Set total to alpha + beta."],
  ["call arguments", "send(\n alpha,\n beta\n);", "Call send with alpha, beta."],
  ["condition", "if (alpha > 1 &&\n beta > 2) {\n}", "Check condition alpha > 1 && beta > 2."],
  ["value on next line", "const total =\n alpha;", "Set total to alpha."],
  ["Python parentheses", "total = (alpha +\n beta)", "NOT RESOLVED", true],
  ["for header", "for (const x of\n items) {\n}", "NOT RESOLVED"],
  ["throw", "throw (\n error\n);", "NOT RESOLVED"],
  ["return operator", "return alpha &&\n beta;", "Return alpha && beta."],
  ["return newline", "return\n alpha + 5;", "Return."]
];
for (const [name, body, expected, python] of cases) {
  test(`PSE-03 ${name}`, async () => {
    const lines = await render(body, python);
    assert.equal(lines[0], expected);
    if (name !== "return newline") assert.deepEqual(lines, [expected]);
  });
}

test("PSE-03 inline body and split inline body", async () => {
  for (const body of ['if (id === "FR-IF-02") return interfaces();', "if (x) return foo();",
    "if (x) return alpha +\n beta;", "if (x) return foo(\n beta);"]) {
    const lines = await render(body);
    assert.deepEqual(lines, ["NOT RESOLVED"], body);
    assert.ok(!lines.some(line => line.startsWith("Check condition")));
  }
});
