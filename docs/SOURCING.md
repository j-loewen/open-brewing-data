# Sourcing rules

These rules keep the dataset free to use and legally clean. *This is not legal advice.*
It describes the approach the project takes.

## Why only facts

- **Facts are not protected by copyright.** A color of 140–160 EBC or an attenuation of
  78–82 % is a fact, no matter who measured it. The *wording*, layout, images and PDFs
  of a spec sheet are protected.
- **The EU database right** protects the investment in *collecting* a database. It does not
  protect the creation of the underlying data, such as a maltster measuring its own malt.
  Copying the values of single products is fine. Systematically copying a producer's entire
  catalog would be a grey area. That is why data is entered by hand, product by product,
  with a citation, and why we ask producers for permission (see below).
- **Trademarks** (CARAMUNICH®, SafAle™, …) may be used to name the product they belong to.
  We write names without ®/™ in `name`, mention the owner in `notes` where useful, and state
  in the README that we are not affiliated.

## Do

- Copy numeric values, ranges, units and categorical values (type, form, flocculation, …).
- Cite every document in `sources` (URL, title, date read, document version).
- Write a short, neutral `description` in your own words.
- Prefer primary sources: the producer's spec sheet or technical data sheet, then the
  producer's product page, then published references (books, style guidelines).

## Don't

- Copy marketing text, sensory descriptions word for word, or style-guide prose.
- Upload or attach PDFs, images or logos to this repository.
- Run automated scrapers against producer websites (their terms often forbid it).
- Mix values from different documents in one range without saying so in `notes`.

## Style guidelines

Style guides such as the BJCP guidelines are copyrighted texts. We store only identifiers
(code, name, category) and the vital statistics (OG, FG, IBU, color, ABV), and link to the
publisher's page for the descriptions.

### Carbonation of styles

Style guides do not give carbonation as a number. `carbonation` on styles is the range for a style
family from John Palmer, *How to Brew*, chapter 11 ("typical volumes of CO2 for various beer
styles"). The source gives families, not styles, so the assignment of a style to a family is this
project's choice and is listed here for review. The table uses BJCP 2015 codes; sub-styles (the
21B Specialty IPA variants and the 7C Pale and Amber Kellerbier) get the family of their style; a BJCP 2021 style
gets the family of the 2015 style with the same name. Styles new in 2021 are assigned as follows:
all 21B Specialty IPA variants and 21C Hazy IPA to American ales, 26A Belgian Single to Belgian
ales (as 2015 Trappist Single), the 27A historical sub-styles like their 2015 counterparts
(Kellerbier as 2015 7C), and none for 23G Gose and categories 28–34 (including 28D, 29D, 30D).

| Family (How to Brew) | Vols CO2 | Styles |
|---|---|---|
| European lagers | 2.2–2.7 | 2A–2C, 3A–3D, 4A–4C, 5A–5D, 6A–6C, 7A–7C, 8A, 8B, 9A, 9B; American lagers 1A, 1B, 19B, 27A Pre-Prohibition Lager |
| German Wheat | 3.3–4.5 | 10A–10C, 23A Berliner Weisse, 27A Piwo Grodziskie |
| British ales | 1.5–2.0 | 11A–11C, 12A, 12C, 13A, 13B, 14A–14C, 15A, 17A–17D, 27A London Brown Ale |
| Porter, Stout | 1.7–2.3 | 9C, 13C, 15B, 15C, 16A–16D, 20A–20C, 27A Pre-Prohibition Porter |
| American ales | 2.2–2.7 | 1C, 12B, 18A, 18B, 19A, 19C, 21A, 21B, 22A–22D, 27A Kentucky Common |
| American Wheat | 2.7–3.3 | 1D |
| Belgian ales | 1.9–2.4 | 23B, 23C, 24A–24C, 25A–25C, 26A–26D |
| Belgian Lambic | 2.4–2.8 | 23D–23F |

No carbonation is given for the 27A historical beers Gose, Lichtenhainer, Roggenbier and Sahti and
categories 28–34, whose carbonation depends on the base style. The families are coarse: within
"Belgian ales", for example, Saison and Tripel are often carbonated well above 2.4 volumes.

## Asking producers for permission

A written "yes" from a producer removes all doubt and often brings better data
(complete spec sheets, discontinued products). Use the template in
[permissions/REQUEST_TEMPLATE.md](permissions/REQUEST_TEMPLATE.md) and record answers in
[permissions/README.md](permissions/README.md).
