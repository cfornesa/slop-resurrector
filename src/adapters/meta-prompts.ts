import { renderPrompt } from "./group-prompts.js";
import { files } from "../node-file-layer.js";
import { mkdir, readFile, writeFile } from "../node-file-layer.js";
import { join, resolve } from "../node-file-layer.js";

type SarifResult = { ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> };
const TEMPLATES = resolve(files.toolRoot, "templates/prompts");
const TOOLS = ["codex", "claude-code", "opencode", "vibe"] as const;

export async function writeMetaPrompts(output: string, results: SarifResult[]): Promise<string[]> {
  const targets = results.filter((item) => item.properties.verdict === "FAIL" || item.properties.verdict === "POTENTIAL");
  const written: string[] = [];
  for (const item of targets) {
    const findingId = String(item.properties.findingId ?? "UNRESOLVED-FINDING-ID");
    const anchors = item.locations.map((location) => {
      const region = location.physicalLocation.region;
      const span = region.endLine && region.endLine !== region.startLine ? `-${region.endLine}` : "";
      return `${location.physicalLocation.artifactLocation.uri}:${region.startLine}${span}`;
    });
    const numbers = [...new Set(`${item.message.text} ${String(item.properties.evidence ?? "")}`.match(/\b\d+(?:\.\d+)?%?\b/g) ?? [])];
    const detail = [
      `Finding ID: ${findingId}`,
      `Rule: ${item.ruleId}`,
      `Finding: ${item.message.text}`,
      `Anchors: ${anchors.join(", ") || "No code location is resolved."}`,
      `Evidence: ${String(item.properties.evidence ?? "No evidence text is available.")}`,
      `Numbers and anchors: ${numbers.length ? numbers.map((number) => `${number} at ${anchors.join(", ") || "no resolved code location"}`).join("; ") : "No numbers are reported."}`
    ].join("\n");
    for (const tool of TOOLS) {
      const template = await readFile(join(TEMPLATES, `${tool}.md`), "utf8");
      const folder = join(output, "prompts", tool);
      await mkdir(folder, { recursive: true });
      const path = join(folder, `${findingId}.txt`);
      await writeFile(path, renderPrompt(template, detail));
      written.push(path);
    }
  }
  return written;
}
