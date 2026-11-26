import fs from "node:fs";
import path from "node:path";
import { Ajv2020, type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { loadDataset, type Dataset, type Entry, type Problem } from "./dataset.ts";
import { KINDS, REGISTRY, SLUG_PATTERN } from "./registry.ts";
import { isRange } from "./units.ts";
import { SCHEMA_DIR } from "./paths.ts";

// ajv-formats is published as CommonJS; depending on the loader the plugin is the default export or the module itself.
const addFormats = ((addFormatsModule as unknown as { default?: unknown }).default ?? addFormatsModule) as (ajv: Ajv2020) => Ajv2020;

export function createAjv(schemaDir = SCHEMA_DIR): Ajv2020 {
  // strictRequired is off because ranges use anyOf: [{ required: ["min"] }, ...] against properties declared one level up.
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false, allowUnionTypes: true });
  addFormats(ajv);
  for (const file of fs.readdirSync(schemaDir).filter((f) => f.endsWith(".schema.json"))) {
    ajv.addSchema(JSON.parse(fs.readFileSync(path.join(schemaDir, file), "utf8")));
  }
  return ajv;
}

function describeAjvError(err: ErrorObject): string {
  const where = err.instancePath ? err.instancePath.slice(1).replace(/\//g, ".") : "(root)";
  switch (err.keyword) {
    case "unevaluatedProperties":
    case "additionalProperties": {
      const prop = (err.params as { unevaluatedProperty?: string; additionalProperty?: string }).unevaluatedProperty ??
        (err.params as { additionalProperty?: string }).additionalProperty;
      return `${where}: unknown field "${prop}"`;
    }
    case "enum":
      return `${where}: must be one of ${(err.params as { allowedValues: unknown[] }).allowedValues.map((v) => JSON.stringify(v)).join(", ")}`;
    case "const":
      return `${where}: must be ${JSON.stringify((err.params as { allowedValue: unknown }).allowedValue)}`;
    case "required":
      return `${where}: missing required field "${(err.params as { missingProperty: string }).missingProperty}"`;
    default:
      return `${where}: ${err.message ?? err.keyword}`;
  }
}

function checkRanges(value: unknown, pathPrefix: string, out: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((v, i) => checkRanges(v, `${pathPrefix}[${i}]`, out));
    return;
  }
  if (typeof value !== "object" || value === null) return;
  if (isRange(value)) {
    const { min, max, typical } = value;
    if (min !== undefined && max !== undefined && min > max) out.push(`${pathPrefix}: min (${min}) is greater than max (${max})`);
    if (typical !== undefined && min !== undefined && typical < min) out.push(`${pathPrefix}: typical (${typical}) is below min (${min})`);
    if (typical !== undefined && max !== undefined && typical > max) out.push(`${pathPrefix}: typical (${typical}) is above max (${max})`);
    return;
  }
  for (const [k, v] of Object.entries(value)) checkRanges(v, pathPrefix ? `${pathPrefix}.${k}` : k, out);
}

function findTodos(value: unknown, where: string): string[] {
  if (typeof value === "string") return value.trim() === "TODO" ? [where || "(root)"] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => findTodos(v, `${where}.${i}`));
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([k, v]) => findTodos(v, where ? `${where}.${k}` : k));
  }
  return [];
}

export interface ValidationResult {
  dataset: Dataset;
  problems: Problem[];
}

export function validateDataset(dataDir: string, schemaDir = SCHEMA_DIR): ValidationResult {
  const dataset = loadDataset(dataDir);
  const problems: Problem[] = [...dataset.problems];
  const report = (entry: Entry, message: string) => problems.push({ file: entry.file, message });

  const ajv = createAjv(schemaDir);
  const validators = new Map<string, ValidateFunction>();
  for (const kind of KINDS) {
    const fn = ajv.getSchema(REGISTRY[kind].schema);
    if (!fn) throw new Error(`Schema ${REGISTRY[kind].schema} not found in ${schemaDir}`);
    validators.set(kind, fn);
  }

  const producerSlugs = new Set(dataset.byKind.producers.map((e) => e.slug));
  const styleGuideSlugs = new Set(dataset.byKind["style-guides"].map((e) => e.slug));

  for (const entry of dataset.entries) {
    const cfg = REGISTRY[entry.kind];
    const data = entry.data;

    // 1. File and folder names
    if (!SLUG_PATTERN.test(entry.slug)) {
      report(entry, `File name "${entry.slug}.yaml" is not a valid slug (lowercase letters, digits and single hyphens)`);
    }
    if (entry.group !== null && !SLUG_PATTERN.test(entry.group)) {
      report(entry, `Folder name "${entry.group}" is not a valid slug`);
    }

    // 2. Schema
    const validate = validators.get(entry.kind)!;
    if (!validate(data)) {
      for (const err of validate.errors ?? []) {
        // Errors of the "anyOf" helper inside ranges are reported through their branches; keep the message short.
        if (err.keyword === "anyOf") continue;
        report(entry, describeAjvError(err));
      }
    }

    // 3. Group meaning
    const isGeneric = cfg.genericGroup !== undefined && entry.group === cfg.genericGroup;
    if ((cfg.grouping === "producer" || cfg.grouping === "producer-or-generic") && !isGeneric && entry.group !== null) {
      if (!producerSlugs.has(entry.group)) {
        const allowed = cfg.genericGroup ? ` or "${cfg.genericGroup}"` : "";
        report(entry, `Folder "${entry.group}" is not a known producer. Add data/producers/${entry.group}.yaml${allowed ? `, or use the folder${allowed}` : ""}`);
      }
    }
    if (cfg.grouping === "style-guide" && entry.group !== null && !styleGuideSlugs.has(entry.group)) {
      report(entry, `Folder "${entry.group}" is not a known style guide. Add data/style-guides/${entry.group}.yaml`);
    }

    // 4. Links to generic entries
    if (cfg.genericField) {
      const link = data[cfg.genericField];
      if (link !== undefined) {
        if (isGeneric) {
          report(entry, `"${cfg.genericField}" is only allowed on producer products, not in ${entry.kind}/${cfg.genericGroup}/`);
        } else if (typeof link === "string" && !dataset.byId.has(`${entry.kind}/${cfg.genericGroup}/${link}`)) {
          report(entry, `"${cfg.genericField}: ${link}" does not exist. Expected data/${entry.kind}/${cfg.genericGroup}/${link}.yaml`);
        }
      }
    }

    // 5. Other references
    if (entry.kind === "hops" && Array.isArray(data.substitutes)) {
      for (const sub of data.substitutes) {
        if (typeof sub === "string" && !dataset.byId.has(`hops/varieties/${sub}`)) {
          report(entry, `substitute "${sub}" does not exist. Expected data/hops/varieties/${sub}.yaml`);
        }
        if (sub === entry.slug && entry.group === "varieties") report(entry, "A variety cannot be its own substitute");
      }
    }
    if (entry.kind === "producers" && typeof data.parent === "string" && !producerSlugs.has(data.parent)) {
      report(entry, `parent "${data.parent}" is not a known producer`);
    }
    if (typeof data.replaced_by === "string") {
      if (!dataset.byId.has(data.replaced_by)) report(entry, `replaced_by "${data.replaced_by}" is not a known id`);
      else if (!data.replaced_by.startsWith(`${entry.kind}/`)) report(entry, `replaced_by must point to another ${cfg.singular}`);
    }

    // 6. Range sanity and leftover template placeholders
    const rangeErrors: string[] = [];
    checkRanges(data, "", rangeErrors);
    for (const msg of rangeErrors) report(entry, msg);
    for (const where of findTodos(data, "")) report(entry, `${where}: replace the TODO placeholder`);
  }

  // 7. Duplicates
  const seenProductIds = new Map<string, Entry>();
  const seenNames = new Map<string, Entry>();
  for (const entry of dataset.entries) {
    const groupKey = `${entry.kind}/${entry.group ?? ""}`;
    const name = typeof entry.data.name === "string" ? entry.data.name.trim().toLowerCase() : null;
    if (name) {
      const key = `${groupKey}|${name}`;
      const other = seenNames.get(key);
      if (other) report(entry, `Duplicate name "${entry.data.name}" (also in ${other.file})`);
      else seenNames.set(key, entry);
    }
    const productId = entry.data.product_id;
    if (typeof productId === "string") {
      const key = `${groupKey}|${productId.trim().toLowerCase()}`;
      const other = seenProductIds.get(key);
      if (other) report(entry, `Duplicate product_id "${productId}" (also in ${other.file})`);
      else seenProductIds.set(key, entry);
    }
  }

  problems.sort((a, b) => a.file.localeCompare(b.file));
  return { dataset, problems };
}
