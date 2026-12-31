import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectLicence, recomputeLicence, type Licence } from "./licence.js";
import { purposes, purposeAnswer, type Purpose, type PurposeRule } from "./licence-purpose.js";
import { readFileSync } from "node:fs";
const rules:PurposeRule[]=JSON.parse(readFileSync("src/collectors/licence-rules.json","utf8")).licences;
const all=Object.keys(purposes) as Purpose[];

test("Purpose example 1: self",async()=>{
  const self=await inspectLicence(".","no");
  assert.equal(self.parts.length,135);
  for(const p of all){
    const r=recomputeLicence(self,p);
    assert.equal(r.answer,"Unclear"); assert.equal(r.score?.clear,100);
    assert.equal(r.score?.total,102); assert.equal(r.score?.openPoints,4);
    assert.deepEqual(r.parts.map(x=>x.answer),self.parts.map(x=>x.answer));
  }
});
test("Purpose examples 4 to 8: installed parts",async()=>{
  const root=mkdtempSync(join(tmpdir(),"slop-purpose-"));
  try {
    const file=(p:string,v:unknown)=>writeFileSync(join(root,p),JSON.stringify(v));
    file("package.json",{name:"test",license:"MIT",dependencies:{part:"1.0.0"}});
    file("package-lock.json",{packages:{"":{name:"test"},"node_modules/part":{version:"1.0.0"}}});
    mkdirSync(join(root,"node_modules/part"),{recursive:true});
    const cases:Array<[string,Partial<Record<Purpose,[string,number,number,number]>>]>=[
      ["GPL-3.0",{open:["Allowed with conditions",1,0,3],closed:["Not allowed",0,5,3],host:["Allowed with conditions",1,0,2]}],
      ["AGPL-3.0",{closed:["Not allowed",0,5,3],host:["Allowed with conditions",1,0,3]}],
      ["PolyForm-Noncommercial-1.0.0",{product:["Not allowed",0,5,0],study:["Unclear",0,2,0]}],
      ["Elastic-2.0",{host:["Not allowed",0,5,0],company:["Unclear",0,2,0]}]
    ];
    for(const [id,checks] of cases){
      file("node_modules/part/package.json",{name:"part",version:"1.0.0",license:id});
      const base=await inspectLicence(root,"yes");
      for(const [p,expected] of Object.entries(checks) as Array<[Purpose,[string,number,number,number]]>){
        const r=recomputeLicence(base,p),part=r.parts.find(x=>x.name==="part")!;
        assert.equal(r.answer,expected[0],id+" "+p); assert.equal(r.score?.clear,expected[1]);
        assert.equal(r.score?.openPoints,expected[2]); assert.equal(part.conditions.length,expected[3]);
        assert.deepEqual(r,await inspectLicence(root,"yes",p));
      }
    }
    file("node_modules/part/package.json",{name:"part",version:"1.0.0",license:"MIT OR GPL-3.0"});
    file("package.json",{name:"test",license:"MPL-2.0",dependencies:{part:"1.0.0"}});
    const base=await inspectLicence(root,"no");
    for(const p of all){
      const r=recomputeLicence(base,p); assert.equal(r.answer,"Allowed with conditions");
      assert.equal(r.score?.clear,2);
    }
    file("package.json",{name:"test",license:"LGPL-3.0",dependencies:{part:"1.0.0"}});
    for(const p of all) assert.equal((await inspectLicence(root,"no",p)).answer,"Allowed with conditions");
  } finally {rmSync(root,{recursive:true,force:true});}
});
test("Purpose rules never repair evidence or turn a ban into Allowed",()=>{
  for(const rule of rules) for(const p of all){
    const a=purposeAnswer(rule.id,p,rules,false);
    assert.ok(["Allowed","Allowed with conditions","Not allowed","Unclear"].includes(a.answer));
    if(rule.forbids) assert.ok(a.answer==="Not allowed" || a.answer==="Unclear");
    if(rule.conditions.some(c=>c.source==="program") && p==="closed") assert.equal(a.answer,"Not allowed");
  }
});

// Recorded S5 answers. Only licence facts are retained.
const s5 = {
"chardet":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"The licence text of . does not match a known licence. It may have been changed.","concern":"text-not-known"},
{"kind":"dependency","name":"sphinx","path":"docs/sphinx","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"sphinx-rtd-theme","path":"docs/sphinx-rtd-theme","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "docs", "path": "docs", "reason": "indirect packages are not listed"}, {"name": "sphinx", "path": "docs/sphinx", "reason": "not installed"}, {"name": "sphinx-rtd-theme", "path": "docs/sphinx-rtd-theme", "reason": "not installed"}]},
"node-tutorial":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"No licence was found for .. The tool searched .. This does not mean that you may use it freely. It also does not mean that use is not allowed. You may hold a permission that the tool cannot see.","concern":"no-licence"},
{"kind":"dependency","name":"cookie-parser","path":"node_modules/cookie-parser","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"debug","path":"node_modules/debug","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"ejs","path":"node_modules/ejs","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"express","path":"node_modules/express","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"http-errors","path":"node_modules/http-errors","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"mongodb","path":"node_modules/mongodb","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"monk","path":"node_modules/monk","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"morgan","path":"node_modules/morgan","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "cookie-parser", "path": "node_modules/cookie-parser", "reason": "not installed"}, {"name": "debug", "path": "node_modules/debug", "reason": "not installed"}, {"name": "ejs", "path": "node_modules/ejs", "reason": "not installed"}, {"name": "express", "path": "node_modules/express", "reason": "not installed"}, {"name": "http-errors", "path": "node_modules/http-errors", "reason": "not installed"}, {"name": "mongodb", "path": "node_modules/mongodb", "reason": "not installed"}, {"name": "monk", "path": "node_modules/monk", "reason": "not installed"}, {"name": "morgan", "path": "node_modules/morgan", "reason": "not installed"}]},
"cli":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"BSD-3-Clause","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text.","Do not use the authors' names to promote your product."],"reason":null,"concern":null},
{"kind":"bundled","name":"docs/packaging/spack/package.py notice","path":"docs/packaging/spack/package.py","dev":false,"licenceId":"Apache-2.0 OR MIT","answer":"Allowed with conditions","conditions":["Include the licence text.","Keep the copyright notices.","Say which files you changed.","Keep the NOTICE file if there is one."],"reason":null,"concern":null},
{"kind":"dependency","name":"charset-normalizer","path":"./charset-normalizer","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"colorama","path":"./colorama","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"defusedxml","path":"./defusedxml","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"flake8","path":"./flake8","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"flake8-comprehensions","path":"./flake8-comprehensions","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"flake8-deprecated","path":"./flake8-deprecated","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"flake8-mutable","path":"./flake8-mutable","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"flake8-tuple","path":"./flake8-tuple","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"jinja2","path":"./jinja2","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pygments","path":"./pygments","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pyopenssl","path":"./pyopenssl","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest","path":"./pytest","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-cov","path":"./pytest-cov","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-httpbin","path":"./pytest-httpbin","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pyyaml","path":"./pyyaml","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"requests","path":"./requests","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"requests-toolbelt","path":"./requests-toolbelt","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"responses","path":"./responses","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"setuptools","path":"./setuptools","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"twine","path":"./twine","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"wheel","path":"./wheel","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "charset-normalizer", "path": "./charset-normalizer", "reason": "not installed"}, {"name": "colorama", "path": "./colorama", "reason": "not installed"}, {"name": "defusedxml", "path": "./defusedxml", "reason": "not installed"}, {"name": "flake8", "path": "./flake8", "reason": "not installed"}, {"name": "flake8-comprehensions", "path": "./flake8-comprehensions", "reason": "not installed"}, {"name": "flake8-deprecated", "path": "./flake8-deprecated", "reason": "not installed"}, {"name": "flake8-mutable", "path": "./flake8-mutable", "reason": "not installed"}, {"name": "flake8-tuple", "path": "./flake8-tuple", "reason": "not installed"}, {"name": "jinja2", "path": "./jinja2", "reason": "not installed"}, {"name": "pygments", "path": "./pygments", "reason": "not installed"}, {"name": "pyopenssl", "path": "./pyopenssl", "reason": "not installed"}, {"name": "pytest", "path": "./pytest", "reason": "not installed"}, {"name": "pytest-cov", "path": "./pytest-cov", "reason": "not installed"}, {"name": "pytest-httpbin", "path": "./pytest-httpbin", "reason": "not installed"}, {"name": "pyyaml", "path": "./pyyaml", "reason": "not installed"}, {"name": "requests", "path": "./requests", "reason": "not installed"}, {"name": "requests-toolbelt", "path": "./requests-toolbelt", "reason": "not installed"}, {"name": "responses", "path": "./responses", "reason": "not installed"}, {"name": "setuptools", "path": "./setuptools", "reason": "not installed"}, {"name": "twine", "path": "./twine", "reason": "not installed"}, {"name": "wheel", "path": "./wheel", "reason": "not installed"}]},
"packaging":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"Apache-2.0 OR BSD-2-Clause","answer":"Allowed with conditions","conditions":["Include the licence text.","Keep the copyright notices.","Say which files you changed.","Keep the NOTICE file if there is one."],"reason":null,"concern":null},
{"kind":"bundled","name":"src/packaging/licenses/__init__.py notice","path":"src/packaging/licenses/__init__.py","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}]},
"escape-string-regexp":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"dependency","name":"ava","path":"node_modules/ava","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"tsd","path":"node_modules/tsd","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"xo","path":"node_modules/xo","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "ava", "path": "node_modules/ava", "reason": "not installed"}, {"name": "tsd", "path": "node_modules/tsd", "reason": "not installed"}, {"name": "xo", "path": "node_modules/xo", "reason": "not installed"}]},
"requests":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"Apache-2.0","answer":"Allowed with conditions","conditions":["Include the licence text.","Keep the copyright notices.","Say which files you changed.","Keep the NOTICE file if there is one.","Keep the NOTICE file."],"reason":null,"concern":null},
{"kind":"bundled","name":"docs/_themes","path":"docs/_themes","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"The licence text of docs/_themes does not match a known licence. It may have been changed.","concern":"text-not-known"},
{"kind":"bundled","name":"ext","path":"ext","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"The licence text of ext does not match a known licence. It may have been changed.","concern":"text-not-known"},
{"kind":"dependency","name":"certifi","path":"./certifi","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"chardet","path":"./chardet","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"cryptography","path":"./cryptography","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"httpbin","path":"./httpbin","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"idna","path":"./idna","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pyopenssl","path":"./pyopenssl","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pysocks","path":"./pysocks","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest","path":"./pytest","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-cov","path":"./pytest-cov","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-httpbin","path":"./pytest-httpbin","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-mock","path":"./pytest-mock","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"pytest-xdist","path":"./pytest-xdist","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"urllib3","path":"./urllib3","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"wheel","path":"./wheel","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"win-inet-pton","path":"./win-inet-pton","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "certifi", "path": "./certifi", "reason": "not installed"}, {"name": "chardet", "path": "./chardet", "reason": "not installed"}, {"name": "cryptography", "path": "./cryptography", "reason": "not installed"}, {"name": "httpbin", "path": "./httpbin", "reason": "not installed"}, {"name": "idna", "path": "./idna", "reason": "not installed"}, {"name": "pyopenssl", "path": "./pyopenssl", "reason": "not installed"}, {"name": "pysocks", "path": "./pysocks", "reason": "not installed"}, {"name": "pytest", "path": "./pytest", "reason": "not installed"}, {"name": "pytest-cov", "path": "./pytest-cov", "reason": "not installed"}, {"name": "pytest-httpbin", "path": "./pytest-httpbin", "reason": "not installed"}, {"name": "pytest-mock", "path": "./pytest-mock", "reason": "not installed"}, {"name": "pytest-xdist", "path": "./pytest-xdist", "reason": "not installed"}, {"name": "urllib3", "path": "./urllib3", "reason": "not installed"}, {"name": "wheel", "path": "./wheel", "reason": "not installed"}, {"name": "win-inet-pton", "path": "./win-inet-pton", "reason": "not installed"}]},
"hasown":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"dependency","name":"@arethetypeswrong/cli","path":"node_modules/@arethetypeswrong/cli","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"@ljharb/eslint-config","path":"node_modules/@ljharb/eslint-config","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"@ljharb/tsconfig","path":"node_modules/@ljharb/tsconfig","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"@types/function-bind","path":"node_modules/@types/function-bind","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"@types/tape","path":"node_modules/@types/tape","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"auto-changelog","path":"node_modules/auto-changelog","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"eslint","path":"node_modules/eslint","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"evalmd","path":"node_modules/evalmd","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"function-bind","path":"node_modules/function-bind","dev":false,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"in-publish","path":"node_modules/in-publish","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"jiti","path":"node_modules/jiti","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"mock-property","path":"node_modules/mock-property","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"npmignore","path":"node_modules/npmignore","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"nyc","path":"node_modules/nyc","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"safe-publish-latest","path":"node_modules/safe-publish-latest","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"tape","path":"node_modules/tape","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"typescript","path":"node_modules/typescript","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "@arethetypeswrong/cli", "path": "node_modules/@arethetypeswrong/cli", "reason": "not installed"}, {"name": "@ljharb/eslint-config", "path": "node_modules/@ljharb/eslint-config", "reason": "not installed"}, {"name": "@ljharb/tsconfig", "path": "node_modules/@ljharb/tsconfig", "reason": "not installed"}, {"name": "@types/function-bind", "path": "node_modules/@types/function-bind", "reason": "not installed"}, {"name": "@types/tape", "path": "node_modules/@types/tape", "reason": "not installed"}, {"name": "auto-changelog", "path": "node_modules/auto-changelog", "reason": "not installed"}, {"name": "eslint", "path": "node_modules/eslint", "reason": "not installed"}, {"name": "evalmd", "path": "node_modules/evalmd", "reason": "not installed"}, {"name": "function-bind", "path": "node_modules/function-bind", "reason": "not installed"}, {"name": "in-publish", "path": "node_modules/in-publish", "reason": "not installed"}, {"name": "jiti", "path": "node_modules/jiti", "reason": "not installed"}, {"name": "mock-property", "path": "node_modules/mock-property", "reason": "not installed"}, {"name": "npmignore", "path": "node_modules/npmignore", "reason": "not installed"}, {"name": "nyc", "path": "node_modules/nyc", "reason": "not installed"}, {"name": "safe-publish-latest", "path": "node_modules/safe-publish-latest", "reason": "not installed"}, {"name": "tape", "path": "node_modules/tape", "reason": "not installed"}, {"name": "typescript", "path": "node_modules/typescript", "reason": "not installed"}]},
"six":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"bundled","name":"setup.py notice","path":"setup.py","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"dependency","name":"pytest","path":"./pytest","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "pytest", "path": "./pytest", "reason": "not installed"}]},
"idna":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"BSD-3-Clause","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text.","Do not use the authors' names to promote your product."],"reason":null,"concern":null}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}]},
"underscore":{parts:[
{"kind":"root","name":".","path":".","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"bundled","name":"test/vendor/qunit-extras.js notice","path":"test/vendor/qunit-extras.js","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"bundled","name":"test/vendor/qunit.js notice","path":"test/vendor/qunit.js","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"bundled","name":"test/vendor/qunit.js notice","path":"test/vendor/qunit.js","dev":false,"licenceId":"MIT","answer":"Allowed with conditions","conditions":["Keep the copyright notice.","Keep the licence text."],"reason":null,"concern":null},
{"kind":"dependency","name":"docco","path":"node_modules/docco","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"eslint","path":"node_modules/eslint","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"karma","path":"node_modules/karma","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"karma-qunit","path":"node_modules/karma-qunit","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"qunit-cli","path":"node_modules/qunit-cli","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"},
{"kind":"dependency","name":"uglify-js","path":"node_modules/uglify-js","dev":true,"licenceId":null,"answer":"Unclear","conditions":[],"reason":"not installed","concern":"not-read"}],notRead:[{"name": ".", "path": ".", "reason": "indirect packages are not listed"}, {"name": "docco", "path": "node_modules/docco", "reason": "not installed"}, {"name": "eslint", "path": "node_modules/eslint", "reason": "not installed"}, {"name": "karma", "path": "node_modules/karma", "reason": "not installed"}, {"name": "karma-qunit", "path": "node_modules/karma-qunit", "reason": "not installed"}, {"name": "qunit-cli", "path": "node_modules/qunit-cli", "reason": "not installed"}, {"name": "uglify-js", "path": "node_modules/uglify-js", "reason": "not installed"}]},
};

test("Purpose examples 2 and 3: recorded S5 parts",()=>{
  const counts:Record<string,number>={chardet:0,"node-tutorial":0,cli:2,packaging:2,"escape-string-regexp":1,requests:1,hasown:1,six:2,idna:1,underscore:4};
  for(const [name,record] of Object.entries(s5)){
    const data={...record,ownCode:"not answered",purpose:"open",schemaVersion:"1.3",rulesVersion:"9"} as unknown as Licence;
    for(const p of all){
      const r=recomputeLicence(data,p);
      assert.equal(r.answer,"Unclear",name+" "+p);
      assert.equal(r.score?.clear,counts[name],name+" "+p);
      if(name==="packaging") assert.equal(r.score?.openPoints,0,name+" "+p);
      assert.deepEqual(r.parts.map(x=>x.answer),data.parts.map(x=>x.answer),name+" "+p);
    }
  }
});

test("Purpose cannot repair evidence",async()=>{
  const self=await inspectLicence(".","no");
  const bad=self.parts.find(p=>p.name==="fast-uri")!;
  for(const p of all) {
    const r=recomputeLicence({...self,parts:[bad]},p);
    assert.equal(r.parts[0]!.answer,"Unclear");
    assert.equal(r.parts[0]!.reason,bad.reason);
  }
  assert.equal(purposeAnswer("GPL-3.0 OR MIT","closed",rules,false).answer,"Allowed with conditions");
});

test("Purpose actions pay once per kind and exclude quality",async()=>{
  const {compute}=await import("../play/progress.js");
  const item={ruleId:"BUG-NULL-USE",class:"POTENTIAL BUG",verdict:"POTENTIAL",matchKey:"a",ordinal:1};
  const quality={...item,ruleId:"QUAL-DEAD-CODE",class:"QUALITY"};
  const run={type:"run-imported",seq:1,items:[item,quality],intentVerdicts:[],collectors:[],intentFiles:[],filesRead:[],failedFiles:[]};
  const events=[run,...["item-opened","item-opened","prompt-made","prompt-made"].map((type,i)=>({type,seq:i+2,runSeq:1,ruleId:item.ruleId})),
    {type:"item-opened",seq:6,runSeq:1,ruleId:quality.ruleId}];
  const result=compute(events as unknown as import("../play/types.js").Event[]);
  assert.equal(result.points,2);
  assert.deepEqual(result.ledger.map(x=>x.weightsVersion),["2","2"]);
});
