# Thermal LST Explorer

<p>
  <img src="https://img.shields.io/badge/Google_Earth_Engine-4285F4?style=flat&logo=googleearthengine&logoColor=FFFFFF" alt="Google Earth Engine" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=1D1D1F" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Landsat_5--9_30m-047857?style=flat" alt="Landsat 5-9 30m" />
  <img src="https://img.shields.io/badge/MODIS_%26_VIIRS_1km-B45309?style=flat" alt="MODIS and VIIRS 1km" />
  <img src="https://img.shields.io/badge/Bilingual-EN_%2F_ID-1D4ED8?style=flat" alt="Bilingual EN/ID" />
  <img src="https://img.shields.io/badge/License-MIT-334155?style=flat" alt="MIT License" />
</p>

Multi-sensor **Google Earth Engine (GEE)** application to compute, classify, inspect, and export **Land Surface Temperature (LST in °C)** across **42 years of thermal satellite imagery (`1984–2026`)**, combining `30 m` **Landsat 5/7/8/9** with `1 km` daytime and nighttime **MODIS Terra/Aqua** and **NASA VIIRS** products.

**[Open Live GEE App](https://ee-rdhgstwnn18.projects.earthengine.app/view/thermal-lst-explorer)** · **[Portfolio (rdhgstwn.vercel.app)](https://rdhgstwn.vercel.app)**

![Thermal LST Explorer Preview](assets/preview.png)

---

## Supported Thermal Satellite Catalog

| Sensor Family | GEE Collection ID | Native Scale | Temporal Span | Diurnal Pass | Calibration & Cloud Filtering |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Landsat 8 & 9** *(C2 T1 L2)* | `LANDSAT/LC08/C02/T1_L2`, `LC09` | `30 m` | `2013–2026` | Daytime (~10:00) | `ST_B10 × 0.00341802 + 149.0 − 273.15`; `QA_PIXEL` bits 1–4 |
| **Landsat 5 & 7** *(C2 T1 L2)* | `LANDSAT/LT05/C02/T1_L2`, `LE07` | `30 m` | `1984–2022` | Daytime (~10:00) | `ST_B6 × 0.00341802 + 149.0 − 273.15`; `QA_PIXEL` bits 1, 3, 4 |
| **MODIS Terra** *(8-Day)* | `MODIS/061/MOD11A2` | `1 km` | `2000–2026` | Day (~10:30) & Night (~22:30) | `LST_*_1km × 0.02 − 273.15`; `QC_Day` / `QC_Night` bitmask |
| **MODIS Aqua** *(8-Day)* | `MODIS/061/MYD11A2` | `1 km` | `2002–2026` | Day (~13:30) & Night (~01:30) | `LST_*_1km × 0.02 − 273.15`; `QC_Day` / `QC_Night` bitmask |
| **NASA VIIRS** *(Daily v002)* | `NASA/VIIRS/002/VNP21A1D`, `VNP21A1N` | `1 km` | `2012–2026` | Day & Night | `LST_1KM − 273.15` (pre-scaled Kelvin); `QC` mandatory QA + cloud-free bits |

> **Why isn't Sentinel-2 included?** Sentinel-2 carries optical/SWIR bands only (`B1–B12`) with no thermal infrared sensor, and Sentinel-3 SLSTR Level-2 LST is not natively hosted in the Earth Engine Data Catalog. Combining **Landsat 5–9 (`30 m`)** for urban-scale detail with **MODIS & VIIRS (`1 km`, Day & Night)** for wide-area and nocturnal Urban Heat Island (UHI) monitoring gives full thermal coverage inside GEE.

---

## Key Capabilities

- **Multi-Source Area of Interest (AOI):**
  - **FAO GAUL 2025** (`FAO/GAUL/2025/level0..2`) — latest UN/FAO global administrative boundaries.
  - **geoBoundaries v6.0.0** (`WM/geoLab/geoBoundaries/600/ADM0..ADM2`) — open-license global boundaries reflecting modern provincial and regency splits.
  - **FAO GAUL 2015** (`FAO/GAUL/2015/level0..2`) — legacy fallback for historical region names.
  - **Personal GEE Asset** folder scanner for custom Shapefiles / `FeatureCollection` tables (such as official BIG / Kemendagri boundaries).
  - Interactive **Polygon** and **Rectangle** drawing tools directly on the map.
- **Landsat Auto Mode (`1984–2026`):** Automatically selects the optimal Landsat archive for any chosen year (`L8+L9` for `2021–2026`, `L8` for `2013–2020`, `L5+L7` for `1984–2012`).
- **Dual Map Visualization:** Switch instantaneously between **5 Classified Thermal Zones** and a **Continuous Thermal Gradient (`15–40°C`)** without recomputing.
- **Thermal KPIs, Click-to-Inspect & Charts:** Displays Mean LST (`°C`), Min/Max LST (`°C`), Total Area (`Ha`), Image Count, Native Scale (`30m` / `1km`), click-anywhere pixel temperature sampling, and live Column + Donut charts.
- **Continuous Celsius Raster Export:** Exports calibrated continuous LST (`°C`, `EPSG:4326`) at native sensor resolution to **Google Drive** or **GEE Asset**.
- **Bilingual Graphite Pro UI (`EN` / `ID`):** Three-pane card interface with top-left status HUD and top-right `EN | ID | Hide Analytics` toolbar.

---

## Thermal Zone Classification

| Class | Range (°C) | Interpretation | Legend Hex |
| :---: | :--- | :--- | :---: |
| `1` | `< 20°C` | Cool / Water / Highland | `#2B83BA` |
| `2` | `20 – 25°C` | Mild | `#66C2A5` |
| `3` | `25 – 30°C` | Warm | `#FEE08B` |
| `4` | `30 – 35°C` | Hot / Urban | `#F46D43` |
| `5` | `> 35°C` | Extreme Heat | `#B91C1C` |

---

## Repository Structure

```text
Thermal-LST-Explorer/
├── .gitignore                 # Excludes local rasters, shapefiles, and secrets
├── LICENSE                    # MIT License
├── README.md                  # Sensor catalog, methodology, and usage guide
├── assets/
│   └── preview.png            # Live GEE App screenshot
└── thermal-lst-explorer.js    # Complete GEE App source code (strict ES5)
```

---

## How to Run

### Option 1 — Live Earth Engine App (No Setup)
Open **[ee-rdhgstwnn18.projects.earthengine.app/view/thermal-lst-explorer](https://ee-rdhgstwnn18.projects.earthengine.app/view/thermal-lst-explorer)** directly in your browser.

### Option 2 — Run in GEE Code Editor (Required for Exports)
1. Copy [`thermal-lst-explorer.js`](./thermal-lst-explorer.js) into [code.earthengine.google.com](https://code.earthengine.google.com/) and click **Run**.
2. Load an AOI from **FAO GAUL 2025**, **geoBoundaries v6.0.0**, a personal **GEE Asset**, or draw a boundary on the map.
3. Choose a thermal sensor (`Landsat 30m`, `MODIS Day/Night 1km`, or `VIIRS Day/Night 1km`) and acquisition year, then click **Process LST Map**.
4. *(Optional)* Configure the output name and click **Queue Export Task**, then start the job in the **Tasks** tab.

---

## Data Attribution & License

- **Thermal Imagery:** USGS/NASA Landsat Collection 2 Level 2 (`LT05`, `LE07`, `LC08`, `LC09`), NASA LP DAAC MODIS (`MOD11A2`, `MYD11A2`), and NASA Suomi NPP VIIRS (`VNP21A1D`, `VNP21A1N`).
- **Administrative Boundaries:** FAO GAUL (`2025` & `2015`) and William & Mary geoLab geoBoundaries (`v6.0.0`).
- **Source Code:** Licensed under the [MIT License](./LICENSE) — built by [Ridho Gustiawan](https://rdhgstwn.vercel.app) ([@rdhgstwn](https://github.com/rdhgstwn)).
