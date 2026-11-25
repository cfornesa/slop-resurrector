#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { runAudit } from "./cli.js";
import { getGapTable, getPseudocode, listFindings } from "./interfaces/run-data.js";

const server = new McpServer({ name: "slop-resurrector", version: "0.1.0" });

server.registerTool("run_audit", {
  title: "Run a local Slop Resurrector audit",
  description: "Run the local audit command on a repository and named intent files.",
  inputSchema: { repo: z.string(), out: z.string(), intent: z.array(z.string()).optional() }
}, async ({ repo, out, intent }) => {
  const runFolder = await runAudit({ repo, out, intent: intent ?? [] });
  return { content: [{ type: "text", text: JSON.stringify({ runFolder }) }] };
});

server.registerTool("list_findings", {
  title: "List audit findings",
  description: "Read the SARIF findings from one completed run.",
  inputSchema: { runFolder: z.string() }
}, async ({ runFolder }) => ({ content: [{ type: "text", text: JSON.stringify(await listFindings(runFolder)) }] }));

server.registerTool("get_pseudocode", {
  title: "Get function pseudocode",
  description: "Read anchored pseudocode for one function ID.",
  inputSchema: { runFolder: z.string(), functionId: z.string() }
}, async ({ runFolder, functionId }) => ({ content: [{ type: "text", text: JSON.stringify(await getPseudocode(runFolder, functionId)) }] }));

server.registerTool("get_gap_table", {
  title: "Get the intent gap table",
  description: "Read the intent gap table from one completed run.",
  inputSchema: { runFolder: z.string() }
}, async ({ runFolder }) => ({ content: [{ type: "text", text: JSON.stringify(await getGapTable(runFolder)) }] }));

const transport = new StdioServerTransport();
await server.connect(transport);
