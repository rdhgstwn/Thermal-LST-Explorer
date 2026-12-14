# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-15

### Added
- Upgraded from single-sensor Landsat 8 to **11 multi-sensor thermal modes** spanning **1984–2026**: Landsat 5/7/8/9 Collection 2 (`30m`), MODIS Terra & Aqua Day/Night (`MOD11A2` / `MYD11A2`, `1km`), and NASA VIIRS Day/Night (`VNP21A1D` / `VNP21A1N`, `1km`).
- Added modern administrative boundary selectors: **FAO GAUL 2025**, **geoBoundaries v6.0.0**, FAO GAUL 2015, custom GEE Asset, and interactive polygon/rectangle drawing.
- Upgraded UI to a **Graphite Pro** 3-pane dashboard with dual visualization (5 thermal zones & continuous `°C`), click-to-inspect pixel temperature sampling, live charts, and GeoTIFF/CSV exports.
- Renamed repository from `Landsat-8-LST-Explorer` to `Thermal-LST-Explorer` with English README and live Firefox-verified preview.

## [1.0.0] - 2026-08-16

### Added
- Initial Google Earth Engine script (`Landsat-8-LST-Explorer`) for single-sensor Landsat 8 Land Surface Temperature mapping and basic regional statistics.

[2.0.0]: https://github.com/rdhgstwn/Thermal-LST-Explorer/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/rdhgstwn/Thermal-LST-Explorer/releases/tag/v1.0.0
