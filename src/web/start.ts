import { testNetworkLimit } from "./start-test.js";
import { fetchRepo, limits, type RemoteTree } from "./repo-host.js";
declare const WORKER_SOURCE: string;
const element = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const status = element("status");
const token = element<HTMLInputElement>("token");
const repo = element<HTMLInputElement>("repo");
const load = element<HTMLButtonElement>("load");
const run = element<HTMLButtonElement>("run");
const save = element<HTMLButtonElement>("save");
const intents = element("intents");
const frame = element<HTMLIFrameElement>("report");
let remote: RemoteTree | undefined;
let report: Uint8Array | undefined;
let worker: Worker | undefined;
let workerUrl: string | undefined;
const licenceNotice = "This version does not show a licence answer. Its licence test has not passed.";
async function start(): Promise<void> {
  if (!await testNetworkLimit(location.href)) throw new Error("The network limit was not applied.");
  status.textContent = "Enter a repo to start.";
  token.disabled = false;
  repo.disabled = false;
  workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  worker = new Worker(workerUrl);
  worker.onmessage = event => {
    const message = event.data;
    if (message.type === "ready") {
      load.disabled = false;
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      workerUrl = undefined;
    } else if (message.type === "progress") {
      status.textContent = message.message;
    } else if (message.type === "error") {
      status.textContent = message.message;
      run.disabled = !remote;
      load.disabled = false;
    } else if (message.type === "result") {
      report = new TextEncoder().encode(message.display as string);
      frame.srcdoc = message.display as string;
      status.textContent = "The run is complete. Coverage is reduced. " + licenceNotice;
      save.disabled = false;
      run.disabled = false;
      load.disabled = false;
    }
  };
  worker.onerror = event => { status.textContent = String(event.message); load.disabled = false; };
  worker.postMessage({ type: "start" });
}
repo.oninput = () => {
  remote = undefined;
  run.disabled = true;
  intents.replaceChildren();
};
load.onclick = async () => {
  const parts = repo.value.trim().split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    status.textContent = "Give the repo as owner/name.";
    return;
  }
  const credential = token.value;
  token.value = "";
  remote = undefined;
  run.disabled = true;
  load.disabled = true;
  token.disabled = true;
  repo.disabled = true;
  intents.replaceChildren();
  status.textContent = "The page is reading the repo.";
  try {
    remote = await fetchRepo(parts[0], parts[1], { token: credential, notice: s => { status.textContent = s; } });
    repo.value = remote.fullName;
    for (const entry of remote.tree.filter(e => e.type === "blob" && /\.md$/i.test(e.path))) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.value = entry.path;
      box.disabled = (entry.size ?? 0) > limits.file;
      label.append(box, document.createTextNode(entry.path));
      intents.append(label);
    }
    status.textContent = "Repo: " + remote.fullName + ". Commit: " + remote.commit + ".";
    run.disabled = false;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "The repo could not be read.";
  } finally {
    load.disabled = false;
    token.disabled = false;
    repo.disabled = false;
  }
};
run.onclick = () => {
  if (!remote || !worker) return;
  run.disabled = true;
  load.disabled = true;
  save.disabled = true;
  status.textContent = "The tool is running.";
  const selected = Array.from(intents.querySelectorAll<HTMLInputElement>("input:checked")).map(x => x.value);
  const ownCode = element<HTMLSelectElement>("own").value;
  worker.postMessage({ type: "run", remote, intent: selected.map(p => "/slopres/" + remote!.name + "/" + p), ownCode });
};
save.onclick = () => {
  if (!report) return;
  const url = URL.createObjectURL(new Blob([new Uint8Array(report)], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "report.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
void start().catch(() => {
  status.textContent = "This browser did not apply the network limit. Do not enter a token.";
});
