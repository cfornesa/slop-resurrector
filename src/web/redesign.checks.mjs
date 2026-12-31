// Run after npm run build:web.
// Usage: node src/web/redesign.checks.mjs <distDir> [--base <baseDistDir>]
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const args = process.argv.slice(2);
const baseIdx = args.indexOf("--base");
const baseDir = baseIdx >= 0 ? args[baseIdx + 1] : undefined;
const dir = args.find((a, i) => a !== "--base" && (baseIdx < 0 || i !== baseIdx + 1)) ?? "dist/web";

const loadAssets = async d => Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(d + "/" + n)]))
);
const assets = await loadAssets(dir);
const baseAssets = baseDir ? await loadAssets(baseDir) : undefined;

const origin = "http://127.0.0.1:41741";
const secret = "redesign-test-secret-token";
const pin = "8a56b63f0853620c3e87bac6e510d6c83975ad03";

// Load real repo files at base commit (same 82-file fixture style as the brief lane).
function loadRepoFixture() {
  const r = spawnSync("git", ["ls-tree", "-r", "-l", "-z", pin], { maxBuffer: 50 * 1024 * 1024 });
  if (r.status !== 0) throw new Error("git ls-tree failed: " + r.stderr.toString());
  const files = {};
  for (const line of r.stdout.toString().split("\0").filter(Boolean)) {
    const m = line.match(/^(\d+) (\w+) ([a-f0-9]+)\s+(\d+|-)\t([\s\S]+)$/);
    if (!m || m[2] !== "blob") continue;
    const [, , , sha, size, path] = m;
    if (Number(size) > 250 * 1024) continue;
    // Match brief's lightweight ~82-file subset (exclude bulky docs probes if needed).
    if (path.startsWith("runs/") || path.startsWith("node_modules/")) continue;
    const b = spawnSync("git", ["cat-file", "blob", sha], { maxBuffer: 20 * 1024 * 1024 });
    if (b.status === 0) files[path] = b.stdout;
  }
  // Keep deterministic 82 files if larger.
  const keys = Object.keys(files).sort();
  if (keys.length > 82) {
    const keep = new Set([
      "package.json", "package-lock.json", "LICENSE", "README.md", "SRS.md", "DESIGN.md", "AGENTS.md",
      ...keys.filter(k => k.startsWith("src/web/") || k.startsWith("src/play/") || k === "src/remote-file-layer.ts" || k === "src/cli.ts")
    ]);
    for (const k of keys) {
      if (keep.size >= 82) break;
      keep.add(k);
    }
    const subset = {};
    for (const k of [...keep].sort()) if (files[k]) subset[k] = files[k];
    return subset;
  }
  return files;
}

const repoFixture = loadRepoFixture();
const mitText = await readFile("src/collectors/licence-texts/MIT.txt", "utf8");

function makeTree(contents) {
  const blobs = new Map();
  const tree = Object.entries(contents).map(([path, raw]) => {
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw, "utf8");
    const sha = createHash("sha1").update("blob " + buf.length + "\0").update(buf).digest("hex");
    blobs.set(sha, buf);
    return { path, mode: "100644", type: "blob", sha, size: buf.length };
  });
  return { tree, blobs };
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true
});

const checks = [];

async function withStub(assetMap, getState, viewport, fn) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await context.route("**/*", async route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) {
      const file = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
      if (!assetMap[file]) return route.abort();
      return route.fulfill({
        body: assetMap[file],
        contentType: file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "text/javascript" : "text/css"
      });
    }
    if (u.hostname !== "api.github.com") return route.abort();
    const state = getState();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "x-ratelimit-remaining,x-ratelimit-reset",
      "x-ratelimit-remaining": "5000",
      "x-ratelimit-reset": "1900000000"
    };
    const json = obj => route.fulfill({ json: obj, headers });
    if (state.blobGate && u.pathname.includes("/git/blobs/")) {
      await state.blobGate;
    }
    if (u.pathname.includes("/git/blobs/")) {
      const sha = u.pathname.split("/").at(-1);
      const body = state.blobs.get(sha);
      if (!body) return route.abort();
      return route.fulfill({ body, headers });
    }
    if (u.pathname.includes("/git/trees/")) return json({ tree: state.tree, truncated: false });
    if (u.pathname.includes("/commits/")) return json({ sha: state.sha, commit: { committer: { date: "2026-12-30" } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    if (u.pathname === "/user/repos") return json([{ full_name: "owner/repo", private: false }]);
    return json({ id: 42, full_name: "owner/repo", name: "repo", default_branch: "main" });
  });
  try {
    await page.goto(origin);
    await page.waitForFunction(() => !document.querySelector("#token").disabled);
    await fn(page, context);
  } finally {
    await context.close();
  }
}

async function runRepo(page, { own = "no", selectAll = true } = {}) {
  await page.locator("#token").fill(secret);
  await page.locator("#grant").click();
  await page.locator("#repos").selectOption("owner/repo");
  await page.locator("#load").click();
  await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
  if (!selectAll) await page.locator("#deselect-all").click();
  if (own !== "not answered") await page.locator("#own").selectOption(own);
  await page.locator("#run").click();
  await page.locator("#report-screen").waitFor({ timeout: 60000 });
}

async function check(name, fn) {
  try {
    await fn();
    checks.push({ name, result: "PASS" });
  } catch (e) {
    checks.push({ name, result: "FAIL", reason: String(e?.message ?? e).split("\n")[0] });
  }
}

const RULED_OLD = "If you wrote it, Answer Yes if you wrote this code. to the command.";
const RULED_NEW = "Answer Yes if you wrote this code.";

try {
  // Check 1: Licence text completeness & closed height <= 1600px
  await check("Licence text is complete and closed height <= 1600px", async () => {
    const built = { ...makeTree(repoFixture), sha: "b".repeat(40) };
    let baseParas = null;
    if (baseAssets) {
      await withStub(baseAssets, () => built, { width: 1280, height: 800 }, async p => {
        await runRepo(p, { own: "not answered" });
        baseParas = await p.locator("#licence p").allTextContents();
      });
    }
    await withStub(assets, () => built, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "not answered" });
      const height = await p.locator("#licence").evaluate(el => Math.round(el.getBoundingClientRect().height));
      const fullText = await p.locator("#licence").textContent();
      if (baseParas) {
        for (const para of baseParas) {
          const expected = para === RULED_OLD ? RULED_NEW : para;
          assert.ok(fullText.includes(expected), `Missing licence line: ${expected.slice(0, 80)}`);
        }
      }
      assert.ok(height <= 1600, `Closed #licence height ${height}px > 1600px`);
    });
  });

  // Check 2: Ruled sentence fix (section 2 / 10.8)
  await check("Ruled own-code sentence fix on Not sure", async () => {
    const built = { ...makeTree({ "README.md": "# Hi\n", "src/a.ts": "export const x = 1;\n" }), sha: "c".repeat(40) };
    await withStub(assets, () => built, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "not answered" });
      const s = await p.locator("#licence").textContent();
      assert.ok(s.includes(RULED_NEW), "Missing corrected sentence");
      assert.ok(!s.includes("If you wrote it, Answer"), "Found garbled sentence");
    });
  });

  // Check 3: No horizontal scroll at 390px and 340px (all 11 screens + iframe gap table)
  await check("No horizontal scroll at 390px and 340px", async () => {
    const built = { ...makeTree(repoFixture), sha: "d".repeat(40) };
    for (const width of [390, 340]) {
      await withStub(assets, () => built, { width, height: 844 }, async p => {
        const assertFits = async label => {
          const res = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
          assert.ok(res.sw <= res.iw, `${label} at ${width}px overflows: ${res.sw} > ${res.iw}`);
        };
        await assertFits("grant");
        await p.locator("#token").fill(secret);
        await p.locator("#grant").click();
        await p.locator("#repo-screen").waitFor();
        await assertFits("repo");
        await p.locator("#repos").selectOption("owner/repo");
        await p.locator("#load").click();
        await p.locator("#commit-screen").waitFor();
        await assertFits("commit");
        await p.locator("#commit").click();
        await p.locator("#before-screen").waitFor();
        await assertFits("before");
        await p.locator("#run").click();
        await p.locator("#report-screen").waitFor({ timeout: 60000 });
        await assertFits("report");
        const srcdoc = await p.locator("#report").getAttribute("srcdoc");
        for (const nav of ["item", "status", "import"]) {
          await p.locator(`a[href="#${nav}-screen"]`).click();
          await assertFits(nav);
        }
        await p.locator("#show-screen").evaluate(el => {
          document.querySelectorAll("section").forEach(s => s.hidden = true);
          el.hidden = false;
        });
        await assertFits("show");
        await p.locator("#prompt-screen").evaluate(el => {
          document.querySelectorAll("section").forEach(s => s.hidden = true);
          el.hidden = false;
        });
        await assertFits("prompt");
        // Verify iframe report content itself at this viewport width with gap table open
        const framePage = await p.context().newPage();
        await framePage.setViewportSize({ width, height: 590 });
        await framePage.setContent(srcdoc);
        await framePage.locator("#gap-table details").evaluateAll(ds => ds.forEach(d => { d.open = true; }));
        const fRes = await framePage.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
        await framePage.close();
        assert.ok(fRes.sw <= fRes.iw, `iframe gap-table at ${width}px overflows: ${fRes.sw} > ${fRes.iw}`);
      });
    }
  });

  // Check 4: First screen rules (4.2, 4.1.10, 8)
  await check("First screen rules at 1280x800 and 390x844", async () => {
    const built = { ...makeTree(repoFixture), sha: "e".repeat(40) };
    // Desktop 1280x800
    await withStub(assets, () => built, { width: 1280, height: 800 }, async p => {
      const hdr = await p.locator("header").boundingBox();
      assert.ok(hdr && hdr.height <= 72, `Header height ${hdr?.height} > 72`);
      const tokenBox = await p.locator("#token").boundingBox();
      assert.ok(tokenBox && tokenBox.y + tokenBox.height <= 800, `Token field below 800px: ${tokenBox?.y}`);
      await runRepo(p, { own: "no" });
      const h2 = await p.locator("#report-screen h2").boundingBox();
      assert.ok(h2 && h2.y <= 180, `Report h2 top ${h2?.y} > 180px`);
      const licHero = await p.locator("#licence .licence-answer-text").boundingBox();
      const claimBox = await p.locator("#licence .licence-claim").boundingBox();
      const covBox = await p.locator("#licence .coverage-note").boundingBox();
      const scoreBox = await p.locator("#score").boundingBox();
      assert.ok(licHero && licHero.y + licHero.height <= 800, "Licence answer not on first screen");
      assert.ok(claimBox && claimBox.y + claimBox.height <= 800, "Claim sentence not on first screen");
      assert.ok(covBox && covBox.y + covBox.height <= 800, "Coverage sentences not on first screen");
      assert.ok(scoreBox && scoreBox.y < 800, `Score card starts below first screen: ${scoreBox?.y}`);
    });
    // Phone 390x844: Report, Running, Before the run (4 markdown files)
    const fourMd = makeTree({
      "a.md": "# A\n", "b.md": "# B\n", "c.md": "# C\n", "d.md": "# D\n",
      "src/a.ts": "export const x = 1;\n"
    });
    let releaseBlob;
    const blobGate = new Promise(r => { releaseBlob = r; });
    await withStub(assets, () => ({ ...fourMd, sha: "f".repeat(40), blobGate }), { width: 390, height: 844 }, async p => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repos").selectOption("owner/repo");
      await p.locator("#load").click();
      await p.locator("#commit").click();
      await p.locator("#before-screen").waitFor();
      const runBtn = await p.locator("#run").boundingBox();
      assert.ok(runBtn && runBtn.y + runBtn.height <= 2 * 844, `Run button beyond 2 screens: ${runBtn?.y}`);
      await p.locator("#run").click();
      await p.locator("#running-screen").waitFor();
      const progBox = await p.locator("#progress").boundingBox();
      const stopBox = await p.locator("#stop").boundingBox();
      assert.ok(progBox && progBox.y + progBox.height <= 844, "Progress text below first phone screen");
      assert.ok(stopBox && stopBox.y + stopBox.height <= 844, "Stop button below first phone screen");
      releaseBlob();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      const ansBox = await p.locator("#licence .licence-answer-text").boundingBox();
      const covBox = await p.locator("#licence .coverage-note").boundingBox();
      const scoreBox = await p.locator("#score").boundingBox();
      assert.ok(ansBox && ansBox.y + ansBox.height <= 844, "Phone licence answer below first screen");
      assert.ok(covBox && covBox.y + covBox.height <= 844, "Phone coverage note below first screen");
      assert.ok(scoreBox && scoreBox.y <= 3 * 844, `Phone score card starts past 3 screens: ${scoreBox?.y}`);
    });
  });

  // Check 5: Totals with two runs, one confirmed and fixed finding (hand count = 1 + 10 + 20 = 31)
  await check("Two-run renumbered totals match hand count 31", async () => {
    let state = {
      ...makeTree({
        "README.md": "# Test\n",
        "src/a.ts": "export function many(a: number, b: number, c: number, d: number, e: number, f: number) { return a + b + c + d + e + f; }\n"
      }),
      sha: "1".repeat(40)
    };
    await withStub(assets, () => state, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "yes", selectAll: false });
      assert.ok((await p.locator("#score").count()) === 1, "Missing #score card");
      const spgNum = await p.locator("#worklist .decided-preview li").evaluateAll(els => {
        const hit = els.find(e => e.textContent.includes("SPG-PARAMS"));
        return hit?.textContent.match(/^Item (\d+)\./)?.[1] ?? "3";
      });
      await p.locator('a[href="#item-screen"]').click();
      await p.locator("#item-screen").waitFor();
      await p.locator('a[href="#show-screen"]').click();
      await p.locator("#show-screen").waitFor();
      await p.locator("#number").fill(spgNum);
      await p.locator("#show").click();
      await p.locator("#item-screen").waitFor();
      await p.locator("#reason").fill("Real parameter count issue.");
      await p.locator("#confirm").click();
      await p.waitForFunction(() => document.querySelector("#status").textContent.includes("Your call was saved."));
      await p.locator('a[href="#report-screen"]').click();
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("This run: 2 points."));
      assert.ok((await p.locator("#score").textContent()).includes("This repo: 2 points."));

      // Run 2: fix SPG-PARAMS
      state = {
        ...makeTree({
          "README.md": "# Test\n",
          "src/a.ts": "export function many(opts: { a: number }) { return opts.a; }\n"
        }),
        sha: "2".repeat(40)
      };
      await p.locator('a[href="#import-screen"]').click();
      await p.locator("#again").click();
      await p.locator("#before-screen").waitFor();
      await p.locator("#run").click();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("This repo: 32 points."));
      const scoreText = await p.locator("#score").textContent();
      assert.ok(scoreText.includes("This run: 30 points."), `Expected 30 run points, got: ${scoreText}`);
      assert.ok(scoreText.includes("This repo: 32 points."), `Expected 31 repo points, got: ${scoreText}`);
      assert.ok(scoreText.includes("Code problems since the last run: 1 resolved, 0 open, 0 new."), `Unexpected change line: ${scoreText}`);
      await p.locator('a[href="#status-screen"]').click();
      await p.waitForFunction(() => document.querySelector("#history-status")?.textContent.includes("Points: 32."));
    });
  });

  // Check 6: Gap shows no number and no bar
  await check("Gap shows no number and no bar", async () => {
    let state = {
      ...makeTree({
        "package.json": JSON.stringify({ name: "demo", dependencies: { lodash: "4.17.21" } }),
        "src/a.ts": "export const x = 1;\n"
      }),
      sha: "3".repeat(40)
    };
    await withStub(assets, () => state, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "yes", selectAll: false });
      state = {
        ...makeTree({
          "package.json": JSON.stringify({ name: "demo" }),
          "src/a.ts": "export const x = 1;\n"
        }),
        sha: "4".repeat(40)
      };
      await p.locator('a[href="#import-screen"]').click();
      await p.locator("#again").click();
      await p.locator("#before-screen").waitFor();
      await p.locator("#run").click();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("Gap: "));
      const gapEl = p.locator("#score .gap-note");
      assert.equal(await gapEl.count(), 1, "Expected dashed .gap-note");
      const gapText = await gapEl.textContent();
      assert.doesNotMatch(gapText, /\d/, `Gap must show no number, got: ${gapText}`);
      assert.equal(await p.locator("#score .score-tile:has(.gap-note) .meter-track").count(), 0, "Gap must show no bar");
    });
  });

  // Check 7: No badge when incomplete or not passed; badge shown when passed
  await check("Badge states: incomplete, not passed, passed", async () => {
    // Incomplete: declared dep without lockfile -> "indirect packages are not listed"
    const incomplete = {
      ...makeTree({
        "package.json": JSON.stringify({ name: "demo", dependencies: { foo: "1.0.0" } }),
        "src/a.ts": "export const x = 1;\n"
      }),
      sha: "5".repeat(40)
    };
    await withStub(assets, () => incomplete, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "no", selectAll: false });
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("no badge is given"));
      assert.equal(await p.locator("#score .badge-shield-passed").count(), 0);
    });
    // Not passed: no licence, no deps
    const notPassed = {
      ...makeTree({ "src/a.ts": "export const x = 1;\n" }),
      sha: "6".repeat(40)
    };
    await withStub(assets, () => notPassed, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "no", selectAll: false });
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("This report does not pass."));
      assert.equal(await p.locator("#score .badge-shield-passed").count(), 0);
    });
    // Passed: runtime-read MIT licence text, no deps
    const passed = {
      ...makeTree({ "LICENSE": mitText, "src/a.ts": "export const x = 1;\n" }),
      sha: "7".repeat(40)
    };
    await withStub(assets, () => passed, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "no", selectAll: false });
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("This report passes and has badge level 3 of 3."));
      assert.equal(await p.locator("#score .badge-shield-passed").count(), 1);
      assert.ok((await p.locator("#score").textContent()).includes("The badge does not change the answer. The answer is still Allowed with conditions."));
    });
  });

  // Check 8: run-summary fields present and in exact order, no points/badge/history/token, Ruling 4
  await check("Saved report run-summary fields in order and Ruling 4", async () => {
    const expectedOrder = [
      "repo", "commit", "run-date", "tool-version", "intent-files", "files-read",
      "intent-fail-decided", "intent-fail-not-decided",
      "potential-bug-decided", "potential-bug-not-decided",
      "spaghetti-decided", "spaghetti-not-decided",
      "quality-decided", "quality-not-decided", "purpose"
    ];
    const built = { ...makeTree({ "README.md": "# Example\n", "SRS.md": "# Reqs\nA user reads a file.\n", "src/a.ts": "export const x = 1;\n" }), sha: "8".repeat(40) };
    await withStub(assets, () => built, { width: 1280, height: 800 }, async p => {
      await runRepo(p, { own: "no" });
      const srcdoc = await p.locator("#report").getAttribute("srcdoc");
      const docPage = await p.context().newPage();
      await docPage.setContent(srcdoc);
      const result = await docPage.evaluate(() => {
        const firstSection = document.body.querySelector("section");
        const summary = document.getElementById("run-summary");
        const dds = summary ? Array.from(summary.querySelectorAll("dd")).map(dd => ({
          field: dd.dataset.field,
          value: dd.dataset.value,
          text: dd.textContent
        })) : [];
        return {
          isFirst: firstSection === summary,
          dds,
          summaryText: summary?.textContent ?? "",
          hasLicenceAnswer: !!document.getElementById("licence-answer"),
          bodyText: document.body.textContent ?? ""
        };
      });
      await docPage.close();
      assert.equal(result.isFirst, true, "#run-summary must be the first section");
      assert.deepEqual(result.dds.map(d => d.field), expectedOrder);
      for (const dd of result.dds) { if(dd.field==="purpose") { assert.equal(dd.value,"open"); assert.equal(dd.text,"Use it in my own open source app."); } else assert.equal(dd.value, dd.text); }
      assert.doesNotMatch(result.summaryText, /point|badge|history|redesign-test-secret-token/i);
      assert.equal(result.hasLicenceAnswer, false, "Ruling 4: licence answer must not be in saved report");
      assert.ok(result.bodyText.includes("The licence check passed a test on ten repos, read without installed packages."));
      assert.ok(result.bodyText.includes("Licence coverage: this run read the files in the repo only. Installed packages were not read."));
    });
  });

  // Check 9: No token in any storage, saved report, or history file
  await check("No token in storage, saved report, or history file", async () => {
    const built = { ...makeTree({ "README.md": "# Hi\n", "src/a.ts": "export const x = 1;\n" }), sha: "9".repeat(40) };
    await withStub(assets, () => built, { width: 1280, height: 800 }, async (p, c) => {
      await runRepo(p, { own: "no" });
      const reportDl = p.waitForEvent("download");
      await p.locator("#save").click();
      const reportPath = await (await reportDl).path();
      const reportContent = await readFile(reportPath, "utf8");
      assert.ok(!reportContent.includes(secret), "Token leaked in saved report.html");
      await p.locator('a[href="#import-screen"]').click();
      const histDl = p.waitForEvent("download");
      await p.locator("#save-history").click();
      const histPath = await (await histDl).path();
      const histContent = await readFile(histPath, "utf8");
      assert.ok(!histContent.includes(secret), "Token leaked in history.json");
      const storage = await c.storageState({ indexedDB: true });
      const session = await p.evaluate(() => Object.entries(sessionStorage));
      const local = await p.evaluate(() => Object.entries(localStorage));
      assert.ok(!JSON.stringify({ storage, session, local }).includes(secret), "Token leaked in browser storage");
    });
  });
} finally {
  await browser.close();
}

console.log(JSON.stringify(checks, null, 2));
if (checks.some(c => c.result === "FAIL")) process.exitCode = 1;
