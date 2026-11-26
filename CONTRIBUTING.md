# Contributing

Thank you for helping. The most useful contributions are:

1. **New producer products** from a spec sheet or technical data sheet.
2. **Verifying imported entries** (`verified: false`) against a primary source.
3. Corrections, with a link to the source.

Not a developer? [Open an issue](../../issues/new/choose) with the product name and a link to
the spec sheet, and someone will add it.

## Adding a product in three steps

```sh
npm ci                                                       # once
npm run new -- fermentable weyermann "CARAMUNICH Type 2"     # 1. create the file from a template
#   2. fill in the values from the spec sheet and remove the TODOs
npm run validate                                             # 3. check it, then open a pull request
```

If the producer is new, create it first: `npm run new -- producer "Castle Malting"`.

Types for `npm run new`: `producer`, `style-guide`, `fermentable`, `hop`, `culture`, `misc`, `water`, `style`.

## Rules for data

Read [docs/SOURCING.md](docs/SOURCING.md) before adding data. In short:

- **Only facts.** Copy numbers (color, extract, moisture, alpha acid, attenuation, temperatures)
  and categories. **Never** copy descriptions, marketing text, images or PDFs. Write any
  `description` yourself, in one or two neutral sentences.
- **Always cite.** Every entry needs at least one `sources` item with `url`, `title` and the
  date you read it (`retrieved`). Add `document_version` when the document shows a revision,
  crop year or "valid after" date.
- **Type it in by hand.** Don't run scrapers against producer websites.
- **Keep the source's unit.** If the sheet says EBC, write EBC. The build converts.
- **Keep the source's limits.** A sheet that says "moisture max. 4 %" becomes
  `moisture: { max: 4, unit: "%" }`. Don't invent `typical` values.
- Set `verified: true` only if you checked **every** value in the file against the sources.

## Files and naming

- One file per item: `data/<type>/<group>/<slug>.yaml`.
- `<group>` is the producer slug (`weyermann`), or `generic` / `varieties` for
  producer-independent entries. For waters it is a collection, for styles the style guide.
- Slugs use lowercase letters, digits and hyphens: `caramunich-type-3`.
- **Never rename or delete a published file.** Its id is used by other software. If a product
  is discontinued or renamed, set `discontinued: true` and `replaced_by: <new id>`.
- Products link to their generic entry (`generic: caramunich-malt`, hops: `variety: cascade`).
- Add `aliases` for spelling variants people search for. Every product named "… Type N" gets the
  Roman-numeral forms, e.g. CARAMUNICH Type 2 → `[CARAMUNICH Type II, CARAMUNICH II]`.

## Development

```sh
npm run validate   # schema + references
npm run build      # dist/ and packages/js/data
npm run typecheck
npm test
npm run check      # everything, in the order CI runs it
```

Code style: TypeScript, ES modules, no build step (run with `tsx`). The data model is
defined by `schemas/*.schema.json`. If you change a schema, update
[docs/DATA_MODEL.md](docs/DATA_MODEL.md) and add a CHANGELOG entry.

## Licensing of contributions

By contributing data you agree that it is published under the ODbL 1.0 / DbCL 1.0.
By contributing code you agree that it is published under the AGPL 3.0.
