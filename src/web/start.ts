import { testBlockingRule } from "./start-test.js";
declare const WORKER_SOURCE: string;
const output = document.querySelector("pre")!;
async function start(): Promise<void> {
  await testBlockingRule(location.href);
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  const worker = new Worker(url);
  worker.onmessage = event => {
    output.textContent = JSON.stringify(event.data);
    worker.terminate();
    URL.revokeObjectURL(url);
  };
  worker.onerror = event => { output.textContent = String(event.message); };
  worker.postMessage(location.href);
}
void start().catch(error => { output.textContent = String(error); });
