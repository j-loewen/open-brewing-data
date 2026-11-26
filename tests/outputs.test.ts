import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { Ajv2020 } from "ajv/dist/2020.js";
import { beforeAll, describe, expect, it } from "vitest";
import { loadDataset, type Dataset } from "../tools/lib/dataset.ts";
import { DATA_DIR, ROOT, VENDOR_DIR } from "../tools/lib/paths.ts";
import { KINDS } from "../tools/lib/registry.ts";
import { toBeerJson } from "../tools/lib/beerjson.ts";
import { writeSqlite, tableName } from "../tools/lib/sqlite.ts";
import { columnsOf, flatten, outputRecords } from "../tools/lib/output.ts";
import { toCsv } from "../tools/lib/csv.ts";

let dataset: Dataset;
beforeAll(() => {
  dataset = loadDataset(DATA_DIR);
});

describe("published records", () => {
  it("adds ids, producer links and normalised colour", () => {
    const records = outputRecords(dataset, "fermentables");
    const caramunich = records.find((r) => r.id === "fermentables/weyermann/caramunich-type-3");
    expect(caramunich).toMatchObject({
      slug: "caramunich-type-3",
      producer: "weyermann",
      producer_id: "producers/weyermann",
      generic_id: "fermentables/generic/caramunich-malt",
      color: { min: 140, max: 160, unit: "EBC" },
      color_ebc: { min: 140, max: 160, unit: "EBC" },
    });
    const generic = records.find((r) => r.id === "fermentables/generic/munich-malt");
    expect(generic).toMatchObject({ producer: null, producer_id: null });
  });
});

describe("BeerJSON export", () => {
  it("is valid against the official BeerJSON 3.0 schema", () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    const dir = path.join(VENDOR_DIR, "beerjson", "json");
    let rootId = "";
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      const schema = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      ajv.addSchema(schema);
      if (file === "beer.json") rootId = schema.$id;
    }
    const validate = ajv.getSchema(rootId)!;
    const { all, perKind } = toBeerJson(dataset);
    for (const doc of [all, ...Object.values(perKind)]) {
      const ok = validate(doc);
      expect(ok ? [] : validate.errors?.slice(0, 5)).toEqual([]);
    }
    const { skipped } = toBeerJson(dataset);
    expect(all.beerjson.fermentables.length + skipped.length).toBe(dataset.byKind.fermentables.length);
  });
});

describe("SQLite export", () => {
  it("has one row per YAML file and valid references", () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "obd-sqlite-")), "test.sqlite");
    writeSqlite(dataset, file, { version: "test" });
    const db = new DatabaseSync(file, { readOnly: true });
    try {
      for (const kind of KINDS) {
        const row = db.prepare(`SELECT count(*) AS n FROM "${tableName(kind)}"`).get() as { n: number };
        expect(row.n, kind).toBe(dataset.byKind[kind].length);
      }
      const products = db
        .prepare("SELECT id FROM fermentables WHERE generic_id = ? ORDER BY id")
        .all("fermentables/generic/munich-malt") as Array<{ id: string }>;
      expect(products.map((p) => p.id)).toContain("fermentables/weyermann/munich-malt-type-2");
      expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
    } finally {
      db.close();
    }
  });
});

describe("CSV export", () => {
  it("quotes values and flattens ranges", () => {
    const rows = outputRecords(dataset, "fermentables").map(flatten);
    const csv = toCsv(rows, columnsOf(rows));
    const header = csv.split("\r\n")[0]!.split(",");
    expect(header.slice(0, 3)).toEqual(["id", "slug", "group"]);
    expect(header).toEqual(expect.arrayContaining(["color_min", "color_max", "color_typical", "color_unit", "color_ebc_min"]));
    expect(csv).toContain('"Barley, Flaked"');
  });
});

describe("common-beer-data import", () => {
  it("is in sync with data/ (a dry run would write nothing)", () => {
    const out = execFileSync(process.execPath, ["--import", "tsx", "tools/import-common-beer-data.ts", "--dry-run"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(out).toMatch(/would write 0 files/);
  });
});
