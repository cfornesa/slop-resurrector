// Captures before/after screenshot pairs for all 11 screens (1280x800),
// Report/Running/Before at 390x844, dark Report pair, and the ruled own-code line.
// Pass --walk-fixes to capture only the S6 walk-fixes screenshot set.
// Pass --nav-intent to capture only the S6 nav-intent screenshot set.
// Usage: node src/web/capture-shots.mjs <distDir> <before|after> [outDir] [--walk-fixes|--nav-intent]
import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const rawArgs = process.argv.slice(2);
const walkFixesMode = rawArgs.includes("--walk-fixes");
const navIntentMode = rawArgs.includes("--nav-intent");
const posArgs = rawArgs.filter(a => a !== "--walk-fixes" && a !== "--nav-intent");
const dir = posArgs[0] ?? "dist/web";
const label = posArgs[1] ?? "after";
const outDir = posArgs[2] ?? "docs/s6-redesign-shots";
await mkdir(outDir, { recursive: true });

const assets = Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(dir + "/" + n)]))
);
const origin = "http://127.0.0.1:41742";
const pin = "8a56b63f0853620c3e87bac6e510d6c83975ad03";

// Deterministic stubbed repo using 82 files of this repo at the base commit.
function loadRepoFixture() {
  const r = spawnSync("git", ["ls-tree", "-r", "-l", "-z", pin], { maxBuffer: 50 * 1024 * 1024 });
  if (r.status !== 0) throw new Error("git ls-tree failed: " + r.stderr.toString());
  const files = {};
  for (const line of r.stdout.toString().split("\0").filter(Boolean)) {
    const m = line.match(/^(\d+) (\w+) ([a-f0-9]+)\s+(\d+|-)\t([\s\S]+)$/);
    if (!m || m[2] !== "blob") continue;
    const [, , , sha, size, path] = m;
    if (Number(size) > 250 * 1024 || path.startsWith("runs/") || path.startsWith("node_modules/")) continue;
    const b = spawnSync("git", ["cat-file", "blob", sha], { maxBuffer: 20 * 1024 * 1024 });
    if (b.status === 0) files[path] = b.stdout;
  }
  const keys = Object.keys(files).sort();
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

const contents = loadRepoFixture();
const blobs = new Map();
const tree = Object.entries(contents).map(([path, buf]) => {
  const sha = createHash("sha1").update("blob " + buf.length + "\0").update(buf).digest("hex");
  blobs.set(sha, buf);
  return { path, mode: "100644", type: "blob", sha, size: buf.length };
});

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true
});

async function newStubPage({ viewport, colorScheme = "light", blobGate, getBlobGate } = {}) {
  const context = await browser.newContext({ viewport, colorScheme });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  await context.route("**/*", async route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) {
      const file = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
      if (!assets[file]) return route.abort();
      return route.fulfill({
        body: assets[file],
        contentType: file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "text/javascript" : "text/css"
      });
    }
    if (u.hostname !== "api.github.com") return route.abort();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "x-ratelimit-remaining,x-ratelimit-reset",
      "x-ratelimit-remaining": "5000",
      "x-ratelimit-reset": "1900000000"
    };
    const json = obj => route.fulfill({ json: obj, headers });
    const activeGate = getBlobGate ? getBlobGate() : blobGate;
    if (activeGate && u.pathname.includes("/git/blobs/")) await activeGate;
    if (u.pathname.includes("/git/blobs/")) {
      const body = blobs.get(u.pathname.split("/").at(-1));
      return body ? route.fulfill({ body, headers }) : route.abort();
    }
    if (u.pathname.includes("/git/trees/")) return json({ tree, truncated: false });
    if (u.pathname.includes("/commits/")) return json({ sha: pin, commit: { committer: { date: "2026-12-30" } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    if (u.pathname === "/user/repos") return json([
      { full_name: "cfornesa/slop-resurrector", private: false },
      { full_name: "cfornesa/emoji-generator", private: true }
    ]);
    return json({ id: 42, full_name: "cfornesa/slop-resurrector", name: "slop-resurrector", default_branch: "main" });
  });
  await page.goto(origin);
  await page.waitForFunction(() => !document.querySelector("#token").disabled);
  return { context, page };
}

try {
  if (navIntentMode) {
    // Desktop 1280x800: Item screen viewport shot + Before the run reached from Run again
    let gatePromise = null;
    let releaseGate = null;
    const desk = await newStubPage({
      viewport: { width: 1280, height: 800 },
      getBlobGate: () => gatePromise
    });
    await desk.page.locator("#token").fill("shot-test-token");
    await desk.page.locator("#grant").click();
    await desk.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await desk.page.locator("#load").click();
    await desk.page.locator("#commit").click();
    await desk.page.locator("#before-screen").waitFor();
    const agentsBox = desk.page.locator('#intents input[value="AGENTS.md"]');
    if (await agentsBox.count()) await agentsBox.uncheck();
    await desk.page.locator("#own").selectOption("yes");
    await desk.page.locator("#run").click();
    await desk.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await desk.page.waitForTimeout(400);

    const qToggleDesk = desk.page.locator('details.worklist-class[data-class="QUALITY"] > summary');
    await qToggleDesk.click();
    await desk.page.locator('details.worklist-class[data-class="QUALITY"] .worklist-item-btn').first().click();
    await desk.page.locator("#item-screen").waitFor({ state: "visible" });
    await desk.page.waitForTimeout(300);
    await desk.page.evaluate(() => window.scrollTo(0, 0));
    await desk.page.screenshot({ path: `${outDir}/nav-intent-item-1280-${label}.png` });

    await desk.page.locator('a[href="#import-screen"]').click();
    await desk.page.locator("#import-screen").waitFor({ state: "visible" });
    gatePromise = new Promise(r => { releaseGate = r; });
    await desk.page.locator("#again").click();
    await desk.page.waitForFunction(() =>
      !document.querySelector("#before-screen").hidden || !document.querySelector("#running-screen").hidden
    );
    await desk.page.waitForTimeout(300);
    await desk.page.evaluate(() => window.scrollTo(0, 0));
    await desk.page.screenshot({ path: `${outDir}/nav-intent-run-again-before-1280-${label}.png` });
    if (releaseGate) releaseGate();
    await desk.context.close();

    // Phone 390x844: Item screen viewport shot
    const phone = await newStubPage({ viewport: { width: 390, height: 844 } });
    await phone.page.locator("#token").fill("shot-test-token");
    await phone.page.locator("#grant").click();
    await phone.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await phone.page.locator("#load").click();
    await phone.page.locator("#commit").click();
    await phone.page.locator("#run").click();
    await phone.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await phone.page.waitForTimeout(400);
    const qTogglePhone = phone.page.locator('details.worklist-class[data-class="QUALITY"] > summary');
    await qTogglePhone.click();
    await phone.page.locator('details.worklist-class[data-class="QUALITY"] .worklist-item-btn').first().click();
    await phone.page.locator("#item-screen").waitFor({ state: "visible" });
    await phone.page.waitForTimeout(300);
    await phone.page.evaluate(() => window.scrollTo(0, 0));
    await phone.page.screenshot({ path: `${outDir}/nav-intent-item-390-${label}.png` });
    await phone.context.close();
  } else if (walkFixesMode) {
    // Desktop 1280x800: Report with one class open + Licence card close-up
    const desk = await newStubPage({ viewport: { width: 1280, height: 800 } });
    await desk.page.locator("#token").fill("shot-test-token");
    await desk.page.locator("#grant").click();
    await desk.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await desk.page.locator("#load").click();
    await desk.page.locator("#commit").click();
    await desk.page.locator("#run").click();
    await desk.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await desk.page.waitForTimeout(600);
    const lic = desk.page.locator("#licence");
    await lic.scrollIntoViewIfNeeded();
    await desk.page.waitForTimeout(100);
    await lic.screenshot({ path: `${outDir}/walk-fixes-licence-1280-${label}.png` });
    const qToggleDesk = desk.page.locator('details.worklist-class[data-class="QUALITY"] > summary');
    if (await qToggleDesk.count()) {
      await qToggleDesk.click();
      await desk.page.waitForTimeout(200);
    }
    await desk.page.evaluate(() => window.scrollTo(0, 0));
    await desk.page.waitForTimeout(100);
    await desk.page.screenshot({ path: `${outDir}/walk-fixes-report-open-1280-${label}.png`, fullPage: true });
    await desk.context.close();

    // Phone 390x844: Report with one class open
    const phone = await newStubPage({ viewport: { width: 390, height: 844 } });
    await phone.page.locator("#token").fill("shot-test-token");
    await phone.page.locator("#grant").click();
    await phone.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await phone.page.locator("#load").click();
    await phone.page.locator("#commit").click();
    await phone.page.locator("#run").click();
    await phone.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await phone.page.waitForTimeout(600);
    const qTogglePhone = phone.page.locator('details.worklist-class[data-class="QUALITY"] > summary');
    if (await qTogglePhone.count()) {
      await qTogglePhone.click();
      await phone.page.waitForTimeout(200);
    }
    await phone.page.evaluate(() => window.scrollTo(0, 0));
    await phone.page.waitForTimeout(100);
    await phone.page.screenshot({ path: `${outDir}/walk-fixes-report-open-390-${label}.png`, fullPage: true });
    await phone.context.close();
  } else {
  // Desktop 1280x800 light: all 11 screens + full-page report + own-code line
  let releaseBlob;
  const blobGate = new Promise(r => { releaseBlob = r; });
  const { context, page } = await newStubPage({ viewport: { width: 1280, height: 800 }, blobGate });
  await page.screenshot({ path: `${outDir}/01-grant-1280-${label}.png` });

  await page.locator("#token").fill("shot-test-token");
  await page.locator("#grant").click();
  await page.locator("#repo-screen").waitFor();
  await page.screenshot({ path: `${outDir}/02-repo-1280-${label}.png` });

  await page.locator("#repos").selectOption("cfornesa/slop-resurrector");
  await page.locator("#load").click();
  await page.locator("#commit-screen").waitFor();
  await page.screenshot({ path: `${outDir}/03-commit-1280-${label}.png` });

  await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
  await page.screenshot({ path: `${outDir}/04-before-1280-${label}.png` });

  await page.locator("#run").click();
  await page.locator("#running-screen").waitFor();
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${outDir}/05-running-1280-${label}.png` });

  releaseBlob();
  await page.locator("#report-screen").waitFor({ timeout: 60000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/06-report-1280-${label}.png` });
  await page.screenshot({ path: `${outDir}/06-report-1280-full-${label}.png`, fullPage: true });

  // Capture own-code line closeup on Report (with Not sure selected above)
  const ownTarget = page.locator("#licence").getByText(/Answer Yes if you wrote this code\./);
  if (await ownTarget.count()) {
    await ownTarget.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
  }
  await page.screenshot({ path: `${outDir}/12-own-code-line-${label}.png` });
  await page.evaluate(() => window.scrollTo(0, 0));

  // Find a decided item so Item and Prompt screens show real content and prompts.
  await page.locator('a[href="#item-screen"]').click();
  await page.locator("#item-screen").waitFor();
  let foundPrompt = false;
  for (let n = 1; n <= 40 && !foundPrompt; n++) {
    await page.locator('a[href="#show-screen"]').click();
    await page.locator("#show-screen").waitFor();
    await page.locator("#number").fill(String(n));
    await page.locator("#show").click();
    await page.locator("#item-screen").waitFor();
    if (!(await page.locator("#prompt").isDisabled())) {
      foundPrompt = true;
    }
  }
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${outDir}/07-item-1280-${label}.png` });

  // Show screen
  await page.locator('a[href="#show-screen"]').click();
  await page.locator("#show-screen").waitFor();
  await page.screenshot({ path: `${outDir}/08-show-1280-${label}.png` });

  // Prompt screen (via Item -> Make a prompt)
  await page.locator('a[href="#item-screen"]').click();
  await page.locator("#item-screen").waitFor();
  if (foundPrompt) {
    await page.locator("#prompt").click();
    await page.locator("#prompt-screen").waitFor();
    await page.locator("#make").click();
    await page.waitForTimeout(100);
  } else {
    await page.locator("#prompt-screen").evaluate(el => {
      document.querySelectorAll("section").forEach(s => s.hidden = true);
      el.hidden = false;
    });
  }
  await page.screenshot({ path: `${outDir}/09-prompt-1280-${label}.png` });

  // Status screen
  await page.locator('a[href="#status-screen"]').click();
  await page.locator("#status-screen").waitFor();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${outDir}/10-status-1280-${label}.png` });

  // Import screen
  await page.locator('a[href="#import-screen"]').click();
  await page.locator("#import-screen").waitFor();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${outDir}/11-import-1280-${label}.png` });
  await context.close();

  // Desktop 1280x800 dark: Report
  {
    const dark = await newStubPage({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
    await dark.page.locator("#token").fill("shot-test-token");
    await dark.page.locator("#grant").click();
    await dark.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await dark.page.locator("#load").click();
    await dark.page.locator("#commit").click();
    await dark.page.locator("#run").click();
    await dark.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await dark.page.waitForTimeout(600);
    await dark.page.screenshot({ path: `${outDir}/06-report-1280-dark-${label}.png` });
    await dark.context.close();
  }

  // Phone 390x844: Before, Running, Report
  {
    let releasePhoneBlob;
    const phoneGate = new Promise(r => { releasePhoneBlob = r; });
    const phone = await newStubPage({ viewport: { width: 390, height: 844 }, blobGate: phoneGate });
    await phone.page.locator("#token").fill("shot-test-token");
    await phone.page.locator("#grant").click();
    await phone.page.locator("#repos").selectOption("cfornesa/slop-resurrector");
    await phone.page.locator("#load").click();
    await phone.page.locator("#commit").click();
    await phone.page.locator("#before-screen").waitFor();
    await phone.page.screenshot({ path: `${outDir}/04-before-390-${label}.png` });
    await phone.page.locator("#run").click();
    await phone.page.locator("#running-screen").waitFor();
    await phone.page.waitForTimeout(150);
    await phone.page.screenshot({ path: `${outDir}/05-running-390-${label}.png` });
    releasePhoneBlob();
    await phone.page.locator("#report-screen").waitFor({ timeout: 60000 });
    await phone.page.waitForTimeout(600);
    await phone.page.screenshot({ path: `${outDir}/06-report-390-${label}.png` });
    try {
      await phone.page.screenshot({ path: `${outDir}/06-report-390-full-${label}.png`, fullPage: true });
    } catch (e) {
      console.warn(`Skipped 06-report-390-full-${label}.png: ${e.message}`);
    }
    await phone.context.close();
  }
  }
} finally {
  await browser.close();
}
console.log(`Captured ${label} screenshots into ${outDir}`);
