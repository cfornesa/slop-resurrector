import { mkdir, writeFile, symlink } from "node:fs/promises";
import { resolve, join, dirname } from "node:path";
const base=resolve("../slop-resurrector-line3-stage3-inputs/limits");
async function put(name,files) {
  for(const [file,bytes] of Object.entries(files)) {
    const path=join(base,name,file);await mkdir(dirname(path),{recursive:true});await writeFile(path,bytes);
  }
}
await put("size",{"large.ts":"//"+"x".repeat(257*1024-2)});
await put("count",Object.fromEntries(Array.from({length:1001},(_,i)=>["src/f"+String(i).padStart(4,"0")+".ts","export const x = "+i+";\n"])));
await put("encoding",{"bom.ts":"\ufeffexport const x = 1;\n","crlf.ts":"export function f() {\r\n return 1;\r\n}\r\n","invalid.py":new Uint8Array([120,61,49,10,255,10])});
await put("html",{"code.ts":'export const html = "<script>alert(1)</script>";\n',"intent.md":"- FR-X-01: The tool shall show <script>alert(1)</script>.\n"});
await put("links",{"a.ts":"export const a = 1;\n"});
try {await symlink("a.ts",join(base,"links","inside.ts"));} catch {}
try {await symlink("../outside.ts",join(base,"links","outside.ts"));} catch {}
await put("outside-placeholder",{"unused.txt":""});
await writeFile(join(base,"outside.ts"),"export const outside = 1;\n");
