// Nav and intent fixes checks (S6 nav-intent fix: Back to report, every run start asks Before the run questions).
// Run after npm run build:web.
// Usage: node src/web/nav-intent.checks.mjs [distDir]
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const dir = process.argv[2] ?? "dist/web";
const assets = Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(dir + "/" + n)]))
);

const origin = "http://127.0.0.1:41745";
const secret = "nav-intent-test-token";

const repoList = [
  { full_name: "owner/nav-demo", private: false },
  { full_name: "owner/other-demo", private: true }
];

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

const sampleContents = {
  "README.md": "# Demo\n\nA sample project for nav and intent checks.\n",
  "SRS.md": "- FR-DEMO-01: The tool shall validate every input file.\n",
  "src/a.ts": [
    "export function many(a: number, b: number, c: number, d: number, e: number, f: number) {",
    "  const unusedLocal = 1;",
    "  return a + b + c + d + e + f;",
    "}",
    ""
  ].join("\n")
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true
});

const checks = [];

async function withStub({ fullName = "owner/nav-demo", contents = sampleContents, sha = "a".repeat(40), viewport = { width: 1280, height: 800 } }, fn) {
  const [, repoName] = fullName.split("/");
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
        body: assets[file],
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
    if (u.pathname.includes("/commits/")) return json({ sha, commit: { committer: { date: "2026-12-31T08:00:00Z" } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    if (u.pathname === "/user/repos") return json(repoList);
    return json({ id: 88, full_name: fullName, name: repoName, default_branch: "main" });
  });
  try {
    await page.goto(origin);
    await page.waitForFunction(() => !document.querySelector("#token").disabled);
    await fn(page, apiCalls, context);
  } finally {
    await context.close();
  }
}

async function runFromStart(page, { own = "no", selectAll = true } = {}) {
  await page.locator("#token").fill(secret);
  await page.locator("#grant").click();
  await page.locator("#repo-screen").waitFor();
  await page.locator("#repo").fill("owner/nav-demo");
  await page.locator("#load").click();
  await page.locator("#commit").click();
  await page.locator("#before-screen").waitFor();
  if (!selectAll) await page.locator("#deselect-all").click();
  if (own !== "not answered") await page.locator("#own").selectOption(own);
  await page.locator("#run").click();
  await page.locator("#report-screen").waitFor({ timeout: 60000 });
}

async function readWorklistCounts(page) {
  return page.locator("#worklist [data-field]").evaluateAll(els =>
    Object.fromEntries(els.map(e => [e.dataset.field, e.dataset.value]))
  );
}

async function check(name, fn) {
  try {
    await fn();
    checks.push({ name, result: "PASS" });
  } catch (e) {
    checks.push({ name, result: "FAIL", reason: String(e?.message ?? e).split("\n")[0] });
  }
}

try {
  // Check 1: Desktop Back to report returns to the same Report without scrolling or new network calls
  await check("Back to report returns to the same Report on desktop with no new network calls", async () => {
    await withStub({ viewport: { width: 1280, height: 800 }, sha: "1".repeat(40) }, async (p, calls) => {
      await runFromStart(p, { own: "no", selectAll: true });
      const qualityDetails = p.locator('details.worklist-class[data-class="QUALITY"]');
      const bugDetails = p.locator('details.worklist-class[data-class="POTENTIAL BUG"]');
      await qualityDetails.locator("summary").click();
      assert.equal(await qualityDetails.evaluate(el => el.open), true);
      assert.equal(await bugDetails.evaluate(el => el.open), false);

      const runLineBefore = await p.locator("#run-line").textContent();
      const countsBefore = await readWorklistCounts(p);
      const callsBefore = calls.length;

      await qualityDetails.locator(".worklist-item-btn").first().click();
      await p.locator("#item-screen").waitFor({ state: "visible" });

      const backBtn = p.locator("#back-to-report");
      assert.equal(await backBtn.count(), 1, "Missing #back-to-report button on Item screen");
      assert.equal(await backBtn.isVisible(), true, "#back-to-report must be visible");
      assert.equal((await backBtn.textContent()).trim(), "Back to report");
      const box = await backBtn.boundingBox();
      assert.ok(box && box.y >= 0 && box.y + box.height <= 800, `Back to report not reachable without scrolling at 1280x800: ${JSON.stringify(box)}`);

      await backBtn.click();
      await p.locator("#report-screen").waitFor({ state: "visible" });

      assert.equal(calls.length, callsBefore, "Back to report must not make any network call");
      assert.equal(await p.locator("#run-line").textContent(), runLineBefore, "Run line must match the same run");
      assert.deepEqual(await readWorklistCounts(p), countsBefore, "Worklist counts must match the same run");
      assert.equal(await qualityDetails.evaluate(el => el.open), true, "QUALITY section must remain open");
      assert.equal(await bugDetails.evaluate(el => el.open), false, "POTENTIAL BUG section must remain closed");
    });
  });

  // Check 2: Phone (390x844) Back to report is reachable without scrolling and returns to the same Report
  await check("Back to report is reachable without scrolling at 390x844 and returns to the same Report", async () => {
    await withStub({ viewport: { width: 390, height: 844 }, sha: "2".repeat(40) }, async (p, calls) => {
      await runFromStart(p, { own: "no", selectAll: true });
      const qualityDetails = p.locator('details.worklist-class[data-class="QUALITY"]');
      await qualityDetails.locator("summary").click();
      const runLineBefore = await p.locator("#run-line").textContent();
      const countsBefore = await readWorklistCounts(p);
      const callsBefore = calls.length;

      await qualityDetails.locator(".worklist-item-btn").first().click();
      await p.locator("#item-screen").waitFor({ state: "visible" });

      const overflow = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      assert.ok(overflow.sw <= overflow.iw, `Item screen overflows horizontally at 390px: ${overflow.sw} > ${overflow.iw}`);

      const backBtn = p.locator("#back-to-report");
      assert.equal(await backBtn.count(), 1, "Missing #back-to-report button on Item screen");
      assert.equal(await backBtn.isVisible(), true, "#back-to-report must be visible on phone");
      const box = await backBtn.boundingBox();
      assert.ok(box && box.y >= 0 && box.y + box.height <= 844, `Back to report not reachable without scrolling at 390x844: ${JSON.stringify(box)}`);

      await backBtn.click();
      await p.locator("#report-screen").waitFor({ state: "visible" });
      assert.equal(calls.length, callsBefore, "Back to report must not make any network call");
      assert.equal(await p.locator("#run-line").textContent(), runLineBefore);
      assert.deepEqual(await readWorklistCounts(p), countsBefore);
    });
  });

  // Check 3: After a judgement on the Item screen, Back to report stands and returns to the same Report
  await check("After a judgement on Item screen, Back to report stands and returns to the same Report", async () => {
    await withStub({ viewport: { width: 1280, height: 800 }, sha: "3".repeat(40) }, async (p, calls) => {
      await runFromStart(p, { own: "yes", selectAll: false });
      const spgDetails = p.locator('details.worklist-class[data-class="SPAGHETTI CODE"]');
      await spgDetails.locator("summary").click();
      const runLineBefore = await p.locator("#run-line").textContent();
      const callsBefore = calls.length;

      await spgDetails.locator(".worklist-item-btn").first().click();
      await p.locator("#item-screen").waitFor({ state: "visible" });

      const backBtn = p.locator("#back-to-report");
      assert.equal(await backBtn.count(), 1, "Missing #back-to-report button on Item screen");
      const boxBefore = await backBtn.boundingBox();
      assert.ok(boxBefore && boxBefore.y + boxBefore.height <= 800, "Back to report must sit above the fold before judgement");

      await p.locator("#reason").fill("Confirmed parameter count issue.");
      await p.locator("#confirm").click();
      await p.waitForFunction(() => document.querySelector("#status")?.textContent.includes("Your call was saved."));

      assert.equal(await backBtn.isVisible(), true, "Back to report must remain visible after judgement");
      const boxAfter = await backBtn.boundingBox();
      assert.ok(boxAfter && boxAfter.y + boxAfter.height <= 800, "Back to report must remain above the fold after judgement");
      assert.ok(Math.abs(boxAfter.x - boxBefore.x) <= 2, "Back to report moved horizontally after judgement");

      await backBtn.click();
      await p.locator("#report-screen").waitFor({ state: "visible" });
      assert.equal(calls.length, callsBefore, "Back to report after judgement must not make any network call");
      assert.equal(await p.locator("#run-line").textContent(), runLineBefore);
      assert.equal(await spgDetails.evaluate(el => el.open), true, "SPAGHETTI CODE section must remain open");
      await p.waitForFunction(() => document.querySelector("#score")?.textContent.includes("This run: 2 points."));
    });
  });

  // Check 4: Every run-start path in the trace lands on Before the run with own-code and intent questions visible
  await check("Every run-start path lands on Before the run with questions visible", async () => {
    const assertBeforeQuestions = async (p, label, expectedOwn) => {
      await p.locator("#before-screen").waitFor({ state: "visible", timeout: 5000 });
      assert.equal(await p.locator("#running-screen").isVisible(), false, `${label} must not jump straight to #running-screen`);
      assert.equal(await p.locator("#own").isVisible(), true, `${label}: #own question must be visible`);
      if (expectedOwn !== undefined) {
        assert.equal(await p.locator("#own").inputValue(), expectedOwn, `${label}: unexpected #own value`);
      }
      const intentBoxes = p.locator("#intents input[type='checkbox']");
      assert.equal(await intentBoxes.count(), 2, `${label}: expected 2 intent checkboxes`);
      assert.equal(await p.locator("#select-all").isVisible(), true, `${label}: #select-all must be visible`);
      assert.equal(await p.locator("#deselect-all").isVisible(), true, `${label}: #deselect-all must be visible`);
    };

    await withStub({ viewport: { width: 1280, height: 800 }, sha: "4".repeat(40) }, async p => {
      // Path 1: Fresh repo pick with a token (typed owner/name)
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      await p.locator("#repo").fill("owner/nav-demo");
      await p.locator("#load").click();
      await p.locator("#commit").click();
      await assertBeforeQuestions(p, "Path 1 (token typed)", "not answered");
      assert.equal(await p.locator("#intents input:checked").count(), 2, "Path 1 intents must start selected");

      // Path 2: Fresh public pick with no token
      await p.locator("#new-grant").click();
      await p.locator("#public").click();
      await p.locator("#repo-screen").waitFor();
      await p.locator("#repo").fill("owner/nav-demo");
      await p.locator("#load").click();
      await p.locator("#commit").click();
      await assertBeforeQuestions(p, "Path 2 (public no token)", "not answered");
      assert.equal(await p.locator("#intents input:checked").count(), 2, "Path 2 intents must start selected");

      // Path 3: Pick from the repo search list
      await p.locator("#new-grant").click();
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      await p.locator("#repo-search").fill("nav-demo");
      await p.locator("#repo-list .repo-option").first().click();
      await p.locator("#load").click();
      await p.locator("#commit").click();
      await assertBeforeQuestions(p, "Path 3 (repo search pick)", "not answered");
      assert.equal(await p.locator("#intents input:checked").count(), 2, "Path 3 intents must start selected");

      // Run once from Path 3, then test Path 4: Run again from a stored run
      await p.locator("#run").click();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      await p.locator('a[href="#import-screen"]').click();
      await p.locator("#import-screen").waitFor();
      await p.locator("#again").click();
      await assertBeforeQuestions(p, "Path 4 (Run again)", "not answered");
    });
  });

  // Check 5: Run again pre-fills stored answers and lets the user change them before running
  await check("Run again shows stored answers pre-filled and changeable", async () => {
    await withStub({ viewport: { width: 1280, height: 800 }, sha: "5".repeat(40) }, async p => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      await p.locator("#repo").fill("owner/nav-demo");
      await p.locator("#load").click();
      await p.locator("#commit").click();
      await p.locator("#before-screen").waitFor();

      // Run 1: uncheck README.md, keep SRS.md checked, set own-code to "yes"
      const readmeBox = p.locator('#intents input[value="README.md"]');
      const srsBox = p.locator('#intents input[value="SRS.md"]');
      await readmeBox.uncheck();
      await p.locator("#own").selectOption("yes");
      await p.locator("#run").click();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      assert.ok((await p.locator("#licence").textContent()).includes("You said that you wrote this code."));

      // Go to Import -> Run again -> must stop on #before-screen with stored answers pre-filled
      await p.locator('a[href="#import-screen"]').click();
      await p.locator("#import-screen").waitFor();
      await p.locator("#again").click();
      await p.locator("#before-screen").waitFor({ state: "visible", timeout: 5000 });
      assert.equal(await p.locator("#running-screen").isVisible(), false, "Run again must not auto-start");
      assert.equal(await p.locator("#own").inputValue(), "yes", "Stored own-code answer must be pre-filled");
      assert.equal(await srsBox.isChecked(), true, "Stored checked intent (SRS.md) must stay checked");
      assert.equal(await readmeBox.isChecked(), false, "Stored unchecked intent (README.md) must stay unchecked");

      // Change answers before running
      await readmeBox.check();
      await srsBox.uncheck();
      await p.locator("#own").selectOption("no");
      await p.locator("#run").click();
      await p.locator("#report-screen").waitFor({ timeout: 60000 });
      assert.ok((await p.locator("#licence").textContent()).includes("You said that you did not write this code."));
      const srcdoc = await p.locator("#report").getAttribute("srcdoc");
      assert.ok(
        srcdoc.includes('data-field="intent-files" data-value="README.md"'),
        "Saved report must reflect the changed intent file selection (README.md)"
      );
    });
  });
} finally {
  await browser.close();
}

console.log(JSON.stringify(checks, null, 2));
if (checks.some(c => c.result === "FAIL")) process.exitCode = 1;
