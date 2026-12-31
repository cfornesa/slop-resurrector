// Walk fixes checks (S6 walk fixes: class toggles, run line, licence reconciliation, no-ID intent collapse).
// Run after npm run build:web.
// Usage: node src/web/walk-fixes.checks.mjs [distDir]
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const dir = process.argv[2] ?? "dist/web";
const assets = Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(dir + "/" + n)]))
);
const mitText = await readFile("src/collectors/licence-texts/MIT.txt", "utf8");

const origin = "http://127.0.0.1:41744";
const secret = "walk-fixes-test-token";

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

async function withStub({ fullName = "owner/walk-demo", contents, sha, commitDate = "2026-12-31T08:00:00Z", viewport = { width: 1280, height: 800 } }, fn) {
  const [ownerName, repoName] = fullName.split("/");
  const built = makeTree(contents);
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const apiCalls = [];
  await context.route("**/*", async route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) {
      const file = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
      if (!assets[file]) return route.abort();
      return route.fulfill({
        body: assetMapVal(file),
        contentType: file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "text/javascript" : "text/css"
      });
    }
    if (u.hostname !== "api.github.com") return route.abort();
    apiCalls.push(u.pathname);
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "x-ratelimit-remaining,x-ratelimit-reset",
      "x-ratelimit-remaining": "5000",
      "x-ratelimit-reset": "1900000000"
    };
    const json = obj => route.fulfill({ json: obj, headers });
    if (u.pathname.includes("/git/blobs/")) {
      const body = built.blobs.get(u.pathname.split("/").at(-1));
      return body ? route.fulfill({ body, headers }) : route.abort();
    }
    if (u.pathname.includes("/git/trees/")) return json({ tree: built.tree, truncated: false });
    if (u.pathname.includes("/commits/")) return json({ sha, commit: { committer: { date: commitDate } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    if (u.pathname === "/user/repos") return json([{ full_name: fullName, private: false }]);
    return json({ id: 77, full_name: fullName, name: repoName, default_branch: "main" });
  });
  function assetMapVal(file) { return assets[file]; }
  try {
    await page.goto(origin);
    await page.waitForFunction(() => !document.querySelector("#token").disabled);
    await fn(page, apiCalls, context);
  } finally {
    await context.close();
  }
}

async function runRepo(page, fullName = "owner/walk-demo", { own = "no", selectAll = true } = {}) {
  await page.locator("#token").fill(secret);
  await page.locator("#grant").click();
  await page.locator("#repos").selectOption(fullName);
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

const manyUnusedSource = [
  "export function demo() {",
  ...Array.from({ length: 32 }, (_, i) => `  const unusedVar${i + 1} = ${i + 1};`),
  "  return 1;",
  "}",
  ""
].join("\n");

try {
  // Check 1: Class row opens and lists its items; Show more reaches the last item (group size 25)
  await check("Class row opens and Show more reaches the last item", async () => {
    await withStub({ contents: { "src/many.ts": manyUnusedSource }, sha: "1".repeat(40) }, async p => {
      await runRepo(p, "owner/walk-demo", { selectAll: false });
      const details = p.locator('details.worklist-class[data-class="QUALITY"]');
      assert.equal(await details.count(), 1, "QUALITY class row must be a <details> toggle");
      assert.equal(await details.getAttribute("open"), null, "QUALITY class row should start closed");

      const decided = Number(await p.locator('[data-field="quality-decided"]').getAttribute("data-value"));
      const notDecided = Number(await p.locator('[data-field="quality-not-decided"]').getAttribute("data-value"));
      const expectedTotal = decided + notDecided;
      assert.ok(expectedTotal > 25, `Expected > 25 QUALITY items, got ${expectedTotal}`);

      await details.locator("summary").click();
      assert.equal(await details.evaluate(el => el.open), true, "QUALITY class row must open on click");

      const firstCount = await details.locator(".worklist-item-btn").count();
      assert.equal(firstCount, 25, `Expected first group size 25, got ${firstCount}`);
      const moreBtn = details.locator(".worklist-more");
      assert.equal(await moreBtn.isVisible(), true, "Show more button must be visible when more items remain");

      let clicks = 0;
      while (await moreBtn.count() > 0 && await moreBtn.isVisible()) {
        await moreBtn.click();
        clicks++;
        assert.ok(clicks < 20, "Show more clicked too many times");
      }
      const finalCount = await details.locator(".worklist-item-btn").count();
      assert.equal(finalCount, expectedTotal, `Expected ${expectedTotal} reachable items, got ${finalCount}`);
      const lastText = await details.locator(".worklist-item-btn").last().textContent();
      assert.match(lastText, /^Item \d+\. [A-Z0-9-]+\. /, `Last item format unexpected: ${lastText}`);
    });
  });

  // Check 2: An item in the list opens that item on the Item screen
  await check("An item in a class list opens that item on the Item screen", async () => {
    await withStub({ contents: { "src/many.ts": manyUnusedSource }, sha: "2".repeat(40) }, async p => {
      await runRepo(p, "owner/walk-demo", { selectAll: false });
      const details = p.locator('details.worklist-class[data-class="QUALITY"]');
      assert.equal(await details.count(), 1, "QUALITY class row must be a <details> toggle");
      await details.locator("summary").click();
      while (await details.locator(".worklist-more").count() > 0) {
        await details.locator(".worklist-more").click();
      }
      const targetBtn = details.locator(".worklist-item-btn").last();
      const label = (await targetBtn.textContent()).trim();
      const m = label.match(/^Item (\d+)\. ([A-Z0-9-]+)\. /);
      assert.ok(m, `Could not parse item label: ${label}`);
      const [, itemNum, ruleId] = m;

      await targetBtn.click();
      await p.locator("#item-screen").waitFor({ state: "visible" });
      const header = await p.locator("#item-header").textContent();
      assert.ok(header.includes(`Item ${itemNum}`), `Item header missing Item ${itemNum}: ${header}`);
      assert.ok(header.includes(ruleId), `Item header missing ${ruleId}: ${header}`);
    });
  });

  // Check 3: Report shows owner/name, commit, run date/time, files read (and files not read when > 0); saved report has full commit
  await check("Report run line shows repo, commit, date/time, files read, and files not read", async () => {
    const fullSha = "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678";
    // Part 3a: 0 files not read
    await withStub({
      fullName: "owner/walk-demo",
      sha: fullSha,
      contents: {
        "src/a.ts": "export const a = 1;\n",
        "src/b.ts": "export const b = 2;\n"
      }
    }, async (p, calls) => {
      await runRepo(p, "owner/walk-demo", { selectAll: false });
      const callsAfterRun = calls.length;
      const runLine = p.locator("#report-content #run-line");
      assert.equal(await runLine.count(), 1, "Missing #run-line on Report");
      const rlBox = await runLine.boundingBox();
      const scBox = await p.locator("#score").boundingBox();
      assert.ok(rlBox && scBox && rlBox.y < scBox.y, "#run-line must stand above #score");
      const rlText = await runLine.textContent();
      assert.ok(rlText.includes("owner/walk-demo"), `Missing owner/name: ${rlText}`);
      assert.ok(rlText.includes(fullSha.slice(0, 7)), `Missing short commit: ${rlText}`);
      assert.match(rlText, /\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC/, `Missing date/time: ${rlText}`);
      assert.ok(rlText.includes("Files read: 2"), `Missing Files read: 2 in ${rlText}`);
      assert.ok(!rlText.includes("Files not read"), `Files not read must be hidden when 0: ${rlText}`);
      assert.equal(calls.length, callsAfterRun, "Report run line must not make network calls");

      const srcdoc = await p.locator("#report").getAttribute("srcdoc");
      const dlWait = p.waitForEvent("download");
      await p.locator("#save").click();
      const dlPath = await (await dlWait).path();
      const savedHtml = await readFile(dlPath, "utf8");
      for (const [kind, html] of [["iframe", srcdoc], ["saved", savedHtml]]) {
        assert.ok(html.includes('id="run-line"'), `${kind} report missing #run-line`);
        assert.ok(html.includes(fullSha), `${kind} report missing full 40-char commit hash`);
        assert.ok(html.includes("owner/walk-demo"), `${kind} report missing owner/name`);
        assert.ok(html.includes("Files read: "), `${kind} report missing Files read label`);
      }
    });

    // Part 3b: 1 oversized TS file (> 256 KiB) -> Files not read: 1
    const bigTs = "export const big = \"" + "x".repeat(270 * 1024) + "\";\n";
    await withStub({
      fullName: "owner/walk-demo",
      sha: fullSha,
      contents: {
        "src/a.ts": "export const a = 1;\n",
        "src/too-big.ts": bigTs
      }
    }, async p => {
      await runRepo(p, "owner/walk-demo", { selectAll: false });
      const rlText = await p.locator("#report-content #run-line").textContent();
      assert.ok(rlText.includes("Files read: 2"), `Expected Files read: 2, got: ${rlText}`);
      assert.ok(rlText.includes("Files not read: 1"), `Expected Files not read: 1, got: ${rlText}`);
      const srcdoc = await p.locator("#report").getAttribute("srcdoc");
      assert.ok(srcdoc.includes("Files not read: "), "Saved report missing Files not read");
      assert.ok(srcdoc.includes(`data-field="files-not-read" data-value="1"`), "Saved report missing files-not-read value 1");
    });
  });

  // Check 4: Licence numbers reconcile by their printed labels
  await check("Licence numbers reconcile by printed labels", async () => {
    const pkg = {
      name: "reconcile-demo",
      version: "1.0.0",
      dependencies: { "rt-a": "1.0.0", "rt-b": "1.0.0", "rt-c": "1.0.0" },
      devDependencies: { "dev-a": "1.0.0", "dev-b": "1.0.0" }
    };
    const lock = {
      name: "reconcile-demo",
      version: "1.0.0",
      lockfileVersion: 3,
      packages: {
        "": { name: "reconcile-demo", version: "1.0.0", dependencies: pkg.dependencies, devDependencies: pkg.devDependencies },
        "node_modules/rt-a": { version: "1.0.0" },
        "node_modules/rt-b": { version: "1.0.0" },
        "node_modules/rt-c": { version: "1.0.0" },
        "node_modules/dev-a": { version: "1.0.0", dev: true },
        "node_modules/dev-b": { version: "1.0.0", dev: true }
      }
    };
    await withStub({
      sha: "4".repeat(40),
      contents: {
        "LICENSE": mitText,
        "vendor/mystery/LICENSE": "Custom proprietary-like licence text for reconciliation test only.\n",
        "package.json": JSON.stringify(pkg, null, 2),
        "package-lock.json": JSON.stringify(lock, null, 2),
        "src/a.ts": "export const x = 1;\n"
      }
    }, async p => {
      await runRepo(p, "owner/walk-demo", { own: "no", selectAll: false });
      const rec = p.locator("#licence .licence-reconcile");
      assert.equal(await rec.count(), 1, "Missing #licence .licence-reconcile block");

      const num = async field => Number(await p.locator(`#licence [data-field="${field}"]`).getAttribute("data-value"));
      const listedTotal = await num("licence-listed-total");
      const scoredTotal = await num("licence-scored-total");
      const excludedTotal = await num("licence-excluded-total");
      const scoredClear = await num("licence-scored-clear");
      const scoredOpen = await num("licence-scored-open");
      const scoredNotAllowed = await num("licence-scored-not-allowed");
      const scoredUnclear = await num("licence-scored-unclear");
      const openPartsLabel = await num("licence-open-parts");
      const openPointsLabel = await num("licence-open-points");

      assert.equal(listedTotal, 7, `Expected 7 listed parts, got ${listedTotal}`);
      assert.equal(scoredTotal, 5, `Expected 5 scored parts, got ${scoredTotal}`);
      assert.equal(excludedTotal, 2, `Expected 2 excluded parts, got ${excludedTotal}`);
      assert.equal(listedTotal, scoredTotal + excludedTotal);
      assert.equal(scoredTotal, scoredClear + scoredOpen);
      assert.equal(scoredOpen, scoredNotAllowed + scoredUnclear);

      // Parse verbatim engine score rows: "Text not known: 1 × 2 = 2." and "Not read: 3 × 1 = 3."
      const scoreLines = await p.locator("#licence .licence-score-lines p").allTextContents();
      const rowMatches = scoreLines
        .map(l => l.match(/^(Forbidden use|No licence|Two licences|Text not known|Unknown licence|Not read): (\d+) × (\d+) = (\d+)\.$/))
        .filter(Boolean);
      assert.ok(rowMatches.length >= 2, `Expected at least 2 score rows, got: ${JSON.stringify(scoreLines)}`);
      const sumCounts = rowMatches.reduce((n, m) => n + Number(m[2]), 0);
      const sumPoints = rowMatches.reduce((n, m) => n + Number(m[4]), 0);
      assert.equal(sumCounts, scoredOpen, `Row counts (${sumCounts}) must equal scored open (${scoredOpen})`);
      assert.equal(sumCounts, openPartsLabel);
      assert.equal(sumPoints, openPointsLabel);

      // Open All parts and verify group titles sum to listed, scored, and excluded totals
      const partsDetails = p.locator("#licence .licence-parts details");
      await partsDetails.locator("summary").click();
      const titles = await partsDetails.locator(".part-group-title").allTextContents();
      let gTotal = 0, gScored = 0, gExcluded = 0;
      for (const t of titles) {
        const mBoth = t.match(/\((\d+) total: (\d+) scored, (\d+) not scored\)$/);
        const mScored = t.match(/\((\d+) scored\)$/);
        if (mBoth) {
          gTotal += Number(mBoth[1]);
          gScored += Number(mBoth[2]);
          gExcluded += Number(mBoth[3]);
        } else if (mScored) {
          gTotal += Number(mScored[1]);
          gScored += Number(mScored[1]);
        } else {
          assert.fail(`Unexpected part group title format: ${t}`);
        }
      }
      assert.equal(gTotal, listedTotal, `Group total sum (${gTotal}) != listed (${listedTotal})`);
      assert.equal(gScored, scoredTotal, `Group scored sum (${gScored}) != scored (${scoredTotal})`);
      assert.equal(gExcluded, excludedTotal, `Group excluded sum (${gExcluded}) != excluded (${excludedTotal})`);

      const scoreText = await p.locator("#score").textContent();
      assert.ok(scoreText.includes("Clear rate: 1 of 5 scored parts, 20%."), `Unexpected #score clear rate: ${scoreText}`);
      assert.ok(scoreText.includes("2 parts are not scored"), `Missing excluded note in #score: ${scoreText}`);
      assert.ok(scoreText.includes("7 listed in total"), `Missing listed total note in #score: ${scoreText}`);
    });
  });

  // Check 5: Stubbed run with many no-ID intent statements collapses them into one summary line
  await check("No-ID intent statements collapse into one summary line", async () => {
    const readme = [
      "# Demo Project",
      "",
      ...Array.from({ length: 35 }, (_, i) => `- The system handles sample scenario number ${i + 1} cleanly.`),
      ""
    ].join("\n");
    await withStub({
      sha: "5".repeat(40),
      contents: {
        "README.md": readme,
        "src/a.ts": "export const x = 1;\n"
      }
    }, async p => {
      await runRepo(p, "owner/walk-demo", { selectAll: true });
      const section = p.locator('.worklist-section[data-class="INTENT GAP"]');
      const note = section.locator(".intent-collapsed-note");
      assert.equal(await note.count(), 1, "Expected one collapsed no-ID intent summary line");
      assert.equal(
        (await note.textContent()).trim(),
        "35 intent statements carry no requirement ID. The tool cannot judge them."
      );
      const notDecided = Number(await p.locator('[data-field="intent-fail-not-decided"]').getAttribute("data-value"));
      assert.equal(notDecided, 0, `INTENT GAP not decided count must exclude no-ID statements, got ${notDecided}`);
      await section.locator("details > summary").click();
      assert.equal(await section.locator(".worklist-item-btn").count(), 0, "No-ID statements must not appear as items");
      assert.equal(await p.locator("#intent-reason").isVisible(), true, "Banner sentence must remain visible");
      assert.match(await p.locator("#intent-reason").textContent(), /The checks could not judge this repo's intent/);
    });
  });

  // Check 6: Stubbed run with ID-carrying intent items shows no summary line and unchanged counts
  await check("ID-carrying intent items show no summary line and unchanged counts", async () => {
    const srs = [
      "- FR-DEMO-01: The tool shall validate every input file before parsing.",
      "- FR-DEMO-02: The tool shall report missing config keys clearly.",
      "- NFR-01: The tool shall run locally without external network calls.",
      ""
    ].join("\n");
    await withStub({
      sha: "6".repeat(40),
      contents: {
        "SRS.md": srs,
        "src/a.ts": "export const x = 1;\n"
      }
    }, async p => {
      await runRepo(p, "owner/walk-demo", { selectAll: true });
      const section = p.locator('.worklist-section[data-class="INTENT GAP"]');
      assert.equal(await p.locator(".intent-collapsed-note").count(), 0, "ID-carrying run must show no summary line");
      const decided = Number(await p.locator('[data-field="intent-fail-decided"]').getAttribute("data-value"));
      const notDecided = Number(await p.locator('[data-field="intent-fail-not-decided"]').getAttribute("data-value"));
      assert.equal(decided, 0);
      assert.equal(notDecided, 3, `Expected 3 not decided ID-carrying intent items, got ${notDecided}`);
      await section.locator("details > summary").click();
      assert.equal(await section.locator(".worklist-item-btn").count(), 3, "All 3 ID-carrying intent items must be listed");
    });
  });
} finally {
  await browser.close();
}

console.log(JSON.stringify(checks, null, 2));
if (checks.some(c => c.result === "FAIL")) process.exitCode = 1;
