import { applyPurpose, defaultPurpose, purposes, type Purpose, type PurposeRule } from "./licence-purpose.js";
import { files } from "../node-file-layer.js";
import { scoreLicence, scoreLines, judged, changes, incompleteEntries, type Score, type ScoreRules } from "./licence-score.js";
import { screenBaseline, type Baseline } from "./licence-baseline.js";
import { sha256 } from "../node-file-layer.js";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "../node-file-layer.js";
import { basename, dirname, join, relative, resolve, sep } from "../node-file-layer.js";
import { findSitePackages, jsNames, normalized, pythonNames } from "./dependency-state.js";

export const TOOL_VERSION = "0.39.0";
export type Answer = "Allowed" | "Allowed with conditions" | "Not allowed" | "Unclear";
export type OwnCode = "yes" | "no" | "not answered";
type Rule = PurposeRule & { answer: Answer; texts: Array<{ file: string }>; alsoShips: string[] };
type Rules = { rulesVersion: string; licences: Rule[]; score: ScoreRules; identifyingLines: Record<string, number> };
export type Concern = "forbidden" | "no-licence" | "two-licences" | "text-not-known" | "unknown-name" | "not-read";
export type BaselineState = "new" | "updated" | "unchanged";
export type Part = {
  partialFingerprints: { "licencePart/v1": string }; evidenceHash: string | null; concern: Concern | null; baselineState?: BaselineState;
  kind: "root" | "bundled" | "dependency"; name: string; path: string; version: string | null;
  dev: boolean; foundIn: "licence-file" | "package-field" | "lock-field" | "installed-metadata" | "spdx-line" | "source-block" | "none";
  declaredLicenceId: string | null; licenceId: string | null; chosen: string | null; file: string | null; line: number | null;
  answer: Answer; conditions: string[]; reason: string | null; conflict?: boolean;
};
export type Licence = {
  schemaVersion: "1.3"; score?: Score; baseline?: Baseline; toolVersion: string; repoCommit: string | null; rulesVersion: string; purpose: Purpose; ownCode: OwnCode; answer: Answer;
  decidedBy: { name: string; file: string | null; line: number | null } | null;
  parts: Part[]; notRead: Array<{ name: string; path: string; reason: string }>;
};
const dataDir = join(files.toolRoot, "src/collectors");
const rules: Rules = JSON.parse(readFileSync(join(dataDir, "licence-rules.json"), "utf8"));
export const scoreRules = rules.score;
const rank: Record<Answer, number> = { Allowed: 0, "Allowed with conditions": 1, Unclear: 2, "Not allowed": 3 };
const ids = new Map<string, Rule>();
for (const rule of rules.licences) for (const key of [rule.id, ...rule.aliases]) ids.set(key.toLowerCase(), rule);
const worse = (a: Answer, b: Answer): Answer => rank[a] >= rank[b] ? a : b;
const lines = (s: string): string[] => s.split(/\r?\n/);
const lineAt = (s: string, needle: string): number => Math.max(1, lines(s).findIndex(l => l.includes(needle)) + 1);
const filePattern = /^(?:LICENSE|LICENCE|COPYING|UNLICENSE)/i;
const licenceFolder = /^(?:LICENSES|LICENCES)$/i;
const attribution = /^(?:AUTHORS|CONTRIBUTORS|NOTICE)/i;
const licenceDoc = /^(?:LICENSE|LICENCE|COPYING|UNLICENSE).*\.(?:md|markdown|rst|json)$/i;
const noticePattern = /^notice(?:[._-].*)?$/i;
const sourcePattern = /\.(?:js|jsx|mjs|cjs|ts|tsx|mts|cts|py)$/i;
const triggers = ["SPDX-License-Identifier:", "Permission is hereby granted", "Redistribution and use in source and binary forms", "Licensed under the Apache License", "GNU General Public License", "GNU Lesser General Public License", "GNU Affero General Public License", "Mozilla Public License", "@license", "Released under the", "Available under"];
const ignored = new Set([".git", "node_modules", ".venv", "venv", "env", "runs", "dist"]);
const textCache = new Map<string, string[]>();
function referenceText(file: string): string {
  try { return readFileSync(join(dataDir, "licence-texts", file), "utf8"); }
  catch { throw Error("The tool could not read the licence reference " + file + "."); }
}

function clean(text: string, name = ""): string {
  const protectedWords = /\b(?:not|no|may|must|only|shall|permission|grant(?:ed|s)?|permit(?:ted|s)?|licen[cs]e|conditions?|warrant(?:y|ies)|liabilit(?:y|ies)|liable|disclaim(?:er|s)?|provided|provided that|redistribut(?:e|ion)|rights|reserved|use|without|unless|subject|allowed)\b/i;
  let ls = text.replace(/\r\n?/g, "\n").split("\n").map(l => l.trim().replace(/^#\.\s+/, "")
    .replace(/^(?:\/\*+|\/\/+|#+|\*+\/?|\s*<!--)\s*/, "").replace(/\s*(?:\*\/|-->)$/, "")
    .replace(/^\*\*|\*\*$/g, "").trim());
  const firstLine = ls.findIndex(Boolean);
  const removedTitle = firstLine >= 0 && (ids.has(ls[firstLine]!.toLowerCase()) || !!name && ls[firstLine]!.toLowerCase() === name.toLowerCase());
  if (removedTitle) ls.splice(firstLine, 1);
  ls = ls.map(l => /^copyright\b/i.test(l) ? l.replace(/\s+All rights reserved\.?$/i, "") : l);
  const copyright = /^(?:copyright\b|©|original code copyright\b)/i;
  const identifying = /\b\d{4}\b|[\w.+-]+@[\w.-]+\.[a-z]+|https?:\/\/\S+/i;
  const paragraphs: string[][] = [];
  for (const line of ls) {
    if (!line) { if (paragraphs.at(-1)?.length) paragraphs.push([]); continue; }
    if (!paragraphs.length) paragraphs.push([]);
    paragraphs.at(-1)!.push(line);
  }
  const kept: string[] = [];
  let removedStatement = false;
  let foundGrant = false;
  for (const paragraph of paragraphs) {
    const value = paragraph.join(" ");
    const isStatement = copyright.test(paragraph[0] ?? "") && identifying.test(value) && !protectedWords.test(value);
    const isContinuation: boolean = removedStatement && !foundGrant && /https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]+/i.test(value) && !paragraph.some(line => protectedWords.test(line));
    removedStatement = isStatement;
    if (isStatement || isContinuation) continue;
    if (/\b(?:permission|granted|grant|redistribution)\b/i.test(value)) foundGrant = true;
    for (const line of paragraph) {
      const slots = copyright.test(line) ? line.replace(/\{([^{}]+)\}/g, "[$1]") : line;
      kept.push(slots.replace(/^(?:\([a-z0-9]+\)|\d+\.)\s+/i, "")
        .replace(/(fields enclosed by brackets\s*["'“”‘’]?\s*)\{\}/i, "$1[]")
        .replace(/(fields enclosed by brackets\s*["'“”‘’]?\s*)<>/i, "$1[]"));
    }
  }
  ls = kept;
  const first = ls.findIndex(Boolean);
  if (!removedTitle && first >= 0 && /^(?:\(?The MIT License(?: \(MIT\))?\)?|MIT License|(?:The )?ISC License|BSD [23]-Clause License|BSD [23][- ]Clause(?: License)?|Zero-Clause BSD|Apache License|Mozilla Public License|GNU (?:GENERAL PUBLIC LICENSE|LESSER GENERAL PUBLIC LICENSE|AFFERO GENERAL PUBLIC LICENSE))$/i.test(ls[first]!)) ls.splice(first, 1);
  ls = ls.filter(l => !/^={3,}$/.test(l));
  return ls.join(" ").replace(/["'“”‘’]/g, "").replace(/\s+/g, " ").trim().toLowerCase().replace(/\.$/, "");
}

function matches(text: string, name = "", onMatch?: (file: string) => void): string | null {
  const candidate = clean(text, name);
  for (const rule of rules.licences) {
    let refs = textCache.get(rule.id);
    if (!refs) {
      refs = rule.texts.map(t => clean(readFileSync(join(dataDir, "licence-texts", t.file), "utf8")));
      textCache.set(rule.id, refs);
    }
    for (const [index, reference] of refs.entries()) {
      // A publisher copyright template is a name slot. A removed statement
      // has no text to fill that slot.
      const template = /^copyright <year> <[^>]+> /.exec(reference);
      const withoutInitialSlot = template && !candidate.startsWith("copyright ") ? reference.slice(template[0].length) : reference;
      const appendixSlot = "copyright [yyyy] [name of copyright owner] ";
      const ref = candidate.includes(appendixSlot) ? withoutInitialSlot : withoutInitialSlot.replace(appendixSlot, "");
      if (candidate === ref) { onMatch?.(rule.texts[index]!.file); return rule.id; }
      const slots = /<[^>]{1,100}>|\[[^\]]{1,100}\]|yyyy|name of copyright owner/g;
      let pos = 0, pattern = "";
      const escape = (s: string): string => s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, "\\$&");
      for (const m of ref.matchAll(slots)) {
        pattern += escape(ref.slice(pos, m.index)) + "(.{1,100}?)";
        pos = m.index! + m[0].length;
      }
      if (!pattern) continue;
      const match = candidate.match(new RegExp("^" + pattern + escape(ref.slice(pos)) + "$"));
      if (match && match.slice(1).every(s => !/\b(?:not|no|may|must|only)\b/i.test(s))) { onMatch?.(rule.texts[index]!.file); return rule.id; }
    }
  }
  return null;
}
type Decision = { answer: Answer; conditions: string[]; chosen: string | null; reason: string | null };
function unknown(id: string | null, name: string): Decision {
  return { answer: "Unclear", conditions: [], chosen: null, reason: id ? "The tool does not know the licence " + id + "." : "No licence was found for " + name + ". This does not mean that you may use it freely. It also does not mean that use is not allowed. You may hold a permission that the tool cannot see." };
}
function sourceMatch(block: string, name: string): string | null {
  const ls = lines(block);
  const guard = /\b(?:may|must|only|shall|permission|condition|use|sell|commercial)\b/i;
  for (let start = 0; start < ls.length; start++) {
    const title = ls[start]!.replace(/^\s*(?:\/\*+|\/\/+|#+|\*+\/?)\s*/, "").trim();
    if (!ids.has(title.toLowerCase()) && !/(?:MIT License|Copyright|BSD [23]-Clause|Apache License|Mozilla Public License|ISC License|GNU .* License)/i.test(title)) continue;
    if (ls.slice(0, start).some(l => guard.test(l))) continue;
    for (let end = start + 1; end <= ls.length; end++) {
      if (ls.slice(end).some(l => guard.test(l))) continue;
      const id = matches(ls.slice(start, end).join("\n"), name);
      if (id) return id;
    }
  }
  return null;
}
function reportedId(value: string | null): string | null {
  if (!value) return null;
  if (value === "UNLICENSED") return value;
  const direct = ids.get(value.toLowerCase());
  if (direct) return direct.id;
  if (!/\b(?:AND|OR)\b/.test(value)) return null;
  let result = value.trim();
  while (result.startsWith("(") && result.endsWith(")")) {
    let depth = 0, whole = true;
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i] === "(") depth++;
      if (result[i] === ")") depth--;
      if (!depth) { whole = false; break; }
    }
    if (!whole) break;
    result = result.slice(1, -1).trim();
  }
  return result.replace(/[^\s()]+/g, token => token === "AND" || token === "OR" ? token : ids.get(token.toLowerCase())?.id ?? token);
}
function expression(value: string | null, name: string): Decision {
  if (!value) return unknown(null, name);
  if (value === "UNLICENSED") return { answer: "Not allowed", conditions: [], chosen: null, reason: null };
  const tokens = value.match(/\(|\)|[^\s()]+/g) ?? [];
  if (ids.has(value.toLowerCase())) tokens.splice(0, tokens.length, value);
  let pos = 0;
  function atom(): Decision {
    const token = tokens[pos++];
    if (token === "(") {
      const result = or();
      if (tokens[pos++] !== ")") throw Error();
      return result;
    }
    const rule = token ? ids.get(token.toLowerCase()) : undefined;
    return rule ? { answer: rule.answer, conditions: rule.conditions.map(c => c.text), chosen: token!, reason: null } : unknown(token ?? null, name);
  }
  function and(): Decision {
    let a = atom();
    while (tokens[pos] === "AND") {
      pos++; const b = atom();
      a = { answer: worse(a.answer, b.answer), conditions: [...a.conditions, ...b.conditions], chosen: null, reason: a.reason ?? b.reason };
    }
    return a;
  }
  function or(): Decision {
    let a = and();
    while (tokens[pos] === "OR") { pos++; const b = and(); if (rank[b.answer] < rank[a.answer]) a = b; }
    return a;
  }
  try { const result = or(); return pos === tokens.length ? result : unknown(value, name); }
  catch { return unknown(value, name); }
}
type Field = { value: string | null; declared?: string; file: string; line: number; foundIn: Part["foundIn"] };
type Text = { text: string; file: string; line: number };
const digest = (value: string | Buffer): string => sha256(value);
function evidence(part: Part, texts: Text[]): void {
  evidenceEntries.set(part, texts);
  if (!texts.length) return;
  const entries = texts.map(t => [t.file, t.text.replace(/\r\n?/g, "\n")]).sort((a,b) => a[0]!.localeCompare(b[0]!, "en"));
  part.evidenceHash = digest(JSON.stringify(entries));
}
const evidenceEntries = new WeakMap<Part, Text[]>();
function addNotice(part: Part, notice: Text): void {
  const entries = [...(evidenceEntries.get(part) ?? []), notice];
  evidence(part, entries);
}
// Read only literal lists, dictionaries and names. Never run setup.py.
function setupRequirements(text: string): Array<{ name: string; line: number; dev: boolean; test?: boolean }> {
  const tokens = [...text.matchAll(/#[^\n]*|'[^'\n]*'|"[^"\n]*"|[A-Za-z_]\w*|[^\s]/g)]
    .filter(m => !m[0].startsWith("#")).map(m => ({ value: m[0], offset: m.index! }));
  type Entry = { value: string; offset: number };
  type Value = { list: Entry[] } | { dict: Array<{ key: string; value: Value }> };
  const assignments = new Map<string, number>();
  const indexes = new Map(tokens.map((t, i) => [t.offset, i]));
  for (const m of text.matchAll(/^[ \t]*([A-Za-z_]\w*)[ \t]*=[ \t]*/gm)) {
    const i = indexes.get(m.index! + m[0].length);
    if (i !== undefined) assignments.set(m[1]!, i);
  }
  const quoted = (s: string): boolean => /^['"]/.test(s);
  function parse(start: number, seen: Set<string>): { value: Value; end: number } | null {
    const t = tokens[start]?.value;
    if (t !== "[" && t !== "{") {
      if (!t || seen.has(t) || !assignments.has(t)) return null;
      const next = new Set(seen); next.add(t);
      const resolved = parse(assignments.get(t)!, next);
      if (!resolved) return null;
      const last = tokens[resolved.end - 1]!;
      const following = tokens[resolved.end];
      if (following && !text.slice(last.offset + last.value.length, following.offset).includes("\n")) return null;
      return { value: resolved.value, end: start + 1 };
    }
    const list: Entry[] = [], dict: Array<{ key: string; value: Value }> = [];
    const close = t === "[" ? "]" : "}";
    let i = start + 1;
    while (tokens[i]?.value !== close) {
      const item = tokens[i];
      if (!item) return null;
      if (t === "[") {
        if (item.value === "*") {
          const child = parse(i + 1, seen);
          if (!child || !("list" in child.value)) return null;
          list.push(...child.value.list);
          i = child.end;
        } else {
          if (!quoted(item.value)) return null;
          list.push({ value: item.value.slice(1, -1), offset: item.offset });
          i++;
        }
      } else {
        if (!quoted(item.value) || tokens[i + 1]?.value !== ":") return null;
        const child = parse(i + 2, seen);
        if (!child || !("list" in child.value)) return null;
        dict.push({ key: item.value.slice(1, -1), value: child.value });
        i = child.end;
      }
      if (tokens[i]?.value === ",") i++;
      else if (tokens[i]?.value !== close) return null;
    }
    return { value: t === "[" ? { list } : { dict }, end: i + 1 };
  }
  const result: Array<{ name: string; line: number; dev: boolean; test?: boolean }> = [];
  for (let i = 0; i < tokens.length; i++) {
    const key = tokens[i]!.value;
    if (!["install_requires", "tests_require", "extras_require"].includes(key) || tokens[i + 1]?.value !== "=") continue;
    const parsed = parse(i + 2, new Set());
    if (!parsed) continue;
    // Reject expressions such as list concatenation and function calls.
    const end = parsed.end;
    if (end > i + 2 && ![",", ")", undefined].includes(tokens[end]?.value)
      && !text.slice(tokens[end - 1]!.offset + tokens[end - 1]!.value.length, tokens[end]!.offset).includes("\n")) continue;
    const add = (entries: Entry[], dev: boolean, test = false): void => {
      for (const entry of entries) {
        const name = entry.value.match(/^[A-Za-z0-9][A-Za-z0-9._-]*/)?.[0];
        if (name) result.push({ name: normalized(name), line: lines(text.slice(0, entry.offset)).length, dev, test });
      }
    };
    if ((key === "install_requires" || key === "tests_require") && "list" in parsed.value) add(parsed.value.list, key === "tests_require", key === "tests_require");
    if (key === "extras_require" && "dict" in parsed.value) {
      for (const entry of parsed.value.dict) if ("list" in entry.value) add(entry.value.list, !entry.key.startsWith(":"));
    }
  }
  return result;
}
// Read the location from the same literal lists that supply the names.
function pythonListLines(file: { name: string; text: string }): Map<string, number> {
  const locations = new Map<string, number>();
  const add = (name: string | undefined, line: number): void => {
    if (name && !locations.has(normalized(name))) locations.set(normalized(name), line);
  };
  if (file.name === "setup.py") {
    const keys = /\b(install_requires|extras_require)\s*(=|\.\s*\w+|\[)/g;
    for (const key of file.text.matchAll(keys)) {
      if (key[2] !== "=") continue;
      const start = key.index! + key[0].length;
      const rest = file.text.slice(start);
      const list = rest.match(/^\s*\[([^\]]*)\]/);
      const dict = key[1] === "extras_require" ? rest.match(/^\s*\{([^}]*)\}/) : null;
      const lists = list ? [list] : dict ? [...dict[1]!.matchAll(/(?:'[^'\n]*'|"[^"\n]*")\s*:\s*\[([^\]]*)\]/g)] : [];
      for (const group of lists) {
        const offset = start + group.index! + group[0].indexOf("[") + 1;
        for (const item of group[1]!.matchAll(/'([^']*)'|"([^"]*)"/g)) {
          const name = (item[1] ?? item[2])?.match(/^[A-Za-z0-9][A-Za-z0-9._-]*/)?.[0];
          add(name, lines(file.text.slice(0, offset + item.index!)).length);
        }
      }
    }
  } else if (/^requirements.*\.txt$/.test(file.name)) {
    for (const [i, line] of lines(file.text).entries()) {
      const name = line.match(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]+\])?\s*(?:[<=>!~;\s]|$)/)?.[1];
      add(name, i + 1);
    }
  } else if (file.name === "setup.cfg") {
    let section = "", reading = false;
    for (const [i, line] of lines(file.text).entries()) {
      const header = line.match(/^\s*\[([^\]]+)\]/);
      if (header) { section = header[1]!; reading = false; continue; }
      const key = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.*)/);
      if (key) reading = (section === "options" && ["install_requires", "extras_require"].includes(key[1]!)) || section === "options.extras_require";
      else if (!/^\s+\S/.test(line)) continue;
      if (reading) add((key ? key[2]! : line).trim().match(/^[A-Za-z0-9][A-Za-z0-9._-]*/)?.[0], i + 1);
    }
  }
  return locations;
}
function decide(part: Part, field: Field | null, texts: Text[]): void {
  evidence(part, texts.filter(t => !t.file.endsWith("/METADATA")));
  let value = field?.value ?? null;
  part.declaredLicenceId = value?.startsWith("SEE LICENSE IN ") ? null : field?.declared ?? value;
  if (value?.startsWith("SEE LICENSE IN ")) {
    const target = value.slice(15);
    texts = texts.filter(t => t.file === join(dirname(field!.file), target).split(sep).join("/"));
    value = null;
  }
  const matched = texts.map(t => {
    let referenceFile: string | undefined;
    let id = matches(t.text, part.name, file => { referenceFile = file; });
    if (!id && value) {
      for (const [file, licence] of [["Apache-2.0-notice.txt", "Apache-2.0"], ["requests-toolbelt-1.0.0.txt", "Apache-2.0"], ["MPL-2.0-notice.txt", "MPL-2.0"], ["certifi-2026.11.20.txt", "MPL-2.0"]]) {
        const reference = referenceText(file!);
        if (clean(t.text) === clean(reference) && ids.get(value.toLowerCase())?.id === licence) { id = licence!; referenceFile = file; }
      }
    }
    const number = referenceFile && rules.identifyingLines[referenceFile];
    const canonical = number && referenceFile ? lines(referenceText(referenceFile))[number - 1] : undefined;
    const index = canonical && !t.file.endsWith("/METADATA")
      ? lines(t.text).findIndex(line => clean(line) === clean(canonical) && !!clean(canonical)) : -1;
    return { ...t, id, matchLine: index >= 0 ? t.line + index : t.line };
  });
  const family = value && /^(?:BSD|BSD License|BSD-like)$/i.test(value);
  // A pointer is valid only when the folder contains exactly its named files.
  if (texts.length) {
    const pointer = texts.find(t => clean(t.text) === clean(referenceText("packaging-pointer.txt")));
    if (pointer) {
      const a = texts.find(t => t.file === join(dirname(pointer.file), "LICENSE.APACHE").split(sep).join("/"));
      const b = texts.find(t => t.file === join(dirname(pointer.file), "LICENSE.BSD").split(sep).join("/"));
      const ai = a && matches(a.text, part.name), bi = b && matches(b.text, part.name);
      if (texts.length === 3 && ai && bi) {
        const id = ai + " OR " + bi;
        if (!value || value.toLowerCase() === id.toLowerCase()) {
          Object.assign(part, expression(id, part.name), { licenceId: id, chosen: expression(id, part.name).chosen, foundIn: field?.foundIn ?? "licence-file", file: field?.file ?? pointer.file, line: field?.line ?? pointer.line });
          return;
        }
      }
    }
  }
  if (family && matched.length && matched.every(t => t.id?.startsWith("BSD-"))) {
    const id = [...new Set(matched.map(t => t.id!))].join(" AND ");
    Object.assign(part, expression(id, part.name), { licenceId: id, chosen: null, foundIn: "licence-file", file: matched[0]!.file, line: matched[0]!.matchLine }); return;
  }
  if (family && matched.length) {
    const bad = matched.find(t => !t.id || !t.id.startsWith("BSD-"))!;
    Object.assign(part, { answer: "Unclear", licenceId: null, chosen: null, conditions: [], foundIn: "licence-file", file: bad.file, line: bad.line, reason: "The licence text of " + part.name + " does not match a known licence. It may have been changed." }); return;
  }
  const fieldDecision = expression(value, part.name);
  const named = value?.match(/[A-Za-z0-9][A-Za-z0-9.+-]*/g) ?? [];
  const allowedIds = new Set(named.flatMap(n => { const rule = ids.get(n.toLowerCase()); return rule ? [rule.id, ...rule.alsoShips] : []; }));
  if (value && fieldDecision.answer === "Unclear" && !matched.some(t => t.id)) {
    Object.assign(part, fieldDecision, { licenceId: null, foundIn: field!.foundIn, file: field!.file, line: field!.line }); return;
  }
  const identifiedField = !!reportedId(value);
  const bad = matched.find(t => !t.id || (identifiedField && value && !allowedIds.has(t.id)));
  if (bad) {
    Object.assign(part, { answer: "Unclear", licenceId: null, chosen: null, conditions: [], foundIn: "licence-file", file: bad.file, line: bad.line,
      reason: bad.id ? part.name + " states one licence, but its licence file states another." : value ? unknown(value, part.name).reason : "The licence text of " + part.name + " does not match a known licence. It may have been changed." }); return;
  }
  if (value && field && identifiedField) {
    Object.assign(part, fieldDecision, { licenceId: reportedId(value), chosen: value.includes("OR") ? fieldDecision.chosen : null, foundIn: field.foundIn, file: field.file, line: field.line }); return;
  }
  if (matched.length) {
    const distinct = [...new Set(matched.map(t => t.id!))];
    const filtered = distinct.filter(id => !distinct.some(other => ids.get(other.toLowerCase())?.alsoShips.includes(id)));
    const id = filtered.join(" AND ");
    Object.assign(part, expression(id, part.name), { licenceId: id, chosen: null, foundIn: "licence-file", file: matched[0]!.file, line: matched[0]!.matchLine }); return;
  }
  Object.assign(part, unknown(null, part.name));
  if (!field && (part.kind === "root" || part.kind === "dependency")) part.reason = "No licence was found for " + part.name + ". The tool searched " + part.path + ". This does not mean that you may use it freely. It also does not mean that use is not allowed. You may hold a permission that the tool cannot see.";
  if (field) Object.assign(part, { file: field.file, line: field.line, foundIn: field.foundIn });
}
function blank(kind: Part["kind"], name: string, path: string, dev = false): Part {
  return { partialFingerprints: { "licencePart/v1": "" }, evidenceHash: null, concern: null, kind, name, path, version: null, dev, foundIn: "none", declaredLicenceId: null, licenceId: null, chosen: null, file: null, line: null, answer: "Unclear", conditions: [], reason: null };
}
function safeJson(text: string): Record<string, any> { return JSON.parse(text) as Record<string, any>; }
function fieldFor(data: Record<string, any>, text: string, file: string, foundIn: Field["foundIn"]): Field | null {
  if (data.license === undefined && data.licenses === undefined) return null;
  return { value: typeof data.license === "string" ? data.license : "legacy licenses", file, line: lineAt(text, data.license !== undefined ? '"license"' : '"licenses"'), foundIn };
}


function repoCommit(repo: string): string | null {
  try {
    const git = join(repo, ".git");
    if (!statSync(git).isDirectory()) return null;
    const head = readFileSync(join(git, "HEAD"), "utf8").trim();
    const hash = /^[0-9a-f]{40}$/;
    if (hash.test(head)) return head;
    const ref = /^ref: (refs\/[A-Za-z0-9_./-]+)$/.exec(head)?.[1];
    if (!ref || ref.split("/").some(p => !p || p === "." || p === "..")) return null;
    const loose = join(git, ref);
    if (existsSync(loose)) {
      const value = readFileSync(loose, "utf8").trim();
      return hash.test(value) ? value : null;
    }
    const packed = readFileSync(join(git, "packed-refs"), "utf8");
    for (const line of lines(packed)) {
      const [value, name] = line.split(" ");
      if (name === ref && value && hash.test(value)) return value;
    }
  } catch { return null; }
  return null;
}

async function inspectParts(repo: string, ownCode: OwnCode = "not answered"): Promise<Licence> {
  repo = realpathSync(resolve(repo));
  const rootReal = repo;
  if (!statSync(repo).isDirectory()) throw Error("Give a folder for --repo.");
  const parts: Part[] = [];
  const notRead: Licence["notRead"] = [];
  const rel = (p: string): string => relative(repo, p).split(sep).join("/") || ".";
  const unread = (path: string, reason: string, name = path): void => { notRead.push({ name, path, reason }); };
  function inside(p: string): boolean {
    try { const real = realpathSync(p); return real === rootReal || real.startsWith(rootReal + sep); }
    catch { return false; }
  }
  function read(p: string): string | null {
    try {
      if (!inside(p)) { unread(rel(p), "link leaves the repo"); return null; }
      if (statSync(p).size > 2 * 1024 * 1024) { unread(rel(p), "file is too large"); return null; }
      return new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(p));
    } catch { unread(rel(p), "file could not be opened as UTF-8"); return null; }
  }
  function list(p: string): string[] {
    try { if (!inside(p)) { unread(rel(p), "link leaves the repo"); return []; } return readdirSync(p).sort(); }
    catch { unread(rel(p), "folder could not be opened"); return []; }
  }
  function licenceFiles(folder: string): Text[] {
    const result: Text[] = [];
    function add(p: string, name: string, inLicenceFolder: boolean): void {
      if (sourcePattern.test(name) || (inLicenceFolder && attribution.test(name))) return;
      const text = read(p);
      if (text === null) return;
      if (!inLicenceFolder && licenceDoc.test(name) && !triggers.some(t => text.includes(t)) && !matches(text, name)) return;
      result.push({ text, file: rel(p), line: 1 });
    }
    for (const name of list(folder)) {
      const p = join(folder, name);
      if (!inside(p)) continue;
      const st = statSync(p);
      if (st.isDirectory()) {
        if (licenceFolder.test(name)) for (const child of list(p)) {
          const f = join(p, child);
          if (inside(f) && statSync(f).isFile()) add(f, child, true);
        }
      } else if (st.isFile() && filePattern.test(name)) add(p, name, false);
    }
    return result;
  }
  function readFolder(folder: string, kind: Part["kind"], name: string): Part {
    const part = blank(kind, name, rel(folder));
    const pkg = join(folder, "package.json");
    let field: Field | null = null;
    if (existsSync(pkg)) {
      const text = read(pkg);
      if (text !== null) try { field = fieldFor(safeJson(text), text, rel(pkg), "package-field"); } catch { unread(rel(pkg), "package file is invalid"); }
      if (text !== null && kind === "root") { part.file = rel(pkg); part.line = 1; }
    }
    decide(part, field, licenceFiles(folder));
    const notice = list(folder).find(n => noticePattern.test(n));
    const noticeText = notice ? read(join(folder, notice)) : null;
    if (notice && noticeText !== null) {
      addNotice(part, { text: noticeText, file: rel(join(folder, notice)), line: 1 });
      if (part.answer === "Allowed") part.answer = "Allowed with conditions";
      part.conditions.push("Keep the NOTICE file.");
    }
    return part;
  }
  const places = new Map<Part, string>();
  const root = readFolder(repo, "root", rel(repo));
  if (!root.file) {
    const project = list(repo).find(n => ["pyproject.toml", "setup.py", "setup.cfg"].includes(n));
    if (project && read(join(repo, project)) !== null) { root.file = rel(join(repo, project)); root.line = 1; }
  }
  parts.push(root);
  const projects: string[] = [];
  const notices = new Set<string>();
  function walk(folder: string): void {
    const names = list(folder);
    if (names.includes("package.json") || names.some(n => ["pyproject.toml", "setup.py", "setup.cfg"].includes(n) || /^requirements.*\.txt$/.test(n) || ["Pipfile.lock","poetry.lock","uv.lock"].includes(n))) projects.push(folder);
    if (folder !== repo) {
      let hasField = false;
      if (names.includes("package.json")) {
        const text = read(join(folder, "package.json"));
        if (text !== null) try { const d = safeJson(text); hasField = d.license !== undefined || d.licenses !== undefined; } catch { unread(rel(join(folder, "package.json")), "package file is invalid"); }
      }
      if (!licenceFolder.test(basename(folder)) && (hasField || licenceFiles(folder).length > 0)) parts.push(readFolder(folder, "bundled", rel(folder)));
    }
    for (const name of names) {
      if (ignored.has(name)) continue;
      const p = join(folder, name);
      let st;
      try { st = statSync(p); } catch { unread(rel(p), "file could not be opened"); continue; }
      if (st.isDirectory()) {
        try {
          const real = realpathSync(p);
          if (real !== resolve(p)) { if (!inside(p)) unread(rel(p), "link leaves the repo"); continue; }
        } catch { unread(rel(p), "folder could not be opened"); continue; }
        walk(p);
      } else if (sourcePattern.test(name)) {
        const text = read(p); if (text === null) continue;
        const ls = lines(text);
        for (let i = 0; i < ls.length; i++) {
          if (!/^(?:\/\*|\/\/|#)/.test(ls[i]!)) continue;
          const start = i; let block = ls[i]!;
          if (block.startsWith("/*")) {
            while (!block.includes("*/") && i + 1 < ls.length) block += "\n" + ls[++i];
          } else {
            const marker = block.startsWith("//") ? "//" : "#";
            while (ls[i + 1]?.startsWith(marker)) block += "\n" + ls[++i];
          }
          if (!triggers.some(t => block.includes(t))) continue;
          const spdxMatch = block.match(/SPDX-License-Identifier:\s*([^\r\n*]+)/);
          const spdx = spdxMatch?.[1]?.trim();
          const statementLine = (index: number): number => start + 1 + block.slice(0, index).split("\n").length - 1;
          if (spdx && (spdx === root.licenceId || spdx === root.declaredLicenceId) && !matches(block)) continue;
          if (notices.has(block)) continue;
          const part = blank("bundled", rel(p) + " notice", rel(p));
          if (spdx && !matches(block)) {
            const result = expression(spdx, part.name);
            Object.assign(part, result, { licenceId: reportedId(spdx), chosen: spdx.includes("OR") ? result.chosen : null, foundIn: "spdx-line", file: rel(p), line: statementLine(spdxMatch!.index!) });
          } else if (block.includes("Released under the") || block.includes("Available under")) {
            const noticeMatch = block.match(/(?:Released under the|Available under) ([A-Za-z0-9.+-]+) license\.?(?:[ \t]+(?:<https?:\/\/[^>]+>|https?:\/\/\S+))?[ \t]*(?=\r?$|\*\/)/m);
            const id = noticeMatch?.[1];
            const noticeIndex = noticeMatch?.index ?? block.search(/Released under the|Available under/);
            const guarded = /\b(?:not|no|may|must|only)\b/i.test(block);
            const result = id && !guarded ? expression(id, part.name) : { answer: "Unclear" as Answer, conditions: [], chosen: null, reason: "The licence text of " + part.name + " does not match a known licence. It may have been changed." };
            Object.assign(part, result, { licenceId: reportedId(id ?? null), declaredLicenceId: id ?? null, foundIn: "source-block", file: rel(p), line: statementLine(noticeIndex) });
          } else {
            const id = sourceMatch(block, part.name);
            if (id) {
              Object.assign(part, expression(id, part.name), { licenceId: id, foundIn: "source-block", file: rel(p), line: start + 1 });
            } else decide(part, null, [{ text: block, file: rel(p), line: start + 1 }]);
            part.foundIn = "source-block";
          }
          evidence(part, [{ text: block, file: rel(p), line: start + 1 }]);
          part.declaredLicenceId = spdx ?? null;
          notices.add(block); parts.push(part);
        }
      }
    }
  }
  walk(repo);
  if (!projects.includes(repo)) projects.unshift(repo);
  for (const folder of projects) {
    const pkgPath = join(folder, "package.json");
    if (existsSync(pkgPath)) {
      let pkg: Record<string, any> = {};
      const pkgText = read(pkgPath) ?? "";
      try { pkg = safeJson(pkgText); } catch { unread(rel(pkgPath), "package file is invalid"); }
      const lockPath = join(folder, "package-lock.json");
      let lock: Record<string, any> = {};
      let lockText = "";
      if (existsSync(lockPath)) {
        lockText = read(lockPath) ?? "";
        try { lock = safeJson(lockText); } catch { unread(rel(lockPath), "lock file is invalid"); }
      } else if (jsNames(pkg).length) unread(rel(folder), "indirect packages are not listed", rel(folder));
      const entries = new Map<string, Record<string, any>>();
      for (const [key, entry] of Object.entries(lock.packages ?? {}) as Array<[string, Record<string, any>]>) {
        if (key.includes("node_modules/")) entries.set(key, entry);
      }
      for (const name of jsNames(pkg)) if (!entries.has("node_modules/" + name)) entries.set("node_modules/" + name, {});
      for (const [key, entry] of entries) {
        const name = key.slice(key.lastIndexOf("node_modules/") + 13);
        if (entry.link) {
          if (typeof entry.resolved === "string") {
            const target = resolve(folder, entry.resolved);
            if (inside(target) && target !== repo && !parts.some(p => p.kind === "bundled" && p.path === rel(target))) {
              parts.push(readFolder(target, "bundled", rel(target)));
            } else if (!inside(target)) unread(rel(target), "link leaves the repo");
          } else unread(key, "link target is not known");
          continue;
        }
        if (!/^(?:node_modules\/(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+)(?:\/node_modules\/(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+)*$/.test(key) || key.split("/").includes("..")) { unread(key, "package path is invalid", name); continue; }
        const path = join(folder, key);
        const dev = (entry.dev === true && entry.devOptional !== true) || (!lockText && !!pkg.devDependencies?.[name] && !pkg.dependencies?.[name] && !pkg.optionalDependencies?.[name] && !pkg.peerDependencies?.[name]);
        const part = blank("dependency", name, rel(path), dev);
        part.version = typeof entry.version === "string" ? entry.version : null;
        const field: Field | null = typeof entry.license === "string" ? { value: entry.license, file: rel(lockPath), line: lineAt(lockText, '"' + key + '"'), foundIn: "lock-field" } : null;
        if (!existsSync(join(path, "package.json")) || !inside(path)) {
          decide(part, field, []);
          part.answer = worse(part.answer, "Unclear"); part.reason = "not installed";
          unread(rel(path), "not installed", name);
        } else {
          const text = read(join(path, "package.json"));
          let installed: Field | null = null;
          if (text !== null) try { installed = fieldFor(safeJson(text), text, rel(join(path, "package.json")), "package-field"); } catch { unread(rel(path), "package file is invalid"); }
          decide(part, installed ?? field, licenceFiles(path));
          const notice = list(path).find(n => noticePattern.test(n));
          const noticeText = notice ? read(join(path, notice)) : null;
          if (notice && noticeText !== null) {
            addNotice(part, { text: noticeText, file: rel(join(path, notice)), line: 1 });
            if (part.answer === "Allowed") part.answer = "Allowed with conditions";
            part.conditions.push("Keep the NOTICE file.");
          }
        }
        if (!part.file) {
          const declaration = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]
            .flatMap(section => {
              const match = new RegExp('"' + section + '"\\s*:\\s*\\{[^}]*\\}').exec(pkgText);
              const key = match && new RegExp(JSON.stringify(name).replace(/[.*+?^{}()|[\]\\]/g, "\\$&") + "\\s*:").exec(match[0]);
              return match && key ? [lines(pkgText.slice(0, match.index + key.index)).length] : [];
            })[0];
          part.file = declaration ? rel(pkgPath) : lockText ? rel(lockPath) : rel(pkgPath);
          part.line = declaration ?? (lockText ? lineAt(lockText, '"' + key + '"') : lineAt(pkgText, '"' + name + '"'));
        }
        parts.push(part);
      }
    }
    const names = list(folder).filter(n => ["pyproject.toml","setup.py","setup.cfg","poetry.lock","uv.lock","Pipfile.lock"].includes(n) || /^requirements.*\.txt$/.test(n));
    if (!names.length) continue;
    const pyFiles = names.flatMap(name => { const text = read(join(folder, name)); return text === null ? [] : [{ name, text }]; });
    const parsed = pythonNames(pyFiles);
    const setup = pyFiles.find(f => f.name === "setup.py");
    const setupParts = setup ? setupRequirements(setup.text) : [];
    const setupByName = new Map<string, { line: number; dev: boolean; test?: boolean }>();
    for (const entry of setupParts) {
      const old = setupByName.get(entry.name);
      if (!old || (old.dev && !entry.dev) || (old.test && !entry.test)) setupByName.set(entry.name, entry);
    }
    const listLines = new Map<string, { file: string; line: number }>();
    for (const f of pyFiles) for (const [name, line] of pythonListLines(f)) if (!listLines.has(name)) listLines.set(name, { file: f.name, line });
    const sites = (await findSitePackages(folder)).filter(p => inside(p));
    const locked = names.some(n => ["poetry.lock","uv.lock","Pipfile.lock"].includes(n));
    if (!locked && !sites.length) unread(rel(folder), "indirect packages are not listed");
    if (parsed.unknown) unread(rel(folder), "indirect packages are not listed");
    const installed = new Map<string, string>();
    for (const site of sites) for (const n of list(site)) if (n.endsWith(".dist-info")) {
      const meta = join(site, n, "METADATA");
      const text = read(meta);
      if (text) { const name = text.match(/^Name:\s*(.+)$/m)?.[1]; if (name) installed.set(normalized(name), join(site, n)); }
    }
    const projectName = pyFiles.map(f => {
      if (f.name === "pyproject.toml") return f.text.match(/\[project\]([^\[]*)/m)?.[1]?.match(/^name\s*=\s*["']([^"']+)["']/m)?.[1];
      if (f.name === "setup.cfg") return f.text.match(/\[metadata\]([^\[]*)/m)?.[1]?.match(/^name\s*=\s*([^\s#;]+)/m)?.[1];
      if (f.name === "setup.py") return f.text.match(/\bname\s*=\s*["']([^"']+)["']/)?.[1];
      return undefined;
    }).find(Boolean);
    const all = new Set([...parsed.names.map(normalized), ...setupByName.keys(), ...(!locked ? installed.keys() : [])]);
    if (projectName && installed.has(normalized(projectName))) all.delete(normalized(projectName));
    for (const name of [...all].sort()) {
      const dir = installed.get(name);
      const pip = pyFiles.find(f => f.name === "Pipfile.lock");
      let dev = false;
      if (pip) try { const data = safeJson(pip.text); dev = !!data.develop?.[name] && !data.default?.[name]; } catch { unread(rel(join(folder, pip.name)), "lock file is invalid"); }
      if (!pip && setupByName.has(name)) dev = setupByName.get(name)!.dev;
      else if (!pip && listLines.has(name)) dev = /^requirements-dev\.txt$/.test(listLines.get(name)!.file);
      const part = blank("dependency", name, dir ? rel(dir) : rel(folder) + "/" + name, dev);
      places.set(part, rel(folder) + "/" + name);
      const tokens = (line: string): string[] => normalized(line).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? [];
      const exact = (line: string): boolean => tokens(line).includes(name);
      const suffix = (line: string): boolean => tokens(line).some(token => token.endsWith("-" + name));
      const source = pyFiles.find(f => lines(f.text).some(exact)) ?? pyFiles.find(f => lines(f.text).some(suffix));
      const setupEntry = setupByName.get(name);
      const listEntry = listLines.get(name);
      const listed = setupEntry?.test && source && /^requirements.*\.txt$/.test(source.name) && listEntry?.file === source.name
        ? listEntry : setupEntry ? { file: "setup.py", line: setupEntry.line } : listEntry;
      const sourceLine = listed?.line ?? (source ? lines(source.text).findIndex(lines(source.text).some(exact) ? exact : suffix) + 1 : null);
      const sourceFile = listed?.file ?? source?.name;
      if (!dir) {
        part.reason = "not installed"; unread(part.path, "not installed", name);
        if (sourceFile) { part.file = rel(join(folder, sourceFile)); part.line = sourceLine; }
        if (setupEntry?.test && source?.name === "setup.cfg") evidence(part, [{ text: lines(setup!.text)[setupEntry.line - 1]!, file: part.file!, line: setupEntry.line }]);
      } else {
        const meta = join(dir, "METADATA"); const text = read(meta) ?? "";
        const longLicense = text.match(/^License: ([^\n]+(?:\n[ \t]+[^\n]*)*)/m)?.[1];
        let classifierStatement: string | undefined;
        let value = text.match(/^License-Expression:\s*(.+)$/m)?.[1]?.trim() ?? null;
        if (!value) {
          const raw = text.match(/^License:\s*([^\n]+)$/m)?.[1]?.trim();
          if (raw && (ids.has(raw.toLowerCase()) || /^(?:BSD|BSD License|BSD-like)$/i.test(raw))) value = raw;
        }
        if (!value) {
          const classifier = text.match(/^Classifier: License :: .* :: (.+)$/m)?.[1];
          const aliases: Record<string,string> = { "MIT License": "MIT", "Apache Software License": "Apache-2.0", "ISC License (ISCL)": "ISC", "Mozilla Public License 2.0 (MPL 2.0)": "MPL-2.0" };
          classifierStatement = classifier;
          value = classifier ? aliases[classifier] ?? classifier : null;
        }
        const field: Field | null = value ? { value, declared: classifierStatement, file: rel(meta), line: lineAt(text, text.includes(value) ? value : (text.match(/^Classifier: License :: .* :: (.+)$/m)?.[1] ?? value)), foundIn: "installed-metadata" } : null;
        const ts: Text[] = [];
        const scan = (p: string, depth: number, inLicenceFolder = false): void => {
          if (depth > 4) return;
          for (const n of list(p)) {
            const f = join(p, n);
            if (!inside(f)) { unread(rel(f), "link leaves the repo"); continue; }
            if (statSync(f).isDirectory()) scan(f, depth + 1, inLicenceFolder || licenceFolder.test(n));
            else if (!sourcePattern.test(n) && !(inLicenceFolder && attribution.test(n)) && (inLicenceFolder || filePattern.test(n))) {
              const t = read(f);
              if (t !== null && (inLicenceFolder || !licenceDoc.test(n) || triggers.some(v => t.includes(v)) || matches(t, n)))
                ts.push({ text: t, file: rel(f), line: 1 });
            }
          }
        };
        if (longLicense && (longLicense.length > 100 || longLicense.includes("\n"))) {
          ts.push({ text: longLicense.replace(/\n[ \t]+/g, "\n"), file: rel(meta), line: lineAt(text, "License: ") });
        }
        scan(dir, 0); decide(part, field, ts);
        if (!field && part.licenceId && source) {
          part.file = rel(join(folder, source.name)); part.line = sourceLine;
        }
      }
      parts.push(part);
    }
  }
  const order = { root: 0, bundled: 1, dependency: 2 };
  parts.sort((a,b) => order[a.kind] - order[b.kind] || a.path.localeCompare(b.path, "en") || a.name.localeCompare(b.name, "en"));
  notRead.sort((a,b) => a.path.localeCompare(b.path, "en") || a.reason.localeCompare(b.reason, "en"));
  const ordinals = new Map<string, number>();
  for (const part of parts) {
    const place = part.kind === "root" ? "." : places.get(part) ?? part.path;
    const key = JSON.stringify([part.kind, place, part.name]);
    const ordinal = (ordinals.get(key) ?? 0) + 1;
    ordinals.set(key, ordinal);
    part.partialFingerprints = { "licencePart/v1": digest(JSON.stringify([part.kind, place, part.name, ordinal])) };
    part.concern = concernFor(part);
  }
  const judged = parts.filter(p => !(p.kind === "root" && ownCode === "yes") && !p.dev);
  let worst: Part | null = null;
  for (const part of judged) if (!worst || rank[part.answer] > rank[worst.answer]) worst = part;
  let answer = worst?.answer ?? "Unclear";
  const unreadPart = notRead.find(n => !parts.some(p => p.path === n.path && p.dev));
  if (unreadPart && rank[answer] < rank.Unclear) {
    answer = "Unclear";
    return { schemaVersion: "1.3", toolVersion: TOOL_VERSION, repoCommit: repoCommit(repo), rulesVersion: rules.rulesVersion, purpose: defaultPurpose, ownCode, answer,
      decidedBy: { name: unreadPart.name, file: null, line: null }, parts, notRead };
  }
  return { schemaVersion: "1.3", toolVersion: TOOL_VERSION, repoCommit: repoCommit(repo), rulesVersion: rules.rulesVersion, purpose: defaultPurpose, ownCode, answer,
    decidedBy: worst ? { name: worst.name, file: worst.file, line: worst.line } : null, parts, notRead };
}

export function recomputeLicence(data: Licence, purpose: Purpose): Licence {
  const result = applyPurpose(data, purpose, rules.licences);
  result.score = scoreLicence(result, result.baseline, scoreRules);
  return result;
}
export async function inspectLicence(repo: string, ownCode: OwnCode = "not answered", purpose: Purpose = defaultPurpose): Promise<Licence> {
  const result = recomputeLicence(await inspectParts(repo, ownCode), purpose);
  result.score = scoreLicence(result, result.baseline, scoreRules);
  return result;
}

function concernFor(part: Part): Concern | null {
  if (part.answer === "Not allowed") return "forbidden";
  if (part.answer !== "Unclear") return null;
  if (part.reason === "not installed") return "not-read";
  if (part.reason?.includes("states one licence")) return "two-licences";
  if (part.reason?.includes("does not match a known licence")) return "text-not-known";
  if (!part.declaredLicenceId && !part.licenceId) return "no-licence";
  return "unknown-name";
}

export const limitLines = [
  "The tool reads licences and notices. It cannot find code that was copied with no notice.",
  "It reports licences and bundled parts. It does not prove where code came from.",
  "It does not check whether two licences can be combined.",
  "A licence file does not prove that the person who added it owned the code.",
  "A build tool can copy a development package into your program. The tool cannot see that."
];
export function displayPartName(part: Part): string {
  if (part.kind === "root") return "This project";
  if (part.kind === "bundled") return basename(part.path) + " notice";
  return part.name;
}
export function licenceScreen(result: Licence): string[] {
  const part = result.parts.find(p => p.name === result.decidedBy?.name && p.file === result.decidedBy?.file);
  const source = result.decidedBy?.file ? "Source: " + result.decidedBy.file + ", line " + result.decidedBy.line + "." : "Source: no licence file was found in " + (result.decidedBy?.name ?? ".") + ".";
  const out = [result.answer + ".", "You picked: " + purposes[result.purpose][0], purposes[result.purpose][1]];
  if (result.answer === "Allowed") out.push("No licence that the tool read puts a condition on this use.");
  if (result.answer === "Allowed with conditions") {
    const conditions = result.parts.filter(p => !p.dev && !(p.kind === "root" && result.ownCode === "yes")).flatMap(p => p.conditions);
    out.push("You may use the code this way if you do each thing in this list.", ...new Set(conditions));
  }
  if (result.answer === "Not allowed" && part?.conflict) out.push("A licence asks you to share your source code. You picked: keep it private.", "The tool does not check whether this part and your code count as one program.");
  else if (result.answer === "Not allowed") out.push("A licence that the tool read forbids this use: " + (part?.name ?? "") + ".", "You may hold a separate permission that the tool cannot see.");
  if (result.answer === "Unclear") out.push("The tool cannot say yes or no.", part?.reason ?? (result.notRead.find(n => n.name === result.decidedBy?.name) ? "The tool could not read " + result.decidedBy?.name + ": " + result.notRead.find(n => n.name === result.decidedBy?.name)!.reason + ". It does not count as allowed." : "The tool found no part to judge. It cannot check code that was copied with no notice."));
  out.push(source, "This is information, not legal advice.");
  if (result.ownCode === "yes") out.push("You said that you wrote this code. The tool does not judge your own code. It still judges each part from other authors.");
  else if (result.ownCode === "no") out.push("You said that you did not write this code. The tool judges the whole project.");
  else out.push("You did not say who wrote this code. The tool judges it as code from another person.", "If you wrote it, add --own-code yes to the command.");
  if (result.score) {
    const extra = [...scoreLines(result), ...concernLines(result)];
    out.push(...extra);
  }
  for (const p of result.parts) {
    out.push(displayPartName(p) + " — " + p.answer + ".");
    if (p.file) out.push("Source: " + p.file + ", line " + p.line + ".");
    if (p.licenceId) out.push("The licence is " + p.licenceId + ".");
    if (p.reason) out.push(p.reason);
    else if (p.conflict) out.push("A licence asks you to share your source code. You picked: keep it private.");
    else if (p.answer === "Not allowed") out.push("A licence that the tool read forbids this use: " + p.name + ".");
  }
  const missing = result.notRead.filter(n => n.reason === "not installed").length;
  if (missing) out.push(missing + " packages are not installed. Install the packages, then run this command again.");
  if (result.notRead.some(n => n.reason === "indirect packages are not listed")) out.push("The tool could not list the packages that your packages use. It does not count them as allowed.");
  for (const n of result.notRead.filter(n => n.reason !== "not installed" && n.reason !== "indirect packages are not listed"))
    out.push("The tool could not read " + n.name + ": " + n.reason + ". It does not count as allowed.");
  const dev = result.parts.filter(p => p.dev);
  const worst = dev.reduce<Answer>((a,p) => worse(a,p.answer), "Allowed");
  out.push(dev.length + " packages are used only to build or test. They do not change the answer. Their worst answer is " + worst + ".", ...limitLines);
  out.push(...screenBaseline(result));
  return out;
}

export function concernLines(result: Licence): string[] {
  const parts = result.parts.filter(p => judged(p, result.ownCode) && p.concern);
  parts.sort((a,b) => (a.concern === "forbidden" ? 0 : 1) - (b.concern === "forbidden" ? 0 : 1)
    || a.path.localeCompare(b.path, "en") || a.name.localeCompare(b.name, "en"));
  const out: string[] = [];
  for (const p of parts) {
    const c = p.concern!;
    out.push("What needs your eye", p.name + (p.version ? ", version " + p.version : ""),
      "Why: " + (p.reason ?? (c === "forbidden" ? "The licence forbids this use." : "The tool could not determine the licence.")),
      "Source: " + (p.file ?? p.path) + (p.line ? ", line " + p.line : "") + ".",
      "What would change the answer: " + (p.conflict ? "Remove or replace this part, or share your source code as the licence asks." : changes[c]),
      "Points: " + scoreRules.points[c] + ". They count as settled when a later run reads this part as clear or gone.");
  }
  for (const n of incompleteEntries(result)) {
    out.push("What needs your eye", n.name, "Why: " + n.reason + ".", "Source: " + n.path + ".",
      "What would change the answer: " + changes["not-read"]);
  }
  return out;
}
