/**
 * Turns loaded YAML entries into the records that are published.
 * Published records = the YAML fields + computed fields (id, slug, group, resolved ids, normalised colour).
 */
import type { Dataset, Entry } from "./dataset.ts";
import { REGISTRY, type Kind } from "./registry.ts";
import { colorRangeToEbc, isRange } from "./units.ts";

export type OutputRecord = Record<string, unknown>;

export function toOutputRecord(entry: Entry): OutputRecord {
  const cfg = REGISTRY[entry.kind];
  const { name, ...rest } = entry.data;
  const out: OutputRecord = { id: entry.id, slug: entry.slug };
  if (entry.group !== null) out.group = entry.group;
  out.name = name;

  const producerGrouped = cfg.grouping === "producer" || cfg.grouping === "producer-or-generic";
  if (producerGrouped) {
    const isGeneric = cfg.genericGroup !== undefined && entry.group === cfg.genericGroup;
    out.producer = isGeneric ? null : entry.group;
    out.producer_id = isGeneric ? null : `producers/${entry.group}`;
  }
  if (cfg.grouping === "style-guide") {
    out.style_guide = entry.group;
    out.style_guide_id = `style-guides/${entry.group}`;
  }
  if (cfg.genericField && typeof rest[cfg.genericField] === "string") {
    out[`${cfg.genericField}_id`] = `${entry.kind}/${cfg.genericGroup}/${rest[cfg.genericField] as string}`;
  }

  Object.assign(out, rest);

  if (isRange(rest.color)) out.color_ebc = colorRangeToEbc(rest.color);
  return out;
}

export function outputRecords(dataset: Dataset, kind: Kind): OutputRecord[] {
  return dataset.byKind[kind].map(toOutputRecord).sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

/**
 * Flattens a record into a single level for CSV and SQLite:
 * ranges become <field>_min/_max/_typical/_unit, nested objects <parent>_<child>,
 * arrays of scalars are joined with "; ". Sources are exported separately.
 */
export function flatten(record: OutputRecord): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {};
  const walk = (obj: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(obj)) {
      const col = prefix ? `${prefix}_${key}` : key;
      if (!prefix && key === "sources") continue;
      if (value === undefined || value === null) {
        out[col] = null;
      } else if (isRange(value)) {
        out[`${col}_min`] = value.min ?? null;
        out[`${col}_max`] = value.max ?? null;
        out[`${col}_typical`] = value.typical ?? null;
        out[`${col}_unit`] = value.unit;
      } else if (Array.isArray(value)) {
        out[col] = value.map((v) => String(v)).join("; ");
      } else if (typeof value === "object") {
        walk(value as Record<string, unknown>, col);
      } else {
        out[col] = value as string | number | boolean;
      }
    }
  };
  walk(record, "");
  return out;
}

/** Column order: union of all keys in order of first appearance. Empty types still get the base columns. */
export function columnsOf(rows: Record<string, unknown>[], base: string[] = ["id", "slug", "name"]): string[] {
  const cols: string[] = rows.length === 0 ? [...base] : [];
  const seen = new Set<string>(cols);
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        cols.push(key);
      }
    }
  }
  return cols;
}

export interface SourceRow {
  entity_id: string;
  position: number;
  url: string;
  title: string;
  retrieved: string;
  document_version: string | null;
  publisher: string | null;
  note: string | null;
}

export function sourceRows(records: OutputRecord[]): SourceRow[] {
  const rows: SourceRow[] = [];
  for (const record of records) {
    const sources = (record.sources ?? []) as Array<Record<string, string>>;
    sources.forEach((s, i) =>
      rows.push({
        entity_id: String(record.id),
        position: i + 1,
        url: s.url!,
        title: s.title!,
        retrieved: s.retrieved!,
        document_version: s.document_version ?? null,
        publisher: s.publisher ?? null,
        note: s.note ?? null,
      }),
    );
  }
  return rows;
}
