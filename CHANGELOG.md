# Changelog

All notable changes to the data model and tooling. The project follows [Semantic Versioning](https://semver.org/):
new entries → minor, corrections → patch, renamed/removed fields or changed id rules → major.

## [Unreleased]

### Added

- Data model with JSON Schemas for producers, style guides, fermentables, hops, cultures,
  miscellaneous ingredients, water profiles and styles.
- Hand-checked entries: Weyermann Munich Malt Type 2 and CARAMUNICH Type 3,
  Fermentis SafAle US-05, BJCP 2021 1A / 5D / 21A, eight classic water profiles.
- Import of common-beer-data (101 fermentables, 54 hop varieties, 187 yeasts, 112 BJCP 2015 styles)
  as `verified: false`.
- Outputs: JSON, BeerJSON 3.0, CSV, SQLite, npm package with TypeScript types.
