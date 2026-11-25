import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type CollectorResult = { name: string; status: "ok" | "failed" | "absent"; errors: string[]; rawFiles: string[] };

async function run(name: string, command: string, args: string[], cwd: string, rawDir: string): Promise<CollectorResult> {
  await mkdir(rawDir, { recursive: true });
  const result = spawnSync(command, args, { cwd, encoding: "utf8", timeout: 120_000, maxBuffer: 20 * 1024 * 1024, env: { ...process.env, DO_NOT_TRACK: "1", SEMGREP_SEND_METRICS: "off", SEMGREP_ENABLE_VERSION_CHECK: "0" } });
  if ((result.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") return { name, status: "absent", errors: [`${command} is not installed.`], rawFiles: [] };
  const stdoutPath = join(rawDir, `${name}.stdout.txt`);
  const stderrPath = join(rawDir, `${name}.stderr.txt`);
  await writeFile(stdoutPath, result.stdout ?? "");
  await writeFile(stderrPath, result.stderr ?? "");
  const errors: string[] = [];
  if (result.error) errors.push(result.error.message);
  if (result.status !== 0) errors.push(`${command} exited with code ${String(result.status)}.`);
  return { name, status: errors.length ? "failed" : "ok", errors, rawFiles: [stdoutPath, stderrPath] };
}

export async function collectSubprocesses(repo: string, output: string, files: string[]): Promise<CollectorResult[]> {
  const raw = join(output, "raw");
  const localConfig = resolve(dirname(fileURLToPath(import.meta.url)), "../../patterns/opengrep.yml");
  const results: CollectorResult[] = [];
  results.push(await run("jscpd", "jscpd", [repo, "--format", "javascript,typescript,tsx,python", "--reporters", "json", "--output", join(raw, "jscpd")], repo, join(raw, "jscpd")));
  results.push(await run("opengrep", "opengrep", ["scan", "--config", localConfig, "--json", "--output", join(raw, "opengrep.json"), repo], repo, join(raw, "opengrep")));
  if (files.some((file) => /\.(?:js|jsx|mjs|cjs|ts|tsx|mts|cts)$/i.test(file))) {
    results.push(await run("scip-typescript", "scip-typescript", ["index", "--output", join(raw, "scip-typescript.scip")], repo, join(raw, "scip-typescript")));
  } else {
    results.push({ name: "scip-typescript", status: "ok", errors: ["No JavaScript or TypeScript files were found; indexing was not needed."], rawFiles: [] });
  }
  return results;
}
