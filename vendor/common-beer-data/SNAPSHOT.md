# common-beer-data snapshot

This is an archived copy of the JSON exports of
[Wall-Brew-Co/common-beer-data](https://github.com/Wall-Brew-Co/common-beer-data).
It is kept so the source of imported entries survives if the upstream repository goes offline.

| | |
|---|---|
| Upstream commit | `f769eaca36a3b5d07bdb9172953dcb2638ab947d` (2026-11-04) |
| Files | `exports/json/{fermentables,hops,yeasts,styles}.json` |
| License | MIT, Copyright (c) 2022-2026 Wall Brew Co. See [LICENSE](LICENSE) |
| Snapshot taken | 2026-11-26 |

## Changes made to the snapshot

Free-text fields were removed: `notes`, `profile`, `ingredients`, `examples` and `best-for`.
Some of that text came from manufacturers' marketing copy or from the BJCP style guidelines,
which this project does not redistribute (see [docs/SOURCING.md](../../docs/SOURCING.md)).
Every numeric and categorical field is unchanged.
The full original is in the upstream repository at the commit above, and is also archived by
[Software Heritage](https://archive.softwareheritage.org/).

## Known quirks of the upstream data

- Yeast `attenuation` is `0.765` for every entry (a placeholder). The importer ignores it.
- Style `carb-min`/`carb-max` is `1.5`–`3.0` for every entry (a placeholder). The importer ignores it.
- Fermentable `color` follows BeerXML: degrees Lovibond for grains and adjuncts, SRM for extracts and sugars.
- Fractions are used for percentages (`0.04` = 4 %).

The importer is [tools/import-common-beer-data.ts](../../tools/import-common-beer-data.ts).
