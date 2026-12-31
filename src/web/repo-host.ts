// The only repo host network entry point. Tokens stay in this call's memory.
export type TreeEntry = { path: string; mode: string; type: string; sha: string; size?: number };
export type RemoteTree = {
  host: "github"; repoId: number; fullName: string; name: string; commit: string;
  tree: TreeEntry[]; blobs: Map<string, Uint8Array>;
};
export type FailureKind = "bound" | "truncated" | "public-bound" | "token" | "not-found" |
  "rate" | "sso" | "transfer" | "empty";
export class RepoFailure extends Error {
  constructor(readonly kind: FailureKind, message: string, readonly reset?: number) { super(message); }
}
const githubApi = "https://api.github.com";
export async function catalog(path: string, token: string): Promise<any> {
  const request = globalThis.fetch;
  let response: Response;
  try {
    response = await request(githubApi + path, {
      headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: "Bearer " + token } : {}) }
    });
  } catch { throw transfer(); }
  if (response.headers.get("x-github-sso")) throw new RepoFailure("sso", "Your organization has not allowed this token. Allow it in GitHub, then try again.");
  if (response.status === 401) throw new RepoFailure("token", "GitHub did not accept the token. It may be expired or deleted.");
  if (response.status === 404) throw new RepoFailure("not-found", "GitHub shows no repo here. It may be private, or the token may not include it.");
  if (response.headers.get("x-ratelimit-remaining") === "0") throw rate(Number(response.headers.get("x-ratelimit-reset")));
  if (!response.ok) throw transfer();
  return response.json();
}
const MiB = 1024 * 1024;
export const limits = { files: 2000, bytes: 50 * MiB, file: 2 * MiB, publicFiles: 50, concurrent: 8, minute: 800 };
type Options = {
  token?: string;
  ref?: string;
  request?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  notice?: (message: string) => void;
  progress?: (n: number, total: number) => void;
  signal?: AbortSignal;
};
const transfer = () => new RepoFailure("transfer", "A file did not arrive whole. No run started. Try again.");
const rate = (reset: number) => new RepoFailure("rate",
  "GitHub's hourly limit is used up. Try again after " + new Date(reset * 1000).toISOString() + ".", reset);
export function checkBounds(tree: TreeEntry[], truncated: boolean, token: boolean, remaining?: number, reset?: number): TreeEntry[] {
  if (truncated) throw new RepoFailure("truncated", "GitHub did not list every file. No run started. The command line tool can read this repo.");
  const files = tree.filter(e => e.type === "blob");
  const fetchable = files.filter(e => (e.size ?? 0) <= limits.file);
  if (files.length > limits.files || fetchable.reduce((n,e) => n + (e.size ?? 0), 0) > limits.bytes)
    throw new RepoFailure("bound", "This repo is too large for the web page. It has " + files.length + " files. The command line tool can read it.");
  if (!token && files.length > limits.publicFiles)
    throw new RepoFailure("public-bound", "Without a token this page can read 50 files. This repo has " + files.length + ". Add a token.");
  if (!token && remaining !== undefined && remaining < fetchable.length)
    throw reset === undefined ? transfer() : rate(reset);
  return fetchable;
}
export async function gitBlobHash(bytes: Uint8Array): Promise<string> {
  const header = new TextEncoder().encode("blob " + bytes.length + "\0");
  const input = new Uint8Array(header.length + bytes.length);
  input.set(header); input.set(bytes, header.length);
  const digest = await globalThis.crypto.subtle.digest("SHA-1", input);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
export async function fetchRepo(owner: string, repo: string, options: Options = {}): Promise<RemoteTree> {
  if (![owner, repo].every(s => /^[A-Za-z0-9_.-]+$/.test(s) && s !== "." && s !== "..")) throw transfer();
  const request = options.request ?? globalThis.fetch;
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? (ms => new Promise(resolve => setTimeout(resolve, ms)));
  const starts: number[] = [];
  let remaining: number | undefined, reset: number | undefined;
  // A serial start gate keeps the rolling window correct when workers start together.
  let gate = Promise.resolve();
  async function slot() {
    const next = gate.then(async () => {
      while (true) {
        const t = now();
        while (starts.length && starts[0]! <= t - 60000) starts.shift();
        if (starts.length < limits.minute) { starts.push(t); return; }
        await sleep(Math.max(1, starts[0]! + 60000 - t));
      }
    });
    gate = next.catch(() => {});
    await next;
  }
  async function get(path: string, raw = false): Promise<Response> {
    while (true) {
      await slot();
      let response: Response;
      try {
        response = await request(githubApi + path, {
          method: "GET", signal: options.signal, headers: {
            Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
            ...(options.token ? { Authorization: "Bearer " + options.token } : {})
          }
        });
      } catch { throw transfer(); }
      const r = response.headers.get("x-ratelimit-remaining");
      const s = response.headers.get("x-ratelimit-reset");
      if (r !== null && Number.isFinite(Number(r))) remaining = Number(r);
      if (s !== null && Number.isFinite(Number(s))) reset = Number(s);
      if (response.headers.get("x-github-sso")) throw new RepoFailure("sso", "Your organization has not allowed this token. Allow it in GitHub, then try again.");
      if (response.status === 401) throw new RepoFailure("token", "GitHub did not accept the token. It may be expired or deleted.");
      if (response.status === 404) throw new RepoFailure("not-found", "GitHub shows no repo here. It may be private, or the token may not include it.");
      if ((response.status === 403 || response.status === 429) && r === "0")
        throw reset === undefined ? transfer() : rate(reset);
      const retry = response.headers.get("retry-after");
      if ((response.status === 403 || response.status === 429) && retry !== null && /^\d+$/.test(retry)) {
        options.notice?.("GitHub asked the page to slow down. Waiting " + Number(retry) + " seconds.");
        await sleep(Number(retry) * 1000);
        continue;
      }
      if (!response.ok) {
        const body = await response.text().catch(() => "");
        if (response.status === 409 && /empty/i.test(body)) throw new RepoFailure("empty", "This repo has no commit.");
        throw transfer();
      }
      return response;
    }
  }
  try {
    const record = await (await get("/repos/" + owner + "/" + repo)).json() as { id: number; full_name: string; name: string; default_branch: string };
    if (!Number.isSafeInteger(record.id) || !record.full_name || !record.name) throw transfer();
    const base = "/repos/" + record.full_name.split("/").map(encodeURIComponent).join("/");
    const ref = options.ref ?? record.default_branch;
    if (!ref) throw new RepoFailure("empty", "This repo has no commit.");
    const commit = await (await get(base + "/commits/" + encodeURIComponent(ref))).json() as { sha: string };
    if (!/^[a-f0-9]{40}$/.test(commit.sha)) throw transfer();
    const listing = await (await get(base + "/git/trees/" + commit.sha + "?recursive=1")).json() as { tree: TreeEntry[]; truncated: boolean };
    if (!Array.isArray(listing.tree)) throw transfer();
    const files = checkBounds(listing.tree, listing.truncated, !!options.token, remaining, reset);
    if (!options.token && remaining === undefined) throw transfer();
    const blobs = new Map<string, Uint8Array>();
    let index = 0, completed = 0;
    let failure: unknown;
    async function worker() {
      while (!failure && index < files.length) {
        const file = files[index++]!;
        try {
          const response = await get(base + "/git/blobs/" + encodeURIComponent(file.sha), true);
          const bytes = new Uint8Array(await response.arrayBuffer());
          if (await gitBlobHash(bytes) !== file.sha) throw transfer();
          blobs.set(file.sha, bytes);
          options.progress?.(++completed, files.length);
        } catch (e) { failure = e; }
      }
    }
    await Promise.all(Array.from({ length: Math.min(limits.concurrent, files.length) }, worker));
    if (failure) throw failure;
    return { host: "github", repoId: record.id, fullName: record.full_name, name: record.name, commit: commit.sha, tree: listing.tree, blobs };
  } catch (e) { if (e instanceof RepoFailure) throw e; throw transfer(); }
}
