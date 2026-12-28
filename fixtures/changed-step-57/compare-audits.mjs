import { readRun } from "../../dist/play/import.js";
import { compare } from "../../dist/play/progress.js";

const [first, second] = process.argv.slice(2);
if (!first || !second) throw Error("Give two audit folders.");
const delta = compare(readRun(first, 1), readRun(second, 2));
const counts = {};
for (const { state } of delta.states) counts[state] = (counts[state] ?? 0) + 1;
console.log(JSON.stringify({
  comparable: delta.comparable, reason: delta.reason, states: counts,
  added: delta.added.length,
  resolved: delta.states.filter(s => s.state === "Resolved").map(({ item }) =>
    ({ rule: item.ruleId, file: item.file, symbol: item.scope }))
}, null, 2));
