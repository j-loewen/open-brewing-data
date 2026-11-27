/**
 * One-time import of the archived common-beer-data snapshot (vendor/common-beer-data)
 * into data/. Imported entries are marked `verified: false`.
 *
 * - Never overwrites an existing file, so hand-checked entries always win.
 * - Skips cultures whose product_id already exists for the same producer.
 * - Drops free text and fields known to be placeholders (see vendor/common-beer-data/SNAPSHOT.md).
 *
 * Usage: npm run import:common-beer-data [-- --dry-run]
 */
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { DATA_DIR, VENDOR_DIR, rel } from "./lib/paths.ts";
import { slugify } from "./lib/registry.ts";
import { writeYamlFile } from "./lib/yaml-write.ts";

const UPSTREAM_COMMIT = "f769eaca36a3b5d07bdb9172953dcb2638ab947d";
const RETRIEVED = "2026-11-26";
const SNAPSHOT_DIR = path.join(VENDOR_DIR, "common-beer-data", "json");
const dryRun = process.argv.includes("--dry-run");

type Upstream = Record<string, unknown>;

function loadUpstream(file: string): Upstream[] {
  const json = JSON.parse(fs.readFileSync(path.join(SNAPSHOT_DIR, `${file}.json`), "utf8")) as Record<string, Upstream[]>;
  const list = Object.values(json)[0] ?? [];
  return list.map((wrapper) => Object.values(wrapper)[0] as Upstream);
}

function source(file: string) {
  return [
    {
      url: `https://github.com/Wall-Brew-Co/common-beer-data/blob/${UPSTREAM_COMMIT}/exports/json/${file}.json`,
      title: `common-beer-data: ${file}.json`,
      publisher: "Wall Brew Co (MIT License)",
      document_version: UPSTREAM_COMMIT.slice(0, 12),
      retrieved: RETRIEVED,
    },
  ];
}

const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const pct = (v: unknown): number | undefined => {
  const n = num(v);
  return n === undefined ? undefined : Math.round(n * 100 * 10000) / 10000;
};
const typical = (value: number | undefined, unit: string) => (value === undefined ? undefined : { typical: value, unit });
/** Upstream uses 0 where a value is unknown for these fields. */
const nonZero = (value: number | undefined) => (value === 0 ? undefined : value);

function clean<T extends Record<string, unknown>>(obj: T): T {
  for (const key of Object.keys(obj)) if (obj[key] === undefined) delete obj[key];
  return obj;
}

interface Planned {
  file: string;
  data: Record<string, unknown>;
}

const planned: Planned[] = [];
const notes: string[] = [];

function plan(kind: string, group: string, name: string, data: Record<string, unknown>) {
  const slug = slugify(name);
  const file = path.join(DATA_DIR, kind, group, `${slug}.yaml`);
  if (planned.some((p) => p.file === file)) {
    notes.push(`Slug collision, skipped second entry: ${kind}/${group}/${slug} (${name})`);
    return;
  }
  planned.push({ file, data });
}

// --- Fermentables -> data/fermentables/generic ------------------------------------------
const FERMENTABLE_TYPES: Record<string, string> = {
  Grain: "grain",
  Sugar: "sugar",
  Extract: "extract",
  "Dry Extract": "dry extract",
  Adjunct: "other",
};
for (const f of loadUpstream("fermentables")) {
  const upstreamType = String(f.type);
  const type = FERMENTABLE_TYPES[upstreamType];
  if (!type) throw new Error(`Unknown fermentable type ${upstreamType}`);
  // BeerXML: Lovibond for grains/adjuncts, SRM for everything else.
  const colorUnit = upstreamType === "Grain" || upstreamType === "Adjunct" ? "Lovi" : "SRM";
  const maxInBatch = pct(f["max-in-batch"]);
  plan("fermentables", "generic", String(f.name), clean({
    name: f.name,
    type,
    grain_group: upstreamType === "Adjunct" ? "adjunct" : undefined,
    color: { typical: num(f.color) ?? 0, unit: colorUnit },
    yield_fine_grind: typical(nonZero(pct(f.yield)), "%"),
    fine_coarse_difference: typical(pct(f["coarse-fine-diff"]), "%"),
    potential: typical(nonZero(num(f.potential)), "sg"),
    moisture: typical(nonZero(pct(f.moisture)), "%"),
    protein: typical(nonZero(pct(f.protein)), "%"),
    diastatic_power: typical(num(f["diastatic-power"]), "Lintner"),
    max_in_batch: maxInBatch === undefined ? undefined : { max: maxInBatch, unit: "%" },
    recommend_mash: typeof f["recommend-mash"] === "boolean" ? f["recommend-mash"] : undefined,
    sources: source("fermentables"),
    verified: false,
  }));
}

// --- Hops -> data/hops/varieties ----------------------------------------------------------
const hops = loadUpstream("hops");
const varietySlugs = new Set(hops.map((h) => slugify(String(h.name))));
const HOP_TYPES: Record<string, string> = { Bittering: "bittering", Aroma: "aroma", Both: "aroma/bittering" };
function resolveVariety(name: string): string | undefined {
  const slug = slugify(name);
  if (varietySlugs.has(slug)) return slug;
  if (varietySlugs.has(`${slug}-us`)) return `${slug}-us`;
  return undefined;
}
/** Lowercase names and aliases of existing varieties -> slug, so renamed varieties are not recreated. */
const knownHopNames = new Map<string, string>();
const hopDir = path.join(DATA_DIR, "hops", "varieties");
for (const f of fs.existsSync(hopDir) ? fs.readdirSync(hopDir).filter((x) => x.endsWith(".yaml")) : []) {
  const data = parse(fs.readFileSync(path.join(hopDir, f), "utf8")) as { name?: string; aliases?: string[] };
  for (const n of [data?.name, ...(data?.aliases ?? [])]) if (n) knownHopNames.set(n.toLowerCase(), f.slice(0, -".yaml".length));
}
for (const h of hops) {
  const name = String(h.name);
  const self = slugify(name);
  const knownAs = knownHopNames.get(name.toLowerCase());
  if (knownAs && knownAs !== self) {
    notes.push(`Skipped hop ${name}: covered by data/hops/varieties/${knownAs}.yaml`);
    continue;
  }
  const subs: string[] = [];
  const unresolved: string[] = [];
  for (const raw of String(h.substitutes ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
    const slug = resolveVariety(raw);
    if (slug && slug !== self) {
      if (!subs.includes(slug)) subs.push(slug);
    } else if (!slug) unresolved.push(raw);
  }
  const oils = clean({
    myrcene: typical(pct(h.myrcene), "%"),
    humulene: typical(pct(h.humulene), "%"),
    caryophyllene: typical(pct(h.caryophyllene), "%"),
  });
  plan("hops", "varieties", name, clean({
    name,
    type: HOP_TYPES[String(h.type)],
    alpha_acid: { typical: pct(h.alpha) ?? 0, unit: "%" },
    beta_acid: typical(pct(h.beta), "%"),
    cohumulone: typical(pct(h.cohumulone), "%"),
    oils: Object.keys(oils).length ? oils : undefined,
    substitutes: subs.length ? subs : undefined,
    notes: unresolved.length ? `Upstream also lists these substitutes, which are not in this dataset yet: ${unresolved.join(", ")}.` : undefined,
    sources: source("hops"),
    verified: false,
  }));
}

// --- Yeasts -> data/cultures/<producer> ---------------------------------------------------
const LABS: Record<string, string> = {
  Wyeast: "wyeast",
  "White Labs": "white-labs",
  Brewtek: "brewtek",
  "DCL/Fermentis": "fermentis",
  Lallemand: "lallemand",
};
/** Wyeast marks Private Collection strains with "-PC"; upstream does not. */
const productKey = (id: string) => id.toLowerCase().replace(/-pc$/, "");
/**
 * product_id (normalised with productKey) and lowercase name/aliases -> file slug, for files already
 * in data/cultures/<group>. Names and aliases catch products whose id changed since the import.
 */
function existingProductIds(group: string): Map<string, string> {
  const dir = path.join(DATA_DIR, "cultures", group);
  const ids = new Map<string, string>();
  if (!fs.existsSync(dir)) return ids;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".yaml"))) {
    const data = parse(fs.readFileSync(path.join(dir, f), "utf8")) as { product_id?: string; name?: string; aliases?: string[] };
    const slug = f.slice(0, -".yaml".length);
    if (data?.product_id) ids.set(productKey(data.product_id), slug);
    for (const n of [data?.name, ...(data?.aliases ?? [])]) if (n) ids.set(`name:${n.toLowerCase()}`, slug);
  }
  return ids;
}
const yeasts = loadUpstream("yeasts");
// Upstream occasionally gives two products the same id. It is then ambiguous, so none of them keeps it.
const idCount = new Map<string, number>();
const idKey = (y: Upstream) => `${String(y.laboratory)}|${String(y["product-id"] ?? "").toLowerCase()}`;
for (const y of yeasts) if (y["product-id"]) idCount.set(idKey(y), (idCount.get(idKey(y)) ?? 0) + 1);
const existingIdsByLab = new Map<string, Map<string, string>>();
for (const y of yeasts) {
  const lab = LABS[String(y.laboratory)];
  if (!lab) throw new Error(`Unknown laboratory ${String(y.laboratory)}`);
  if (!existingIdsByLab.has(lab)) existingIdsByLab.set(lab, existingProductIds(lab));
  let productId = typeof y["product-id"] === "string" ? y["product-id"] : undefined;
  let note: string | undefined;
  if (productId && (idCount.get(idKey(y)) ?? 0) > 1) {
    note = `Upstream gives product id "${productId}" to more than one ${lab} product. Left out until checked against the producer.`;
    notes.push(`Duplicate upstream product id ${lab} ${productId} on "${String(y.name)}": product_id left out`);
    productId = undefined;
  }
  // A different file (e.g. a hand-checked entry) already covers this product.
  const known = existingIdsByLab.get(lab)!;
  const existingSlug = (productId ? known.get(productKey(productId)) : undefined) ?? known.get(`name:${String(y.name).toLowerCase()}`);
  if (existingSlug && existingSlug !== slugify(String(y.name))) {
    notes.push(`Skipped ${lab} ${productId}: covered by data/cultures/${lab}/${existingSlug}.yaml`);
    continue;
  }
  const minT = num(y["min-temperature"]);
  const maxT = num(y["max-temperature"]);
  plan("cultures", lab, String(y.name), clean({
    name: y.name,
    product_id: productId,
    type: String(y.type).toLowerCase(),
    form: String(y.form).toLowerCase(),
    temperature: minT !== undefined && maxT !== undefined ? { min: Math.round(minT * 10) / 10, max: Math.round(maxT * 10) / 10, unit: "C" } : undefined,
    flocculation: typeof y.flocculation === "string" ? y.flocculation.toLowerCase() : undefined,
    notes: note,
    sources: source("yeasts"),
    verified: false,
  }));
}

// --- Styles -> data/styles/bjcp-2015 ------------------------------------------------------
const FERMENTATION: Record<string, string> = { Ale: "ale", Lager: "lager", Mixed: "mixed" };
const range = (min: unknown, max: unknown, unit: string, scale = 1) => {
  const lo = num(min);
  const hi = num(max);
  if (lo === undefined && hi === undefined) return undefined;
  const r = (v: number | undefined) => (v === undefined ? undefined : Math.round(v * scale * 10000) / 10000);
  return clean({ min: r(lo), max: r(hi), unit });
};
for (const s of loadUpstream("styles")) {
  if (s["style-guide"] !== "BJCP 2015") throw new Error(`Unexpected style guide ${String(s["style-guide"])}`);
  const categoryNumber = Number.parseInt(String(s["category-number"]), 10);
  const letter = String(s["style-letter"]);
  const code = `${categoryNumber}${letter}`;
  const fileName = `${String(categoryNumber).padStart(2, "0")}${letter} ${String(s.name)}`;
  planned.push({
    file: path.join(DATA_DIR, "styles", "bjcp-2015", `${slugify(fileName)}.yaml`),
    data: clean({
      name: s.name,
      code,
      category: s.category,
      category_number: categoryNumber,
      style_letter: letter,
      type: "beer",
      fermentation: FERMENTATION[String(s.type)],
      original_gravity: range(s["og-min"], s["og-max"], "sg"),
      final_gravity: range(s["fg-min"], s["fg-max"], "sg"),
      bitterness: range(s["ibu-min"], s["ibu-max"], "IBUs"),
      color: range(s["color-min"], s["color-max"], "SRM"),
      abv: range(s["abv-min"], s["abv-max"], "%", 100),
      sources: source("styles"),
      verified: false,
    }),
  });
}

// --- Write ---------------------------------------------------------------------------------
let written = 0;
let skipped = 0;
for (const p of planned) {
  if (fs.existsSync(p.file)) {
    skipped++;
    continue;
  }
  if (!dryRun) writeYamlFile(p.file, p.data);
  written++;
}
for (const n of notes) console.log(`- ${n}`);
console.log(`${dryRun ? "[dry run] would write" : "Wrote"} ${written} files, skipped ${skipped} existing files (target: ${rel(DATA_DIR)}).`);
