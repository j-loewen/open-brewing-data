/**
 * Smoke test of the built npm package (run after `npm run build`):
 * imports packages/js like a consumer would and checks counts and types.
 */
import * as pkg from "../packages/js/index.js";
import type { Fermentable } from "../packages/js/index.js";

const fail = (message: string): never => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

const lists = {
  producers: pkg.producers,
  "style-guides": pkg.styleGuides,
  fermentables: pkg.fermentables,
  hops: pkg.hops,
  cultures: pkg.cultures,
  miscs: pkg.miscs,
  waters: pkg.waters,
  styles: pkg.styles,
};
for (const [kind, list] of Object.entries(lists)) {
  if (!Array.isArray(list)) fail(`${kind} is not an array`);
  if (list.length !== pkg.meta.counts[kind]) fail(`${kind}: ${list.length} records, meta says ${pkg.meta.counts[kind]}`);
}

const caramunich: Fermentable | undefined = pkg.fermentables.find((f) => f.id === "fermentables/weyermann/caramunich-type-3");
if (!caramunich) fail("CARAMUNICH Type 3 missing");
if (caramunich!.color_ebc.unit !== "EBC") fail("color_ebc missing");

console.log(`✔ package ${pkg.meta.name} ${pkg.meta.version}: ${Object.values(pkg.meta.counts).reduce((a, b) => a + b, 0)} records`);
