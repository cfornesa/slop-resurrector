import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { inspectLicence, licenceScreen, TOOL_VERSION } from "./licence.js";

const textDir = join(process.cwd(), "src/collectors/licence-texts");
const text = (id: string): string => readFileSync(join(textDir, id + ".txt"), "utf8");
function write(root: string, file: string, value: string): void {
  const path = join(root, file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, value);
}
function json(root: string, file: string, value: unknown): void { write(root, file, JSON.stringify(value, null, 2)); }
function fixture(name: string, setup: (root: string) => void, check: (r: Awaited<ReturnType<typeof inspectLicence>>) => void | Promise<void>, own: "yes" | "no" = "yes"): void {
  test("Licence " + name, async () => {
    const root = mkdtempSync(join(tmpdir(), "slop-lic-"));
    try {
      setup(root);
      const result = await inspectLicence(root, own);
      for (const part of result.parts) {
        if (part.kind === "root" && own === "yes") continue;
        if (part.file && part.line) {
          const evidence = readFileSync(join(root, part.file), "utf8").split(/\r?\n/);
          assert.ok(part.line <= evidence.length, part.name);
        } else assert.equal(part.answer, "Unclear", part.name);
      }
      await check(result);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
}
function packages(root: string, specs: Array<{ name: string; id?: string; file?: string; dev?: boolean }>): void {
  const dependencies: Record<string,string> = {};
  const devDependencies: Record<string,string> = {};
  const entries: Record<string,unknown> = {};
  for (const s of specs) {
    (s.dev ? devDependencies : dependencies)[s.name] = "1.0.0";
    entries["node_modules/" + s.name] = { version: "1.0.0", ...(s.id ? { license: s.id } : {}), ...(s.dev ? { dev: true } : {}) };
    json(root, "node_modules/" + s.name + "/package.json", { name: s.name, ...(s.id ? { license: s.id } : {}) });
    if (s.file) write(root, "node_modules/" + s.name + "/LICENSE", s.file);
  }
  json(root, "package.json", { dependencies, devDependencies });
  json(root, "package-lock.json", { packages: entries });
}
function expect(answer: string, name?: string): (r: Awaited<ReturnType<typeof inspectLicence>>) => void {
  return r => {
    assert.equal(r.answer, answer);
    assert.ok(r.decidedBy);
    const part = name ? r.parts.find(p => p.name === name) : r.parts.find(p => p.name === r.decidedBy?.name);
    assert.ok(part);
    assert.ok(part.file && part.line && part.line > 0 || part.kind === "root" && part.answer === "Unclear");
  };
}
fixture("Allowed", r => packages(r, [{ name: "a", id: "0BSD", file: text("0BSD") }]), expect("Allowed", "a"));
fixture("Conditions", r => packages(r, [{ name: "a", id: "MIT", file: text("MIT") }]), expect("Allowed with conditions", "a"));
fixture("Not allowed", r => write(r, "vendor/LICENSE", text("PolyForm-Noncommercial-1.0.0")), expect("Not allowed"));
fixture("Unclear", r => packages(r, [{ name: "a" }]), expect("Unclear", "a"));
fixture("OR", r => packages(r, [{ name: "a", id: "MIT OR PolyForm-Noncommercial-1.0.0" }]), r => {
  expect("Allowed with conditions", "a")(r); assert.equal(r.parts.find(p => p.name === "a")?.chosen, "MIT");
});
fixture("AND", r => packages(r, [{ name: "a", id: "MIT AND Elastic-2.0" }]), expect("Not allowed", "a"));
fixture("No licence", () => {}, r => { expect("Unclear")(r); assert.match(licenceScreen(r).join("\n"), /No licence was found/); }, "no");
fixture("Own code", r => packages(r, [{ name: "a", id: "0BSD" }]), r => {
  expect("Allowed", "a")(r); assert.equal(r.parts[0]?.answer, "Unclear");
});
fixture("Changed text", r => packages(r, [{ name: "a", id: "MIT", file: text("MIT") + "\nAn extra restriction." }]), r => {
  expect("Unclear", "a")(r);
  const part = r.parts.find(p => p.name === "a");
  assert.equal(part?.declaredLicenceId, "MIT");
  assert.equal(part?.licenceId, null);
});
fixture("Added after end", r => packages(r, [{ name: "a", id: "Apache-2.0", file: text("Apache-2.0") + "\nAn extra restriction." }]), expect("Unclear", "a"));
fixture("Source block", r => write(r, "src/a.ts", "/*\n" + text("MIT").split("\n").map(l => " * " + l).join("\n") + "\n */\nexport const x = 1;"), r => {
  expect("Allowed with conditions")(r); assert.ok(r.parts.some(p => p.kind === "bundled" && p.file === "src/a.ts" && p.line === 1));
});
fixture("Missing node_modules", r => {
  json(r, "package.json", { dependencies: { a: "1" } }); json(r, "package-lock.json", { packages: { "node_modules/a": { license: "MIT" } } });
}, r => { expect("Unclear", "a")(r); assert.ok(r.notRead.some(n => n.reason === "not installed")); assert.match(licenceScreen(r).join("\n"), /1 packages are not installed/); });
fixture("No licence field", r => {
  json(r, "package.json", { dependencies: { a: "1" } }); json(r, "package-lock.json", { packages: { "node_modules/a": {} } });
}, expect("Unclear", "a"));
fixture("Other lock", r => {
  json(r, "package.json", { dependencies: { a: "1" } }); write(r, "yarn.lock", "");
}, r => { expect("Unclear", "a")(r); assert.ok(r.notRead.some(n => n.reason === "indirect packages are not listed")); });
fixture("Python", r => {
  write(r, "requirements.txt", "alpha\nbeta\ngamma\n");
  for (const [name, field] of [["alpha", "License-Expression: MIT"], ["beta", "Classifier: License :: OSI Approved :: MIT License"], ["gamma", ""]])
    write(r, ".venv/lib/python3/site-packages/" + name + "-1.dist-info/METADATA", "Name: " + name + "\n" + field + "\n");
}, r => {
  assert.equal(r.parts.find(p => p.name === "alpha")?.answer, "Allowed with conditions");
  assert.equal(r.parts.find(p => p.name === "beta")?.answer, "Allowed with conditions");
  assert.equal(r.parts.find(p => p.name === "gamma")?.answer, "Unclear");
});
fixture("Development", r => packages(r, [{ name: "runtime", id: "MIT" }, { name: "build", id: "GPL-3.0", dev: true }]), r => {
  expect("Allowed with conditions", "runtime")(r);
  assert.equal(r.parts.find(p => p.name === "build")?.dev, true);
  const screen = licenceScreen(r).join("\n");
  assert.match(screen, /build — Allowed with conditions\./);
  assert.match(screen, /The licence is GPL-3.0\./);
  assert.match(screen, /1 packages are used only to build or test. They do not change the answer. Their worst answer is Allowed with conditions./);
  assert.match(screen, /A build tool can copy a development package into your program. The tool cannot see that./);
  assert.equal(JSON.stringify(r), JSON.stringify(r));
});
fixture("Subfolder", r => {
  json(r, "client/package.json", { dependencies: { a: "1" } });
  json(r, "client/package-lock.json", { packages: { "node_modules/a": {} } });
  json(r, "client/node_modules/a/package.json", {});
}, expect("Unclear", "a"));

fixture("Accepted variant", r => packages(r, [{ name: "a", id: "BSD-2-Clause", file: text("json-schema-typed-8.0.2") }]), expect("Allowed with conditions", "a"));
fixture("Narrowed third condition", r => {
  const publisher = text("BSD-3-Clause");
  const narrowed = publisher.replace(/Neither the name of[\s\S]*?specific prior written permission\./, "The names of any contributors may not be used to endorse or promote products derived from this software without specific prior written permission.");
  assert.notEqual(narrowed, publisher);
  packages(r, [{ name: "a", id: "BSD-3-Clause", file: narrowed }]);
}, expect("Unclear", "a"));

function textFixture(name: string, value: string, id: string, answer: string): void {
  fixture(name, r => {
    write(r, "LICENSE", value);
    json(r, "package.json", { license: id });
  }, r => assert.equal(r.parts.find(p => p.kind === "root")?.answer, answer), "no");
}
const mit = text("MIT");
const apache = text("Apache-2.0");
textFixture("Appendix brackets", apache.replaceAll("[yyyy]", "{yyyy}").replaceAll("[name of copyright owner]", "{name of copyright owner}"), "Apache-2.0", "Allowed with conditions");
textFixture("Original code copyright", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Original code Copyright Julian Gruber <julian@example.org>"), "MIT", "Allowed with conditions");
textFixture("Copyright without year", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright Mathias Bynens <https://example.org/>"), "MIT", "Allowed with conditions");
textFixture("Wrapped copyright", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright (c) 2020 James Snell\nPiscina contributors listed at https://example.org/\nin the README file."), "MIT", "Allowed with conditions");
textFixture("Wrapped disclaimer", mit.replace("THE SOFTWARE IS PROVIDED", "THE SOFTWARE\nIS PROVIDED"), "MIT", "Allowed with conditions");
textFixture("Dropped list markers", apache.replace(/^\s*\([a-d]\) /gm, ""), "Apache-2.0", "Allowed with conditions");
textFixture("Variant rolldown-1.6.0", text("rolldown-1.6.0"), "MIT", "Allowed with conditions");
textFixture("Variant mkdirp-3.0.1", text("mkdirp-3.0.1"), "MIT", "Allowed with conditions");
textFixture("Variant mdurl-2.1.0", text("mdurl-2.1.0"), "MIT", "Allowed with conditions");
textFixture("Variant polite-json-5.0.0", text("polite-json-5.0.0"), "MIT", "Allowed with conditions");
textFixture("Reflowed BSD term change", text("BSD-2-Clause").replace("MERCHANTABILITY", "MERCHANTABILITYX").replaceAll(" ", "\n"), "BSD-2-Clause", "Unclear");
textFixture("Copyright with condition", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright 2020 Example. You must pay a fee."), "MIT", "Unclear");
textFixture("Entities disclaimer", "Copyright (c) Felix Böhm\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n\nRedistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.\n\nRedistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.\n\nTHIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \"AS IS\" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,\nEVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n", "BSD-2-Clause", "Unclear");

textFixture("Copyright with c marker", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright (c) 2015 Tiancheng Timothy Gu"), "MIT", "Allowed with conditions");
textFixture("Final period absent", mit.trimEnd().replace(/\.$/, ""), "MIT", "Allowed with conditions");
textFixture("Variant balanced-match", text("balanced-match-4.0.4"), "MIT", "Allowed with conditions");
textFixture("Variant brace-expansion", text("brace-expansion-5.1.6"), "MIT", "Allowed with conditions");
textFixture("Apache definition removed", apache.replace("copyright notice that is included in or attached to the work", ""), "Apache-2.0", "Unclear");
textFixture("Apache markers removed with definition", apache.replace(/^\s*\([a-d]\) /gm, ""), "Apache-2.0", "Allowed with conditions");

textFixture("Attribution continuation", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright 2020 Example\n\nPiscina contributors listed at https://github.com/jasnell/piscina#the-team and in the README file."), "MIT", "Allowed with conditions");
textFixture("Attribution with condition", mit.replace("Copyright <YEAR> <COPYRIGHT HOLDER>", "Copyright 2020 Example\n\nSee https://example.org/ and you shall pay a fee."), "MIT", "Unclear");
textFixture("TypeScript Apache without appendix", text("typescript-7.1.2"), "Apache-2.0", "Allowed with conditions");

fixture("Screen names every part", r => {
  json(r, "package.json", { license: "Apache-2.0", dependencies: { "@hono/node-server": "1" } });
  json(r, "package-lock.json", { packages: { "node_modules/@hono/node-server": { license: "MIT" } } });
  json(r, "node_modules/@hono/node-server/package.json", { name: "@hono/node-server", license: "MIT" });
  write(r, "vendor/pages.ts", "// SPDX-License-Identifier: MIT\nexport const page = 1;\n");
}, r => {
  assert.deepEqual(new Set(r.parts.map(p => p.kind)), new Set(["root", "bundled", "dependency"]));
  const screen = licenceScreen(r);
  for (const [kind, name] of [["root", "This project"], ["bundled", "pages.ts notice"], ["dependency", "@hono/node-server"]] as const) {
    const part = r.parts.find(p => p.kind === kind);
    assert.ok(part);
    assert.ok(screen.includes(name + " — " + part.answer + "."), name);
  }
  const entries = screen.filter(line => line.includes(" — "));
  for (const entry of entries) {
    const name = entry.split(" — ")[0]!;
    assert.notEqual(name, ".");
    if (name !== "@hono/node-server") assert.ok(!name.includes("/"), name);
  }
  assert.equal(entries.length, r.parts.length);
  for (const p of r.parts) if (p.licenceId) assert.ok(!screen.includes(p.licenceId), p.name);
}, "no");
fixture("Screen use line", () => {}, r => {
  assert.deepEqual(licenceScreen(r).slice(0, 2), [
    r.answer + ".",
    "This answer assumes this use: you change this code, then give it, sell it, or host it for others."
  ]);
});

test("Licence report headers", async () => {
  const root = mkdtempSync(join(tmpdir(), "slop-lic-"));
  try {
    const hash = "0123456789abcdef0123456789abcdef01234567";
    write(root, ".git/HEAD", "ref: refs/heads/main\n");
    write(root, ".git/packed-refs", hash + " refs/heads/main\n");
    const packed = await inspectLicence(root);
    assert.equal(packed.toolVersion, TOOL_VERSION);
    assert.equal(packed.toolVersion, "0.38.0");
    assert.equal(packed.repoCommit, hash);
    assert.equal(JSON.stringify(packed), JSON.stringify(await inspectLicence(root)));
    write(root, ".git/refs/heads/main", "a".repeat(40) + "\n");
    assert.equal((await inspectLicence(root)).repoCommit, "a".repeat(40));
    rmSync(join(root, ".git"), { recursive: true });
    assert.equal((await inspectLicence(root)).repoCommit, null);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("Report delta P1 to P10", async () => {
  const root = mkdtempSync(join(tmpdir(), "slop-delta-"));
  const outside = mkdtempSync(join(tmpdir(), "slop-outside-"));
  try {
    const specs = [
      { name: "p1", id: "MIT", file: text("MIT") },
      { name: "p2", id: "MIT", file: text("MIT") },
      { name: "p3", id: "MIT", file: text("MIT") },
      { name: "p5" },
      { name: "p6", id: "MIT", file: "Unknown text one" },
      { name: "p9" }
    ];
    packages(root, specs);
    write(root, "src/notice.ts", "// SPDX-License-Identifier: MIT\nexport const x = 1;\n");
    write(root, "vendor/LICENSE", text("MIT"));
    write(root, "requirements.txt", "p10\n");
    const site = ".venv/lib/python3/site-packages/";
    write(root, site + "p10-1.dist-info/METADATA", "Name: p10\nVersion: 1\nLicense-Expression: MIT\n");
    const a = await inspectLicence(root, "yes");
    const { applyBaseline, readBaseline } = await import("./licence-baseline.js");
    const saved = join(outside, "a.json");
    writeFileSync(saved, JSON.stringify(a, null, 2) + "\n");
    const baseline = readBaseline(saved);
    packages(root, [
      specs[0]!, specs[1]!, { name: "p4", id: "ISC", file: text("ISC") },
      { name: "p5", id: "MIT", file: text("MIT") },
      { name: "p6", id: "MIT", file: "Unknown text two" },
      { name: "p9", dev: true }
    ]);
    const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
    lock.packages["node_modules/p2"].version = "2.0.0";
    json(root, "package-lock.json", lock);
    const { rmSync, symlinkSync } = await import("node:fs");
    rmSync(join(root, "vendor"), { recursive: true });
    symlinkSync(outside, join(root, "vendor"));
    write(root, "src/notice.ts", "\n".repeat(10) + "// SPDX-License-Identifier: MIT\nexport const x = 1;\n");
    rmSync(join(root, site + "p10-1.dist-info"), { recursive: true });
    write(root, site + "p10-2.dist-info/METADATA", "Name: p10\nVersion: 2\nLicense-Expression: MIT\n");
    const b = await inspectLicence(root, "yes");
    applyBaseline(b, baseline);
    const expected = ["unchanged", "updated", "absent", "new", "updated", "updated", "unchanged", "unsure", "updated", "updated"];
    const names = ["p1", "p2", "p3", "p4", "p5", "p6", "src/notice.ts notice", "vendor", "p9", "p10"];
    for (let i = 0; i < names.length; i++) {
      const name = names[i]!;
      const actual = b.parts.find(p => p.name === name)?.baselineState
        ?? (b.baseline?.absent.some(p => p.name === name) ? "absent" : undefined)
        ?? (b.baseline?.unsure.some(p => p.name === name) ? "unsure" : undefined);
      assert.equal(actual, expected[i], "P" + (i + 1));
    }
    const again = await inspectLicence(root, "yes");
    applyBaseline(again, baseline);
    assert.equal(JSON.stringify(b), JSON.stringify(again));
    const copy = join(outside, "copy.json");
    writeFileSync(copy, readFileSync(saved));
    const moved = await inspectLicence(root, "yes");
    applyBaseline(moved, readBaseline(copy));
    assert.equal(JSON.stringify(b), JSON.stringify(moved));
    assert.equal("baseline" in await inspectLicence(root, "yes"), false);
    assert.ok(b.parts.every(p => /^[a-f0-9]{64}$/.test(p.partialFingerprints["licencePart/v1"])));
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});

const site = ".venv/lib/python3/site-packages/";
function dist(root: string, name: string, field: string): void {
  write(root, site + name + "-1.dist-info/METADATA", "Name: " + name + "\n" + field + "\n");
}
function pythonTree(root: string, setup: string): void {
  write(root, "setup.py", setup);
  write(root, "setup.cfg", "[metadata]\nname = demo\n");
}
function metadataPart(r: Awaited<ReturnType<typeof inspectLicence>>, name: string, answer: string): void {
  const p = r.parts.find(p => p.kind === "dependency" && p.name === name);
  assert.ok(p, name); assert.equal(p.answer, answer);
  assert.equal(p.file, site + name + "-1.dist-info/METADATA"); assert.equal(p.line, 2);
}
fixture("F1 installed without name list", r => {
  pythonTree(r, "setup()\n");
  dist(r, "dep", "License-Expression: MIT");
  dist(r, "copyleft", "Classifier: License :: OSI Approved :: LGPL");
}, r => {
  metadataPart(r, "dep", "Allowed with conditions"); metadataPart(r, "copyleft", "Unclear");
  assert.equal(r.answer, "Unclear");
});
fixture("A1 declared and installed", r => {
  pythonTree(r, "setup(install_requires=['dep'], extras_require={'extra': ['dep']})\n");
  write(r, "setup.cfg", "[metadata]\nname = demo\n[options]\ninstall_requires =\n    dep\n[options.extras_require]\nextra =\n    dep\n");
  dist(r, "dep", "License-Expression: MIT"); dist(r, "copyleft", "Classifier: License :: OSI Approved :: LGPL");
}, r => {
  metadataPart(r, "dep", "Allowed with conditions");
  assert.equal(r.parts.filter(p => p.name === "dep").length, 1);
});
fixture("A1 not installed", r => {
  write(r, "setup.py", "setup(install_requires=['dep'])\n"); write(r, "LICENSE", mit);
}, r => {
  const p = r.parts.find(p => p.name === "dep"); assert.ok(p);
  assert.equal(p.answer, "Unclear"); assert.equal(p.reason, "not installed");
  assert.equal(p.file, "setup.py"); assert.equal(p.line, 1); assert.equal(r.answer, "Unclear");
});
fixture("A1 changed list", r => {
  write(r, "setup.py", "install_requires.extend(other)\n"); write(r, "LICENSE", mit);
}, r => assert.ok(r.notRead.some(n => n.reason === "indirect packages are not listed")));
fixture("A2 installed self", r => {
  write(r, "pyproject.toml", '[project]\nname = "demo"\n'); write(r, "LICENSE", mit);
  dist(r, "demo", "License-Expression: GPL-3.0"); dist(r, "other", "License-Expression: MIT");
}, r => {
  assert.ok(!r.parts.some(p => p.kind === "dependency" && p.name === "demo"));
  metadataPart(r, "other", "Allowed with conditions"); assert.equal(r.answer, "Allowed with conditions");
}, "no");
for (const [name, notice, answer] of [
  ["Released", "Released under the MIT license", "Allowed with conditions"],
  ["Available", "Available under MIT license <http://mths.be/mit>", "Allowed with conditions"],
  ["Released restricted", "Released under the MIT license\n * You must pay a fee.", "Unclear"],
  ["Available restricted", "Available under MIT license for non-commercial use", "Unclear"]
] as const) fixture("A6 " + name, r => {
  write(r, "LICENSE", mit); write(r, "test/vendor/q.js", "/*!\n * Copyright 2020 Example\n * " + notice + "\n */\n");
}, r => {
  const p = r.parts.find(p => p.kind === "bundled"); assert.ok(p);
  assert.equal(p.answer, answer); assert.equal(p.file, "test/vendor/q.js"); assert.equal(p.line, 3);
  assert.equal(r.answer, answer);
}, "no");
for (const nested of [false, true]) fixture("LICENSE suffix " + (nested ? "dist-info" : "package"), r => {
  if (nested) {
    write(r, "requirements.txt", "a\n"); dist(r, "a", "License-Expression: MIT");
    write(r, site + "a-1.dist-info/licenses/LICENSE", mit);
    write(r, site + "a-1.dist-info/licenses/LICENSE.COMMERCIAL", "Commercial use is not allowed.");
  } else {
    packages(r, [{ name: "a", id: "MIT", file: mit }]);
    write(r, "node_modules/a/LICENSE.COMMERCIAL", "Commercial use is not allowed.");
  }
}, r => {
  const p = r.parts.find(p => p.name === "a"); assert.ok(p); assert.equal(p.answer, "Unclear");
  assert.ok(p.file?.endsWith("LICENSE.COMMERCIAL")); assert.equal(p.line, 1);
});
fixture("O2 empty dependencies", r => {
  write(r, "pyproject.toml", '[project]\nname = "demo"\ndependencies = []\n');
  write(r, "LICENSE", mit); mkdirSync(join(r, site), { recursive: true });
}, r => {
  assert.ok(!r.notRead.some(n => n.reason === "indirect packages are not listed"));
  assert.equal(r.answer, "Allowed with conditions");
}, "no");

function partCheck(r: Awaited<ReturnType<typeof inspectLicence>>, name: string, answer: string, id: string | null, file: string, line: number): void {
  const p = r.parts.find(p => p.name === name);
  assert.ok(p, name);
  assert.equal(p.answer, answer, name);
  if (id !== null) assert.equal(p.licenceId, id, name);
  assert.equal(p.file, file, name);
  assert.equal(p.line, line, name);
}
const conditional = "Allowed with conditions";
function licenceSite(root: string, name: string, field: string, file: string, body: string): void {
  write(root, "requirements.txt", name + "\n");
  const base = ".venv/lib/python3/site-packages/" + name + "-1.dist-info/";
  write(root, base + "METADATA", "Name: " + name + "\n" + field + "\n");
  write(root, base + file, body);
}
const siteBase = (name: string): string => ".venv/lib/python3/site-packages/" + name + "-1.dist-info/";
fixture("L3 case 1", r => packages(r, [{name:"a",id:"mit"}]), r => partCheck(r,"a",conditional,"MIT","node_modules/a/package.json",3));
fixture("L3 case 3", r => packages(r, [
  {name:"eslint",id:"MIT",file:"ESLint\nCopyright (c) 2013 A. All rights reserved.\n\n" + text("MIT")},
  {name:"other",id:"MIT",file:"Non-commercial use only\n\n" + text("MIT")}]), r => {
  partCheck(r,"eslint",conditional,"MIT","node_modules/eslint/package.json",3);
  partCheck(r,"other","Unclear",null,"node_modules/other/LICENSE",1);
});
fixture("L3 case 5", r => packages(r, [{name:"a",id:"BSD",file:text("uglify-js")},{name:"b",id:"BSD",file:text("uglify-js").replace(/copyright holder/i, "copyright owner")}]), r => {
  partCheck(r,"a",conditional,"BSD-2-Clause","node_modules/a/LICENSE",5);
  partCheck(r,"b","Unclear",null,"node_modules/b/LICENSE",1);
});
fixture("L3 case 10", r => write(r,"LICENSE",text("Apache-2.0-cut")), r => partCheck(r,".","Allowed with conditions","Apache-2.0","LICENSE",3), "no");
fixture("L3 case 10 negative", r => write(r,"LICENSE",text("Apache-2.0-cut") + "\nCommercial use is forbidden."), r => partCheck(r,".","Unclear",null,"LICENSE",1), "no");
fixture("L3 case 13", r => licenceSite(r,"requests","License-Expression: Apache-2.0","licenses/LICENSE","\n" + text("Apache-2.0-cut")), r =>
  partCheck(r,"requests",conditional,"Apache-2.0",siteBase("requests") + "METADATA",2));
fixture("L3 case 11", r => licenceSite(r,"certifi","License: MPL-2.0","licenses/LICENSE",text("certifi-2026.11.20")), r =>
  partCheck(r,"certifi",conditional,"MPL-2.0",siteBase("certifi") + "METADATA",2));
fixture("L3 case 11 negative", r => licenceSite(r,"certifi","License: MIT","licenses/LICENSE",text("certifi-2026.11.20")), r =>
  partCheck(r,"certifi","Unclear",null,siteBase("certifi") + "licenses/LICENSE",1));
fixture("L3 G2", r => licenceSite(r,"toolbelt","Classifier: License :: OSI Approved :: Apache Software License","LICENSE",text("requests-toolbelt-1.0.0")), r =>
  partCheck(r,"toolbelt",conditional,"Apache-2.0",siteBase("toolbelt") + "METADATA",2));
fixture("L3 case 12a", r => licenceSite(r,"idna","Classifier: License :: OSI Approved :: BSD License","LICENSE.rst",text("idna-2.10")), r =>
  partCheck(r,"idna",conditional,"BSD-3-Clause",siteBase("idna") + "LICENSE.rst",4));
fixture("L3 case 12a negative", r => licenceSite(r,"idna","Classifier: License :: OSI Approved :: BSD License","LICENSE.rst","No known text."), r =>
  partCheck(r,"idna","Unclear",null,siteBase("idna") + "METADATA",2));
fixture("L3 case 12b", r => write(r,"LICENSE",text("BSD-3-Clause").replace(/^\d+\. /gm,"#. ")), r =>
  partCheck(r,".",conditional,"BSD-3-Clause","LICENSE",3), "no");
function pointer(r: string, prefix: string, extra = ""): void {
  write(r,prefix + "LICENSE",text("packaging-pointer") + extra);
  write(r,prefix + "LICENSE.APACHE",text("Apache-2.0-cut"));
  write(r,prefix + "LICENSE.BSD",text("BSD-2-Clause"));
}
fixture("L3 case 14b", r => pointer(r,""), r => {
  partCheck(r,".",conditional,"Apache-2.0 OR BSD-2-Clause","LICENSE",1);
  assert.equal(r.parts[0]?.chosen,"Apache-2.0");
}, "no");
fixture("L3 case 14b negative", r => pointer(r,"","An extra sentence."), r =>
  partCheck(r,".","Unclear",null,"LICENSE",1), "no");
fixture("L3 case 16b", r => {
  licenceSite(r,"packaging","License-Expression: Apache-2.0 OR BSD-2-Clause","licenses/LICENSE",text("packaging-pointer"));
  pointer(r,siteBase("packaging") + "licenses/");
}, r => partCheck(r,"packaging",conditional,"Apache-2.0 OR BSD-2-Clause",siteBase("packaging") + "METADATA",2));
function hatch(r: string, note: string): void {
  const block = "# Adapted from: https://example.org/parser\n#\n" + text("MIT").split("\n").map(l => "# " + l).join("\n") + "\n#\n# " + note + "\n";
  write(r,"src/x.py",block);
}
fixture("L3 case 15", r => hatch(r,"With additional changes."), r =>
  partCheck(r,"src/x.py notice",conditional,"MIT","src/x.py",1), "no");
fixture("L3 case 15 negative", r => hatch(r,"You must not sell this file."), r =>
  partCheck(r,"src/x.py notice","Unclear",null,"src/x.py",1), "no");
fixture("L3 G1", r => licenceSite(r,"pygments","License-Expression: BSD-2-Clause","licenses/LICENSE",text("pygments-2.21.1")), r =>
  partCheck(r,"pygments",conditional,"BSD-2-Clause",siteBase("pygments") + "METADATA",2));
fixture("L3 G3", r => licenceSite(r,"pysocks","License: BSD","LICENSE","Copyright 2006 Dan-Haim. All rights reserved.\n\nRedistribution and use in source and binary forms, with or without modification,\nare permitted provided that the following conditions are met:\n1. Redistributions of source code must retain the above copyright notice, this\n   list of conditions and the following disclaimer.\n2. Redistributions in binary form must reproduce the above copyright notice,\n   this list of conditions and the following disclaimer in the documentation\n   and/or other materials provided with the distribution.\n3. Neither the name of Dan Haim nor the names of his contributors may be used\n   to endorse or promote products derived from this software without specific\n   prior written permission.\n   \nTHIS SOFTWARE IS PROVIDED BY DAN HAIM \"AS IS\" AND ANY EXPRESS OR IMPLIED\nWARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF\nMERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO\nEVENT SHALL DAN HAIM OR HIS CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT,\nINCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT\nLIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA\nOR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF\nLIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT\nOF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMANGE.\n"), r =>
  partCheck(r,"pysocks","Unclear",null,siteBase("pysocks") + "LICENSE",1));

fixture("L3 case 8b root", r => {
  json(r, "package.json", { dependencies: { dep: "1" } });
}, r => {
  const p = r.parts.find(p => p.kind === "root"); assert.ok(p);
  assert.equal(p.answer, "Unclear"); assert.equal(p.file, "package.json"); assert.equal(p.line, 1);
  assert.ok(p.reason?.includes("The tool searched ."));
}, "no");
fixture("L3 case 8b installed", r => {
  licenceSite(r, "dep", "", "unused", "");
  rmSync(join(r, siteBase("dep"), "unused"));
}, r => {
  const p = r.parts.find(p => p.name === "dep"); assert.ok(p);
  assert.equal(p.answer, "Unclear"); assert.equal(p.file, null); assert.equal(p.line, null);
  assert.ok(p.reason?.includes("The tool searched " + siteBase("dep").slice(0, -1) + "."));
});
fixture("L3 case 9", r => {
  write(r, "requirements-dev.txt", "pytest==8.3.4\nsphinx-rtd-theme==1.0.0\n");
  write(r, site + "sphinx_rtd_theme-1.dist-info/METADATA", "Name: sphinx_rtd_theme\n");
  write(r, site + "sphinx_rtd_theme-1.dist-info/LICENSE", mit);
}, r => partCheck(r, "sphinx-rtd-theme", conditional, "MIT", "requirements-dev.txt", 2));
fixture("L3 O1", r => {
  write(r, "requirements-dev.txt", "pytest==8.3.4\npytest-httpbin==2.1.0\n");
  dist(r, "httpbin", "");
  write(r, siteBase("httpbin") + "LICENSE", mit);
}, r => {
  const p = r.parts.find(p => p.name === "httpbin"); assert.ok(p);
  assert.equal(p.answer, conditional); assert.equal(p.licenceId, "MIT");
  assert.equal(p.file, "requirements-dev.txt"); assert.equal(p.line, 2);
});

function rootMit(r: string): void { write(r, "LICENSE", text("MIT")); }
function evidenceAt(r: Awaited<ReturnType<typeof inspectLicence>>, answer: string, file: string, line = 1): void {
  assert.equal(r.answer, answer);
  assert.equal(r.decidedBy?.file, file);
  assert.equal(r.decidedBy?.line, line);
}
for (const name of ["LICENCE.COMMERCIAL", "LICENCE-THIRD-PARTY", "COPYING.LESSER", "UNLICENSE.extra"]) {
  fixture("F7 " + name, r => { rootMit(r); write(r, name, "Commercial use is not allowed."); },
    r => evidenceAt(r, "Unclear", name), "no");
}
for (const name of ["COMMERCIAL.txt", "AUTHORS"]) {
  fixture(name === "AUTHORS" ? "F12 attribution" : "F11 commercial", r => {
    write(r, "requirements.txt", "a\n");
    const dir = ".venv/lib/python3/site-packages/a-1.dist-info/";
    write(r, dir + "METADATA", "Name: a\nLicense-Expression: MIT\n");
    write(r, dir + "licenses/LICENSE", text("MIT"));
    write(r, dir + "licenses/" + name, "Commercial use is not allowed.");
    rootMit(r);
  }, r => {
    const p = r.parts.find(p => p.name === "a");
    assert.ok(p);
    assert.equal(p.answer, name === "AUTHORS" ? "Allowed with conditions" : "Unclear");
    assert.ok(p.file?.endsWith(name === "AUTHORS" ? "/METADATA" : "/licenses/COMMERCIAL.txt"));
    assert.equal(p.line, name === "AUTHORS" ? 2 : 1);
    assert.equal(r.answer, p.answer);
  }, "no");
}
fixture("F5 source folder", r => {
  rootMit(r); write(r, "src/a/licenses/__init__.py", ""); write(r, "src/a/licenses/_x.py", "");
}, r => {
  evidenceAt(r, "Allowed with conditions", "LICENSE");
  assert.ok(!r.parts.some(p => p.path === "src/a" || p.path === "src/a/licenses"));
  assert.deepEqual(r.notRead, []);
}, "no");
fixture("F8 root licences folder", r => write(r, "LICENSES/MIT.txt", text("MIT")), r => {
  evidenceAt(r, "Allowed with conditions", "LICENSES/MIT.txt");
  assert.deepEqual(r.notRead, []);
  assert.equal(r.parts.length, 1);
}, "no");
fixture("F8 bundled licences folder", r => {
  rootMit(r); write(r, "vendor/x/licenses/GPL.txt", "Unknown licence text.");
}, r => {
  evidenceAt(r, "Unclear", "vendor/x/licenses/GPL.txt");
  assert.ok(r.parts.some(p => p.path === "vendor/x"));
  assert.ok(!r.parts.some(p => p.path === "vendor/x/licenses"));
  assert.deepEqual(r.notRead, []);
}, "no");
fixture("F4 documentation", r => {
  rootMit(r); write(r, "docs/licenses.rst", "Licences\n========\nA list of modules.");
}, r => {
  evidenceAt(r, "Allowed with conditions", "LICENSE");
  assert.ok(!r.parts.some(p => p.path === "docs"));
}, "no");
fixture("F4 licence text", r => {
  rootMit(r); write(r, "vendor/LICENSES.rst", text("MIT"));
}, r => {
  const p = r.parts.find(p => p.path === "vendor");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.file, "vendor/LICENSES.rst"); assert.equal(p?.line, 1);
}, "no");
fixture("F6 source file", r => {
  rootMit(r); write(r, "tasks/licenses.py", "value = 1");
}, r => {
  evidenceAt(r, "Allowed with conditions", "LICENSE");
  assert.ok(!r.parts.some(p => p.path === "tasks"));
}, "no");
fixture("F6b package source file", r => {
  rootMit(r); packages(r, [{ name: "a", id: "MIT" }]);
  write(r, "node_modules/a/license.js", "export const value = 1;");
}, r => {
  const p = r.parts.find(p => p.name === "a");
  assert.equal(p?.answer, "Allowed with conditions"); assert.equal(p?.licenceId, "MIT");
  assert.equal(p?.file, "node_modules/a/package.json"); assert.ok(p?.line);
}, "no");

fixture("F13 licence notes", r => {
  rootMit(r); write(r, "vendor/LICENCE-NOTES.md", "This page describes licence choices.");
}, r => {
  evidenceAt(r, "Allowed with conditions", "LICENSE");
  assert.ok(!r.parts.some(p => p.path === "vendor"));
}, "no");
fixture("F14 licence document", r => {
  rootMit(r); write(r, "vendor/LICENCE.md", text("MIT"));
}, r => {
  const p = r.parts.find(p => p.path === "vendor");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.file, "vendor/LICENCE.md"); assert.equal(p?.line, 1);
  assert.equal(r.answer, "Allowed with conditions");
}, "no");
fixture("F15 metadata document", r => {
  rootMit(r); write(r, "requirements.txt", "a\n");
  const dir = ".venv/lib/python3/site-packages/a-1.dist-info/";
  write(r, dir + "METADATA", "Name: a\nLicense-Expression: MIT\n");
  write(r, dir + "licence-data.json", '{"notes":"Licence choices"}');
}, r => {
  const p = r.parts.find(p => p.name === "a");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.ok(p?.file?.endsWith("/METADATA")); assert.equal(p?.line, 2);
  assert.deepEqual(r.notRead, []);
}, "no");
fixture("F16 triggered document", r => {
  write(r, "LICENSE.rst", "Available under a separate permission for research only.");
}, r => evidenceAt(r, "Unclear", "LICENSE.rst"), "no");

fixture("F1 R1 unknown text", r => {
  packages(r, [{ name: "a", id: "MIT", file: "The Lil License v1\nA licence body." }]);
}, r => {
  const p = r.parts.find(p => p.name === "a")!;
  assert.equal(p.answer, "Unclear"); assert.equal(p.licenceId, null);
  assert.equal(p.declaredLicenceId, "MIT"); assert.equal(p.reason, "The tool does not know the licence MIT.");
  assert.equal(p.file, "node_modules/a/LICENSE");
  assert.equal(p.line, 1);
});
const fixtureSite = ".venv/lib/python3/site-packages/";
for (const [number, licence, classifier] of [
  ["F2", "LGPL", "GNU Library or Lesser General Public License (LGPL)"],
  ["F3", "PSFL", "Python Software Foundation License"]
]) fixture(number + " unlisted classifier", r => {
  write(r, "requirements.txt", "p\n");
  write(r, fixtureSite + "p-1.dist-info/METADATA", "Name: p\nLicense: " + licence + "\nClassifier: License :: OSI Approved :: " + classifier + "\n");
}, r => {
  const p = r.parts.find(p => p.name === "p")!;
  assert.equal(p.answer, "Unclear"); assert.equal(p.licenceId, null);
  assert.equal(p.declaredLicenceId, classifier);
  assert.equal(p.file, fixtureSite + "p-1.dist-info/METADATA"); assert.equal(p.line, 3);
});
fixture("F9 extras line", r => write(r, "setup.py",
  "test_requirements = ['PySocks']\nextras_require = {'socks': ['PySocks']}\n"), r => {
  const p = r.parts.find(p => p.name === "pysocks")!;
  assert.equal(p.answer, "Unclear"); assert.equal(p.reason, "not installed");
  assert.equal(p.file, "setup.py"); assert.equal(p.line, 2);
});
fixture("F10 SPDX expression", r => write(r, "src/a.py",
  "# SPDX-License-Identifier: (Apache-2.0 OR MIT)\n"), r => {
  const p = r.parts.find(p => p.kind === "bundled")!;
  assert.equal(p.answer, "Allowed with conditions"); assert.equal(p.licenceId, "Apache-2.0 OR MIT");
  assert.equal(p.file, "src/a.py"); assert.equal(p.line, 1);
});
fixture("F17 root SPDX declaration", r => {
  json(r, "package.json", { license: "Unlisted Name" });
  write(r, "src/a.py", "# SPDX-License-Identifier: Unlisted Name\n");
}, r => {
  assert.equal(r.parts.length, 1); assert.equal(r.parts[0]?.kind, "root");
  assert.equal(r.parts[0]?.licenceId, null); assert.equal(r.parts[0]?.declaredLicenceId, "Unlisted Name");
}, "no");

fixture("F1 root Apache identifying line", r => {
  write(r, "LICENSE", text("Apache-2.0-cut"));
}, r => {
  const p = r.parts.find(p => p.kind === "root");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.licenceId, "Apache-2.0");
  assert.equal(p?.file, "LICENSE");
  assert.equal(p?.line, 3);
}, "no");

fixture("F2 root MIT identifying line", r => {
  write(r, "LICENSE", text("MIT"));
}, r => {
  const p = r.parts.find(p => p.kind === "root");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.licenceId, "MIT");
  assert.equal(p?.file, "LICENSE");
  assert.equal(p?.line, 1);
}, "no");

fixture("F3 installed Apache identifying line", r => {
  packages(r, [{ name: "a", file: text("Apache-2.0-cut") }]);
}, r => {
  const p = r.parts.find(p => p.name === "a");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.licenceId, "Apache-2.0");
  assert.equal(p?.file, "node_modules/a/LICENSE");
  assert.equal(p?.line, 3);
}, "no");

fixture("F4 installed statement line", r => {
  write(r, "requirements.txt", "alpha\n");
  const dir = ".venv/lib/python3/site-packages/alpha-1.dist-info/";
  write(r, dir + "METADATA", "Name: alpha\nVersion: 1\nLicense-Expression: Apache-2.0\n");
  write(r, dir + "LICENSE", text("Apache-2.0-cut"));
}, r => {
  const p = r.parts.find(p => p.name === "alpha");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.licenceId, "Apache-2.0");
  assert.equal(p?.file, ".venv/lib/python3/site-packages/alpha-1.dist-info/METADATA");
  assert.equal(p?.line, 3);
}, "no");

fixture("F5 identifying line fallback", r => {
  write(r, "LICENSE", "\n" + text("MIT").replace("<YEAR>", "2020"));
}, r => {
  const p = r.parts.find(p => p.kind === "root");
  assert.equal(p?.answer, "Allowed with conditions");
  assert.equal(p?.licenceId, "MIT");
  assert.equal(p?.file, "LICENSE");
  assert.equal(p?.line, 1);
}, "no");

fixture("Citation F1 SPDX statement", r => write(r, "vendor/a.py",
  "# Copyright 2020 Example\n# Recipe\n# Terms\n# SPDX-License-Identifier: (Apache-2.0 OR MIT)\n"), r => {
  const p = r.parts.find(p => p.file === "vendor/a.py")!;
  assert.equal(p.kind, "bundled"); assert.equal(p.answer, "Allowed with conditions");
  assert.equal(p.licenceId, "Apache-2.0 OR MIT"); assert.equal(p.line, 4);
});
fixture("Citation F2 trigger statement", r => write(r, "vendor/b.py",
  "# Copyright 2020 Example\n# Released under the MIT license\n"), r => {
  const p = r.parts.find(p => p.file === "vendor/b.py")!;
  assert.equal(p.answer, "Allowed with conditions"); assert.equal(p.licenceId, "MIT"); assert.equal(p.line, 2);
});
fixture("Citation F3 first statement", r => write(r, "vendor/c.py",
  "\n\n# SPDX-License-Identifier: MIT\n"), r => {
  const p = r.parts.find(p => p.file === "vendor/c.py")!;
  assert.equal(p.answer, "Allowed with conditions"); assert.equal(p.licenceId, "MIT"); assert.equal(p.line, 3);
});
fixture("Citation F4 metadata statement", r =>
  licenceSite(r, "alpha", "Classifier: License :: OSI Approved :: MIT License", "licenses/LICENSE", text("MIT")), r => {
  const p = r.parts.find(p => p.name === "alpha")!;
  assert.equal(p.answer, "Allowed with conditions"); assert.equal(p.licenceId, "MIT");
  assert.equal(p.file, siteBase("alpha") + "METADATA"); assert.equal(p.line, 2);
});

fixture("Setup variable requirements", r => write(r, "setup.py",
  "requires = [\n  'alpha>=1',\n  'beta',\n]\nsetup(install_requires=requires)\n"), r => {
  for (const [name, line] of [["alpha", 2], ["beta", 3]] as const) {
    const p = r.parts.find(p => p.name === name);
    assert.equal(p?.file, "setup.py"); assert.equal(p?.line, line); assert.equal(p?.dev, false);
  }
}, "no");
fixture("Setup variable extras", r => write(r, "setup.py",
  "tests = ['pytest']\nextras = {\n  'test': tests,\n  'lint': ['flake8'],\n  ':sys_platform == \"win32\"': ['colorama'],\n}\nsetup(extras_require=extras)\n"), r => {
  for (const [name, line, dev] of [["pytest", 1, true], ["flake8", 4, true], ["colorama", 5, false]] as const) {
    const p = r.parts.find(p => p.name === name);
    assert.equal(p?.file, "setup.py"); assert.equal(p?.line, line); assert.equal(p?.dev, dev);
  }
}, "no");
fixture("Setup unresolved variable", r => write(r, "setup.py",
  "requires = load_requirements()\nsetup(install_requires=requires)\n"), r => {
  assert.equal(r.parts.filter(p => p.kind === "dependency").length, 0);
}, "no");
fixture("Root package without licence file", r => json(r, "package.json", { name: "example" }), r => {
  const p = r.parts.find(p => p.kind === "root");
  assert.equal(p?.answer, "Unclear"); assert.equal(p?.file, "package.json"); assert.equal(p?.line, 1);
}, "no");

for (const variable of [true, false]) fixture("Setup tests_require " + (variable ? "variable" : "literal"), r => {
  write(r, "setup.py", variable
    ? "tests = [\n  'alpha',\n  'beta',\n]\nsetup(tests_require=tests)\n"
    : "setup(tests_require=[\n  'alpha',\n  'beta',\n])\n");
}, r => {
  for (const [name, line] of [["alpha", 2], ["beta", 3]] as const) {
    const p = r.parts.find(p => p.name === name);
    assert.ok(p, name); assert.equal(p.dev, true); assert.equal(p.file, "setup.py"); assert.equal(p.line, line);
  }
}, "no");
for (const notice of [true, false]) fixture("Deep bundled " + (notice ? "notice" : "no notice"), r => {
  write(r, "vendor/a.js", "// ordinary code\n".repeat(2200)
    + (notice ? "/* Released under the MIT license. */\n" : "// ordinary comment\n")
    + "var x = 1;\n".repeat(800));
}, r => {
  const parts = r.parts.filter(p => p.kind === "bundled");
  if (!notice) { assert.ok(!parts.some(p => p.answer === "Allowed" || p.answer === "Allowed with conditions")); return; }
  const p = parts.find(p => p.file === "vendor/a.js" && p.line === 2201);
  assert.ok(p); assert.equal(p.answer, "Allowed with conditions"); assert.equal(p.licenceId, "MIT");
}, "no");

fixture("Config section is not a dependency", r => {
  write(r, "setup.cfg", "[tool:pytest]\naddopts = -q\n");
}, r => {
  assert.equal(r.parts.filter(p => p.kind === "dependency" && p.name === "pytest").length, 0);
}, "no");
fixture("Tests declaration wins over config", r => {
  write(r, "setup.cfg", "[tool:pytest]\n");
  write(r, "setup.py", 'setup(tests_require=["pytest"])\n');
}, r => {
  const parts = r.parts.filter(p => p.name === "pytest" && p.kind === "dependency");
  assert.equal(parts.length, 1); assert.equal(parts[0]?.dev, true);
  assert.equal(parts[0]?.file, "setup.py"); assert.equal(parts[0]?.line, 1);
  assert.ok(parts[0]?.evidenceHash);
}, "no");
fixture("Dev declaration wins over script", r => {
  write(r, "package.json", '{\n  "scripts": {"test": "alpha"},\n  "devDependencies": {\n    "alpha": "1"\n  }\n}\n');
}, r => {
  const parts = r.parts.filter(p => p.name === "alpha" && p.kind === "dependency");
  assert.equal(parts.length, 1); assert.equal(parts[0]?.dev, true);
  assert.equal(parts[0]?.file, "package.json"); assert.equal(parts[0]?.line, 4);
}, "no");
fixture("Development requirements are development", r => {
  write(r, "requirements.txt", "alpha\n");
  write(r, "requirements-dev.txt", "# dev\nbeta\n");
}, r => {
  for (const [name, dev, file, line] of [
    ["alpha", false, "requirements.txt", 1], ["beta", true, "requirements-dev.txt", 2]
  ] as const) {
    const parts = r.parts.filter(p => p.name === name && p.kind === "dependency");
    assert.equal(parts.length, 1); assert.equal(parts[0]?.dev, dev);
    assert.equal(parts[0]?.file, file); assert.equal(parts[0]?.line, line);
  }
}, "no");
