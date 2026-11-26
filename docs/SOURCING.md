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

## Asking producers for permission

A written "yes" from a producer removes all doubt and often brings better data
(complete spec sheets, discontinued products). Use the template in
[permissions/REQUEST_TEMPLATE.md](permissions/REQUEST_TEMPLATE.md) and record answers in
[permissions/README.md](permissions/README.md).
