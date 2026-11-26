import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { toYaml } from "../tools/lib/yaml-write.ts";

export const SOURCE = { url: "https://example.com/spec.pdf", title: "Spec sheet", retrieved: "2026-11-26" };

/** A small valid dataset; individual tests change or add files to break it. */
export function makeDataset(files: Record<string, Record<string, unknown> | null> = {}): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "obd-test-"));
  const base: Record<string, Record<string, unknown>> = {
    "producers/weyermann.yaml": { name: "Weyermann", country: "DE", kinds: ["maltster"] },
    "fermentables/generic/munich-malt.yaml": {
      name: "Munich Malt",
      type: "grain",
      color: { min: 15, max: 25, unit: "EBC" },
      sources: [SOURCE],
      verified: true,
    },
    "fermentables/weyermann/munich-malt-type-2.yaml": {
      name: "Munich Malt Type 2",
      generic: "munich-malt",
      type: "grain",
      color: { min: 20, max: 25, unit: "EBC" },
      sources: [SOURCE],
      verified: true,
    },
  };
  const all = { ...base, ...files };
  for (const [rel, data] of Object.entries(all)) {
    if (data === null) continue;
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, toYaml(data));
  }
  return dir;
}
