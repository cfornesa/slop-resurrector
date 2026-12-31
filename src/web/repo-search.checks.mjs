// Part B checks: Repo search input and Public/Private visibility tags.
// Run after npm run build:web.
// Usage: node src/web/repo-search.checks.mjs [distDir]
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const dir = process.argv[2] ?? "dist/web";
const assets = Object.fromEntries(
  await Promise.all(["index.html", "start.js", "style.css"].map(async n => [n, await readFile(dir + "/" + n)]))
);
const origin = "http://127.0.0.1:41743";
const secret = "repo-search-test-token";

const repoList = [
  { full_name: "cfornesa/slop-resurrector", private: false },
  { full_name: "cfornesa/emoji-generator", private: true },
  { full_name: "other/sample-app", private: false }
];

const contents = {
  "README.md": "# Sample\n",
  "src/a.ts": "export const value = 1;\n"
};
const blobs = new Map();
const tree = Object.entries(contents).map(([path, raw]) => {
  const buf = Buffer.from(raw, "utf8");
  const sha = createHash("sha1").update("blob " + buf.length + "\0").update(buf).digest("hex");
  blobs.set(sha, buf);
  return { path, mode: "100644", type: "blob", sha, size: buf.length };
});

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true
});

const checks = [];

async function withStub(fn) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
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
    if (u.pathname === "/user/repos") return json(repoList);
    if (u.pathname.includes("/git/blobs/")) {
      const body = blobs.get(u.pathname.split("/").at(-1));
      return body ? route.fulfill({ body, headers }) : route.abort();
    }
    if (u.pathname.includes("/git/trees/")) return json({ tree, truncated: false });
    if (u.pathname.includes("/commits/")) return json({ sha: "a".repeat(40), commit: { committer: { date: "2026-12-30" } } });
    if (u.pathname.endsWith("/branches")) return json([{ name: "main" }]);
    const full = u.pathname.replace(/^\/repos\//, "");
    const match = repoList.find(r => r.full_name === full) ?? repoList[0];
    return json({ id: 101, full_name: match.full_name, name: match.full_name.split("/")[1], default_branch: "main" });
  });
  try {
    await page.goto(origin);
    await page.waitForFunction(() => !document.querySelector("#token").disabled);
    await fn(page, apiCalls);
  } finally {
    await context.close();
  }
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
  await check("Each repo entry shows the correct Public or Private word tag", async () => {
    await withStub(async p => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      assert.equal(await p.locator("#repo-list .repo-option").count(), 3);
      const entries = await p.locator("#repo-list .repo-option").evaluateAll(els =>
        els.map(e => ({
          name: e.querySelector(".repo-option-name")?.textContent?.trim(),
          tag: e.querySelector(".repo-tag")?.textContent?.trim()
        }))
      );
      assert.deepEqual(entries, [
        { name: "cfornesa/slop-resurrector", tag: "Public" },
        { name: "cfornesa/emoji-generator", tag: "Private" },
        { name: "other/sample-app", tag: "Public" }
      ]);
    });
  });

  await check("Typing in search filters the list with zero new network calls", async () => {
    await withStub(async (p, calls) => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      assert.equal(await p.locator("#repo-search").count(), 1);
      const beforeCalls = calls.length;
      await p.locator("#repo-search").fill("cfornesa");
      assert.equal(await p.locator("#repo-list .repo-option").count(), 2);
      const names = await p.locator("#repo-list .repo-option-name").allTextContents();
      assert.deepEqual(names, ["cfornesa/slop-resurrector", "cfornesa/emoji-generator"]);
      await p.locator("#repo-search").fill("emoji");
      assert.deepEqual(await p.locator("#repo-list .repo-option-name").allTextContents(), ["cfornesa/emoji-generator"]);
      assert.equal(calls.length, beforeCalls, "Filtering must not make any network call");
    });
  });

  await check("Clearing search restores the full list with zero new network calls", async () => {
    await withStub(async (p, calls) => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      const beforeCalls = calls.length;
      await p.locator("#repo-search").fill("zzz-no-match");
      assert.equal(await p.locator("#repo-list .repo-option").count(), 0);
      assert.equal(await p.locator("#repo-filter-empty").isVisible(), true);
      await p.locator("#repo-search").fill("");
      assert.equal(await p.locator("#repo-list .repo-option").count(), 3);
      assert.equal(await p.locator("#repo-filter-empty").isVisible(), false);
      assert.equal(calls.length, beforeCalls, "Clearing search must not make any network call");
    });
  });

  await check("Picking a filtered entry picks that repo; typed and public paths still work", async () => {
    await withStub(async p => {
      await p.locator("#token").fill(secret);
      await p.locator("#grant").click();
      await p.locator("#repo-screen").waitFor();
      await p.locator("#repo-search").fill("emoji");
      await p.locator("#repo-list .repo-option").first().click();
      assert.equal(await p.locator("#repo").inputValue(), "cfornesa/emoji-generator");
      await p.locator("#load").click();
      await p.locator("#commit-screen").waitFor();
      assert.equal(await p.locator("#repo-name").textContent(), "cfornesa/emoji-generator");

      // Typed owner/name path on public no-token flow
      await p.locator("#new-grant").click();
      await p.locator("#public").click();
      await p.locator("#repo-screen").waitFor();
      assert.equal(await p.locator("#repo-picker").isVisible(), false);
      await p.locator("#repo").fill("cfornesa/slop-resurrector");
      await p.locator("#load").click();
      await p.locator("#commit-screen").waitFor();
      assert.equal(await p.locator("#repo-name").textContent(), "cfornesa/slop-resurrector");
    });
  });
} finally {
  await browser.close();
}

console.log(JSON.stringify(checks, null, 2));
if (checks.some(c => c.result === "FAIL")) process.exitCode = 1;
