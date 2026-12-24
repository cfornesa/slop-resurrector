import Database from "better-sqlite3";
import { resolve } from "node:path";
import type { RelationRecord, SymbolRecord } from "../collectors/tree-sitter.js";

export type GraphFinding = { id: string; class: string; checkId: string; file: string | null; startLine: number | null; endLine: number | null; evidence: string };
export type GraphIntent = { id: string; sourceFile: string; text: string; class: string; verdict: string; evidence: string };

type GraphRecords = { findings?: GraphFinding[]; intents?: GraphIntent[] };

export function createGraphStore(path: string, symbols: SymbolRecord[], relations: RelationRecord[], run: { startedAt: string; repoPath: string; toolVersion: string }, ...records: [options?: GraphRecords] | [findings: GraphFinding[], intents: GraphIntent[]]): Database.Database {
  const options: GraphRecords = Array.isArray(records[0]) ? { findings: records[0], intents: records[1] } : records[0] ?? {};
  const { findings = [], intents = [] } = options;
  const db = new Database(resolve(path));
  db.pragma("journal_mode = DELETE");
  db.exec(`
    CREATE TABLE schema_info(schema_version TEXT NOT NULL);
    CREATE TABLE symbols(id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, file TEXT NOT NULL, start_line INTEGER NOT NULL, end_line INTEGER NOT NULL, signature TEXT, source TEXT NOT NULL, shape TEXT, property TEXT, host TEXT, metrics TEXT);
    CREATE TABLE relations(from_id TEXT NOT NULL, to_id TEXT NOT NULL, kind TEXT NOT NULL, source TEXT NOT NULL, via TEXT, reason TEXT, reason_class TEXT, member TEXT, call_line INTEGER);
    CREATE TABLE findings(id TEXT PRIMARY KEY, class TEXT NOT NULL, check_id TEXT NOT NULL, file TEXT, start_line INTEGER, end_line INTEGER, evidence TEXT);
    CREATE TABLE intent(id TEXT PRIMARY KEY, source_file TEXT NOT NULL, text TEXT NOT NULL, class TEXT NOT NULL, verdict TEXT NOT NULL, evidence TEXT);
    CREATE TABLE runs(id TEXT PRIMARY KEY, started_at TEXT NOT NULL, repo_path TEXT NOT NULL, tool_version TEXT NOT NULL);
    CREATE INDEX symbols_by_file ON symbols(file);
    CREATE INDEX relations_by_from ON relations(from_id);
    CREATE INDEX relations_by_to ON relations(to_id);
  `);
  const insertSymbol = db.prepare("INSERT INTO symbols VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  const insertRelation = db.prepare("INSERT INTO relations VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  const insertFinding = db.prepare("INSERT INTO findings VALUES (?, ?, ?, ?, ?, ?, ?)");
  const insertIntent = db.prepare("INSERT INTO intent VALUES (?, ?, ?, ?, ?, ?)");
  const insertRun = db.prepare("INSERT INTO runs VALUES (?, ?, ?, ?)");
  db.transaction(() => {
    db.prepare("INSERT INTO schema_info VALUES (?)").run("1.3");
    for (const symbol of symbols) insertSymbol.run(symbol.id, symbol.kind, symbol.name, symbol.file, symbol.startLine, symbol.endLine, symbol.signature, symbol.source, symbol.shape ?? null, symbol.property ?? null, symbol.host ?? null, symbol.metrics ? JSON.stringify(symbol.metrics) : null);
    for (const relation of relations) insertRelation.run(relation.from, relation.to, relation.kind, relation.source, relation.via ?? null, relation.reason ?? null, relation.reasonClass ?? null, relation.member ?? null, relation.callLine ?? null);
    for (const finding of findings) insertFinding.run(finding.id, finding.class, finding.checkId, finding.file, finding.startLine, finding.endLine, finding.evidence);
    for (const item of intents) insertIntent.run(item.id, item.sourceFile, item.text, item.class, item.verdict, item.evidence);
    insertRun.run(run.startedAt, run.startedAt, run.repoPath, run.toolVersion);
  })();
  return db;
}

export function getSymbolRelations(db: Database.Database, symbolId: string): Array<{ from_id: string; to_id: string; kind: string; source: string; via: string | null; reason: string | null; reason_class: string | null }> {
  return db.prepare("SELECT from_id, to_id, kind, source, via, reason, reason_class FROM relations WHERE from_id = ? OR to_id = ? ORDER BY kind, to_id").all(symbolId, symbolId) as Array<{ from_id: string; to_id: string; kind: string; source: string; via: string | null; reason: string | null; reason_class: string | null }>;
}
