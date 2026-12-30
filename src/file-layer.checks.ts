import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { files } from "./node-file-layer.js";
import type { Event } from "./play/types.js";

function check(name: string, action: (root: string) => void): void {
  test("File layer " + name, () => {
    const root = mkdtempSync(files.join(tmpdir(), "slop-layer-"));
    try { action(files.realPath(root)); } finally { rmSync(root, { recursive: true, force: true }); }
  });
}
check("list and entry shape", root => {
  const folder = files.join(root, "folder");
  const file = files.join(root, "file");
  files.makeFolder(folder);
  files.write(file, "abc");
  const entries = files.list(root);
  assert.deepEqual(entries.find(e => e.path === file), { path: file, kind: "file", size: 3 });
  assert.equal(entries.find(e => e.path === folder)?.kind, "folder");
});
check("kind and size", root => {
  const file = files.join(root, "file");
  files.write(file, "abc");
  assert.equal(files.kind(file), "file");
  assert.equal(files.kind(root), "folder");
  assert.equal(files.kind(files.join(root, "missing")), "none");
  assert.equal(files.size(file), 3);
});
check("UTF-8 byte order mark", root => {
  const file = files.join(root, "file");
  files.write(file, "\ufeffabc");
  assert.equal(files.readBytes(file).toString("utf8"), "\ufeffabc");
});
check("paths", root => {
  const file = files.join(root, "a.txt");
  files.write(file, "a");
  assert.equal(files.realPath(file), file);
  assert.equal(files.resolve(root, "a.txt"), file);
  assert.equal(files.relative(root, file), "a.txt");
  assert.equal(files.basename(file), "a.txt");
  assert.equal(files.dirname(file), root);
  assert.equal(files.extname(file), ".txt");
});
check("asset and host facts", () => {
  assert.ok(files.asset("src/collectors/licence-rules.json").length);
  assert.ok(files.toolRoot);
  assert.ok(files.hostSentences.includes("rerun this audit"));
});
check("sha256", () => {
  assert.equal(files.sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
check("events and lock", root => {
  const path = files.join(root, "events.jsonl");
  assert.deepEqual(files.readEvents(path), []);
  const event = { seq: 1 } as Event;
  files.lock(path, "test", () => {
    assert.throws(() => files.lock(path, "other", () => {}), /Nothing was saved/);
    files.append(path, event);
  });
  assert.deepEqual(files.readEvents(path), [event]);
});
check("prompt", root => {
  const path = files.join(root, "prompt.txt");
  files.writePrompt(path, "text");
  files.writePrompt(path, "text");
  assert.throws(() => files.writePrompt(path, "other"));
  assert.equal(files.readBytes(path).toString(), "text");
});
