/** Writes the dataset into a single SQLite file using Node's built-in node:sqlite. */
import fs from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { Dataset } from "./dataset.ts";
import { KINDS, REGISTRY, type Kind } from "./registry.ts";
import { columnsOf, flatten, outputRecords, sourceRows } from "./output.ts";

export const tableName = (kind: Kind) => kind.replace(/-/g, "_");
const q = (identifier: string) => `"${identifier.replace(/"/g, '""')}"`;

function sqlType(values: unknown[]): string {
  const present = values.filter((v) => v !== null && v !== undefined);
  if (present.length === 0) return "TEXT";
  if (present.every((v) => typeof v === "boolean")) return "INTEGER";
  if (present.every((v) => typeof v === "number")) return "REAL";
  return "TEXT";
}

function toSql(value: unknown): SQLInputValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  return value as SQLInputValue;
}

/** Foreign keys of computed id columns. */
function foreignKey(kind: Kind, column: string): string | undefined {
  if (column === "producer_id") return "producers(id)";
  if (column === "style_guide_id") return "style_guides(id)";
  if (column === "generic_id") return `${tableName(kind)}(id)`;
  if (column === "variety_id") return "hops(id)";
  if (column === "parent" && kind === "producers") return "producers(slug)";
  return undefined;
}

export function writeSqlite(dataset: Dataset, file: string, meta: Record<string, string>): Record<string, number> {
  fs.rmSync(file, { force: true });
  const db = new DatabaseSync(file);
  const counts: Record<string, number> = {};
  try {
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec("BEGIN;");
    // References inside one table (generic_id, parent) are checked at COMMIT, so row order does not matter.
    db.exec("PRAGMA defer_foreign_keys = ON;");
    db.exec(`CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
    const insertMeta = db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(meta)) insertMeta.run(k, v);

    const allRecords = [];
    for (const kind of KINDS) {
      const records = outputRecords(dataset, kind);
      allRecords.push(...records);
      const rows = records.map(flatten);
      const columns = columnsOf(rows);
      const defs = columns.map((c) => {
        const parts = [q(c), sqlType(rows.map((r) => r[c]))];
        if (c === "id") parts.push("PRIMARY KEY");
        if (c === "slug" && REGISTRY[kind].grouping === "none") parts.push("UNIQUE");
        if (c === "name") parts.push("NOT NULL");
        const fk = foreignKey(kind, c);
        if (fk) parts.push(`REFERENCES ${fk}`);
        return parts.join(" ");
      });
      db.exec(`CREATE TABLE ${q(tableName(kind))} (${defs.join(", ")});`);
      if (rows.length > 0) {
        const insert = db.prepare(
          `INSERT INTO ${q(tableName(kind))} (${columns.map(q).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
        );
        for (const row of rows) insert.run(...columns.map((c) => toSql(row[c])));
      }
      counts[tableName(kind)] = rows.length;
    }

    db.exec(`CREATE TABLE sources (
      entity_id TEXT NOT NULL, position INTEGER NOT NULL, url TEXT NOT NULL, title TEXT NOT NULL,
      retrieved TEXT NOT NULL, document_version TEXT, publisher TEXT, note TEXT,
      PRIMARY KEY (entity_id, position));`);
    const insertSource = db.prepare(
      "INSERT INTO sources (entity_id, position, url, title, retrieved, document_version, publisher, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    );
    const sources = sourceRows(allRecords);
    for (const s of sources) {
      insertSource.run(s.entity_id, s.position, s.url, s.title, s.retrieved, s.document_version, s.publisher, s.note);
    }
    counts.sources = sources.length;
    db.exec("CREATE INDEX sources_entity ON sources (entity_id);");
    db.exec("COMMIT;");

    const violations = db.prepare("PRAGMA foreign_key_check;").all();
    if (violations.length > 0) throw new Error(`SQLite foreign key violations: ${JSON.stringify(violations.slice(0, 5))}`);
    db.exec("VACUUM;");
  } finally {
    db.close();
  }
  return counts;
}
