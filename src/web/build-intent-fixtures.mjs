// Run the local tool fixtures when the browser bundle is built.
import { evidenceCheck, evidenceIds, definitionCheck, pseudoCheck } from "../../dist/checkers/evidence-checks.js";
import { absenceCheck } from "../../dist/checkers/absence-checks.js";

export async function buildIntentFixtures() {
  const context = { repo: process.cwd(), output: process.cwd(), records: [], findings: [], sampleAvailable: true };
  const results = {};
  results["FR-EXT-03"] = await definitionCheck();
  results["FR-PSE-03"] = await pseudoCheck();
  for (const id of evidenceIds) {
    if (!["FR-INT-04","FR-PLY-01","FR-PLY-03","FR-PLY-04","FR-PLY-06"].includes(id)) results[id] = await evidenceCheck(id, context);
  }
  for (const id of ["FR-PLY-05", "FR-PLY-07", "FR-META-03", "FR-PLY-02", "FR-INT-01", "NFR-02"])
    results[id] = await absenceCheck(id, context);
  return results;
}
