/**
 * Validates every file in data/ against its JSON Schema and checks references.
 * Usage: npm run validate [-- <data-dir>]
 */
import path from "node:path";
import { validateDataset } from "./lib/validate.ts";
import { DATA_DIR } from "./lib/paths.ts";
import { KINDS } from "./lib/registry.ts";

const dataDir = process.argv[2] ? path.resolve(process.argv[2]) : DATA_DIR;
const { dataset, problems } = validateDataset(dataDir);

const counts = KINDS.map((k) => `${k}: ${dataset.byKind[k].length}`).join(", ");

if (problems.length === 0) {
  console.log(`✔ ${dataset.entries.length} files valid (${counts})`);
  process.exit(0);
}

let lastFile = "";
for (const p of problems) {
  if (p.file !== lastFile) {
    console.error(`\n${p.file}`);
    lastFile = p.file;
  }
  console.error(`  ✖ ${p.message}`);
}
console.error(`\n${problems.length} problem(s) in ${new Set(problems.map((p) => p.file)).size} file(s).`);
process.exit(1);
