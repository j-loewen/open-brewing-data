# Changelog

All notable changes to the data model and tooling. The project follows [Semantic Versioning](https://semver.org/):
new entries → minor, corrections → patch, renamed/removed fields or changed id rules → major.

## [Unreleased]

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
