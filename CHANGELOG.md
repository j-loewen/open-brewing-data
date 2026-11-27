# Changelog

All notable changes to the data model and tooling. The project follows [Semantic Versioning](https://semver.org/):
new entries → minor, corrections → patch, renamed/removed fields or changed id rules → major.

## [Unreleased]

## [1.2.0] - 2026-11-27

### Added

- Eight BJCP 2015 sub-styles from bjcp.org: the six 21B Specialty IPA variants (Belgian, Black,
  Brown, Red, Rye and White IPA) and 7C Pale and Amber Kellerbier, as separate entries sharing the
  code (as for BJCP 2021).

### Fixed

- All 112 BJCP 2015 styles were checked against bjcp.org, take their values and style attributes
  from there and are now verified. Previously they came from common-beer-data.
  - Categories 28–34 had Sahti's vital statistics (OG 1.076–1.120, 7–11 % ABV); BJCP gives none,
    as they vary with the base style. 21B Specialty IPA and 7C Kellerbier no longer carry the
    values of one variant; those are in the new sub-style entries.
  - The historical beers are `27A` with names like "Historical Beer: Sahti", as on bjcp.org. Their
    ids (`styles/bjcp-2015/27b-kentucky-common` to `27i-sahti`) are unchanged.
  - Saison stores the standard-strength version (5–7 % ABV), with the other versions in `notes`.
  - `fermentation` follows the BJCP style attributes as for BJCP 2021: Lambic, Gueuze and Fruit
    Lambic are `mixed`, Altbier and Weizenbock `ale`, California Common `lager`. Styles tagged
    `any-fermentation` and the specialty styles have none.
- CellarScience culture names no longer start with "CellarScience" (e.g. "PRIME").

## [1.1.0] - 2026-11-26

### Added

- The remaining 120 BJCP 2021 beer styles from bjcp.org in `styles/bjcp-2021/` (123 in total),
  with name, code, category, vital statistics and style attributes, all marked verified. Sub-styles
  (the 21B Specialty IPA variants and the 27A historical beers) are separate entries sharing the
  code. Saison stores the standard-strength, pale version, with the other versions in `notes`.
  Styles whose vital statistics vary with the base style have none. Carbonation follows the How to
  Brew families as for BJCP 2015 (see docs/SOURCING.md).
- NOTICE.md credits the BJCP 2021 Beer Style Guidelines.

## [1.0.0] - 2026-11-26

### Breaking

- `hops/varieties/spalt` is now `hops/varieties/spalter` (Hüll's name; "Spalt" is an alias).
- `hops/varieties/challenger` is now `hops/varieties/wye-challenger` (BarthHaas' name; "Challenger"
  is an alias). Northdown's substitute now points to it.
- Eight Fermentis culture ids changed to match Fermentis' product names. The old ids no longer
  exist.

  | Old id | New id |
  |---|---|
  | `cultures/fermentis/k-97-safale-german-ale` | `cultures/fermentis/safale-k-97` |
  | `cultures/fermentis/s-04-safale-english-ale` | `cultures/fermentis/safale-s-04` |
  | `cultures/fermentis/s-33-safbrew-ale` | `cultures/fermentis/safale-s-33` |
  | `cultures/fermentis/t-58-safbrew-specialty-ale` | `cultures/fermentis/safale-t-58` |
  | `cultures/fermentis/wb-06-safbrew-wheat` | `cultures/fermentis/safale-wb-06` |
  | `cultures/fermentis/s-189-saflager-german-lager` | `cultures/fermentis/saflager-s-189` |
  | `cultures/fermentis/s-23-saflager-west-european-lager` | `cultures/fermentis/saflager-s-23` |
  | `cultures/fermentis/w-34-70-saflager-lager` | `cultures/fermentis/saflager-w-34-70` |

- Five Lallemand and 17 Wyeast culture ids changed in the same way, to the producers' current
  product names.

  | Old id | New id |
  |---|---|
  | `cultures/lallemand/71b-1122-lalvin` | `cultures/lallemand/lalvin-71b` |
  | `cultures/lallemand/d-47-lalvin` | `cultures/lallemand/lalvin-icv-d47` |
  | `cultures/lallemand/ec-1118-lalvin` | `cultures/lallemand/lalvin-ec-1118` |
  | `cultures/lallemand/k1v-1116-lalvin` | `cultures/lallemand/lalvin-icv-k1-v1116` |
  | `cultures/lallemand/rc-212-lalvin` | `cultures/lallemand/lalvin-bourgovin-rc212` |
  | `cultures/wyeast/1010-american-wheat-ale` | `cultures/wyeast/1010-american-wheat` |
  | `cultures/wyeast/1028-london-ale-yeast` | `cultures/wyeast/1028-london-ale` |
  | `cultures/wyeast/1087-wyeast-ale-blend` | `cultures/wyeast/1087-wyeast-bohemian-ale-blend` |
  | `cultures/wyeast/1098-british-ale-yeast` | `cultures/wyeast/1098-british-ale` |
  | `cultures/wyeast/1214-belgian-ale-yeast` | `cultures/wyeast/1214-belgian-abbey-style-ale` |
  | `cultures/wyeast/1762-belgian-abbey-ii` | `cultures/wyeast/1762-belgian-abbey-style-ale-ii` |
  | `cultures/wyeast/2001-urquell-lager` | `cultures/wyeast/2001-pilsner-urquell-h-strain` |
  | `cultures/wyeast/2247-european-lager-ii` | `cultures/wyeast/2247-european-lager` |
  | `cultures/wyeast/2278-czech-pilsner-lager` | `cultures/wyeast/2278-czech-pils` |
  | `cultures/wyeast/2565-kolsch-yeast` | `cultures/wyeast/2565-kolsch` |
  | `cultures/wyeast/3056-bavarian-wheat-yeast` | `cultures/wyeast/3056-bavarian-wheat-blend` |
  | `cultures/wyeast/3763-roselare-belgian-blend` | `cultures/wyeast/3763-roeselare-ale-blend` |
  | `cultures/wyeast/3787-trappist-high-gravity` | `cultures/wyeast/3787-belgian-high-gravity` |
  | `cultures/wyeast/3942-belgian-wheat-yeast` | `cultures/wyeast/3942-belgian-wheat` |
  | `cultures/wyeast/5335-lactobacillus` | `cultures/wyeast/5335-lactobacillus-buchneri` |
  | `cultures/wyeast/5526-brettanomyces-lambucus` | `cultures/wyeast/5526-brettanomyces-lambicus` |
  | `cultures/wyeast/5733-pediococcus` | `cultures/wyeast/5733-pediococcus-damnosus` |

- 49 White Labs culture ids changed to White Labs' current names (most gain "-yeast").

  | Old id | New id |
  |---|---|
  | `cultures/white-labs/wlp001-california-ale` | `cultures/white-labs/wlp001-california-ale-yeast` |
  | `cultures/white-labs/wlp002-english-ale` | `cultures/white-labs/wlp002-english-ale-yeast` |
  | `cultures/white-labs/wlp003-german-ale-ii` | `cultures/white-labs/wlp003-german-ale-ii-yeast` |
  | `cultures/white-labs/wlp005-british-ale` | `cultures/white-labs/wlp005-british-ale-yeast` |
  | `cultures/white-labs/wlp006-bedford-british-ale` | `cultures/white-labs/wlp006-bedford-british-ale-yeast` |
  | `cultures/white-labs/wlp007-dry-english-ale` | `cultures/white-labs/wlp007-crisp-english-ale-yeast` |
  | `cultures/white-labs/wlp008-east-coast-ale` | `cultures/white-labs/wlp008-east-coast-ale-yeast` |
  | `cultures/white-labs/wlp011-european-ale` | `cultures/white-labs/wlp011-european-ale-yeast` |
  | `cultures/white-labs/wlp013-london-ale` | `cultures/white-labs/wlp013-london-ale-yeast` |
  | `cultures/white-labs/wlp023-burton-ale` | `cultures/white-labs/wlp023-burton-ale-yeast` |
  | `cultures/white-labs/wlp025-southwold-ale` | `cultures/white-labs/wlp025-southwold-ale-yeast` |
  | `cultures/white-labs/wlp026-premium-bitter-ale` | `cultures/white-labs/wlp026-premium-bitter-ale-yeast` |
  | `cultures/white-labs/wlp028-edinburgh-ale` | `cultures/white-labs/wlp028-edinburgh-scottish-ale-yeast` |
  | `cultures/white-labs/wlp029-german-ale-kolsch` | `cultures/white-labs/wlp029-kolsch-ale-yeast` |
  | `cultures/white-labs/wlp036-dusseldorf-alt-yeast` | `cultures/white-labs/wlp036-dusseldorf-alt-ale-yeast` |
  | `cultures/white-labs/wlp039-nottingham-ale-yeast` | `cultures/white-labs/wlp039-east-midlands-ale-yeast` |
  | `cultures/white-labs/wlp041-pacific-ale` | `cultures/white-labs/wlp041-pacific-ale-yeast` |
  | `cultures/white-labs/wlp051-california-ale-v` | `cultures/white-labs/wlp051-california-v-ale-yeast` |
  | `cultures/white-labs/wlp090-san-diego-super-yeast` | `cultures/white-labs/wlp090-san-diego-super-ale-yeast` |
  | `cultures/white-labs/wlp099-super-high-gravity-ale` | `cultures/white-labs/wlp099-super-high-gravity-ale-yeast` |
  | `cultures/white-labs/wlp300-hefeweizen-ale` | `cultures/white-labs/wlp300-hefeweizen-ale-yeast` |
  | `cultures/white-labs/wlp320-american-hefeweizen-ale` | `cultures/white-labs/wlp320-american-hefeweizen-ale-yeast` |
  | `cultures/white-labs/wlp351-bavarian-weizen-yeast` | `cultures/white-labs/wlp351-bavarian-weizen-ale-yeast` |
  | `cultures/white-labs/wlp380-hefeweizen-iv-ale` | `cultures/white-labs/wlp380-hefeweizen-iv-ale-yeast` |
  | `cultures/white-labs/wlp400-belgian-wit-ale` | `cultures/white-labs/wlp400-belgian-wit-ale-yeast` |
  | `cultures/white-labs/wlp410-belgian-wit-ii` | `cultures/white-labs/wlp410-belgian-wit-ii-ale-yeast` |
  | `cultures/white-labs/wlp500-trappist-ale` | `cultures/white-labs/wlp500-monastery-ale-yeast` |
  | `cultures/white-labs/wlp510-bastogne-belgian-ale` | `cultures/white-labs/wlp510-bastogne-belgian-ale-yeast` |
  | `cultures/white-labs/wlp530-abbey-ale` | `cultures/white-labs/wlp530-abbey-ale-yeast` |
  | `cultures/white-labs/wlp550-belgian-ale` | `cultures/white-labs/wlp550-belgian-ale-yeast` |
  | `cultures/white-labs/wlp565-belgian-saison-i-ale` | `cultures/white-labs/wlp565-belgian-saison-i-ale-yeast` |
  | `cultures/white-labs/wlp566-belgian-saison-ii-yeast` | `cultures/white-labs/wlp566-belgian-saison-ii-ale-yeast` |
  | `cultures/white-labs/wlp570-belgian-golden-ale` | `cultures/white-labs/wlp570-belgian-golden-ale-yeast` |
  | `cultures/white-labs/wlp675-malolactic-bacteria` | `cultures/white-labs/wlp675-malolactic-cultures` |
  | `cultures/white-labs/wlp677-lactobacillus-bacteria` | `cultures/white-labs/wlp677-lactobacillus-delbrueckii` |
  | `cultures/white-labs/wlp705-sake-yeast` | `cultures/white-labs/wlp705-sake-yeast-7` |
  | `cultures/white-labs/wlp720-sweet-mead-wine` | `cultures/white-labs/wlp720-sweet-mead-wine-yeast` |
  | `cultures/white-labs/wlp727-steinberg-geisenheim-wine` | `cultures/white-labs/wlp727-steinberg-geisenheim-wine-yeast` |
  | `cultures/white-labs/wlp800-pilsner-lager` | `cultures/white-labs/wlp800-pilsner-lager-yeast` |
  | `cultures/white-labs/wlp802-czech-budejovice-lager` | `cultures/white-labs/wlp802-czech-budejovice-lager-yeast` |
  | `cultures/white-labs/wlp810-san-francisco-lager` | `cultures/white-labs/wlp810-san-francisco-lager-yeast` |
  | `cultures/white-labs/wlp820-octoberfest-marzen-lager` | `cultures/white-labs/wlp820-oktoberfest-marzen-lager-yeast` |
  | `cultures/white-labs/wlp830-german-lager` | `cultures/white-labs/wlp830-german-lager-yeast` |
  | `cultures/white-labs/wlp833-german-bock-lager` | `cultures/white-labs/wlp833-german-bock-lager-yeast` |
  | `cultures/white-labs/wlp838-southern-german-lager` | `cultures/white-labs/wlp838-southern-german-lager-yeast` |
  | `cultures/white-labs/wlp860-munich-helles` | `cultures/white-labs/wlp860-munich-lager-yeast` |
  | `cultures/white-labs/wlp885-zurich-lager` | `cultures/white-labs/wlp885-zurich-lager-yeast` |
  | `cultures/white-labs/wlp920-old-bavarian-lager` | `cultures/white-labs/wlp920-old-bavarian-lager-yeast` |
  | `cultures/white-labs/wlp940-mexican-lager` | `cultures/white-labs/wlp940-mexican-lager-yeast` |

### Added

- Nine US hop varieties from BarthHaas' variety pages in `hops/varieties/`: Azacca, Bru-1, Ekuanot,
  Krush, Loral, Sabro, Talus, TerraFlux and Zeus. Values are BarthHaas' mid range over the last four
  crop years, as for Cascade.
- 20 New Zealand hop varieties from NZ Hops' variety sheets: Dr. Rudi, Green Bullet, Kohatu,
  Motueka, Moutere, Nectaron, Nelson Sauvin, Pacific Gem, Pacific Jade, Pacifica, Rakau, Riwaka,
  Southern Cross, Superdelic, Wai-iti, Waimea and Wakatu, plus NZ-grown Cascade (`cascade-nz`, sold
  as Taiheke), Chinook (`chinook-nz`) and Fuggle (`fuggle-nz`). Newer sheets also give cohumulone.
  Where a sheet contradicts itself or prints an unusual value (Nectaron's linalool mean, Dr. Rudi's
  linalool, Taiheke's farnesene), the value is stored as printed and explained in `notes`.
- 13 US hop varieties from Yakima Chief Hops' variety pages: Cashmere, Comet, Elani, HBC 472,
  HBC 630, HBC 638, Idaho 7, Idaho Gem, Jarrylo, TerraSurge, Triumph, Vista and US-grown Sorachi Ace
  (`sorachi-ace-us`). Yakima Chief also gives cohumulone and β-pinene. Its blends (Falconer's
  Flight, Zythos, Cryo Pop, Pink Boots, …) are not included. The pages were saved from a browser
  because the site blocks automated requests.
- 19 British hop varieties from the British Hop Association's variety pages: Archer, Beata, Epic,
  Ernest, Flyer, Godiva, Goldings, Harlequin, Jester, Keyworth's Early, Keyworth's Midseason,
  Minstrel, Mystic, Olicana, Phoenix, Pilot, Pioneer, Sussex and British-grown Cascade
  (`cascade-uk`). The pages give total oil in "%", stored as mL/100g; selinenes and "trace" values
  are kept in `notes`. British varieties already verified from BarthHaas or Hopsteiner keep those
  sources.
- 8 Australian hop varieties from Hop Products Australia's variety pages, which also give
  cohumulone: Eclipse, Ella, Enigma, Luna and Vic Secret (new), Galaxy and Topaz (previously
  unverified), and Australian-grown Cascade (`cascade-au`). Selinene is kept in `notes`.
- 34 non-US hop varieties from BarthHaas' variety pages, with the cultivation area as `country`:
  British (Admiral, Boadicea, Bramling Cross, Brewers Gold, Endeavour, First Gold, Fuggles, Pilgrim,
  Progress, Sovereign, WGV, Wye Target), Czech (Agnus, Premiant, Saaz Late, Saazer, Sladek, Vital),
  Slovenian (Aurora, Bobek, Extra Styrian Dana, Styrian Savinjski Golding), Polish (Lublin, Magnat,
  Marynka, Sybilla), French (Aramis, Triskel),
  German varieties not on Hüll's list (German-grown Comet as `comet-de`, Huell Classic, Monroe, Relax), Sorachi Ace (JP) and
  Tsingdao Flower (CN). German varieties that Hüll covers keep Hüll's values.
- 25 German-grown hop varieties from the variety pages of the Hop Research Center Hüll in
  `hops/varieties/`: the Hüll-bred varieties (Ariana, Aurum, Callista, Diamant, Hallertau Blanc,
  Hallertauer Magnum, Taurus and Tradition, Herkules, Huell Melon, Mandarina Bavaria, Opal, Perle,
  Polaris, Saphir, Smaragd, Spalter Select, Tango, Titan), the land varieties Deutscher Saazer,
  Hallertauer Mittelfrüh and Hersbrucker Spät, and German-grown Cascade, Northern Brewer and Nugget
  (`-de`, next to the existing entries for other origins). Hüll publishes single values, stored as
  `typical`. Beta acid is calculated from the published β/α ratio; the caryophyllene/humulene ratio,
  farnesene and linalool (mg/100g) are kept in `notes`. Brewers Gold is left out because its page
  has no chemical data.
- Lallemand: 20 brewing yeasts (LalBrew, Sourvisiae, WildBrew Philly Sour) and Lalvin QA23 from
  the "Quick facts" on the product pages in `cultures/lallemand/`.
- Wyeast: the 93 strains on wyeastlab.com, from each product page, in `cultures/wyeast/`. Private
  Collection strains keep the "-PC" suffix in `product_id` and are noted as seasonal. Wine pages
  list residual sugar, foam, volatile acid, SO2 and H2S ratings; these are not stored because the
  schema has no fields for them.
- White Labs: 190 WLP cultures from the yeast bank in `cultures/white-labs/` (yeast, Brett,
  bacteria and blends). The resold dry yeasts (WLD), sourdough starters and the kombucha and
  acetic acid cultures are not included. White Labs rates alcohol tolerance in bands such as
  "Medium (5-10%)"; the band is stored as a range and the rating is kept in `notes`.
- Mangrove Jack's (`producers/mangrove-jacks`): 19 beer, mead and cider yeasts and 9 wine yeasts.
- CellarScience (`producers/cellarscience`): 26 beer yeasts and 9 wine yeasts. Most temperatures
  are in °F, as on the pages. Doses given per US barrel or gallon are in `notes`.
- Omega Yeast (`producers/omega-yeast`): 104 cultures. Omega's "Diastatic" and "Phenolic" flags
  are stored as `sta1` and `pof` (not for Brett and bacteria). Engineered and haze-positive strains
  are noted.

- 34 Fermentis products from their product pages in `cultures/fermentis/`: 14 beer yeasts
  (SafAle BE-134, BE-256, BW-20, F-2, W-68; SafLager E-30, SH-45; SafBrew BR-8, DA-16, DW-17,
  HA-18, LA-01, LA-02, LD-20) and the 20 SafŒno wine products. SafŒno names keep the Œ; the
  "SafOeno" spelling is an alias. Dosages for restarting stuck fermentations and for prise de
  mousse are in `notes`.

### Changed

- The eight Fermentis beer yeasts imported from common-beer-data (K-97, S-04, S-33, T-58, WB-06,
  S-189, S-23, W-34/70) are now checked against the product pages and marked verified. They gain
  attenuation, species, alcohol tolerance, sedimentation, ester and higher-alcohol ratings, POF,
  dosage and viable cells. Their names follow Fermentis' spelling (e.g. "SafAle S-04"), with the
  old names kept as aliases. Their temperature ranges are now Fermentis' current recommendations
  (18–26 °C for ales, 12–18 °C for lagers). The upstream flocculation values are removed, because
  Fermentis gives sedimentation instead.
- The five Lalvin wine yeasts and 52 Wyeast strains imported from common-beer-data are now checked
  against the producers' product pages and marked verified. Their old names are kept as aliases
  (Lalvin) or replaced by the current Wyeast name. Six imported Wyeast strains that are no longer
  listed on wyeastlab.com (1272 GF All American Ale, 1338, 2178, 3112, 4335, 4733) are unchanged.
- The 80 White Labs strains imported from common-beer-data that are still listed are checked
  against the yeast bank and marked verified; their old names are kept as aliases where they
  differ. WLP038 and WLP862, no longer listed, are unchanged.
- 17 US hop varieties imported from common-beer-data now use BarthHaas' values and are marked
  verified: Amarillo, Centennial, Chelan, Chinook, Citra, Cluster, Columbus, Crystal, El Dorado,
  Galena, Glacier, Millennium, Mosaic, Mt. Hood, Nugget, Summit and Willamette. They gain total oil
  and more oil components. Usage type, cohumulone and substitutes from the upstream data are removed
  because BarthHaas does not publish them. The same applies to Celeia, East Kent Golding,
  Strisselspalt and Wye Challenger. Galaxy and Topaz use Hop Products Australia's values instead.
- Ahtanum, Bravo, CTZ, Liberty, Palisade, Simcoe, Warrior and Magnum US, imported from
  common-beer-data, now use Yakima Chief Hops' values and are marked verified. They gain total oil,
  β-pinene and more oil components; usage type and substitutes from the upstream data are removed.
- Apollo, Delta and Super Galena, imported from common-beer-data, now use the values from
  Hopsteiner's variety pages (their breeder) and are marked verified. Hopsteiner gives only
  farnesene and linalool among the oils, so the upstream myrcene, humulene and caryophyllene are
  removed, as are usage type and substitutes. Super Galena has no beta acid because the page prints
  its range with the limits reversed.
- 93 styles (90 BJCP 2015, 3 BJCP 2021) have `carbonation` in volumes of CO2: the range for their
  style family from *How to Brew*, chapter 11, cited as a second source. The family assignment is
  listed in docs/SOURCING.md; each file's `notes` names its family. Specialty styles (categories
  28–34) and a few historical styles have none.
- Bullion, imported from common-beer-data, now uses the British Hop Association's values and is
  marked verified.
- Horizon, Santiam, Sterling, Vanguard (US) and Northdown (GB), imported from common-beer-data, now
  use the values from Hopsteiner's variety pages and are marked verified, on the same terms.
- Spalter and Tettnanger, imported from common-beer-data, now use the Hüll values and are marked
  verified. Their upstream oil shares and substitutes are removed because Hüll does not publish
  them. Santiam's substitute `spalt` now points to `spalter`.
- `import:common-beer-data` now recognises a culture as already present when its product id
  differs only by Wyeast's "-PC" suffix, or when the upstream name is the entry's name or an alias.
  Without this, a dry run would recreate the renamed files. Hops are matched by name and alias
  in the same way.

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
