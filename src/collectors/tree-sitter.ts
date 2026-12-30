import { files as fileLayer } from "../node-file-layer.js";
import { readFile, stat } from "../node-file-layer.js";
import { dirname, extname, join, resolve, sep } from "../node-file-layer.js";
import Parser from "web-tree-sitter";

export type SymbolRecord = { id: string; kind: "function" | "class" | "variable" | "structure"; name: string; file: string; startLine: number; endLine: number; signature: string | null; shape: "function" | "method" | "constructor" | "closure-argument" | "closure-returned" | "closure-stored" | "closure-invoked" | "closure-other" | null; property: string | null; host: string | null; metrics: { branches: number; maxNesting: number } | null; required?: number; max?: number | null; rest?: boolean; decorated?: boolean; overloaded?: boolean; sharedName?: boolean; exported?: boolean; source: string };
export type RelationRecord = { from: string; to: string; kind: "calls" | "reads" | "writes" | "imports"; source: string; callLine?: number; argumentCount?: number; spread?: boolean; member?: string; via?: "call" | "argument" | "callback" | "reference" | "import"; reason?: string; reasonClass?: "LIBRARY" | "NOT-PARSED" | "NOT-FOUND" | "AMBIGUOUS" | "UNRESOLVED" };
type Node = { type: string; text: string; startPosition: { row: number; column: number }; endPosition: { row: number }; children: Node[]; namedChildren: Node[]; parent: Node | null; startIndex?: number; endIndex?: number; childForFieldName?: (name: string) => Node | null; descendantsOfType?: (type: string | string[]) => Node[] };
type ImportBinding = { local: string; imported: string; specifier: string; namespace: boolean; line: number };
type FileUnit = { file: string; root: Node; nodes: Map<string, SymbolRecord>; symbols: SymbolRecord[]; exports: Map<string, SymbolRecord>; imports: ImportBinding[]; source: string };

export type TopLevelBlock = { startLine: number; endLine: number; lines: number; branches: number; maxNesting: number; text: string };

const WASM_DIR = "node_modules/tree-sitter-wasms/out";
const MAX_SOURCE_BYTES = 256 * 1024;
const MAX_FILES_PER_RUN = 1000;
const EXTENSIONS: Record<string, string> = { ".js": "tree-sitter-javascript.wasm", ".jsx": "tree-sitter-javascript.wasm", ".mjs": "tree-sitter-javascript.wasm", ".cjs": "tree-sitter-javascript.wasm", ".ts": "tree-sitter-typescript.wasm", ".mts": "tree-sitter-typescript.wasm", ".cts": "tree-sitter-typescript.wasm", ".tsx": "tree-sitter-tsx.wasm", ".py": "tree-sitter-python.wasm" };
const keyOf = (n: Node): string => `${n.type}:${n.startIndex}:${n.endIndex}`;
const line = (n: Node): number => n.startPosition.row + 1;
const field = (n: Node, name: string): Node | null => n.childForFieldName?.(name) ?? null;
const descendants = (n: Node, types: string[]): Node[] => n.descendantsOfType?.(types) ?? [];
const idName = (n: Node): string | null => (field(n, "name") ?? field(n, "pattern"))?.text.replace(/^['"]|['"]$/g, "") ?? null;
const isImport = (n: Node): boolean => ["import_statement", "import_from_statement", "import_declaration", "export_statement"].includes(n.type);

function functionMetrics(fn: Node, file: string): { branches: number; maxNesting: number } {
  const python = extname(file).toLowerCase() === ".py";
  const branchNodes = new Set(python
    ? ["if_statement", "elif_clause", "for_statement", "while_statement", "except_clause", "except_group_clause", "case_clause", "conditional_expression"]
    : ["if_statement", "for_statement", "for_in_statement", "while_statement", "do_statement", "switch_case", "catch_clause", "ternary_expression"]);
  const nestingNodes = new Set(python
    ? ["if_statement", "for_statement", "while_statement", "try_statement", "match_statement"]
    : ["if_statement", "for_statement", "for_in_statement", "while_statement", "do_statement", "switch_statement", "try_statement"]);
  const functionNodes = new Set(python
    ? ["function_definition", "lambda", "class_definition"]
    : ["function_declaration", "function_expression", "generator_function", "generator_function_declaration", "arrow_function", "method_definition", "function_signature"]);
  let branches = 0;
  let maxNesting = 0;
  const visit = (node: Node, depth: number): void => {
    if (functionNodes.has(node.type)) return;
    if (branchNodes.has(node.type)) branches += 1;
    const addsNesting = nestingNodes.has(node.type) && !(node.type === "if_statement" && node.parent?.type === "else_clause");
    const childDepth = addsNesting ? depth + 1 : depth;
    if (addsNesting) maxNesting = Math.max(maxNesting, childDepth);
    for (const child of node.namedChildren) visit(child, childDepth);
  };
  const body = field(fn, "body");
  if (body) visit(body, 0);
  return { branches, maxNesting };
}

/** Return the direct body blocks for one function symbol. */
export async function getTopLevelBlocks(repo: string, symbol: SymbolRecord): Promise<TopLevelBlock[]> {
  const wasm = EXTENSIONS[extname(symbol.file).toLowerCase()];
  if (!wasm) return [];
  await Parser.init();
  const parser = new Parser();
  try {
    parser.setLanguage(await Parser.Language.load(fileLayer.asset(join(WASM_DIR, wasm))));
    const tree = parser.parse(await readFile(join(repo, symbol.file), "utf8"));
    if (!tree) return [];
    const root = tree.rootNode as unknown as Node;
    const candidates = descendants(root, ["function_declaration", "generator_function_declaration", "function_definition", "method_definition", "arrow_function", "function_expression"]);
    let fn = candidates.find((node) => line(node) === symbol.startLine && (field(node, "name")?.text ?? symbol.name) === symbol.name);
    if (!fn) {
      const declarator = descendants(root, ["variable_declarator"]).find((node) => line(node) === symbol.startLine && field(node, "name")?.text === symbol.name);
      fn = declarator ? field(declarator, "value") as Node | undefined : undefined;
    }
    if (!fn) return [];
    const body = field(fn, "body");
    if (!body) return [];
    const python = extname(symbol.file).toLowerCase() === ".py";
    const branchTypes = new Set(python ? ["if_statement", "elif_clause", "for_statement", "while_statement", "except_clause", "except_group_clause", "case_clause", "conditional_expression"] : ["if_statement", "for_statement", "for_in_statement", "while_statement", "do_statement", "switch_case", "catch_clause", "ternary_expression"]);
    const nestingTypes = new Set(python ? ["if_statement", "for_statement", "while_statement", "try_statement", "match_statement"] : ["if_statement", "for_statement", "for_in_statement", "while_statement", "do_statement", "switch_statement", "try_statement"]);
    const functions = new Set(python ? ["function_definition", "lambda", "class_definition"] : ["function_declaration", "function_expression", "generator_function", "generator_function_declaration", "arrow_function", "method_definition", "function_signature"]);
    return body.namedChildren.map((block) => {
      let branches = 0, maxNesting = 0;
      const visit = (node: Node, depth: number): void => {
        if (functions.has(node.type)) return;
        if (branchTypes.has(node.type)) branches++;
        const adds = nestingTypes.has(node.type) && !(node.type === "if_statement" && node.parent?.type === "else_clause");
        const next = adds ? depth + 1 : depth;
        if (adds) maxNesting = Math.max(maxNesting, next);
        for (const child of node.namedChildren) visit(child, next);
      };
      visit(block, 0);
      const startLine = line(block), endLine = block.endPosition.row + 1;
      return { startLine, endLine, lines: endLine - startLine + 1, branches, maxNesting, text: block.text };
    }).sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  } finally { parser.delete(); }
}

function ownerOf(n: Node, nodeSymbols: Map<string, SymbolRecord>, file: string): string {
  let p: Node | null = n;
  while (p) { const symbol = nodeSymbols.get(keyOf(p)); if (symbol) return symbol.id; p = p.parent; }
  return `module:${file}`;
}
function exported(n: Node): boolean {
  let p = n.parent;
  while (p) { if (p.type === "export_statement") return true; if (["class_declaration", "class_definition", "program", "module"].includes(p.type)) break; p = p.parent; }
  return false;
}
function parseImports(root: Node): ImportBinding[] {
  const result: ImportBinding[] = [];
  for (const n of descendants(root, ["import_statement", "import_from_statement", "import_declaration"])) {
    const text = n.text;
    const spec = text.match(/from\s*["']([^"']+)["']/)?.[1] ?? text.match(/import\s*["']([^"']+)["']/)?.[1] ?? text.match(/^\s*from\s+([.\w]+)\s+import/)?.[1] ?? text.match(/^\s*import\s+([.\w]+)/)?.[1];
    if (!spec) continue;
    if (n.type === "import_from_statement") {
      const names=text.match(/^\s*from\s+[.\w]+\s+import\s+(.+)$/s)?.[1];
      for(const part of names?.replace(/[{}()]/g,"").split(",")??[]){const bits=part.trim().split(/\s+as\s+/);if(bits[0]&&bits[0]!=="*")result.push({local:bits[1]??bits[0],imported:bits[0],specifier:spec,namespace:false,line:line(n)});}
      continue;
    }
    if (text.startsWith("import ") && !text.startsWith("import(")) {
      const clause = text.match(/^\s*import\s+(.+?)\s+from\s*["']/s)?.[1];
      if (clause) {
        const namespace = clause.match(/\*\s+as\s+(\w+)/); if (namespace) result.push({ local: namespace[1]!, imported: "*", specifier: spec, namespace: true, line: line(n) });
        const def = clause.match(/^\s*([A-Za-z_$][\w$]*)\s*(?:,|$)/); if (def && def[1] !== "type") result.push({ local: def[1]!, imported: "default", specifier: spec, namespace: false, line: line(n) });
        const braces = clause.match(/\{([^}]*)\}/)?.[1];
        for (const part of braces?.split(",") ?? []) { const bits = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/); if (bits[0]) result.push({ local: bits[1] ?? bits[0], imported: bits[0], specifier: spec, namespace: false, line: line(n) }); }
      }
    } else {
      const names = text.match(/\bimport\s+(.+?)\s+from/s)?.[1];
      for (const part of names?.replace(/[{}()]/g, "").split(",") ?? []) { const bits = part.trim().split(/\s+as\s+/); if (bits[0] && bits[0] !== "*" && bits[0] !== "import") result.push({ local: bits[1] ?? bits[0], imported: bits[0], specifier: spec, namespace: false, line: line(n) }); }
    }
  }
  return result;
}

export async function collectTreeSitter(repo: string, files: string[]): Promise<{ symbols: SymbolRecord[]; relations: RelationRecord[]; filesParsed: number; errors: string[] }> {
  await Parser.init(); const parser = new Parser(); const languages = new Map<string, Awaited<ReturnType<typeof Parser.Language.load>>>();
  const errors: string[] = []; const ordered = [...files].sort((a, b) => a.localeCompare(b)); const parseOrder = ordered.slice().sort((a,b) => priority(a)-priority(b) || a.localeCompare(b));
  function priority(file: string): number { const parts=file.split("/"); if(parts.some(p=>["migration-data","vendor","dist","build","coverage",".next"].includes(p)||p.startsWith(".phase"))) return 2; return ["src","apps","packages"].includes(parts[0]??"")?0:1; }
  const skipped = new Set<string>(); let selectedFiles = 0;
  const units: FileUnit[] = []; const ids = new Set<string>(); let filesParsed = 0;
  // Pass one: parse every selected file and keep its declarations and module tables.
  for (const file of parseOrder) {
    const wasm = EXTENSIONS[extname(file).toLowerCase()]; if (!wasm) continue;
    try {
      const path = join(repo,file); if ((await stat(path)).size > MAX_SOURCE_BYTES) { errors.push(`${file}: This source file is larger than 256 KiB. It was not parsed.`); skipped.add(file); continue; }
      if (selectedFiles >= MAX_FILES_PER_RUN) { errors.push(`${file}: This file is beyond the ${MAX_FILES_PER_RUN}-file parser limit. It was not parsed.`); skipped.add(file); continue; }
      selectedFiles++;
      let lang=languages.get(wasm); if(!lang){lang=await Parser.Language.load(fileLayer.asset(join(WASM_DIR,wasm)));languages.set(wasm,lang);} parser.setLanguage(lang);
      const source=await readFile(path,"utf8"); const tree=parser.parse(source); if(!tree) throw new Error("Parser returned no syntax tree.");
      const root=tree.rootNode as unknown as Node; const nodeSymbols=new Map<string,SymbolRecord>(); const symbols:SymbolRecord[]=[]; const exports=new Map<string,SymbolRecord>();
      const scopeKey=(n:Node):string=>{let p:Node|null=n;while(p&&!(["program","module","class_body","class_definition","interface_body"].includes(p.type)))p=p.parent;return p?keyOf(p):"";};
      const overloadKeys=new Set(descendants(root,["function_signature","method_signature"]).flatMap(n=>{const name=idName(n);return name?[`${scopeKey(n)}:${name}`]:[]}));
      const types=["function_declaration","generator_function_declaration","function_definition","method_definition","class_declaration","class_definition","interface_declaration","type_alias_declaration","enum_declaration","struct_item","variable_declarator","for_in_statement","catch_clause","assignment","arrow_function","function_expression"];
      for(const n of descendants(root,types)){const declaredNode=n.type==="variable_declarator"?field(n,"name")??field(n,"pattern"):n.type==="catch_clause"?field(n,"parameter"):n.type==="for_in_statement"&&field(n,"kind")?field(n,"left"):null;if(declaredNode&&(["object_pattern","array_pattern"].includes(declaredNode.type)||(["for_in_statement","catch_clause"].includes(n.type)&&declaredNode.type==="identifier"))){const pending=[declaredNode];const bindings:Node[]=[];while(pending.length){const current=pending.pop()!;if(current.type==="identifier"||current.type==="shorthand_property_identifier_pattern")bindings.push(current);else if(["assignment_pattern","object_assignment_pattern","default_parameter","typed_default_parameter"].includes(current.type)){const binding=field(current,"left")??field(current,"name")??field(current,"pattern")??current.namedChildren[0];if(binding)pending.push(binding);}else if(current.type==="pair_pattern"){const value=field(current,"value");if(value)pending.push(value);}else if(["object_pattern","array_pattern","tuple_pattern","rest_pattern","list_splat_pattern","dictionary_splat_pattern"].includes(current.type)){for(const child of current.namedChildren)if(!["computed_property_name","computed_key"].includes(child.type))pending.push(child);}}for(const bound of bindings){const symbol:SymbolRecord={id:`${file}:${line(bound)}:${bound.startPosition.column}:${bound.text}`,kind:"variable",name:bound.text,file,startLine:line(bound),endLine:line(bound),signature:null,shape:null,property:null,host:null,metrics:null,source:"tree-sitter"};if(ids.has(symbol.id)){errors.push(`${file}:${line(bound)}: Duplicate symbol id ${symbol.id}.`);continue;}ids.add(symbol.id);symbols.push(symbol);nodeSymbols.set(keyOf(bound),symbol);if(exported(n))exports.set(symbol.name,symbol);}continue;}
        let kind:SymbolRecord["kind"]|undefined; let name=idName(n);
        if(["function_declaration","generator_function_declaration","function_definition","method_definition"].includes(n.type))kind="function";
        else if(["class_declaration","class_definition"].includes(n.type))kind="class";
        else if(["interface_declaration","type_alias_declaration","enum_declaration","struct_item"].includes(n.type))kind="structure";
        else if(n.type==="variable_declarator"||n.type==="assignment"){const value=field(n,"value");kind=n.type==="variable_declarator"&&value&&["arrow_function","function_expression"].includes(value.type)?"function":"variable";if(n.type==="assignment")name=n.children[0]?.text??name;}
        else if(["arrow_function","function_expression"].includes(n.type)){if(n.parent?.type==="variable_declarator")continue;kind="function";name=name??`anonymous-${line(n)}-${n.startPosition.column+1}`;}
        if(!kind||!name)continue;
        const fn=n.type==="variable_declarator"?field(n,"value"):n; const params=fn?descendants(fn,["formal_parameters","parameters"])[0]:undefined;
        const ownParams=fn?field(fn,"parameters"):null;
        const singleParam=fn?.type==="arrow_function"?field(fn,"parameter"):null;
        const parameterNodes=ownParams?.namedChildren??(singleParam?[singleParam]:[]);
        let parent=n.parent;let method=false;while(parent&&!method){if(["class_body","class_declaration","class_definition"].includes(parent.type)){method=true;break;}if(["function_declaration","function_definition","arrow_function","function_expression"].includes(parent.type))break;parent=parent.parent;}
        const isRest=(p:Node)=>/rest|splat|list_splat|dictionary_splat/.test(p.type)||p.text.startsWith("...")||p.text.startsWith("**")||p.text.startsWith("*");
        const isThis=(p:Node)=>p.text.replace(/\s/g,"")==="this"||p.text.replace(/\s/g,"").startsWith("this:");
        const isSelf=(p:Node)=>method&&extname(file)===".py"&&["self","cls"].includes((p.text.match(/^\s*([A-Za-z_]\w*)/)?.[1]??""));
        const isOptional=(p:Node)=>isRest(p)||isThis(p)||isSelf(p)||p.type.includes("default")||p.type.includes("optional")||p.text.includes("?")||p.text.includes("=");
        const model=kind==="function"?{required:parameterNodes.filter(p=>!isOptional(p)).length,max:parameterNodes.some(isRest)?null:parameterNodes.filter(p=>!isRest(p)&&!isThis(p)&&!isSelf(p)).length,rest:parameterNodes.some(isRest)}:{};
        const siblings=n.parent?.namedChildren??[];const siblingIndex=siblings.findIndex(s=>keyOf(s)===keyOf(n));
        const decorated=n.parent?.type==="decorated_definition"||siblings[siblingIndex-1]?.type==="decorator";
        let shape:SymbolRecord["shape"]=kind==="function"?"function":null;let property:string|null=null;let host:string|null=null;
        if(kind==="function"){
          if(method){shape=name==="constructor"?"constructor":"method";}
          else if(n.type==="arrow_function"||n.type==="function_expression"){
            const p=n.parent;const pp=p?.parent;
            if(p?.type==="arguments"||p?.type==="argument_list")shape="closure-argument";
            else if(p?.type==="return_statement"||(p?.type==="arrow_function"&&field(p,"body")&&keyOf(field(p,"body")!)===keyOf(n))){shape="closure-returned";let q:Node|null=p;while(q){if(nodeSymbols.has(keyOf(q))){host=nodeSymbols.get(keyOf(q))!.id;break;}q=q.parent;}}
            else if(p?.type==="parenthesized_expression"&&pp?.type==="call_expression"&&keyOf(field(pp,"function")??pp.children[0]!)===keyOf(p))shape="closure-invoked";
            else if(p?.type==="pair"||(p?.type==="method_definition"&&!method)||(p?.type==="jsx_expression"&&pp?.type==="jsx_attribute")||["array","array_expression","array_literal"].includes(p?.type??"")||(p?.type==="assignment_expression"&&keyOf(field(p,"right")??p.namedChildren.at(-1)!)===keyOf(n))){shape="closure-stored";if(p?.type==="pair")property=field(p,"key")?.text??null;else if(p?.type==="method_definition")property=idName(p);else if(p?.type==="jsx_expression"&&pp?.type==="jsx_attribute")property=idName(pp)??pp.children[0]?.text??null;else if(p?.type==="assignment_expression"){const left=field(p,"left");property=left?.type==="member_expression"||left?.type==="attribute"?(field(left,"property")??left.children.at(-1))?.text??null:null;}}
            else shape="closure-other";
          }
        }
        const symbol:SymbolRecord={id:`${file}:${line(n)}:${n.startPosition.column}:${name}`,kind,name,file,startLine:line(n),endLine:n.endPosition.row+1,signature:kind==="function"?params?.text??null:null,shape:shape??null,property,host,metrics:kind==="function"?functionMetrics(fn??n,file):null,...model,...(kind==="function"?{decorated,overloaded:overloadKeys.has(`${scopeKey(n)}:${name}`)}:{}),source:"tree-sitter"};
        if(ids.has(symbol.id)) { errors.push(`${file}:${line(n)}: Duplicate symbol id ${symbol.id}.`); continue; } ids.add(symbol.id); symbols.push(symbol); nodeSymbols.set(keyOf(n),symbol);
        if(exported(n))exports.set(name,symbol);
      }
      // Python module-level definitions are public exports by convention.
      if(extname(file)===".py") for(const s of symbols){let p=descendants(root,["function_definition","class_definition"]).find(n=>nodeSymbols.get(keyOf(n))===s);if(p?.parent?.type==="module")exports.set(s.name,s);}
      // Export lists bind local names to public names. A default export uses the public name "default".
      for(const n of descendants(root,["export_statement"])){const text=n.text;const list=text.match(/\{([^}]*)\}/)?.[1];if(list&&!/\bfrom\s*["']/.test(text)){for(const part of list.split(",")){const bits=part.trim().replace(/^type\s+/,"").split(/\s+as\s+/);const local=bits[0];const pub=bits[1]??bits[0];const target=descendants(root,["function_declaration","generator_function_declaration","class_declaration","interface_declaration","type_alias_declaration","enum_declaration","variable_declarator","identifier","shorthand_property_identifier_pattern"]).filter(d=>{let p=d.parent;while(p&&p.type!=="program"){if(!["export_statement","lexical_declaration","variable_declaration","ambient_declaration","variable_declarator","object_pattern","array_pattern","pair_pattern","assignment_pattern","object_assignment_pattern","rest_pattern"].includes(p.type))return false;p=p.parent;}return !!p;}).map(d=>nodeSymbols.get(keyOf(d))).find(s=>s?.name===local);if(target&&pub)exports.set(pub,target);}}if(/^\s*export\s+default\s+/.test(text)){const declaration=field(n,"declaration");const name=field(n,"value")?.type==="identifier"?field(n,"value")?.text:undefined;const target=declaration?nodeSymbols.get(keyOf(declaration)):descendants(root,["function_declaration","generator_function_declaration","class_declaration","interface_declaration","type_alias_declaration","enum_declaration","variable_declarator","identifier","shorthand_property_identifier_pattern"]).filter(d=>{let p=d.parent;while(p&&p.type!=="program"){if(!["export_statement","lexical_declaration","variable_declaration","ambient_declaration","variable_declarator","object_pattern","array_pattern","pair_pattern","assignment_pattern","object_assignment_pattern","rest_pattern"].includes(p.type))return false;p=p.parent;}return !!p;}).map(d=>nodeSymbols.get(keyOf(d))).find(s=>s?.name===name);if(target)exports.set("default",target);}}
      // Mark exported variables only when their declarations are at module scope.
      const exportedSymbols=new Set(exports.values());
      for(const declaration of descendants(root,["variable_declarator"])){
        let parent=declaration.parent;
        while(parent&&["lexical_declaration","variable_declaration","export_statement","ambient_declaration"].includes(parent.type))parent=parent.parent;
        if(parent?.type!=="program")continue;
        const name=field(declaration,"name");
        for(const binding of [declaration,...(name?descendants(name,["identifier","shorthand_property_identifier_pattern"]):[])]){
          const symbol=nodeSymbols.get(keyOf(binding));
          if(symbol?.kind==="variable"&&exportedSymbols.has(symbol))symbol.exported=true;
        }
      }
      units.push({file,root,nodes:nodeSymbols,symbols,exports,imports:parseImports(root),source}); filesParsed++;
    } catch(e){errors.push(`${file}: ${e instanceof Error?e.message:"The parser failed."}`);skipped.add(file);}
  }
  // Pass two: resolve only against complete pass-one tables.
  const byFile=new Map(units.map(u=>[u.file,u])); const allSymbols=units.flatMap(u=>u.symbols); const relations:RelationRecord[]=[]; const relationKeys=new Set<string>();
  const add=(r:RelationRecord)=>{const k=[r.from,r.to,r.kind,r.via??"",r.callLine??"",r.argumentCount??"",r.spread??"",r.member??"",r.reasonClass??"",r.reason??""].join("\0");if(!relationKeys.has(k)){relationKeys.add(k);relations.push(r);}};
  const specTarget=(from:string,spec:string):{unit?:FileUnit;status:"FOUND"|"NOT-PARSED"|"NOT-FOUND"|"LIBRARY"}=>{
    const python=extname(from)===".py";const isRelative=spec.startsWith(".");
    if(!isRelative&&!python)return {status:"LIBRARY"};
    let base:string;
    if(python&&isRelative){const dots=spec.match(/^\.+/)?.[0].length??1;let dir=dirname(join(repo,from));for(let i=1;i<dots;i++)dir=dirname(dir);const tail=spec.slice(dots).replace(/\./g,"/");base=resolve(dir,tail);}
    else if(python){base=resolve(repo,spec.replace(/\./g,"/"));}
    else base=resolve(dirname(join(repo,from)),spec);
    const rel=(p:string)=>p.slice(repo.length+1).split(sep).join("/");
    const candidates=[base,base.replace(/\.js$/,".ts"),base.replace(/\.js$/,".tsx"),base+".ts",base+".tsx",base+".js",base+".jsx",base+".mjs",join(base,"index.ts"),join(base,"index.tsx"),join(base,"index.js"),base+".py",join(base,"__init__.py")].map(rel);
    const unit=candidates.map(c=>byFile.get(c)).find(Boolean); if(unit)return {unit,status:"FOUND"};
    return {status:candidates.some(c=>skipped.has(c))?"NOT-PARSED":"NOT-FOUND"};
  };
  const exportedTarget=(u:FileUnit,name:string,seen=new Set<string>()):SymbolRecord|undefined=>{const k=`${u.file}:${name}`;if(seen.has(k))return;seen.add(k);const direct=u.exports.get(name);if(direct)return direct;for(const n of descendants(u.root,["export_statement"])){const m=n.text.match(/\{([^}]*)\}\s*from\s*["']([^"']+)["']/);if(!m)continue;for(const item of m[1]!.split(",")){const bits=item.trim().split(/\s+as\s+/);if((bits[1]??bits[0])===name){const target=specTarget(u.file,m[2]!);if(target.unit)return exportedTarget(target.unit,bits[0]!,seen);}}}return;};
  const mergedSymbols = new Set<SymbolRecord>();
  for(const unit of units){
    const imports=new Map<string,{target?:SymbolRecord;namespace?:FileUnit;reasonClass?:RelationRecord["reasonClass"];specifier:string;callLine:number}>();
    for(const binding of unit.imports){const result=specTarget(unit.file,binding.specifier);let target=result.unit?exportedTarget(result.unit,binding.imported):undefined;const rc=result.status==="LIBRARY"?"LIBRARY":result.status==="NOT-PARSED"?"NOT-PARSED":result.status==="NOT-FOUND"?"NOT-FOUND":target?undefined:"NOT-FOUND";
      imports.set(binding.local,{target,namespace:binding.namespace?result.unit:undefined,reasonClass:rc,specifier:binding.specifier,callLine:binding.line});
      if(binding.namespace&&result.unit){const targets=[...result.unit.exports.values()];if(targets.length)for(const value of targets)add({from:`module:${unit.file}`,to:value.id,kind:"imports",source:"tree-sitter",via:"import",callLine:binding.line});else add({from:`module:${unit.file}`,to:"UNRESOLVED",kind:"imports",source:"tree-sitter",via:"import",callLine:binding.line,reasonClass:"NOT-FOUND",reason:`Module ${binding.specifier} has no resolved exports.`});}
      else if(target)add({from:`module:${unit.file}`,to:target.id,kind:"imports",source:"tree-sitter",via:"import",callLine:binding.line});
      else add({from:`module:${unit.file}`,to:"UNRESOLVED",kind:"imports",source:"tree-sitter",via:"import",callLine:binding.line,reasonClass:rc??"NOT-FOUND",reason:rc==="LIBRARY"?`Bare specifier ${binding.specifier} is a library.`:rc==="NOT-PARSED"?`Relative target ${binding.specifier} was not parsed.`:`Relative target ${binding.specifier} was not found or does not export ${binding.imported}.`});
    }
    const decls=new Map<string,Array<{name:string;symbol?:SymbolRecord;scope:Node|null}>>();
    const varBindings = new Map<string, Map<string, SymbolRecord>>();
    const addDecl=(name:string,symbol:SymbolRecord|undefined,n:Node,exactScope?:Node)=>{
      let p:Node|null=exactScope??n.parent;
      let scope:Node|null=exactScope??null;
      const js = /\.[cm]?[jt]sx?$/.test(unit.file);
      let declaration:Node|null=n;
      while(declaration && !["variable_declarator","statement_block","program"].includes(declaration.type))declaration=declaration.parent;
      let header:Node|null=n;
      while(header&&!["for_in_statement","catch_clause","statement_block","program"].includes(header.type))header=header.parent;
      const binding=header&&(header.type==="catch_clause"?field(header,"parameter"):header.type==="for_in_statement"?field(header,"left"):null);
      let part:Node|null=n;while(part&&binding&&keyOf(part)!==keyOf(binding)&&part.parent&&keyOf(part.parent)!==keyOf(header!))part=part.parent;
      const inHeader=!!(binding&&part&&keyOf(part)===keyOf(binding));
      const isVar = js && ((declaration?.type==="variable_declarator" && declaration.parent?.type==="variable_declaration")||(inHeader&&field(header!,"kind")?.text==="var"));
      if(inHeader&&!isVar)scope=header;
      if(isVar && !exactScope){
        while(p && !["function_declaration","generator_function_declaration","arrow_function","function_expression","method_definition","program"].includes(p.type))p=p.parent;
        scope=p;
      }
      while(p&&!scope){
        if(js && ["lexical_declaration"].includes(p.type) && p.parent?.type==="for_statement"){
          scope=p.parent;
          break;
        }
        if(["statement_block","block","function_declaration","function_definition","arrow_function","function_expression","method_definition","program","module"].includes(p.type)){scope=p;break;}
        p=p.parent;
      }
      if(exactScope && varBindings.get(keyOf(exactScope))?.has(name))return;
      if(isVar && scope && symbol){
        const bindings=varBindings.get(keyOf(scope))??new Map<string,SymbolRecord>();
        const existing=bindings.get(name);
        if(existing){mergedSymbols.add(symbol);return;}
        bindings.set(name,symbol);
        varBindings.set(keyOf(scope),bindings);
      }
      const a=decls.get(name)??[];
      a.push({name,symbol,scope});
      decls.set(name,a);
    };
    for(const s of unit.symbols){const n=[...unit.nodes].find(([,v])=>v===s)?.[0];const node=descendants(unit.root,["function_declaration","generator_function_declaration","function_definition","method_definition","class_declaration","class_definition","interface_declaration","type_alias_declaration","enum_declaration","struct_item","variable_declarator","assignment","arrow_function","function_expression"]).find(x=>keyOf(x)===n);if(node&&node.type!=="method_definition")addDecl(s.name,s,node);}for(const n of descendants(unit.root,["identifier","shorthand_property_identifier_pattern"])){const s=unit.nodes.get(keyOf(n));if(s?.kind==="variable")addDecl(s.name,s,n);}
    // Parameters shadow module and outer names in their function scope.
    const parameterNames=(node:Node):string[]=>{
      if(node.type==="identifier")return [node.text];
      if(node.type==="shorthand_property_identifier_pattern")return [node.text];
      if(["assignment_pattern","default_parameter","typed_default_parameter"].includes(node.type)){
        const binding=field(node,"left")??field(node,"name")??field(node,"pattern")??node.namedChildren[0];
        return binding?parameterNames(binding):[];
      }
      if(["required_parameter","optional_parameter","typed_parameter"].includes(node.type)){
        const binding=field(node,"pattern")??field(node,"name")??node.namedChildren[0];
        return binding?parameterNames(binding):[];
      }
      if(["rest_pattern","list_splat_pattern","dictionary_splat_pattern"].includes(node.type))return node.namedChildren.flatMap(parameterNames);
      if(node.type==="pair_pattern")return field(node,"value")?parameterNames(field(node,"value")!):[];
      if(["object_pattern","array_pattern","tuple_pattern"].includes(node.type))return node.namedChildren.flatMap(child=>{
        if(["assignment_pattern","default_parameter","typed_default_parameter"].includes(child.type))return parameterNames(child);
        if(["computed_property_name","computed_key"].includes(child.type))return [];
        return parameterNames(child);
      });
      if(["formal_parameters","parameters","parameter_list"].includes(node.type))return node.namedChildren.flatMap(parameterNames);
      return [];
    };
    for(const fn of descendants(unit.root,["function_declaration","generator_function_declaration","function_definition","method_definition","arrow_function","function_expression"])) { const params=field(fn,"parameters")??descendants(fn,["formal_parameters","parameters"])[0];if(params)for(const name of parameterNames(params))addDecl(name,undefined,fn,fn); }
    const scopeChain=(n:Node):Array<Node|null>=>{const a:Array<Node|null>=[];let p:Node|null=n;while(p){if((/\.[cm]?[jt]sx?$/.test(unit.file)&&["for_statement","for_in_statement","catch_clause"].includes(p.type))||["statement_block","block","function_declaration","function_definition","arrow_function","function_expression","method_definition","class_declaration","class_definition","program","module"].includes(p.type))a.push(p);p=p.parent;}return a;};
    const resolveName=(name:string,n:Node):{symbol?:SymbolRecord;imp?:typeof imports extends Map<string,infer V>?V:never;ambiguous?:boolean}=>{for(const scope of scopeChain(n)){const found=(decls.get(name)??[]).filter(d=>d.scope&&scope&&keyOf(d.scope)===keyOf(scope));if(found.length){if(found.length>1)return {ambiguous:true};return {symbol:found[0]!.symbol};}}const imp=imports.get(name);return imp?{imp}:{};};
    for(const n of descendants(unit.root,["call_expression","call"])){
      const callee=field(n,"function")??n.children[0];if(!callee)continue;const owner=ownerOf(n,unit.nodes,unit.file);let target:SymbolRecord|undefined;let unresolved:RelationRecord|undefined;let member:string|undefined;
      if(callee.type==="identifier"){const got=resolveName(callee.text,n);if(got.ambiguous){const shared=unit.symbols.filter(s=>s.kind==="function"&&s.name===callee.text);if(shared.length>1)shared.forEach(s=>s.sharedName=true);unresolved={from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:"AMBIGUOUS",reason:"The call name has more than one possible target."};}else if(got.imp){target=got.imp.target;if(!target)unresolved={from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:got.imp.reasonClass??"NOT-FOUND",reason:`The imported call target ${callee.text} is not resolved.`};}else target=got.symbol;
      } else if(["member_expression","attribute"].includes(callee.type)){const obj=field(callee,"object")??callee.children[0];const prop=field(callee,"property")??callee.children.at(-1);const method=prop?.text;member=method;const receiver=obj?.text??"";
        if(receiver==="this"||receiver==="super"){const cls=scopeChain(n).find(s=>s?.type==="class_declaration"||s?.type==="class_definition");const m=cls?descendants(cls,["method_definition","function_definition"]).filter(x=>idName(x)===method):[];if(m.length===1)target=unit.nodes.get(keyOf(m[0]!));else unresolved={from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:"NOT-FOUND",reason:`No unique method ${method} exists in the enclosing class.`};}
        else {const got=resolveName(receiver,n);if(got.imp?.namespace&&method)target=exportedTarget(got.imp.namespace,method);if(!target)unresolved={from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:"UNRESOLVED",reason:"receiver type is not known"};}
      } else {let invoked=callee;while(invoked.type==="parenthesized_expression")invoked=invoked.namedChildren[0]??invoked;if(["arrow_function","function_expression"].includes(invoked.type))target=unit.nodes.get(keyOf(invoked));if(!target)unresolved={from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:"UNRESOLVED",reason:`The call form ${callee.type} is not resolved.`};}
      const args=field(n,"arguments")??descendants(n,["arguments","argument_list"])[0];
      const callMeta={callLine:line(n),argumentCount:args?.namedChildren.length??0,spread:!!args?.namedChildren.some(a=>/spread|splat/.test(a.type)||a.text.startsWith("...")||a.text.startsWith("**")||a.text.startsWith("*"))};
      if(target)add({from:owner,to:target.id,kind:"calls",source:"tree-sitter",via:"call",...callMeta});else add({...unresolved??{from:owner,to:"UNRESOLVED",kind:"calls",source:"tree-sitter",via:"call",reasonClass:"NOT-FOUND",reason:`No target for ${callee.text} was found in scope.`},...callMeta,...(member?{member}:{})});
      if(args)for(const callback of descendants(args,["arrow_function","function_expression"])) {const symbol=unit.nodes.get(keyOf(callback));if(symbol)add({from:owner,to:symbol.id,kind:"reads",source:"tree-sitter",via:"callback"});}
    }
    // Record constructor calls and callback arguments of new expressions.
    for(const n of descendants(unit.root,["new_expression"])){
      const ctor=field(n,"constructor")??n.children.find(c=>!["new"].includes(c.text));const owner=ownerOf(n,unit.nodes,unit.file);const args=field(n,"arguments")??descendants(n,["arguments","argument_list"])[0];let target:SymbolRecord|undefined;
      if(ctor?.type==="identifier"){const got=resolveName(ctor.text,n);const cls=got.symbol?.kind==="class"?got.symbol:undefined;if(cls){const classNode=descendants(unit.root,["class_declaration","class_definition"]).find(x=>unit.nodes.get(keyOf(x))?.id===cls.id);const method=classNode?descendants(classNode,["method_definition","function_definition"]).find(m=>idName(m)==="constructor"):undefined;if(method)target=unit.nodes.get(keyOf(method));}}
      if(target)add({from:owner,to:target.id,kind:"calls",source:"tree-sitter",via:"call",callLine:line(n),argumentCount:args?.namedChildren.length??0,spread:!!args?.namedChildren.some(a=>a.text.startsWith("..."))});
      if(args)for(const callback of descendants(args,["arrow_function","function_expression"])){const symbol=unit.nodes.get(keyOf(callback));if(symbol)add({from:owner,to:symbol.id,kind:"reads",source:"tree-sitter",via:"callback"});}
    }
    // Record function values when they leave their defining expression.
    for(const closure of unit.symbols.filter(s=>s.shape?.startsWith("closure-"))){const node=[...unit.nodes].find(([,s])=>s===closure)?.[0];const fn=node?descendants(unit.root,["arrow_function","function_expression"]).find(x=>keyOf(x)===node):undefined;if(!fn||!["closure-returned","closure-stored"].includes(closure.shape??""))continue;const from=closure.shape==="closure-returned"&&closure.host?closure.host:ownerOf(fn.parent??fn,unit.nodes,unit.file);add({from,to:closure.id,kind:"reads",source:"tree-sitter",via:"reference"});}
    // Read member values. A call target is handled by the call loop above.
    for(const access of descendants(unit.root,["member_expression","attribute"])){
      if(access.parent?.type==="call_expression"&&keyOf(field(access.parent,"function")??access.parent.children[0]!)===keyOf(access))continue;
      const prop=(field(access,"property")??access.children.at(-1))?.text;if(!prop)continue;const obj=field(access,"object")??access.children[0];const receiver=obj?.text??"";const owner=ownerOf(access,unit.nodes,unit.file);
      if(receiver==="this"||receiver==="super"){
        const cls=scopeChain(access).find(s=>s?.type==="class_declaration"||s?.type==="class_definition");const methods=cls?descendants(cls,["method_definition","function_definition"]).filter(m=>idName(m)===prop):[];const method=methods.length===1?unit.nodes.get(keyOf(methods[0]!)):undefined;
        if(method)add({from:owner,to:method.id,kind:"reads",source:"tree-sitter",via:"reference"});else add({from:owner,to:"UNRESOLVED",kind:"reads",source:"tree-sitter",via:"reference",member:prop,reasonClass:"NOT-FOUND",reason:`No unique method ${prop} exists in the enclosing class.`});
      }else {
        const target=resolveName(receiver,access).imp?.namespace;
        const symbol=target?exportedTarget(target,prop):undefined;
        if(symbol)add({from:owner,to:symbol.id,kind:"reads",source:"tree-sitter",via:"reference"});
        else add({from:owner,to:"UNRESOLVED",kind:"reads",source:"tree-sitter",via:"reference",member:prop,reasonClass:"UNRESOLVED",reason:"receiver type is not known"});
      }
    }
    // Record resolved identifier uses. Declarations and import specifier text are not uses.
    const isWriteTarget=(n:Node):{write:boolean;read:boolean}=>{
      const p=n.parent;if(!p)return {write:false,read:true};
      const isFirstNamedChild=!!p.namedChildren[0]&&keyOf(p.namedChildren[0]!)===keyOf(n);
      if(["assignment_expression","assignment"].includes(p.type)&&isFirstNamedChild)return {write:true,read:false};
      if(["augmented_assignment_expression","augmented_assignment"].includes(p.type)&&isFirstNamedChild)return {write:true,read:true};
      if(p.type==="update_expression"&&isFirstNamedChild)return {write:true,read:true};
      return {write:false,read:true};
    };
    for(const n of descendants(unit.root,["identifier", "shorthand_property_identifier"])){
      const parent=n.parent;
      let ancestor:Node|null=parent;
      while(ancestor&&!["import_statement","import_from_statement","import_declaration","program","module"].includes(ancestor.type))ancestor=ancestor.parent;
      const inImport=!!ancestor&&ancestor.type!=="program"&&ancestor.type!=="module";
      const defaultExport=parent?.type==="export_statement"&&field(parent,"value")?.type==="identifier"&&keyOf(field(parent,"value")!)===keyOf(n);
      const declaredName=parent?.type==="variable_declarator"&&!!field(parent,"name")&&keyOf(field(parent,"name")!)===keyOf(n);
      if(inImport||(isImport(parent??n)&&!defaultExport)||declaredName||["function_declaration","function_definition","class_declaration","class_definition","method_definition","formal_parameters","parameters"].includes(parent?.type??"")||unit.nodes.get(keyOf(n))?.kind==="variable")continue;
      const access=isWriteTarget(n);const got=resolveName(n.text,n);if(got.ambiguous){add({from:ownerOf(n,unit.nodes,unit.file),to:"UNRESOLVED",kind:"reads",source:"tree-sitter",via:"reference",reasonClass:"AMBIGUOUS",reason:"The call name has more than one possible target."});continue;}const target=got.symbol??got.imp?.target;if(!target)continue;
      const owner=ownerOf(n,unit.nodes,unit.file);let via:RelationRecord["via"]="reference";
      if(parent?.type==="call_expression"||parent?.type==="call")via="call";
      else if(parent&&["arguments","argument_list"].includes(parent.type))via=target.kind==="function"?"callback":"argument";
      else if(parent&&["array","array_expression","array_literal"].includes(parent.type))via="callback";
      if(access.write)add({from:owner,to:target.id,kind:"writes",source:"tree-sitter",via:"reference"});
      if(access.read)add({from:owner,to:target.id,kind:"reads",source:"tree-sitter",via});
    }
  }
  parser.delete();
  const symbols = allSymbols.filter(s => !mergedSymbols.has(s));
  symbols.sort((a,b)=>a.file.localeCompare(b.file)||a.startLine-b.startLine||a.id.localeCompare(b.id));
  relations.sort((a,b)=>a.from.localeCompare(b.from)||a.kind.localeCompare(b.kind)||a.to.localeCompare(b.to)||(a.via??"").localeCompare(b.via??"")||(a.reasonClass??"").localeCompare(b.reasonClass??""));
  return {symbols,relations,filesParsed,errors};
}
