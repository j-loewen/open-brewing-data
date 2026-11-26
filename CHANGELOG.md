# Changelog

All notable changes to the data model and tooling. The project follows [Semantic Versioning](https://semver.org/):
new entries → minor, corrections → patch, renamed/removed fields or changed id rules → major.

## [Unreleased]

## [0.2.0] - 2026-11-26

### Added

- 57 Weyermann products from their current spec sheets (crop 2026): 48 malts, 8 liquid malt
  extracts and LME SINAMAR in `fermentables/weyermann/`, and Sour Wort in `miscs/weyermann/`.
  Barke Pilsner Malt is missing because its product page links the spec sheet of the regular
  Pilsner Malt.
- Thomas Fawcett & Sons (`producers/thomas-fawcett`) and their 42 brewing malts from the product
  pages in `fermentables/thomas-fawcett/`: the 38 malts of the brewing range plus the
  ASBC-specified Crystal I (45), Crystal II (65), Dark Crystal I (85) and Dark Crystal II (120).
  Values come from the EBC tab of each page; the IOB and ASBC figures are kept in `notes`.
  The two distilling-only malts are not included.
- 43 BESTMALZ malts from their crop-2025 product specifications in `fermentables/bestmalz/`,
  each checked against its product page. Names leave out the "BEST" brand prefix, as stores
  list them; the full name (e.g. "BEST Pilsen Malt") is an alias. Roasted Barley has no extract
  value on its sheet, so it is left out of BeerJSON. The BESTMALZ producer entry now has its
  legal name (Palatia Malz GmbH).
- Briess (`producers/briess`) and 48 Briess malts and roasted barleys from their Product
  Information Sheets in `fermentables/briess/`, checked against the product cards on the
  category pages. Briess publishes typical analyses, so values are `typical` (colour in SRM,
  diastatic power in Lintner); `max_in_batch` is the highest suggested usage rate. Extracts,
  flakes, flours and distilling malts are not included. The eight roasted products without an
  extract value are left out of BeerJSON.
- Castle Malting (`producers/castle-malting`, La Malterie du Château SA) and 85 Château malts
  from their specifications (crop 2025; three sheets are crop 2023/2024) in
  `fermentables/castle-malting/`, each checked against the spec table on its product page:
  51 conventional malts and 34 organic "Nature" malts. Bairds malts, distilling and whisky
  malts and flakes are not included. Château Acid, Acid Nature and the two buckwheat malts have
  no extract value and are left out of BeerJSON.
- Great Western Malting (`producers/great-western-malting`) and 19 malts from their sell sheets
  (typical analysis) in `fermentables/great-western-malting/`, checked against the product
  pages. Colour in SRM; DP is in `notes` because the sheets give no unit. Distilling malts and
  unmalted wheat are not included. Chit Malt (no readable sheet) and Dextra Pils have no
  extract value and are left out of BeerJSON.
- Canada Malting (`producers/canada-malting`, Canada Malting Co. Limited) and 17 malts from their
  technical data sheets (typical analysis, issued 16 April 2024) in `fermentables/canada-malting/`,
  checked against the product pages. Bourbon (distilling) and Food Grade malts and the flaked
  adjuncts are not included; Pink Boots Malt is already listed under Great Western Malting.
- Gambrinus Malting (`producers/gambrinus-malting`) and its 18 malts in
  `fermentables/gambrinus-malting/`, from the product pages and checked against the info sheets;
  where a sheet differs, the difference is noted. Names leave out the producer name
  ("Pilsner Malt"); the full name ("Gambrinus Pilsner Malt") is an alias.
- Simpsons Malt (`producers/simpsons-malt`, Simpsons Malt Limited) and 35 brewing malts from the
  product pages in `fermentables/simpsons-malt/`. Values come from the EBC table of each page;
  the ASBC and IOB figures are kept in `notes`. Distilling/peated malts and unmalted adjuncts are
  not included.
- Dingemans (`producers/dingemans`) and its 36 malts, including 8 organic ones, in
  `fermentables/dingemans/`, from the product specifications (valid from 2021-06-01, three from
  2025) with °L and grain-bill share from the product pages. Pilsen MD, Cara MD Pilsen and
  Cara 50 MD use the product page only (their specification links point to other documents).
  Names leave out the "MD" mark ("Cara 120"); the full name ("Cara 120 MD") is an alias.
- Malteurop (`producers/malteurop`, MALTEUROP SA) and 12 brewing malts from the product pages in
  `fermentables/malteurop/`. The pages give no extract, so these entries are left out of BeerJSON.
  Lager, Craft, Black malt and Crystal are not included (no usable colour specification), nor are
  the distilling malts, Tea and TCM Processing Malt.
- Malting Company of Ireland (`producers/malting-company-of-ireland`) and its four brewing malts
  (Origin Gold, Irish Ale, Irish Lager and Irish Stout Malt) from the data sheets, checked against
  the product pages. Irish Distilling Malt is not included.
- Crisp Malt (`producers/crisp-malt`) and 31 brewing malts from the product pages (typical
  analysis) in `fermentables/crisp-malt/`. Values come from the EBC column; the IoB and ASBC
  figures are kept in `notes`. Non-malted cereals, distilling malts and Scottish Peated Malt are
  not included.
- Rahr Malting Co. (`producers/rahr-malting`) and 12 brewing malts from the product pages in
  `fermentables/rahr-malting/` (info sheets cited where their text could be checked). Names leave
  out "Rahr" ("Premium Pilsner"); the full name is an alias. Distilling malts (GN Zero, High DP)
  and unmalted wheat are not included.
- 13 generic miscellaneous ingredients in `miscs/generic/`: brewing salts (gypsum, calcium and
  magnesium chloride, Epsom salt, sodium chloride, baking soda, chalk), lactic and phosphoric acid,
  Campden tablets, Irish moss, gelatin and yeast nutrient. Chemical formulas from PubChem; uses
  and doses from John Palmer's How to Brew.
- `enzyme_activity` accepts `very high`.
- Aliases with Roman numerals for all "… Type N" products (e.g. `CARAFA III`); the rule is in CONTRIBUTING.md.

### Changed

- Weyermann Munich Malt Type 2 and CARAMUNICH Type 3 were regenerated from the same spec sheets.
  `recommend_mash` was removed from Munich Malt Type 2 because the sheet does not state it.
- BeerJSON export: fermentables without any yield value are left out (BeerJSON requires one)
  and listed by the build.

- Cascade (`hops/varieties/cascade`) is now verified against the BarthHaas variety page:
  alpha and beta acids, total oil and six oil components as ranges. The imported usage type,
  co-humulone and substitutes were removed because the source does not give them.

## [0.1.1] - 2026-11-26

No data changes.

### Changed

- First release built and published by GitHub Actions: the npm package now carries a
  provenance attestation, and the GitHub release includes the JSON, CSV and BeerJSON
  archives and the SQLite database.

## [0.1.0] - 2026-11-26

Published to npm manually.

### Added

- Data model with JSON Schemas for producers, style guides, fermentables, hops, cultures,
  miscellaneous ingredients, water profiles and styles.
- Hand-checked entries: Weyermann Munich Malt Type 2 and CARAMUNICH Type 3,
  Fermentis SafAle US-05, BJCP 2021 1A / 5D / 21A, eight classic water profiles.
- Import of common-beer-data (101 fermentables, 54 hop varieties, 187 yeasts, 112 BJCP 2015 styles)
  as `verified: false`.
- Outputs: JSON, BeerJSON 3.0, CSV, SQLite, npm package with TypeScript types.
