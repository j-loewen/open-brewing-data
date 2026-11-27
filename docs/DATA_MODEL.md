# Data model

The JSON Schemas in [`schemas/`](../schemas) are the authoritative definition. This page explains
the concepts and lists the fields. Field names follow [BeerJSON](https://beerjson.github.io/beerjson/)
where an equivalent exists.

## Ids, groups and files

```
data/<type>/<group>/<slug>.yaml   →   id "<type>/<group>/<slug>"
data/producers/<slug>.yaml        →   id "producers/<slug>"
```

| Type | `<group>` means |
|---|---|
| `fermentables`, `miscs` | producer slug, or `generic` |
| `hops` | producer slug, or `varieties` |
| `cultures` | producer slug |
| `waters` | collection, e.g. `classic` |
| `styles` | style-guide slug, e.g. `bjcp-2021` |

Ids are stable. Files are never renamed or deleted after a release. Use `discontinued: true`
and `replaced_by: <id>` instead.

## Generic entries and products

A **generic** entry (`fermentables/generic/munich-malt`, `hops/varieties/cascade`) describes an
ingredient independent of a producer. A **product** (`fermentables/weyermann/munich-malt-type-2`)
links to it with `generic:` (hops: `variety:`). This lets apps find substitutes from other producers.

## Measurements

Every measured value has the same shape:

```yaml
color: { min: 140, max: 160, unit: EBC }   # range
moisture: { max: 4, unit: "%" }            # limit from a spec sheet
alpha_acid: { typical: 7, unit: "%" }      # single value
```

Values are stored in the unit the source uses. Allowed units:

| Kind | Units |
|---|---|
| color | `EBC`, `SRM`, `Lovi` |
| gravity | `sg`, `plato` |
| temperature | `C`, `F` |
| diastatic power | `WK`, `Lintner` |
| viscosity | `mPa-s` |
| time | `min`, `hr`, `day` |
| bitterness | `IBUs` |
| carbonation | `vols`, `g/l` |
| dosage | `g/hl`, `g/l` |
| hop oil | `mL/100g` |
| cell count | `cfu/g`, `cells/mL` |
| everything else | `%` |

## Fields on every entry

| Field | Required | Notes |
|---|---|---|
| `name` | yes | As the producer writes it, without ®/™ |
| `sources` | yes | List of `{ url, title, retrieved, document_version?, publisher?, note? }` |
| `verified` | yes | `true` only if every value was checked against `sources` |
| `aliases` | | Spelling variants people search for. Products named "… Type N" always get "… Type ⟨Roman⟩" and "… ⟨Roman⟩" (e.g. `CARAFA Type III`, `CARAFA III`) |
| `description` | | Own words, 1–2 sentences |
| `notes` | | How values were derived, caveats |
| `tags` | | Free-form keywords |
| `discontinued`, `replaced_by` | | Lifecycle |

## Fermentables

`product_id`, `generic`, `type` (required: grain, sugar, extract, dry extract, fruit, juice, honey, other),
`grain_group` (base, caramel, flaked, roasted, specialty, smoked, adjunct), `raw_material`, `country`,
`color` (required), `yield_fine_grind`, `yield_coarse_grind`, `fine_coarse_difference`, `potential`,
`moisture`, `protein`, `soluble_protein`, `kolbach_index`, `diastatic_power`, `friability`, `glassy`,
`viscosity`, `saccharification_time`, `wort_ph`, `max_in_batch`, `recommend_mash`,
`enzyme_activity` (none, low, medium, high, very high).

## Hops

`product_id`, `variety`, `country`, `type`, `form`, `crop_year`, `alpha_acid` (required), `beta_acid`,
`cohumulone` (% of alpha acids), `total_oil`, `oils` (`myrcene`, `humulene`, `caryophyllene`, `farnesene`,
`linalool`, `geraniol`, `b_pinene`, `limonene`, as % of total oil), `storage_loss`, `substitutes` (variety slugs).

## Cultures

`product_id`, `type` (required), `form` (required), `species`, `attenuation`, `temperature`,
`alcohol_tolerance`, `flocculation`, `sedimentation`, `esters`, `higher_alcohols`
(very low … very high), `pof`, `sta1`, `dosage`, `viable_cells`, `max_reuse`.

## Miscellaneous ingredients

`product_id`, `generic`, `type` (required: spice, fining, water agent, herb, flavor, wood, other),
`use_for`, `chemical_formula`, `dosage`.

## Water profiles

`unit` (required: ppm or mg/l, applies to all ions), `calcium`, `magnesium`, `sodium`, `sulfate`,
`chloride`, `bicarbonate` (all required), `carbonate`, `potassium`, `nitrate`, `iron`, `ph`,
`city`, `country`, `associated_styles`.

## Styles

`code` (required), `category` (required), `category_number`, `style_letter`, `type` (required: beer, cider, mead, …),
`fermentation` (ale, lager, mixed, other), `original_gravity`, `final_gravity`, `bitterness`, `color`, `abv`,
`carbonation`. Descriptions are not stored (see [SOURCING.md](SOURCING.md)).

For BJCP styles:

- `tags` are the guide's style attributes, unchanged (e.g. `top-fermented`, `pale-color`).
- `fermentation` is derived from those tags: `top-fermented` → `ale`, `bottom-fermented` → `lager`,
  `wild-fermented` or `wild-fermentation` → `mixed`. Styles tagged `any-fermentation` or without
  such a tag have none.
- Sub-styles (e.g. the 21B Specialty IPA variants, the 27A historical beers) are separate entries
  that share the `code`; their names follow the guide, e.g. `"Specialty IPA: Black IPA"`.
- Vital statistics that the guide says vary with the base style are left out.

## Producers and style guides

Producers: `name`, `country`, `kinds` (required), `legal_name`, `aliases`, `website`, `parent`, `notes`.
Style guides: `name`, `publisher`, `year`, `url` (required), `notes`.

## Computed fields in the published data

The build adds these fields. They are not written in YAML.

| Field | On | Meaning |
|---|---|---|
| `id`, `slug` | all | see above |
| `group` | grouped types | first folder level |
| `producer`, `producer_id` | fermentables, hops, cultures, miscs | `null` for generic entries |
| `generic_id`, `variety_id` | products | full id of the linked generic entry |
| `style_guide`, `style_guide_id` | styles | |
| `color_ebc` | fermentables, styles | `color` converted to EBC |

Conversions: SRM × 1.97 = EBC. Lovibond → SRM uses SRM = 1.3546 × °L − 0.76.

In CSV and SQLite, measurements become four columns (`color_min`, `color_max`, `color_typical`,
`color_unit`). Lists are joined with `; `. Sources go in a separate `sources` table or file,
keyed by `entity_id`.

## BeerJSON export

BeerJSON stores single values for most fields. The export uses `typical`, or the midpoint of
`min` and `max`, or the only limit given. `max_in_batch` and `alcohol_tolerance` use the upper
limit. Ranges are kept where BeerJSON has a range type (styles, culture temperature and attenuation).

BeerJSON requires a yield on every fermentable. Fermentables without any yield value
(e.g. a malt whose spec sheet gives no extract) are left out of the BeerJSON files; the build
lists them. They are still in all other formats.

For liquid malt extracts, `yield_fine_grind` holds the extract content of the product by
weight (e.g. "GG% / °Brix" on Weyermann sheets), which is what BeerXML and BeerJSON call the
yield of an extract.
