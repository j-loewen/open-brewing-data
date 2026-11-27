# open-brewing-data

Open, free brewing data: malts and other fermentables, hops, yeasts, water profiles and beer styles.

What sets it apart from other datasets: it includes **products from specific producers**,
such as *Weyermann CARAMUNICH Type 3* or *Fermentis SafAle US-05*, and not just generic
"Caramunich" or "American ale yeast". **Every entry lists its sources.** Each product links
to a generic entry, so apps can suggest substitutes.

| Type | Folder | Entries (v1.0.0) | Verified |
|---|---|---|---|
| Fermentables | `data/fermentables/<generic\|producer>/` | 559 | 458 |
| Hops | `data/hops/<varieties\|producer>/` | 180 | 169 |
| Yeasts & bacteria | `data/cultures/<producer>/` | 561 | 519 |
| Misc. ingredients | `data/miscs/<generic\|producer>/` | 14 | 14 |
| Water profiles | `data/waters/<collection>/` | 8 | 8 |
| Styles | `data/styles/<style-guide>/` | 115 | 3 |
| Producers | `data/producers/` | 23 | – |

*Verified* entries were checked against a primary source (a producer's spec sheet or product page,
a breeder, or the style guide itself). The rest were imported from
[common-beer-data](https://github.com/Wall-Brew-Co/common-beer-data) and are marked
`verified: false` until someone checks them. This includes all BJCP 2015 styles.
Contributions are very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Using the data

Each release includes:

| Format | Where | Good for |
|---|---|---|
| JSON | `dist/json/<type>.json`, `all.json` | any language |
| npm package | `npm install open-brewing-data` | JavaScript / TypeScript, with types |
| BeerJSON 3.0 | `dist/beerjson/<type>.json` | brewing software that reads [BeerJSON](https://beerjson.github.io/beerjson/) |
| CSV | `dist/csv/<type>.csv`, `sources.csv` | spreadsheets, pandas, R |
| SQLite | `dist/open-brewing-data.sqlite` | apps that ship an offline database, SQL queries |

Download them from the GitHub release, or build them yourself (`npm ci && npm run build`).

```js
import { fermentables } from "open-brewing-data";

// Every product that can replace a generic Munich malt
fermentables.filter((f) => f.generic_id === "fermentables/generic/munich-malt");
```

```sql
-- Caramel malts between 100 and 200 EBC
SELECT id, name, color_ebc_min, color_ebc_max FROM fermentables
WHERE grain_group = 'caramel' AND color_ebc_max >= 100 AND color_ebc_min <= 200;
```

### Record format

```jsonc
{
  "id": "fermentables/weyermann/caramunich-type-3",   // stable, never reused
  "slug": "caramunich-type-3",
  "group": "weyermann",
  "name": "CARAMUNICH Type 3",
  "producer": "weyermann",                           // null for generic entries
  "producer_id": "producers/weyermann",
  "generic_id": "fermentables/generic/caramunich-malt",
  "type": "grain",
  "color": { "min": 140, "max": 160, "unit": "EBC" }, // unit as published by the source
  "color_ebc": { "min": 140, "max": 160, "unit": "EBC" },
  "sources": [{ "url": "https://…", "title": "…", "retrieved": "2026-11-26" }],
  "verified": true
}
```

Measured values are always `{ min?, max?, typical?, unit }`, because spec sheets usually give
limits rather than a single value. Field reference: [docs/DATA_MODEL.md](docs/DATA_MODEL.md).

## Editing the data

The YAML files in `data/` are the source of truth. There is one file per product, and the
folder is the producer:

```
data/fermentables/weyermann/caramunich-type-3.yaml
```

```sh
npm ci
npm run new -- fermentable weyermann "CARAMUNICH Type 2"   # creates a template
npm run validate                                           # schema + reference checks
npm run check                                              # validate, build, typecheck, tests
```

## Licenses

- **Data** (`data/`, all build outputs): [Open Database License 1.0](LICENSE-DATA) (ODbL).
  Individual values are under the [Database Contents License 1.0](https://opendatacommons.org/licenses/dbcl/1-0/).
  You may use the data in commercial and closed-source software. Show the attribution
  *"Contains data from open-brewing-data, available under the ODbL"*. If you publish a
  modified version of the database, publish it under the ODbL as well.
- **Code** (`tools/`, `tests/`, `schemas/`): [GNU AGPL 3.0](LICENSE).
- Third-party material and its licenses: [NOTICE.md](NOTICE.md).

Product and company names (e.g. CARAMUNICH®, SafAle™) are trademarks of their owners and are
used only to identify products. This project is not affiliated with or endorsed by any producer.
Values are typical or specification values from the cited sources. Actual lots vary.
