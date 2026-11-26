/**
 * Creates a new data file from a template.
 *
 *   npm run new -- fermentable weyermann "CARAMUNICH Type 2"
 *   npm run new -- hop varieties "Hallertauer Mittelfrüh"
 *   npm run new -- culture lallemand "LalBrew Verdant IPA"
 *   npm run new -- water classic "Antwerp"
 *   npm run new -- style bjcp-2021 "Munich Helles"
 *   npm run new -- producer "Castle Malting"
 *
 * The template does not pass validation until the TODO values are filled in.
 */
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, rel } from "./lib/paths.ts";
import { KINDS, REGISTRY, slugify, type Kind } from "./lib/registry.ts";

const today = new Date().toISOString().slice(0, 10);

const SOURCES = `sources:
  - url: TODO                      # link to the spec sheet / data sheet / product page
    title: TODO
    # publisher: TODO
    # document_version: TODO       # revision, crop year or "valid after" date printed on the document
    retrieved: "${today}"
verified: false                    # set to true once every value was checked against the sources`;

const TEMPLATES: Record<Kind, (name: string) => string> = {
  producers: (name) => `name: ${name}
country: TODO                      # ISO code, e.g. DE
# website: https://
kinds: [maltster]                  # maltster | hop-grower | hop-merchant | hop-processor | yeast-lab | sugar | adjunct | brewing-aids | other
`,
  "style-guides": (name) => `name: ${name}
publisher: TODO
year: TODO
url: TODO
`,
  fermentables: (name) => `name: ${name}
# aliases: [Name Type II, Name II]   # spelling variants, e.g. Roman numerals for "Type 2"
# product_id: TODO
# generic: munich-malt             # slug in data/fermentables/generic (products only)
type: grain                        # grain | sugar | extract | dry extract | fruit | juice | honey | other
# grain_group: base                # base | caramel | flaked | roasted | specialty | smoked | adjunct
# raw_material: barley
# country: DE
# description: Short neutral description in your own words.
color: { min: TODO, max: TODO, unit: EBC }   # EBC | SRM | Lovi - use the unit the source uses
# yield_fine_grind: { min: 0, unit: "%" }
# moisture: { max: 0, unit: "%" }
# protein: { min: 0, max: 0, unit: "%" }
# kolbach_index: { min: 0, max: 0, unit: "%" }
# diastatic_power: { min: 0, unit: WK }      # WK | Lintner
# max_in_batch: { max: 0, unit: "%" }
# enzyme_activity: none            # none | low | medium | high | very high
${SOURCES}
`,
  hops: (name) => `name: ${name}
# aliases: [Name Type II, Name II]   # spelling variants, e.g. Roman numerals for "Type 2"
# variety: cascade                 # slug in data/hops/varieties (products only)
# country: US
# type: aroma                      # aroma | bittering | flavor | aroma/bittering | ...
# form: pellet                     # pellet | leaf | extract | ...
alpha_acid: { min: TODO, max: TODO, unit: "%" }
# beta_acid: { min: 0, max: 0, unit: "%" }
# cohumulone: { min: 0, max: 0, unit: "%" }
# total_oil: { min: 0, max: 0, unit: mL/100g }
# oils:
#   myrcene: { min: 0, max: 0, unit: "%" }
# substitutes: [cascade]
${SOURCES}
`,
  cultures: (name) => `name: ${name}
# aliases: [Name Type II, Name II]   # spelling variants, e.g. Roman numerals for "Type 2"
# product_id: TODO
type: ale                          # ale | lager | wheat | wine | brett | lacto | kveik | ...
form: dry                          # dry | liquid | slant | culture | dregs
# species: Saccharomyces cerevisiae
# attenuation: { min: 0, max: 0, unit: "%" }
# temperature: { min: 0, max: 0, unit: C }
# alcohol_tolerance: { max: 0, unit: "%" }
# flocculation: medium             # very low | low | medium low | medium | medium high | high | very high
# pof: false
# sta1: false
${SOURCES}
`,
  miscs: (name) => `name: ${name}
# aliases: [Name Type II, Name II]   # spelling variants, e.g. Roman numerals for "Type 2"
# product_id: TODO
type: water agent                  # spice | fining | water agent | herb | flavor | wood | other
# use_for: TODO
${SOURCES}
`,
  waters: (name) => `name: ${name}
# city: TODO
# country: TODO
unit: ppm                          # ppm | mg/l
calcium: TODO
magnesium: TODO
sodium: TODO
sulfate: TODO
chloride: TODO
bicarbonate: TODO
${SOURCES}
`,
  styles: (name) => `name: ${name}
code: TODO                         # e.g. 4A
category: TODO
# category_number: 4
# style_letter: A
type: beer
# fermentation: lager              # ale | lager | mixed | other
# original_gravity: { min: 0, max: 0, unit: sg }
# final_gravity: { min: 0, max: 0, unit: sg }
# bitterness: { min: 0, max: 0, unit: IBUs }
# color: { min: 0, max: 0, unit: SRM }
# abv: { min: 0, max: 0, unit: "%" }
${SOURCES}
`,
};

function usage(): never {
  const types = KINDS.map((k) => REGISTRY[k].singular).join(" | ");
  console.error(`Usage:\n  npm run new -- <type> <group> "<name>"\n  npm run new -- producer "<name>"\n\n<type>: ${types}`);
  process.exit(1);
}

const [typeArg, ...rest] = process.argv.slice(2);
const kind = KINDS.find((k) => REGISTRY[k].singular === typeArg || k === typeArg);
if (!kind) usage();
const cfg = REGISTRY[kind];
const grouped = cfg.grouping !== "none";
const group = grouped ? rest[0] : undefined;
const name = grouped ? rest[1] : rest[0];
if (!name || (grouped && !group)) usage();

const slug = slugify(name);
const file = path.join(DATA_DIR, kind, ...(group ? [slugify(group)] : []), `${slug}.yaml`);
if (fs.existsSync(file)) {
  console.error(`${rel(file)} already exists.`);
  process.exit(1);
}

if (group && (cfg.grouping === "producer" || cfg.grouping === "producer-or-generic") && group !== cfg.genericGroup) {
  if (!fs.existsSync(path.join(DATA_DIR, "producers", `${slugify(group)}.yaml`))) {
    console.warn(`Note: data/producers/${slugify(group)}.yaml does not exist yet. Create it with: npm run new -- producer "<name>"`);
  }
}

fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, TEMPLATES[kind](name));
console.log(`Created ${rel(file)}. Fill in the TODO values, then run: npm run validate`);
