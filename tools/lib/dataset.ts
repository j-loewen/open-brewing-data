import fs from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";
import { KINDS, REGISTRY, type Kind } from "./registry.ts";
import { rel } from "./paths.ts";

export type Data = Record<string, unknown>;

export interface Entry {
  kind: Kind;
  /** Full id: "<kind>/<group>/<slug>" or "<kind>/<slug>". */
  id: string;
  /** First folder level below the kind folder, or null for kinds without groups. */
  group: string | null;
  slug: string;
  file: string;
  data: Data;
}

export interface Problem {
  file: string;
  message: string;
}

export interface Dataset {
  dataDir: string;
  entries: Entry[];
  byKind: Record<Kind, Entry[]>;
  byId: Map<string, Entry>;
  /** Structural problems found while loading (wrong folder depth, YAML syntax, ...). */
  problems: Problem[];
}

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out.sort();
}

const IGNORED_FILES = new Set([".gitkeep", "README.md", ".DS_Store"]);

export function loadDataset(dataDir: string): Dataset {
  const problems: Problem[] = [];
  const entries: Entry[] = [];
  const byKind = Object.fromEntries(KINDS.map((k) => [k, [] as Entry[]])) as Record<Kind, Entry[]>;

  const known = new Set<string>(KINDS);
  if (fs.existsSync(dataDir)) {
    for (const item of fs.readdirSync(dataDir, { withFileTypes: true })) {
      if (IGNORED_FILES.has(item.name)) continue;
      if (!item.isDirectory() || !known.has(item.name)) {
        problems.push({ file: rel(path.join(dataDir, item.name)), message: `Unknown entry in data/. Expected one of: ${KINDS.join(", ")}` });
      }
    }
  } else {
    problems.push({ file: rel(dataDir), message: "Data directory does not exist" });
  }

  for (const kind of KINDS) {
    const cfg = REGISTRY[kind];
    const kindDir = path.join(dataDir, kind);
    for (const file of listFiles(kindDir)) {
      const base = path.basename(file);
      if (IGNORED_FILES.has(base)) continue;
      const relParts = path.relative(kindDir, file).split(path.sep);
      const shown = rel(file);
      if (!base.endsWith(".yaml")) {
        problems.push({ file: shown, message: "Data files must use the .yaml extension" });
        continue;
      }
      const expectedDepth = cfg.grouping === "none" ? 1 : 2;
      if (relParts.length !== expectedDepth) {
        problems.push({
          file: shown,
          message:
            expectedDepth === 1
              ? `Files must be placed directly in data/${kind}/`
              : `Files must be placed in data/${kind}/<group>/<slug>.yaml (one folder level)`,
        });
        continue;
      }
      const slug = base.slice(0, -".yaml".length);
      const group = expectedDepth === 2 ? relParts[0]! : null;

      const text = fs.readFileSync(file, "utf8");
      const doc = parseDocument(text, { prettyErrors: true, uniqueKeys: true });
      if (doc.errors.length > 0) {
        for (const err of doc.errors) problems.push({ file: shown, message: `YAML error: ${err.message}` });
        continue;
      }
      const data = doc.toJS() as unknown;
      if (data === null || typeof data !== "object" || Array.isArray(data)) {
        problems.push({ file: shown, message: "File must contain a YAML mapping (key: value pairs)" });
        continue;
      }
      const id = group ? `${kind}/${group}/${slug}` : `${kind}/${slug}`;
      const entry: Entry = { kind, id, group, slug, file: shown, data: data as Data };
      entries.push(entry);
      byKind[kind].push(entry);
    }
  }

  const byId = new Map(entries.map((e) => [e.id, e]));
  return { dataDir, entries, byKind, byId, problems };
}
