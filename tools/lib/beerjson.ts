/**
 * Maps published records to BeerJSON 3.0 (https://beerjson.github.io/beerjson/).
 * BeerJSON stores single values, so ranges are reduced with `representative()`
 * unless BeerJSON has a range type for the field.
 */
import type { Dataset } from "./dataset.ts";
import { outputRecords, type OutputRecord } from "./output.ts";
import { isRange, representative, type Range } from "./units.ts";

export const BEERJSON_VERSION = 3;

type Json = Record<string, unknown>;

function clean<T extends Json>(obj: T): T {
  for (const key of Object.keys(obj)) if (obj[key] === undefined) delete obj[key];
  return obj;
}

function value(r: unknown, unit?: string): Json | undefined {
  if (!isRange(r)) return undefined;
  return { unit: unit ?? r.unit, value: representative(r) };
}

/** Upper limit, e.g. for "max in batch" or alcohol tolerance. */
function upper(r: unknown): Json | undefined {
  if (!isRange(r)) return undefined;
  return { unit: r.unit, value: r.max ?? r.typical ?? r.min };
}

function rangeType(r: unknown): Json | undefined {
  if (!isRange(r) || r.min === undefined || r.max === undefined) return undefined;
  return { minimum: { unit: r.unit, value: r.min }, maximum: { unit: r.unit, value: r.max } };
}

function notes(rec: OutputRecord): string | undefined {
  const parts = [rec.description, rec.notes].filter((p): p is string => typeof p === "string" && p.length > 0);
  return parts.length ? parts.join("\n\n") : undefined;
}

export function toBeerJson(dataset: Dataset) {
  const producerNames = new Map(dataset.byKind.producers.map((p) => [p.slug, String(p.data.name)]));
  const guideNames = new Map(dataset.byKind["style-guides"].map((g) => [g.slug, String(g.data.name)]));
  const varietyNames = new Map(dataset.byKind.hops.filter((h) => h.group === "varieties").map((h) => [h.slug, String(h.data.name)]));
  const producer = (rec: OutputRecord) => (typeof rec.producer === "string" ? producerNames.get(rec.producer) : undefined);

  // BeerJSON requires at least one yield value; entries without any are left out of the export.
  const hasYield = (f: OutputRecord) =>
    [f.yield_fine_grind, f.yield_coarse_grind, f.fine_coarse_difference, f.potential].some(isRange);
  const allFermentables = outputRecords(dataset, "fermentables");
  const skipped = allFermentables.filter((f) => !hasYield(f)).map((f) => String(f.id));
  const fermentables = allFermentables.filter(hasYield).map((f) =>
    clean({
      name: f.name,
      type: f.type,
      origin: f.country,
      producer: producer(f),
      product_id: f.product_id,
      grain_group: f.grain_group,
      yield: clean({
        fine_grind: value(f.yield_fine_grind),
        coarse_grind: value(f.yield_coarse_grind),
        fine_coarse_difference: value(f.fine_coarse_difference),
        potential: value(f.potential),
      }),
      color: value(f.color),
      notes: notes(f),
      moisture: value(f.moisture),
      diastatic_power: value(f.diastatic_power),
      protein: value(f.protein),
      kolbach_index: value(f.kolbach_index),
      max_in_batch: upper(f.max_in_batch),
      recommend_mash: f.recommend_mash,
      glassy: value(f.glassy),
      friability: value(f.friability),
      di_ph: value(f.wort_ph),
      viscosity: value(f.viscosity),
    }),
  );

  const hop_varieties = outputRecords(dataset, "hops").map((h) => {
    const oils = (h.oils ?? {}) as Record<string, Range>;
    const oil_content = clean({
      total_oil_ml_per_100g: isRange(h.total_oil) ? representative(h.total_oil) : undefined,
      cohumulone: value(h.cohumulone),
      myrcene: value(oils.myrcene),
      humulene: value(oils.humulene),
      caryophyllene: value(oils.caryophyllene),
      farnesene: value(oils.farnesene),
      linalool: value(oils.linalool),
      geraniol: value(oils.geraniol),
      b_pinene: value(oils.b_pinene),
      limonene: value(oils.limonene),
    });
    const subs = Array.isArray(h.substitutes) ? (h.substitutes as string[]).map((s) => varietyNames.get(s) ?? s) : [];
    return clean({
      name: h.name,
      producer: producer(h),
      product_id: h.product_id,
      origin: h.country,
      year: typeof h.crop_year === "number" ? String(h.crop_year) : undefined,
      form: h.form,
      alpha_acid: value(h.alpha_acid),
      beta_acid: value(h.beta_acid),
      type: h.type,
      notes: notes(h),
      percent_lost: value(h.storage_loss),
      substitutes: subs.length ? subs.join(", ") : undefined,
      oil_content: Object.keys(oil_content).length ? oil_content : undefined,
    });
  });

  const cultures = outputRecords(dataset, "cultures").map((c) =>
    clean({
      name: c.name,
      type: c.type,
      form: c.form,
      producer: producer(c),
      product_id: c.product_id,
      temperature_range: rangeType(c.temperature),
      alcohol_tolerance: upper(c.alcohol_tolerance),
      flocculation: c.flocculation,
      attenuation_range: rangeType(c.attenuation),
      notes: notes(c),
      max_reuse: c.max_reuse,
      pof: c.pof,
    }),
  );

  const miscellaneous_ingredients = outputRecords(dataset, "miscs").map((m) =>
    clean({
      name: m.name,
      producer: producer(m),
      product_id: m.product_id,
      type: m.type,
      use_for: m.use_for,
      notes: notes(m),
    }),
  );

  const ION_FIELDS = ["calcium", "bicarbonate", "carbonate", "potassium", "iron", "nitrate", "sulfate", "chloride", "sodium", "magnesium"];
  const profiles = outputRecords(dataset, "waters").map((w) => {
    const out: Json = { name: w.name };
    for (const ion of ION_FIELDS) if (typeof w[ion] === "number") out[ion] = { unit: w.unit, value: w[ion] };
    if (typeof w.ph === "number") out.pH = w.ph;
    const n = notes(w);
    if (n) out.notes = n;
    return out;
  });

  const styles = outputRecords(dataset, "styles").map((s) =>
    clean({
      name: s.name,
      category: s.category,
      category_number: s.category_number,
      style_letter: s.style_letter,
      style_guide: guideNames.get(String(s.style_guide)) ?? s.style_guide,
      type: s.type,
      original_gravity: rangeType(s.original_gravity),
      final_gravity: rangeType(s.final_gravity),
      international_bitterness_units: rangeType(s.bitterness),
      color: rangeType(s.color),
      carbonation: rangeType(s.carbonation),
      alcohol_by_volume: rangeType(s.abv),
      notes: notes(s),
    }),
  );

  const collections = { fermentables, hop_varieties, cultures, miscellaneous_ingredients, profiles, styles };
  const wrap = <T extends Json>(content: T) => ({ beerjson: { version: BEERJSON_VERSION, ...content } });
  return {
    /** Ids of entries that could not be expressed in BeerJSON. */
    skipped,
    all: wrap(collections),
    perKind: {
      fermentables: wrap({ fermentables }),
      hops: wrap({ hop_varieties }),
      cultures: wrap({ cultures }),
      miscs: wrap({ miscellaneous_ingredients }),
      waters: wrap({ profiles }),
      styles: wrap({ styles }),
    },
  };
}
