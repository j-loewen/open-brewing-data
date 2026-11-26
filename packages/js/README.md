# open-brewing-data

Open data for brewers: malts, hops, yeasts, water profiles and beer styles.
It includes products from specific producers (e.g. *Weyermann CARAMUNICH Type 3*,
*Fermentis SafAle US-05*), and every value comes with its source.

```sh
npm install open-brewing-data
```

```js
import { fermentables, cultures } from "open-brewing-data";

const caramunich = fermentables.find((f) => f.id === "fermentables/weyermann/caramunich-type-3");
console.log(caramunich.color);     // { min: 140, max: 160, unit: "EBC" }
console.log(caramunich.sources[0].url);

// All products that can replace a generic Munich malt
const munich = fermentables.filter((f) => f.generic_id === "fermentables/generic/munich-malt");
```

Each type is also available as a plain JSON file: `open-brewing-data/data/fermentables.json`.

Every record has:

- `id`: stable, e.g. `fermentables/weyermann/caramunich-type-3`
- `producer` / `producer_id`: `null` for generic entries
- measured values as `{ min?, max?, typical?, unit }`
- `sources`: where the values come from (URL, title, date read)
- `verified`: `true` when every value was checked against those sources

Fermentables and styles also have `color_ebc`, the colour converted to EBC.

## License

The data is licensed under the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
You may use it in commercial and closed-source products. In return you must:

- **Attribute.** Show "Contains data from open-brewing-data, available under the ODbL" somewhere users can see it.
- **Share alike.** If you publish a changed or extended version of the database itself, publish it under the ODbL too.

See `NOTICE.md` for third-party sources.
Product and company names are trademarks of their owners. This project is not affiliated with or endorsed by them.
