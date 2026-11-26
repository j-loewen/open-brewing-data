import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateDataset } from "../tools/lib/validate.ts";
import { DATA_DIR } from "../tools/lib/paths.ts";
import { SOURCE, makeDataset } from "./helpers.ts";

const messages = (dir: string) => validateDataset(dir).problems.map((p) => p.message);

describe("validator", () => {
  it("accepts the repository data", () => {
    const { problems, dataset } = validateDataset(DATA_DIR);
    expect(problems).toEqual([]);
    expect(dataset.entries.length).toBeGreaterThan(400);
  });

  it("accepts the minimal test dataset", () => {
    expect(messages(makeDataset())).toEqual([]);
  });

  it("requires sources", () => {
    const dir = makeDataset({
      "fermentables/generic/pilsner-malt.yaml": { name: "Pilsner Malt", type: "grain", color: { typical: 3, unit: "EBC" }, verified: true },
    });
    expect(messages(dir)).toContain('(root): missing required field "sources"');
  });

  it("rejects folders that are not known producers", () => {
    const dir = makeDataset({
      "fermentables/unknown-maltster/pale.yaml": { name: "Pale", type: "grain", color: { typical: 5, unit: "EBC" }, sources: [SOURCE], verified: true },
    });
    expect(messages(dir).join("\n")).toMatch(/Folder "unknown-maltster" is not a known producer/);
  });

  it("rejects wrong units", () => {
    const dir = makeDataset({
      "fermentables/generic/pale.yaml": { name: "Pale", type: "grain", color: { typical: 5, unit: "°L" }, sources: [SOURCE], verified: true },
    });
    expect(messages(dir)).toContain('color.unit: must be one of "EBC", "SRM", "Lovi"');
  });

  it("rejects unknown fields", () => {
    const dir = makeDataset({
      "fermentables/generic/pale.yaml": { name: "Pale", type: "grain", colour: 5, color: { typical: 5, unit: "EBC" }, sources: [SOURCE], verified: true },
    });
    expect(messages(dir)).toContain('(root): unknown field "colour"');
  });

  it("rejects ranges with min above max", () => {
    const dir = makeDataset({
      "fermentables/generic/pale.yaml": { name: "Pale", type: "grain", color: { min: 9, max: 5, unit: "EBC" }, sources: [SOURCE], verified: true },
    });
    expect(messages(dir)).toContain("color: min (9) is greater than max (5)");
  });

  it("rejects links to generic entries that do not exist", () => {
    const dir = makeDataset({
      "fermentables/weyermann/vienna.yaml": {
        name: "Vienna Malt",
        generic: "vienna-malt",
        type: "grain",
        color: { typical: 8, unit: "EBC" },
        sources: [SOURCE],
        verified: true,
      },
    });
    expect(messages(dir).join("\n")).toMatch(/"generic: vienna-malt" does not exist/);
  });

  it("rejects file names that are not slugs", () => {
    const dir = makeDataset({
      "fermentables/generic/Pale_Malt.yaml": { name: "Pale", type: "grain", color: { typical: 5, unit: "EBC" }, sources: [SOURCE], verified: true },
    });
    expect(messages(dir).join("\n")).toMatch(/File name "Pale_Malt.yaml" is not a valid slug/);
  });

  it("rejects duplicate product ids within a producer", () => {
    const product = { type: "grain", product_id: "123", color: { typical: 5, unit: "EBC" }, sources: [SOURCE], verified: true };
    const dir = makeDataset({
      "fermentables/weyermann/a.yaml": { name: "A", ...product },
      "fermentables/weyermann/b.yaml": { name: "B", ...product },
    });
    expect(messages(dir).join("\n")).toMatch(/Duplicate product_id "123"/);
  });

  it("rejects leftover TODO placeholders from the scaffolder", () => {
    const dir = makeDataset({
      "fermentables/generic/pale.yaml": {
        name: "Pale",
        type: "grain",
        color: { typical: 5, unit: "EBC" },
        sources: [{ ...SOURCE, title: "TODO" }],
        verified: false,
      },
    });
    expect(messages(dir)).toContain("sources.0.title: replace the TODO placeholder");
  });

  it("rejects files at the wrong folder depth and YAML syntax errors", () => {
    const dir = makeDataset();
    fs.writeFileSync(path.join(dir, "fermentables", "pale.yaml"), "name: Pale\n");
    fs.writeFileSync(path.join(dir, "fermentables", "generic", "broken.yaml"), "name: [unclosed\n");
    const all = messages(dir).join("\n");
    expect(all).toMatch(/data\/fermentables\/<group>\/<slug>\.yaml/);
    expect(all).toMatch(/YAML error/);
  });
});
