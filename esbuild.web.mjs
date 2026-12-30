import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const base64 = async path => (await readFile(path)).toString("base64");
await mkdir("dist/web", { recursive: true });
const worker = await build({
  entryPoints: ["src/web/probe-worker.ts"], bundle: true, platform: "browser",
  format: "iife", write: false, external: ["fs", "path"],
  define: {
    PARSER_BYTES: JSON.stringify(await base64("node_modules/web-tree-sitter/tree-sitter.wasm")),
    GRAMMAR_BYTES: JSON.stringify(await base64("node_modules/tree-sitter-wasms/out/tree-sitter-typescript.wasm"))
  }
});
await build({
  entryPoints: ["src/web/start.ts"], bundle: true, platform: "browser",
  format: "iife", outfile: "dist/web/start.js",
  define: { WORKER_SOURCE: JSON.stringify(worker.outputFiles[0].text) }
});
await writeFile("dist/web/index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'; webrtc 'block'">
<title>Slop Resurrector start test</title><script defer src="./start.js"></script></head><body><pre>Testing the blocking rule.</pre></body></html>`);
