import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

async function readJson<T>(runFolder: string, name: string): Promise<T> {
  return JSON.parse(await readFile(join(resolve(runFolder), name), "utf8")) as T;
}

export async function listFindings(runFolder: string): Promise<unknown[]> {
  const sarif = await readJson<{ runs: Array<{ results: unknown[] }> }>(runFolder, "findings.sarif");
  return sarif.runs[0]?.results ?? [];
}

export async function getPseudocode(runFolder: string, functionId: string): Promise<unknown | null> {
  const data = await readJson<{ functions: Array<{ id: string }> }>(runFolder, "pseudocode.json");
  return data.functions.find((item) => item.id === functionId) ?? null;
}

export async function getGapTable(runFolder: string): Promise<unknown> {
  return readJson(runFolder, "gap-table.json");
}
