// =============================================================================
// Thermal LST Explorer (Google Earth Engine App) — v3.0 Multi-Sensor
// Author : Ridho Gustiawan (https://rdhgstwn.vercel.app | https://github.com/rdhgstwn)
// License: MIT
//
// Multi-sensor Land Surface Temperature (°C) explorer supporting:
//   - USGS Landsat 5 / 7 / 8 / 9 Collection 2 Tier 1 Level 2 (30m, 1984-2026)
//   - NASA MODIS Terra & Aqua 8-Day LST Day & Night (1km, 2000-2026)
//   - NASA Suomi NPP VIIRS VNP21A1D/N Daily LST Day & Night (1km, 2012-2026)
//
// UI architecture matches the rdhgstwn Graphite Pro GEE Design System (1:1
// three-pane card hierarchy, step pills, map HUD toolbar, KPI tiles, charts).
// =============================================================================

// -----------------------------------------------------------------------------
// 1. MULTI-SENSOR CATALOG, CONFIGURATION, STATE & DESIGN TOKENS
// -----------------------------------------------------------------------------
var CURRENT_YEAR = 2026;

var SENSORS = {
  LANDSAT_AUTO: {
    key: 'LANDSAT_AUTO',
    en: 'Landsat Auto (L5/L7/L8/L9 · 30m · 1984–2026)',
    id: 'Landsat Otomatis (L5/L7/L8/L9 · 30m · 1984–2026)',
    shortName: 'Landsat Auto',
    fileTag: 'Landsat_Auto',
    family: 'LANDSAT',
    mode: 'DAY',
    scale: 30,
    statsScale: 60,
    startYear: 1984,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: true,
    noteEn: '30m thermal · Auto-selects L8+L9 (2021+), L8 (2013–2020), or L5+L7 (1984–2012) with QA_PIXEL cloud masking.',
    noteId: 'Termal 30m · Otomatis memilih L8+L9 (2021+), L8 (2013–2020), atau L5+L7 (1984–2012) dengan masking awan QA_PIXEL.'
  },
  LANDSAT_89: {
    key: 'LANDSAT_89',
    en: 'Landsat 8 + 9 OLI/TIRS (30m · 2013–2026 · Day)',
    id: 'Landsat 8 + 9 OLI/TIRS (30m · 2013–2026 · Siang)',
    shortName: 'Landsat 8/9',
    fileTag: 'Landsat89',
    family: 'LANDSAT',
    mode: 'DAY',
    scale: 30,
    statsScale: 60,
    startYear: 2013,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: true,
    noteEn: '30m ST_B10 · Merges Landsat 8 & 9 Collection 2 L2 (~8-day revisit from 2021 onward).',
    noteId: 'ST_B10 30m · Menggabungkan Landsat 8 & 9 Collection 2 L2 (revisit ~8 hari sejak 2021).'
  },
  LANDSAT_9: {
    key: 'LANDSAT_9',
    en: 'Landsat 9 OLI-2/TIRS-2 (30m · 2021–2026 · Day)',
    id: 'Landsat 9 OLI-2/TIRS-2 (30m · 2021–2026 · Siang)',
    shortName: 'Landsat 9',
    fileTag: 'Landsat9',
    family: 'LANDSAT',
    mode: 'DAY',
    scale: 30,
    statsScale: 60,
    startYear: 2021,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: true,
    noteEn: '30m ST_B10 · 14-bit radiometric calibration, Collection 2 Tier 1 L2.',
    noteId: 'ST_B10 30m · Kalibrasi radiometrik 14-bit, Collection 2 Tier 1 L2.'
  },
  LANDSAT_8: {
    key: 'LANDSAT_8',
    en: 'Landsat 8 OLI/TIRS (30m · 2013–2026 · Day)',
    id: 'Landsat 8 OLI/TIRS (30m · 2013–2026 · Siang)',
    shortName: 'Landsat 8',
    fileTag: 'Landsat8',
    family: 'LANDSAT',
    mode: 'DAY',
    scale: 30,
    statsScale: 60,
    startYear: 2013,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: true,
    noteEn: '30m ST_B10 · USGS Collection 2 Tier 1 Level 2 with QA_PIXEL cloud masking.',
    noteId: 'ST_B10 30m · USGS Collection 2 Tier 1 Level 2 dengan masking awan QA_PIXEL.'
  },
  LANDSAT_57: {
    key: 'LANDSAT_57',
    en: 'Landsat 5 + 7 Historical (30m · 1984–2022 · Day)',
    id: 'Landsat 5 + 7 Historis (30m · 1984–2022 · Siang)',
    shortName: 'Landsat 5/7',
    fileTag: 'Landsat57',
    family: 'LANDSAT',
    mode: 'DAY',
    scale: 30,
    statsScale: 60,
    startYear: 1984,
    endYear: 2022,
    defaultYear: 2004,
    usesCloudSlider: true,
    noteEn: '30m ST_B6 · Historical thermal archive (1984–2022). L7 post-2003 includes SLC-off scan gaps.',
    noteId: 'ST_B6 30m · Arsip termal historis (1984–2022). L7 pasca-2003 memiliki celah SLC-off.'
  },
  MODIS_TERRA_DAY: {
    key: 'MODIS_TERRA_DAY',
    en: 'MODIS Terra 8-Day — Daytime (1km · 2000–2026)',
    id: 'MODIS Terra 8-Hari — Siang (1km · 2000–2026)',
    shortName: 'MODIS Terra Day',
    fileTag: 'MODIS_Terra_Day',
    family: 'MODIS',
    collection: 'MODIS/061/MOD11A2',
    band: 'LST_Day_1km',
    qcBand: 'QC_Day',
    mode: 'DAY',
    scale: 1000,
    statsScale: 1000,
    startYear: 2000,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km 8-day composite (~10:30 local pass) · QC bitmask filtered. Ideal for wide-area & cloud-prone regions.',
    noteId: 'Komposit 8-hari 1km (~10:30 lokal) · Filter bitmask QC. Ideal untuk wilayah luas & sering berawan.'
  },
  MODIS_TERRA_NIGHT: {
    key: 'MODIS_TERRA_NIGHT',
    en: 'MODIS Terra 8-Day — Nighttime (1km · 2000–2026)',
    id: 'MODIS Terra 8-Hari — Malam (1km · 2000–2026)',
    shortName: 'MODIS Terra Night',
    fileTag: 'MODIS_Terra_Night',
    family: 'MODIS',
    collection: 'MODIS/061/MOD11A2',
    band: 'LST_Night_1km',
    qcBand: 'QC_Night',
    mode: 'NIGHT',
    scale: 1000,
    statsScale: 1000,
    startYear: 2000,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km 8-day nighttime composite (~22:30 local pass) · Ideal for nocturnal Urban Heat Island (UHI) detection.',
    noteId: 'Komposit malam 8-hari 1km (~22:30 lokal) · Ideal untuk deteksi Urban Heat Island (UHI) malam hari.'
  },
  MODIS_AQUA_DAY: {
    key: 'MODIS_AQUA_DAY',
    en: 'MODIS Aqua 8-Day — Daytime ~13:30 (1km · 2002–2026)',
    id: 'MODIS Aqua 8-Hari — Siang ~13:30 (1km · 2002–2026)',
    shortName: 'MODIS Aqua Day',
    fileTag: 'MODIS_Aqua_Day',
    family: 'MODIS',
    collection: 'MODIS/061/MYD11A2',
    band: 'LST_Day_1km',
    qcBand: 'QC_Day',
    mode: 'DAY',
    scale: 1000,
    statsScale: 1000,
    startYear: 2002,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km 8-day afternoon peak composite (~13:30 local pass) · Captures daily maximum surface heating.',
    noteId: 'Komposit puncak siang 8-hari 1km (~13:30 lokal) · Menangkap suhu permukaan maksimum harian.'
  },
  MODIS_AQUA_NIGHT: {
    key: 'MODIS_AQUA_NIGHT',
    en: 'MODIS Aqua 8-Day — Nighttime ~01:30 (1km · 2002–2026)',
    id: 'MODIS Aqua 8-Hari — Malam ~01:30 (1km · 2002–2026)',
    shortName: 'MODIS Aqua Night',
    fileTag: 'MODIS_Aqua_Night',
    family: 'MODIS',
    collection: 'MODIS/061/MYD11A2',
    band: 'LST_Night_1km',
    qcBand: 'QC_Night',
    mode: 'NIGHT',
    scale: 1000,
    statsScale: 1000,
    startYear: 2002,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km 8-day late-night composite (~01:30 local pass) · Highlights persistent heat retention.',
    noteId: 'Komposit dini hari 8-hari 1km (~01:30 lokal) · Menyoroti retensi panas perkotaan.'
  },
  VIIRS_DAY: {
    key: 'VIIRS_DAY',
    en: 'NASA VIIRS VNP21 — Daytime (1km · 2012–2026)',
    id: 'NASA VIIRS VNP21 — Siang (1km · 2012–2026)',
    shortName: 'VIIRS Day',
    fileTag: 'VIIRS_Day',
    family: 'VIIRS',
    collection: 'NASA/VIIRS/002/VNP21A1D',
    band: 'LST_1KM',
    qcBand: 'QC',
    mode: 'DAY',
    scale: 1000,
    statsScale: 1000,
    startYear: 2012,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km Suomi NPP VIIRS daily daytime LST (v002) · Modern successor to MODIS with TES emissivity.',
    noteId: 'LST harian siang Suomi NPP VIIRS 1km (v002) · Penerus modern MODIS dengan emisivitas TES.'
  },
  VIIRS_NIGHT: {
    key: 'VIIRS_NIGHT',
    en: 'NASA VIIRS VNP21 — Nighttime (1km · 2012–2026)',
    id: 'NASA VIIRS VNP21 — Malam (1km · 2012–2026)',
    shortName: 'VIIRS Night',
    fileTag: 'VIIRS_Night',
    family: 'VIIRS',
    collection: 'NASA/VIIRS/002/VNP21A1N',
    band: 'LST_1KM',
    qcBand: 'QC',
    mode: 'NIGHT',
    scale: 1000,
    statsScale: 1000,
    startYear: 2012,
    endYear: CURRENT_YEAR,
    defaultYear: 2024,
    usesCloudSlider: false,
    noteEn: '1km Suomi NPP VIIRS daily nighttime LST (v002) · Cloud-free QC filtered.',
    noteId: 'LST harian malam Suomi NPP VIIRS 1km (v002) · Filter QC bebas awan.'
  }
};

var SENSOR_ORDER = [
  'LANDSAT_AUTO',
  'LANDSAT_89',
  'LANDSAT_9',
  'LANDSAT_8',
  'LANDSAT_57',
  'MODIS_TERRA_DAY',
  'MODIS_TERRA_NIGHT',
  'MODIS_AQUA_DAY',
  'MODIS_AQUA_NIGHT',
  'VIIRS_DAY',
  'VIIRS_NIGHT'
];

var CFG = {
  defaultSensor: 'LANDSAT_AUTO',
  defaultYear: 2024,
  defaultCloud: 25,
  defaultOpacity: 0.88,
  defaultVisMode: 'ZONES',
  // Scientific thermal color ramp (ColorBrewer-inspired, non-neon)
  classes: [
    { value: 1, en: '< 20°C (Cool / Water)',   id: '< 20°C (Dingin / Air)',  shortLbl: '< 20°C',  color: '#2B83BA' },
    { value: 2, en: '20 – 25°C (Mild)',        id: '20 – 25°C (Sejuk)',      shortLbl: '20–25°C', color: '#66C2A5' },
    { value: 3, en: '25 – 30°C (Warm)',        id: '25 – 30°C (Hangat)',     shortLbl: '25–30°C', color: '#FEE08B' },
    { value: 4, en: '30 – 35°C (Hot / Urban)', id: '30 – 35°C (Panas)',      shortLbl: '30–35°C', color: '#F46D43' },
    { value: 5, en: '> 35°C (Extreme Heat)',   id: '> 35°C (Panas Ekstrem)', shortLbl: '> 35°C',  color: '#B91C1C' }
  ],
  continuousPalette: ['#2B83BA', '#66C2A5', '#FEE08B', '#F46D43', '#B91C1C']
};

var STATE = {
  roi: null,
  roiLayer: null,
  classifiedImg: null,
  lstRawImg: null,
  lstLayer: null,
  selectedSensor: CFG.defaultSensor,
  selectedYear: CFG.defaultYear,
  visMode: CFG.defaultVisMode,
  maxCloud: CFG.defaultCloud,
  opacity: CFG.defaultOpacity,
  sceneCount: 0,
  activeScale: 30,
  activeSensorTag: 'Landsat_Auto',
  layerName: 'Thermal_LST',
  rightPanelShown: true
};

// Graphite Pro + Deep Pine GIS tokens (1:1 rdhgstwn GEE Design System)
var THEME = {
  canvasBg:      '#F5F5F7',
  cardBg:        '#FFFFFF',
  subtleBg:      '#F5F5F7',
  headerBg:      '#1D1D1F',
  border:        '#E5E5EA',
  borderStrong:  '#D2D2D7',
  textPrimary:   '#1D1D1F',
  textSecondary: '#515154',
  textMuted:     '#6E6E73',
  textInverse:   '#FFFFFF',
  accent:        '#047857',
  accentDark:    '#065F46',
  accentSoft:    '#ECFDF5',
  accentPill:    '#DCFCE7',
  accentLink:    '#34D399',
  successBg:     '#ECFDF5',
  successBorder: '#A7F3D0',
  successText:   '#065F46',
  warnBg:        '#FFFBEB',
  warnBorder:    '#FDE68A',
  warnText:      '#92400E',
  dangerBg:      '#FEF2F2',
  dangerBorder:  '#FECACA',
  dangerText:    '#B91C1C'
};

// -----------------------------------------------------------------------------
// 2. BILINGUAL DICTIONARY (EN / ID)
// -----------------------------------------------------------------------------
var LANG = 'EN';
var langElems = [];

var TXT = {
  EN: {
    appTitle:       'Thermal LST Explorer',
    appSub:         'Multi-Sensor Land Surface Temperature (°C) · 30m & 1km',
    authorPrefix:   'Author:',
    secAoi:         'Area of Interest (AOI)',
    lblAoiSrc:      'Boundary Source',
    optGaul25:      'FAO GAUL 2025 (Latest UN/FAO)',
    optGeoBnd:      'geoBoundaries v6.0.0 (Open Global)',
    optGaul15:      'FAO GAUL 2015 (Legacy)',
    optAsset:       'My GEE Asset (Shapefile)',
    lblAdminLevel:  'Administrative Level',
    optLvl1:        'Province / State (Level 1)',
    optLvl2:        'Regency / City (Level 2)',
    optLvl0:        'Country (Level 0)',
    lblAdminName:   'Region Name',
    phAdmin:        'e.g. Jawa Barat, Bogor, Indonesia',
    btnSearchAdmin: 'Search & Load Boundary',
    lblAssetFolder: 'GEE Asset Folder Path',
    phFolder:       'projects/your-project/assets',
    btnScanAsset:   'Scan',
    lblAssetSelect: 'Select Boundary Asset',
    btnLoadAsset:   'Load Selected Asset',
    selEmpty:       '-- Scan folder first --',
    lblDraw:        'Or Draw Custom Boundary',
    btnPoly:        'Draw Polygon',
    btnRect:        'Draw Rectangle',
    btnClear:       'Clear AOI',
    secParams:      'Thermal Sensor & Parameters',
    lblSensor:      'Satellite Thermal Sensor',
    lblYear:        'Acquisition Year',
    lblVisMode:     'Map Visualization',
    optVisZones:    'Classified Thermal Zones (5 Classes)',
    optVisCont:     'Continuous Thermal Gradient (15–40°C)',
    lblCloud:       'Max Scene Cloud Cover',
    lblOpacity:     'Layer Opacity',
    btnProcess:     'Process LST Map',
    secExport:      'Export Celsius GeoTIFF',
    lblDest:        'Export Destination',
    lblTask:        'File / Task Name',
    lblFolder:      'Drive Folder / Asset Path',
    btnExport:      'Queue Export Task',
    exportNote:     'Exports continuous calibrated LST (°C, EPSG:4326) at native sensor resolution (30m Landsat / 1km MODIS-VIIRS).',
    btnToggleHide:  'Hide Analytics',
    btnToggleShow:  'Show Analytics',
    resTitle:       'Analytics & Results',
    resSub:         'Thermal KPIs, zonal area breakdown & charts',
    kpiMean:        'Mean LST',
    kpiRange:       'Min / Max LST',
    kpiAreaLbl:     'Total Area',
    kpiScenesLbl:   'Images',
    kpiScaleLbl:    'Scale',
    secLegend:      'Temperature Legend',
    clickHint:      'Click any point on the rendered map to inspect exact pixel °C.',
    emptyTitle:     'Quick Start Guide',
    step1:          'Load an AOI (FAO GAUL 2025 / geoBoundaries / Asset) or draw on the map.',
    step2:          'Pick a thermal sensor (Landsat 30m, MODIS or VIIRS 1km Day/Night) and year.',
    step3:          'Click Process LST Map to compute calibrated Celsius zones, KPIs, and charts.',
    step4:          'Click any pixel to inspect °C, or queue a continuous GeoTIFF export.',
    secZones:       'Temperature Zones (Ha)',
    secCharts:      'Distribution Charts',
    statusReady:    'Ready — load or draw an AOI to begin.'
  },
  ID: {
    appTitle:       'Thermal LST Explorer',
    appSub:         'Suhu Permukaan Multi-Sensor (°C) · 30m & 1km',
    authorPrefix:   'Penulis:',
    secAoi:         'Wilayah Kajian (AOI)',
    lblAoiSrc:      'Sumber Batas Wilayah',
    optGaul25:      'FAO GAUL 2025 (Terbaru UN/FAO)',
    optGeoBnd:      'geoBoundaries v6.0.0 (Global Terbuka)',
    optGaul15:      'FAO GAUL 2015 (Lama)',
    optAsset:       'Aset GEE Pribadi (Shapefile)',
    lblAdminLevel:  'Tingkat Administrasi',
    optLvl1:        'Provinsi (Level 1)',
    optLvl2:        'Kabupaten / Kota (Level 2)',
    optLvl0:        'Negara (Level 0)',
    lblAdminName:   'Nama Wilayah',
    phAdmin:        'cth: Jawa Barat, Bogor, Indonesia',
    btnSearchAdmin: 'Cari & Muat Batas Wilayah',
    lblAssetFolder: 'Path Folder Aset GEE',
    phFolder:       'projects/proyek-anda/assets',
    btnScanAsset:   'Pindai',
    lblAssetSelect: 'Pilih Aset Batas Wilayah',
    btnLoadAsset:   'Muat Aset Terpilih',
    selEmpty:       '-- Pindai folder terlebih dahulu --',
    lblDraw:        'Atau Gambar Batas Manual',
    btnPoly:        'Gambar Poligon',
    btnRect:        'Gambar Kotak',
    btnClear:       'Hapus AOI',
    secParams:      'Sensor Termal & Parameter',
    lblSensor:      'Sensor Termal Satelit',
    lblYear:        'Tahun Akuisisi',
    lblVisMode:     'Tampilan Peta',
    optVisZones:    'Zona Suhu Terklasifikasi (5 Kelas)',
    optVisCont:     'Gradasi Suhu Kontinu (15–40°C)',
    lblCloud:       'Batas Tutupan Awan Citra',
    lblOpacity:     'Transparansi Layer',
    btnProcess:     'Proses Peta LST',
    secExport:      'Ekspor GeoTIFF Celsius',
    lblDest:        'Tujuan Ekspor',
    lblTask:        'Nama File / Task',
    lblFolder:      'Folder Drive / Path Asset',
    btnExport:      'Kirim Antrean Ekspor',
    exportNote:     'Mengekspor nilai suhu kontinu (°C, EPSG:4326) sesuai resolusi sensor (30m Landsat / 1km MODIS-VIIRS).',
    btnToggleHide:  'Tutup Analisis',
    btnToggleShow:  'Buka Analisis',
    resTitle:       'Analisis & Hasil',
    resSub:         'Ringkasan suhu, luas per zona & grafik',
    kpiMean:        'Rata-rata LST',
    kpiRange:       'Min / Maks LST',
    kpiAreaLbl:     'Total Luas',
    kpiScenesLbl:   'Citra',
    kpiScaleLbl:    'Skala',
    secLegend:      'Legenda Zona Suhu',
    clickHint:      'Klik titik mana saja di peta hasil render untuk cek suhu piksel (°C).',
    emptyTitle:     'Panduan Cepat',
    step1:          'Muat batas AOI (FAO GAUL 2025 / geoBoundaries / Aset GEE) atau gambar di peta.',
    step2:          'Pilih sensor termal (Landsat 30m, MODIS atau VIIRS 1km Siang/Malam) & tahun.',
    step3:          'Klik Proses Peta LST untuk menghitung zona suhu Celsius, KPI, dan grafik.',
    step4:          'Klik piksel peta untuk inspeksi °C, atau antrekan ekspor GeoTIFF kontinu.',
    secZones:       'Zona Suhu Permukaan (Ha)',
    secCharts:      'Grafik Distribusi',
    statusReady:    'Siap — muat atau gambar AOI terlebih dahulu.'
  }
};

// -----------------------------------------------------------------------------
// 3. UI PRIMITIVES (1:1 GRAPHITE PRO GEE DESIGN ENGINE)
// -----------------------------------------------------------------------------
function T(id, type, w) {
  langElems.push({ id: id, type: type, w: w });
  return w;
}

function lbl(id, sz, col, bold, margin) {
  return T(id, 'label', ui.Label(TXT[LANG][id] || id, {
    fontSize: sz || '11px',
    color: col || THEME.textPrimary,
    fontWeight: bold ? 'bold' : 'normal',
    margin: margin || '4px 0 2px 0',
    backgroundColor: '#00000000'
  }));
}

function lblD(text, sz, col, bold, margin) {
  return ui.Label(text, {
    fontSize: sz || '11px',
    color: col || THEME.textPrimary,
    fontWeight: bold ? 'bold' : 'normal',
    margin: margin || '2px 0',
    backgroundColor: '#00000000'
  });
}

function fieldLbl(id) {
  return lbl(id, '10.5px', THEME.textSecondary, true, '7px 0 2px 0');
}

function btn(id, fn, variant, fixedWidth) {
  var style = {
    margin: '4px 0 2px 0',
    fontSize: '11px',
    fontWeight: 'bold',
    color: THEME.textPrimary
  };
  if (fixedWidth) {
    style.width = fixedWidth;
  } else {
    style.stretch = 'horizontal';
  }
  if (variant === 'primary') {
    style.color = THEME.accentDark;
    style.backgroundColor = THEME.accentSoft;
    style.border = '1px solid ' + THEME.accent;
    style.borderRadius = '5px';
    style.margin = '7px 0 2px 0';
  } else if (variant === 'danger') {
    style.color = THEME.dangerText;
    style.backgroundColor = THEME.dangerBg;
    style.border = '1px solid ' + THEME.dangerBorder;
    style.borderRadius = '5px';
    style.margin = '5px 0 2px 0';
  } else {
    style.fontWeight = 'normal';
    style.color = THEME.textPrimary;
  }
  return T(id, 'button', ui.Button({
    label: TXT[LANG][id] || id,
    style: style,
    onClick: fn
  }));
}

function inp(id, val, fixedWidth) {
  var style = {
    margin: '2px 0',
    fontSize: '11px',
    color: THEME.textPrimary
  };
  if (fixedWidth) {
    style.width = fixedWidth;
  } else {
    style.stretch = 'horizontal';
  }
  return T(id, 'textbox', ui.Textbox({
    placeholder: TXT[LANG][id] || '',
    value: val || '',
    style: style
  }));
}

function sep(margin) {
  return ui.Label('', {
    backgroundColor: THEME.border,
    height: '1px',
    margin: margin || '8px 0',
    stretch: 'horizontal',
    padding: '0'
  });
}

function sldr(mn, mx, v, st) {
  return ui.Slider({
    min: mn,
    max: mx,
    value: v,
    step: st,
    style: { stretch: 'horizontal', margin: '1px 0 4px 0', backgroundColor: '#00000000' }
  });
}

function selBox(items, val) {
  return ui.Select({
    items: items,
    value: val,
    style: { stretch: 'horizontal', fontSize: '11px', margin: '2px 0' }
  });
}

function row2(a, b, gapMargin) {
  a.style().set('margin', gapMargin || '2px 4px 2px 0');
  b.style().set('margin', '2px 0 2px 4px');
  return ui.Panel([a, b], ui.Panel.Layout.flow('horizontal'), {
    stretch: 'horizontal',
    margin: '0',
    backgroundColor: '#00000000'
  });
}

function makeCard(stepNum, titleId) {
  var card = ui.Panel({
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.cardBg,
      border: '1px solid ' + THEME.border,
      borderRadius: '8px',
      padding: '11px 12px',
      margin: '0 0 10px 0',
      stretch: 'horizontal'
    }
  });
  if (titleId) {
    var headerRow = ui.Panel({
      layout: ui.Panel.Layout.flow('horizontal'),
      style: { margin: '0 0 6px 0', backgroundColor: '#00000000' }
    });
    if (stepNum) {
      headerRow.add(ui.Label(String(stepNum), {
        fontSize: '10px',
        fontWeight: 'bold',
        color: THEME.accentDark,
        backgroundColor: THEME.accentPill,
        padding: '2px 7px',
        borderRadius: '10px',
        margin: '1px 7px 0 0'
      }));
    }
    headerRow.add(lbl(titleId, '12px', THEME.textPrimary, true, '1px 0 0 0'));
    card.add(headerRow);
  }
  return card;
}

function makeSliderRow(labelId, initValText, sliderWidget) {
  var container = ui.Panel({
    layout: ui.Panel.Layout.flow('vertical'),
    style: { margin: '4px 0 2px 0', backgroundColor: '#00000000' }
  });
  var topRow = ui.Panel({
    layout: ui.Panel.Layout.flow('horizontal'),
    style: { stretch: 'horizontal', margin: '0', backgroundColor: '#00000000' }
  });
  var titleLbl = lbl(labelId, '10.5px', THEME.textSecondary, true, '0 6px 0 0');
  var valLbl = ui.Label(initValText, {
    fontSize: '10.5px',
    fontWeight: 'bold',
    color: THEME.accentDark,
    margin: '0',
    backgroundColor: '#00000000'
  });
  topRow.add(titleLbl);
  topRow.add(valLbl);
  container.add(topRow);
  container.add(sliderWidget);
  return { panel: container, valueLabel: valLbl };
}

function syncSelectLabels(selectWidget, optionsSpec) {
  var currentVal = selectWidget.getValue();
  var items = optionsSpec.map(function(opt) {
    return { label: TXT[LANG][opt.key], value: opt.value };
  });
  var nextVal = items.some(function(it) { return it.value === currentVal; })
    ? currentVal
    : items[0].value;
  selectWidget.setValue(null, false);
  selectWidget.items().reset(items);
  selectWidget.setValue(nextVal, false);
}

function buildSensorItems() {
  return SENSOR_ORDER.map(function(key) {
    var s = SENSORS[key];
    return { label: LANG === 'EN' ? s.en : s.id, value: s.key };
  });
}

function buildYearItems(startY, endY) {
  var arr = [];
  for (var y = endY; y >= startY; y--) {
    arr.push(String(y));
  }
  return arr;
}

// -----------------------------------------------------------------------------
// 4. ROOT LAYOUT & MAP CONFIGURATION (1:1 THREE-PANE + MAP HUD)
// -----------------------------------------------------------------------------
var mainMap = ui.root.widgets().get(0);
ui.root.clear();
ui.root.setLayout(ui.Panel.Layout.flow('horizontal'));

var leftPanel = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    width: '350px',
    padding: '12px',
    backgroundColor: THEME.canvasBg,
    border: '1px solid ' + THEME.border
  }
});

var rightPanel = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    width: '330px',
    padding: '12px',
    backgroundColor: THEME.canvasBg,
    border: '1px solid ' + THEME.border
  }
});

ui.root.add(leftPanel);
ui.root.add(mainMap);
ui.root.add(rightPanel);

mainMap.style().set({ cursor: 'crosshair' });
mainMap.setOptions('HYBRID');
mainMap.setControlVisibility({
  layerList: true,
  mapTypeControl: true,
  drawingToolsControl: true,
  scaleControl: true
});
mainMap.setCenter(107.6, -6.9, 8);

var drawingTools = mainMap.drawingTools();
drawingTools.setLinked(false);
function resetDrawingLayer() {
  while (drawingTools.layers().length() > 0) {
    drawingTools.layers().remove(drawingTools.layers().get(0));
  }
  drawingTools.layers().add(ui.Map.GeometryLayer({
    geometries: [],
    name: 'AOI',
    color: THEME.accent
  }));
}
resetDrawingLayer();

// Floating Map Status Banner (Top-Left)
var statusLabel = ui.Label(TXT[LANG].statusReady, {
  fontSize: '11px',
  fontWeight: 'bold',
  color: THEME.textPrimary,
  margin: '0',
  padding: '4px 8px',
  backgroundColor: '#00000000'
});

var statusPanel = ui.Panel({
  widgets: [statusLabel],
  style: {
    position: 'top-left',
    padding: '2px 4px',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    border: '1px solid ' + THEME.borderStrong,
    borderRadius: '8px',
    shown: true
  }
});
mainMap.add(statusPanel);

function statusBox(msg, level) {
  statusLabel.setValue(String(msg));
  if (level === true || level === 'error') {
    statusPanel.style().set('backgroundColor', THEME.dangerBg);
    statusPanel.style().set('border', '1px solid ' + THEME.dangerBorder);
    statusLabel.style().set('color', THEME.dangerText);
  } else if (level === 'success') {
    statusPanel.style().set('backgroundColor', THEME.successBg);
    statusPanel.style().set('border', '1px solid ' + THEME.successBorder);
    statusLabel.style().set('color', THEME.successText);
  } else if (level === 'warn') {
    statusPanel.style().set('backgroundColor', THEME.warnBg);
    statusPanel.style().set('border', '1px solid ' + THEME.warnBorder);
    statusLabel.style().set('color', THEME.warnText);
  } else {
    statusPanel.style().set('backgroundColor', 'rgba(255, 255, 255, 0.96)');
    statusPanel.style().set('border', '1px solid ' + THEME.borderStrong);
    statusLabel.style().set('color', THEME.textPrimary);
  }
}

// Floating Map Toolbar (Top-Right: EN | ID | Hide Analytics)
var btnEN = ui.Button({
  label: 'EN',
  style: { margin: '0 2px', padding: '0', fontSize: '11px', fontWeight: 'bold', color: THEME.accentDark },
  onClick: function() { switchLang('EN'); }
});
var btnID = ui.Button({
  label: 'ID',
  style: { margin: '0 4px 0 2px', padding: '0', fontSize: '11px', fontWeight: 'normal', color: THEME.textSecondary },
  onClick: function() { switchLang('ID'); }
});
var btnToggleResults = ui.Button({
  label: TXT[LANG].btnToggleHide,
  style: { margin: '0 2px', padding: '0', fontSize: '11px', fontWeight: 'bold', color: THEME.textPrimary },
  onClick: function() {
    STATE.rightPanelShown = !STATE.rightPanelShown;
    rightPanel.style().set('shown', STATE.rightPanelShown);
    btnToggleResults.setLabel(STATE.rightPanelShown ? TXT[LANG].btnToggleHide : TXT[LANG].btnToggleShow);
  }
});

var mapToolbar = ui.Panel({
  widgets: [btnEN, btnID, btnToggleResults],
  layout: ui.Panel.Layout.flow('horizontal'),
  style: {
    position: 'top-right',
    padding: '4px 6px',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: '8px',
    border: '1px solid ' + THEME.borderStrong
  }
});
mainMap.add(mapToolbar);

// -----------------------------------------------------------------------------
// 5. LEFT PANEL — BRAND HEADER & STEP CARDS 1..3
// -----------------------------------------------------------------------------
var brandHeader = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    backgroundColor: THEME.headerBg,
    borderRadius: '8px',
    padding: '13px 14px',
    margin: '0 0 10px 0',
    stretch: 'horizontal'
  }
});
brandHeader.add(lbl('appTitle', '14px', THEME.textInverse, true, '0 0 2px 0'));
brandHeader.add(lbl('appSub', '10.5px', '#D2D2D7', false, '0 0 6px 0'));

var authorRow = ui.Panel([
  lbl('authorPrefix', '10px', '#A1A1A6', false, '0 4px 0 0'),
  ui.Label(
    'Ridho Gustiawan',
    {
      fontSize: '10px',
      color: THEME.accentLink,
      fontWeight: 'bold',
      textDecoration: 'underline',
      margin: '0 8px 0 0',
      backgroundColor: '#00000000'
    },
    'https://rdhgstwn.vercel.app'
  ),
  ui.Label(
    'GitHub',
    {
      fontSize: '10px',
      color: '#D2D2D7',
      textDecoration: 'underline',
      margin: '0',
      backgroundColor: '#00000000'
    },
    'https://github.com/rdhgstwn/Thermal-LST-Explorer'
  )
], ui.Panel.Layout.flow('horizontal'), { margin: '0', backgroundColor: '#00000000' });
brandHeader.add(authorRow);
leftPanel.add(brandHeader);

// --- CARD 1: AREA OF INTEREST (AOI) ---
var cardAoi = makeCard(1, 'secAoi');
cardAoi.add(fieldLbl('lblAoiSrc'));

var AOI_MODE_OPTS = [
  { key: 'optGaul25', value: 'GAUL_2025' },
  { key: 'optGeoBnd', value: 'GEOBOUNDARIES' },
  { key: 'optGaul15', value: 'GAUL_2015' },
  { key: 'optAsset',  value: 'ASSET' }
];
var selAoiMode = selBox(
  AOI_MODE_OPTS.map(function(o) { return { label: TXT[LANG][o.key], value: o.value }; }),
  'GAUL_2025'
);
cardAoi.add(selAoiMode);

// Sub-panel A: FAO GAUL 2015
var ADMIN_LEVEL_OPTS = [
  { key: 'optLvl1', value: 'LEVEL1' },
  { key: 'optLvl2', value: 'LEVEL2' },
  { key: 'optLvl0', value: 'LEVEL0' }
];
var selAdminLevel = selBox(
  ADMIN_LEVEL_OPTS.map(function(o) { return { label: TXT[LANG][o.key], value: o.value }; }),
  'LEVEL1'
);
var inpAdminName = inp('phAdmin', 'Jawa Barat');
var btnSearchAdmin = btn('btnSearchAdmin', searchAndLoadAdminROI, 'primary');

var panelPublicAoi = ui.Panel({
  widgets: [
    fieldLbl('lblAdminLevel'),
    selAdminLevel,
    fieldLbl('lblAdminName'),
    inpAdminName,
    btnSearchAdmin
  ],
  layout: ui.Panel.Layout.flow('vertical'),
  style: { margin: '2px 0', padding: '0', backgroundColor: '#00000000' }
});

// Sub-panel B: Personal GEE Asset SHP
var inpRoiFolder = inp('phFolder', 'projects/ee-rdhgstwnn18/assets');
var btnScanAsset = btn('btnScanAsset', function() {
  fetchAssetsToDropdown(inpRoiFolder.getValue().trim(), selRoiAsset);
}, 'default', '70px');
var selRoiAsset = selBox([TXT[LANG].selEmpty], TXT[LANG].selEmpty);
var btnLoadAsset = btn('btnLoadAsset', loadSelectedAsset, 'primary');

var panelAssetAoi = ui.Panel({
  widgets: [
    fieldLbl('lblAssetFolder'),
    row2(inpRoiFolder, btnScanAsset),
    fieldLbl('lblAssetSelect'),
    selRoiAsset,
    btnLoadAsset
  ],
  layout: ui.Panel.Layout.flow('vertical'),
  style: { margin: '2px 0', padding: '0', backgroundColor: '#00000000', shown: false }
});

selAoiMode.onChange(function(val) {
  var isAsset = val === 'ASSET';
  panelPublicAoi.style().set('shown', !isAsset);
  panelAssetAoi.style().set('shown', isAsset);
});

cardAoi.add(panelPublicAoi);
cardAoi.add(panelAssetAoi);
cardAoi.add(sep('8px 0 4px 0'));
cardAoi.add(fieldLbl('lblDraw'));
cardAoi.add(row2(btn('btnPoly', drawPolygon), btn('btnRect', drawRectangle)));
cardAoi.add(btn('btnClear', clearGeometry, 'danger'));
leftPanel.add(cardAoi);

// --- CARD 2: MULTI-SENSOR THERMAL PARAMETERS ---
var cardParams = makeCard(2, 'secParams');
cardParams.add(fieldLbl('lblSensor'));

var selSensor = selBox(buildSensorItems(), CFG.defaultSensor);
cardParams.add(selSensor);

var lblSensorInfo = ui.Label(SENSORS[CFG.defaultSensor].noteEn, {
  fontSize: '10px',
  color: THEME.textMuted,
  backgroundColor: THEME.subtleBg,
  border: '1px solid ' + THEME.border,
  borderRadius: '5px',
  padding: '5px 7px',
  margin: '3px 0 2px 0',
  stretch: 'horizontal'
});
cardParams.add(lblSensorInfo);

cardParams.add(fieldLbl('lblYear'));
var initSensor = SENSORS[CFG.defaultSensor];
var selYear = selBox(buildYearItems(initSensor.startYear, initSensor.endYear), String(CFG.defaultYear));
cardParams.add(selYear);

cardParams.add(fieldLbl('lblVisMode'));
var VIS_MODE_OPTS = [
  { key: 'optVisZones', value: 'ZONES' },
  { key: 'optVisCont',  value: 'CONTINUOUS' }
];
var selVisMode = selBox(
  VIS_MODE_OPTS.map(function(o) { return { label: TXT[LANG][o.key], value: o.value }; }),
  CFG.defaultVisMode
);
selVisMode.onChange(function(val) {
  STATE.visMode = val || 'ZONES';
  if (STATE.lstRawImg && STATE.classifiedImg) {
    renderMapLayer();
  }
});
cardParams.add(selVisMode);

var sliderCloud = sldr(5, 70, CFG.defaultCloud, 5);
var cloudRow = makeSliderRow('lblCloud', CFG.defaultCloud + '%', sliderCloud);
sliderCloud.onChange(function(val) {
  STATE.maxCloud = val;
  cloudRow.valueLabel.setValue(val + '%');
});
cardParams.add(cloudRow.panel);

var sliderOpacity = sldr(20, 100, Math.round(CFG.defaultOpacity * 100), 5);
var opacityRow = makeSliderRow('lblOpacity', Math.round(CFG.defaultOpacity * 100) + '%', sliderOpacity);
sliderOpacity.onChange(function(val) {
  STATE.opacity = val / 100;
  opacityRow.valueLabel.setValue(val + '%');
  if (STATE.lstLayer) {
    STATE.lstLayer.setOpacity(STATE.opacity);
  }
});
cardParams.add(opacityRow.panel);

function syncSensorUI(sensorKey) {
  var spec = SENSORS[sensorKey] || SENSORS[CFG.defaultSensor];
  STATE.selectedSensor = spec.key;
  lblSensorInfo.setValue(LANG === 'EN' ? spec.noteEn : spec.noteId);
  cloudRow.panel.style().set('shown', spec.usesCloudSlider);

  var prevYear = parseInt(selYear.getValue(), 10);
  var years = buildYearItems(spec.startYear, spec.endYear);
  var nextYear = spec.defaultYear;
  if (!isNaN(prevYear) && prevYear >= spec.startYear && prevYear <= spec.endYear) {
    nextYear = prevYear;
  }
  selYear.setValue(null, false);
  selYear.items().reset(years);
  selYear.setValue(String(nextYear), false);
}

selSensor.onChange(function(val) {
  if (val) {
    syncSensorUI(val);
  }
});

cardParams.add(btn('btnProcess', runAnalysis, 'primary'));
leftPanel.add(cardParams);

// --- CARD 3: EXPORT RASTER ---
var cardExport = makeCard(3, 'secExport');
cardExport.add(fieldLbl('lblDest'));
var selExportDest = selBox(['Google Drive', 'GEE Asset'], 'Google Drive');
cardExport.add(selExportDest);
cardExport.add(fieldLbl('lblTask'));
var inpTaskName = inp('lblTask', 'Thermal_LST_Celsius');
cardExport.add(inpTaskName);
cardExport.add(fieldLbl('lblFolder'));
var inpExportFolder = inp('lblFolder', 'GEE_Exports');
cardExport.add(inpExportFolder);
cardExport.add(btn('btnExport', submitExportTask, 'primary'));
cardExport.add(lbl('exportNote', '10px', THEME.textMuted, false, '6px 0 0 0'));
leftPanel.add(cardExport);

// -----------------------------------------------------------------------------
// 6. RIGHT PANEL — ANALYTICS HEADER, KPI CARD, GUIDE/CHARTS & LEGEND
// -----------------------------------------------------------------------------
var rightHeaderCard = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    backgroundColor: THEME.cardBg,
    border: '1px solid ' + THEME.border,
    borderRadius: '8px',
    padding: '11px 12px',
    margin: '0 0 10px 0',
    stretch: 'horizontal'
  }
});
rightHeaderCard.add(lbl('resTitle', '13px', THEME.textPrimary, true, '0 0 2px 0'));
rightHeaderCard.add(lbl('resSub', '10.5px', THEME.textMuted, false, '0'));
rightPanel.add(rightHeaderCard);

// KPI Summary Card
var kpiCard = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    backgroundColor: THEME.cardBg,
    border: '1px solid ' + THEME.border,
    borderRadius: '8px',
    padding: '10px 12px',
    margin: '0 0 10px 0',
    stretch: 'horizontal'
  }
});

function makeKpiTile(labelKey) {
  var tile = ui.Panel({
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.subtleBg,
      border: '1px solid ' + THEME.border,
      borderRadius: '6px',
      padding: '8px',
      stretch: 'horizontal'
    }
  });
  var title = lbl(labelKey, '9.5px', THEME.textMuted, true, '0 0 2px 0');
  var val = ui.Label('—', {
    fontSize: '14px',
    fontWeight: 'bold',
    color: THEME.textPrimary,
    margin: '0',
    backgroundColor: '#00000000'
  });
  tile.add(title);
  tile.add(val);
  return { panel: tile, valueLabel: val };
}

var kpiMean  = makeKpiTile('kpiMean');
var kpiRange = makeKpiTile('kpiRange');
kpiCard.add(row2(kpiMean.panel, kpiRange.panel));

var metaRow = ui.Panel({
  layout: ui.Panel.Layout.flow('horizontal'),
  style: { margin: '8px 0 0 0', backgroundColor: '#00000000' }
});
metaRow.add(lbl('kpiAreaLbl', '10px', THEME.textSecondary, true, '0 4px 0 0'));
var lblAreaVal = ui.Label('—', {
  fontSize: '10px',
  fontWeight: 'bold',
  color: THEME.accentDark,
  margin: '0 10px 0 0',
  backgroundColor: '#00000000'
});
metaRow.add(lblAreaVal);
metaRow.add(lbl('kpiScenesLbl', '10px', THEME.textSecondary, true, '0 4px 0 0'));
var lblScenesVal = ui.Label('—', {
  fontSize: '10px',
  fontWeight: 'bold',
  color: THEME.textPrimary,
  margin: '0 10px 0 0',
  backgroundColor: '#00000000'
});
metaRow.add(lblScenesVal);
metaRow.add(lbl('kpiScaleLbl', '10px', THEME.textSecondary, true, '0 4px 0 0'));
var lblScaleVal = ui.Label('—', {
  fontSize: '10px',
  fontWeight: 'bold',
  color: THEME.textPrimary,
  margin: '0',
  backgroundColor: '#00000000'
});
metaRow.add(lblScaleVal);
kpiCard.add(metaRow);
rightPanel.add(kpiCard);

// Dynamic Analytics / Quick Start Card
var areaCard = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    backgroundColor: THEME.cardBg,
    border: '1px solid ' + THEME.border,
    borderRadius: '8px',
    padding: '11px 12px',
    margin: '0 0 10px 0',
    stretch: 'horizontal'
  }
});
rightPanel.add(areaCard);

function renderQuickStart() {
  areaCard.clear();
  areaCard.add(lblD(TXT[LANG].emptyTitle, '11.5px', THEME.textPrimary, true, '0 0 8px 0'));
  var steps = [TXT[LANG].step1, TXT[LANG].step2, TXT[LANG].step3, TXT[LANG].step4];
  steps.forEach(function(text, idx) {
    var numBadge = ui.Label(String(idx + 1), {
      fontSize: '9.5px',
      fontWeight: 'bold',
      color: THEME.accentDark,
      backgroundColor: THEME.accentPill,
      padding: '1px 6px',
      borderRadius: '10px',
      margin: '2px 8px 0 0'
    });
    var desc = lblD(text, '10.5px', THEME.textSecondary, false, '1px 0 5px 0');
    areaCard.add(ui.Panel([numBadge, desc], ui.Panel.Layout.flow('horizontal'), {
      margin: '0 0 2px 0',
      backgroundColor: '#00000000'
    }));
  });
}

// Legend Card
var legendCard = makeCard(null, 'secLegend');
CFG.classes.forEach(function(cls) {
  var swatch = ui.Label('', {
    backgroundColor: cls.color,
    width: '13px',
    height: '13px',
    borderRadius: '3px',
    margin: '2px 8px 2px 0',
    padding: '0',
    border: '1px solid rgba(0, 0, 0, 0.14)'
  });
  var desc = ui.Label(cls.en, {
    fontSize: '11px',
    color: THEME.textPrimary,
    margin: '1px 0',
    backgroundColor: '#00000000'
  });
  langElems.push({ type: 'legend', cls: cls, w: desc });
  legendCard.add(ui.Panel([swatch, desc], ui.Panel.Layout.flow('horizontal'), {
    margin: '1px 0',
    backgroundColor: '#00000000'
  }));
});
legendCard.add(sep('8px 0 6px 0'));
legendCard.add(lbl('clickHint', '10px', THEME.textMuted, false, '0'));
rightPanel.add(legendCard);

// -----------------------------------------------------------------------------
// 7. LANGUAGE SWITCHER
// -----------------------------------------------------------------------------
function switchLang(nextLang) {
  LANG = nextLang;
  btnEN.style().set('fontWeight', nextLang === 'EN' ? 'bold' : 'normal');
  btnEN.style().set('color', nextLang === 'EN' ? THEME.accentDark : THEME.textSecondary);
  btnID.style().set('fontWeight', nextLang === 'ID' ? 'bold' : 'normal');
  btnID.style().set('color', nextLang === 'ID' ? THEME.accentDark : THEME.textSecondary);

  btnToggleResults.setLabel(STATE.rightPanelShown ? TXT[LANG].btnToggleHide : TXT[LANG].btnToggleShow);

  langElems.forEach(function(e) {
    if (e.type === 'legend') {
      e.w.setValue(nextLang === 'EN' ? e.cls.en : e.cls.id);
      return;
    }
    var text = TXT[LANG][e.id];
    if (!text) return;
    if (e.type === 'label') {
      e.w.setValue(text);
    } else if (e.type === 'button') {
      e.w.setLabel(text);
    } else if (e.type === 'textbox') {
      e.w.setPlaceholder(text);
    }
  });

  syncSelectLabels(selAoiMode, AOI_MODE_OPTS);
  syncSelectLabels(selAdminLevel, ADMIN_LEVEL_OPTS);
  syncSelectLabels(selVisMode, VIS_MODE_OPTS);

  var activeSensor = selSensor.getValue() || CFG.defaultSensor;
  selSensor.setValue(null, false);
  selSensor.items().reset(buildSensorItems());
  selSensor.setValue(activeSensor, false);
  var spec = SENSORS[activeSensor] || SENSORS[CFG.defaultSensor];
  lblSensorInfo.setValue(LANG === 'EN' ? spec.noteEn : spec.noteId);

  if (selRoiAsset.items().get(0) === TXT.EN.selEmpty || selRoiAsset.items().get(0) === TXT.ID.selEmpty) {
    selRoiAsset.items().reset([TXT[LANG].selEmpty]);
    selRoiAsset.setValue(TXT[LANG].selEmpty);
  }

  if (!STATE.roi) {
    statusBox(TXT[LANG].statusReady, 'info');
  }

  if (STATE.classifiedImg && STATE.roi) {
    calculateAnalytics();
  } else {
    renderQuickStart();
  }
}

// -----------------------------------------------------------------------------
// 8. AOI LOADERS & DRAWING HANDLERS
// -----------------------------------------------------------------------------
function clearOldResults() {
  if (STATE.lstLayer) {
    mainMap.remove(STATE.lstLayer);
    STATE.lstLayer = null;
  }
  STATE.classifiedImg = null;
  STATE.lstRawImg = null;
  STATE.sceneCount = 0;
  kpiMean.valueLabel.setValue('—');
  kpiRange.valueLabel.setValue('—');
  lblAreaVal.setValue('—');
  lblScenesVal.setValue('—');
  lblScaleVal.setValue('—');
  renderQuickStart();
}

function applyRoiLayer(fc, title) {
  clearOldResults();
  resetDrawingLayer();
  if (STATE.roiLayer) {
    mainMap.remove(STATE.roiLayer);
    STATE.roiLayer = null;
  }
  STATE.roi = fc;
  STATE.roiLayer = mainMap.addLayer(
    fc.style({ color: '#DC2626', fillColor: '#DC262614', width: 2 }),
    {},
    title,
    true
  );
  mainMap.centerObject(fc);
}

function searchAndLoadAdminROI() {
  var query = inpAdminName.getValue();
  if (!query || query.trim() === '') {
    statusBox(LANG === 'EN' ? 'Enter a region name first.' : 'Masukkan nama wilayah terlebih dahulu.', 'warn');
    return;
  }
  query = query.trim();
  var src = selAoiMode.getValue() || 'GAUL_2025';
  var lvlKey = selAdminLevel.getValue();
  var assetPath = '';
  var filter = null;
  var srcLabel = '';

  if (src === 'GAUL_2025') {
    srcLabel = 'FAO GAUL 2025';
    var gNum = lvlKey === 'LEVEL2' ? '2' : (lvlKey === 'LEVEL0' ? '0' : '1');
    assetPath = 'FAO/GAUL/2025/level' + gNum;
    filter = ee.Filter.or(
      ee.Filter.stringContains('gaul' + gNum + '_name', query),
      ee.Filter.stringContains('GAUL' + gNum + '_NAME', query)
    );
  } else if (src === 'GEOBOUNDARIES') {
    srcLabel = 'geoBoundaries v6.0.0';
    var admTag = lvlKey === 'LEVEL2' ? 'ADM2' : (lvlKey === 'LEVEL0' ? 'ADM0' : 'ADM1');
    assetPath = 'WM/geoLab/geoBoundaries/600/' + admTag;
    filter = ee.Filter.stringContains('shapeName', query);
  } else {
    srcLabel = 'FAO GAUL 2015';
    var lNum = lvlKey === 'LEVEL2' ? '2' : (lvlKey === 'LEVEL0' ? '0' : '1');
    assetPath = 'FAO/GAUL/2015/level' + lNum;
    filter = ee.Filter.stringContains('ADM' + lNum + '_NAME', query);
  }

  statusBox((LANG === 'EN' ? 'Searching ' : 'Mencari ') + srcLabel + ': ' + query + '...', 'info');
  var filtered = ee.FeatureCollection(assetPath).filter(filter);
  filtered.size().evaluate(function(sz, err) {
    if (err || !sz || sz === 0) {
      statusBox(
        LANG === 'EN'
          ? 'Region "' + query + '" not found in ' + srcLabel + '. Check spelling/case or try another source.'
          : 'Wilayah "' + query + '" tidak ditemukan di ' + srcLabel + '. Cek ejaan/huruf kapital atau coba sumber lain.',
        'error'
      );
      return;
    }
    applyRoiLayer(filtered, 'AOI: ' + query + ' (' + srcLabel + ')');
    statusBox(
      (LANG === 'EN' ? 'Loaded AOI: ' : 'AOI dimuat: ') + query + ' · ' + srcLabel + ' (' + sz + (LANG === 'EN' ? ' feature(s)).' : ' fitur).'),
      'success'
    );
  });
}

function fetchAssetsToDropdown(inputName, dropdownWidget) {
  if (!inputName) {
    statusBox(LANG === 'EN' ? 'Enter a GEE Asset folder path first.' : 'Masukkan path folder Aset GEE terlebih dahulu.', 'warn');
    return;
  }
  var loadTxt = LANG === 'EN' ? 'Scanning...' : 'Memindai...';
  dropdownWidget.items().reset([loadTxt]);
  dropdownWidget.setValue(loadTxt);

  var possiblePaths = [];
  if (inputName.indexOf('/') > -1) {
    possiblePaths.push(inputName);
    if (inputName.indexOf('projects/') !== 0 && inputName.indexOf('users/') !== 0) {
      var parts = inputName.split('/');
      possiblePaths.push('projects/' + parts[0] + '/assets/' + parts.slice(1).join('/'));
      possiblePaths.push('users/' + inputName);
    }
  } else {
    possiblePaths.push('projects/' + inputName + '/assets');
    possiblePaths.push('users/' + inputName);
  }

  function tryPath(idx) {
    if (idx >= possiblePaths.length) {
      statusBox(LANG === 'EN' ? 'No shapefile assets found in that path.' : 'Tidak ditemukan aset shapefile pada path tersebut.', 'error');
      dropdownWidget.items().reset([TXT[LANG].selEmpty]);
      dropdownWidget.setValue(TXT[LANG].selEmpty);
      return;
    }
    var currentPath = possiblePaths[idx];
    statusBox((LANG === 'EN' ? 'Scanning: ' : 'Memindai: ') + currentPath, 'info');
    ee.data.getList({ id: currentPath }, function(list, err) {
      if (err || !list) {
        tryPath(idx + 1);
        return;
      }
      var tables = [];
      list.forEach(function(asset) {
        var t = String(asset.type).toUpperCase();
        if (t === 'TABLE' || t === 'FEATURECOLLECTION' || t === 'FEATURE_COLLECTION') {
          tables.push(asset.id);
        }
      });
      if (tables.length === 0) {
        tryPath(idx + 1);
      } else {
        dropdownWidget.items().reset(tables);
        dropdownWidget.setValue(tables[0]);
        statusBox((LANG === 'EN' ? 'Found ' : 'Ditemukan ') + tables.length + ' asset(s).', 'success');
      }
    });
  }
  tryPath(0);
}

function loadSelectedAsset() {
  var assetId = selRoiAsset.getValue();
  if (!assetId || assetId.indexOf('--') > -1 || assetId.indexOf('...') > -1) {
    statusBox(LANG === 'EN' ? 'Select a valid vector asset first.' : 'Pilih aset vektor yang valid terlebih dahulu.', 'warn');
    return;
  }
  statusBox(LANG === 'EN' ? 'Loading selected asset...' : 'Memuat aset terpilih...', 'info');
  try {
    var asset = ee.FeatureCollection(assetId);
    asset.size().evaluate(function(sz, err) {
      if (err || !sz) {
        statusBox(LANG === 'EN' ? 'Failed to load asset.' : 'Gagal memuat aset.', 'error');
        return;
      }
      applyRoiLayer(asset, 'AOI Asset');
      statusBox((LANG === 'EN' ? 'Asset loaded (' : 'Aset dimuat (') + sz + (LANG === 'EN' ? ' feature(s)).' : ' fitur).'), 'success');
    });
  } catch (e) {
    statusBox(LANG === 'EN' ? 'Invalid asset ID.' : 'ID aset tidak valid.', 'error');
  }
}

function clearGeometry() {
  clearOldResults();
  STATE.roi = null;
  if (STATE.roiLayer) {
    mainMap.remove(STATE.roiLayer);
    STATE.roiLayer = null;
  }
  resetDrawingLayer();
  statusBox(LANG === 'EN' ? 'AOI cleared. Load or draw a new boundary.' : 'AOI dihapus. Muat atau gambar batas baru.', 'info');
}

function drawPolygon() {
  clearGeometry();
  drawingTools.setShape('polygon');
  drawingTools.draw();
  statusBox(LANG === 'EN' ? 'Drawing polygon — click vertices on map.' : 'Mode poligon — klik titik batas di peta.', 'warn');
}

function drawRectangle() {
  clearGeometry();
  drawingTools.setShape('rectangle');
  drawingTools.draw();
  statusBox(LANG === 'EN' ? 'Drawing rectangle — drag box on map.' : 'Mode kotak — tarik kotak area di peta.', 'warn');
}

drawingTools.onDraw(ui.util.debounce(function() {
  var layers = drawingTools.layers();
  if (layers.length() > 0 && layers.get(0).geometries().length() > 0) {
    var geom = layers.get(0).geometries().get(0);
    var fc = ee.FeatureCollection([ee.Feature(geom)]);
    layers.get(0).setShown(false);
    drawingTools.setShape(null);
    applyRoiLayer(fc, 'Custom AOI');
    statusBox(LANG === 'EN' ? 'Custom AOI ready — click Process LST Map.' : 'AOI siap — klik Proses Peta LST.', 'success');
  }
}, 400));

// -----------------------------------------------------------------------------
// 9. MULTI-SENSOR THERMAL PREPROCESSING ENGINE (CELSIUS)
// -----------------------------------------------------------------------------
function prepLandsatThermal(collectionId, thermalBand, hasCirrusBit, startDate, endDate, geom, maxCloud) {
  return ee.ImageCollection(collectionId)
    .filterDate(startDate, endDate)
    .filterBounds(geom)
    .filter(ee.Filter.lt('CLOUD_COVER', maxCloud))
    .map(function(img) {
      var qa = img.select('QA_PIXEL');
      var dilatedCloud = qa.bitwiseAnd(1 << 1).eq(0);
      var cloud = qa.bitwiseAnd(1 << 3).eq(0);
      var shadow = qa.bitwiseAnd(1 << 4).eq(0);
      var mask = dilatedCloud.and(cloud).and(shadow);
      if (hasCirrusBit) {
        mask = mask.and(qa.bitwiseAnd(1 << 2).eq(0));
      }
      var lstC = img.select(thermalBand)
        .multiply(0.00341802)
        .add(149.0)
        .subtract(273.15)
        .rename('LST_C');
      var valid = lstC.gt(-50).and(lstC.lt(80));
      return lstC.updateMask(mask.and(valid)).copyProperties(img, ['system:time_start']);
    });
}

function buildThermalCollection(sensorKey, year, geom, maxCloud) {
  var startDate = ee.Date.fromYMD(year, 1, 1);
  var endDate = ee.Date.fromYMD(year + 1, 1, 1);
  var spec = SENSORS[sensorKey];

  if (spec.family === 'LANDSAT') {
    if (sensorKey === 'LANDSAT_9') {
      return prepLandsatThermal('LANDSAT/LC09/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud);
    }
    if (sensorKey === 'LANDSAT_8') {
      return prepLandsatThermal('LANDSAT/LC08/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud);
    }
    if (sensorKey === 'LANDSAT_89') {
      var l8 = prepLandsatThermal('LANDSAT/LC08/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud);
      var l9 = prepLandsatThermal('LANDSAT/LC09/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud);
      return l8.merge(l9);
    }
    if (sensorKey === 'LANDSAT_57') {
      var l5 = prepLandsatThermal('LANDSAT/LT05/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud);
      var l7 = prepLandsatThermal('LANDSAT/LE07/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud);
      return l5.merge(l7);
    }
    // LANDSAT_AUTO
    if (year >= 2021) {
      return prepLandsatThermal('LANDSAT/LC08/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud)
        .merge(prepLandsatThermal('LANDSAT/LC09/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud));
    }
    if (year >= 2013) {
      return prepLandsatThermal('LANDSAT/LC08/C02/T1_L2', 'ST_B10', true, startDate, endDate, geom, maxCloud);
    }
    if (year <= 2011) {
      return prepLandsatThermal('LANDSAT/LT05/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud)
        .merge(prepLandsatThermal('LANDSAT/LE07/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud));
    }
    // 2012 bridge year (L5 ended May 2012, L7 fills gap before L8 in 2013)
    return prepLandsatThermal('LANDSAT/LT05/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud)
      .merge(prepLandsatThermal('LANDSAT/LE07/C02/T1_L2', 'ST_B6', false, startDate, endDate, geom, maxCloud));
  }

  if (spec.family === 'MODIS') {
    return ee.ImageCollection(spec.collection)
      .filterDate(startDate, endDate)
      .filterBounds(geom)
      .map(function(img) {
        var raw = img.select(spec.band);
        var qc = img.select(spec.qcBand);
        // Bits 0-1: 0 = good quality, 1 = other/acceptable quality
        var qaOk = qc.bitwiseAnd(3).lte(1);
        var lstC = raw.multiply(0.02).subtract(273.15).rename('LST_C');
        var valid = raw.gt(0).and(lstC.gt(-50)).and(lstC.lt(80));
        return lstC.updateMask(qaOk.and(valid)).copyProperties(img, ['system:time_start']);
      });
  }

  // NASA VIIRS VNP21A1D / VNP21A1N (LST_1KM is stored directly in Kelvin in GEE)
  return ee.ImageCollection(spec.collection)
    .filterDate(startDate, endDate)
    .filterBounds(geom)
    .map(function(img) {
      var raw = img.select(spec.band);
      var qc = img.select(spec.qcBand);
      var mandatoryQa = qc.bitwiseAnd(3).lte(1);
      var cloudFree = qc.rightShift(4).bitwiseAnd(3).eq(0);
      var lstC = raw.subtract(273.15).rename('LST_C');
      var valid = raw.gt(200).and(raw.lt(360)).and(lstC.gt(-50)).and(lstC.lt(80));
      return lstC.updateMask(mandatoryQa.and(cloudFree).and(valid)).copyProperties(img, ['system:time_start']);
    });
}

function renderMapLayer() {
  if (STATE.lstLayer) {
    mainMap.remove(STATE.lstLayer);
    STATE.lstLayer = null;
  }
  if (!STATE.lstRawImg || !STATE.classifiedImg) return;

  if (STATE.visMode === 'CONTINUOUS') {
    STATE.lstLayer = ui.Map.Layer(
      STATE.lstRawImg,
      { min: 15, max: 40, palette: CFG.continuousPalette },
      STATE.layerName + ' (°C)',
      true,
      STATE.opacity
    );
  } else {
    var palette = CFG.classes.map(function(c) { return c.color; });
    STATE.lstLayer = ui.Map.Layer(
      STATE.classifiedImg,
      { min: 1, max: 5, palette: palette },
      STATE.layerName + ' (Zones)',
      true,
      STATE.opacity
    );
  }
  mainMap.add(STATE.lstLayer);
}

function runAnalysis() {
  if (!STATE.roi) {
    statusBox(LANG === 'EN' ? 'Load or draw an AOI first.' : 'Muat atau gambar AOI terlebih dahulu.', 'warn');
    return;
  }

  clearOldResults();
  var sensorKey = selSensor.getValue() || CFG.defaultSensor;
  var spec = SENSORS[sensorKey] || SENSORS[CFG.defaultSensor];
  var year = parseInt(selYear.getValue(), 10);

  STATE.selectedSensor = spec.key;
  STATE.selectedYear = year;
  STATE.activeScale = spec.scale;
  STATE.activeSensorTag = spec.fileTag;
  STATE.layerName = 'LST_' + spec.fileTag + '_' + year;

  var loadingMsg = (LANG === 'EN' ? 'Loading ' : 'Memuat ') + spec.shortName + ' ' + year;
  if (spec.usesCloudSlider) {
    loadingMsg += ' (<' + STATE.maxCloud + '% ' + (LANG === 'EN' ? 'cloud' : 'awan') + ')...';
  } else {
    loadingMsg += ' (QC ' + (LANG === 'EN' ? 'filtered' : 'terfilter') + ')...';
  }
  statusBox(loadingMsg, 'info');

  var geom = STATE.roi.geometry();
  var collection = buildThermalCollection(spec.key, year, geom, STATE.maxCloud);

  collection.size().evaluate(function(size, err) {
    if (err || !size || size === 0) {
      statusBox(
        spec.usesCloudSlider
          ? (LANG === 'EN'
              ? 'No scenes found (<' + STATE.maxCloud + '% cloud). Increase cloud slider or try another year.'
              : 'Tidak ada citra (<' + STATE.maxCloud + '% awan). Naikkan batas awan atau coba tahun lain.')
          : (LANG === 'EN'
              ? 'No images found for ' + spec.shortName + ' in ' + year + '.'
              : 'Tidak ada citra ' + spec.shortName + ' pada tahun ' + year + '.'),
        'error'
      );
      return;
    }

    STATE.sceneCount = size;
    lblScenesVal.setValue(String(size));
    lblScaleVal.setValue(spec.scale >= 1000 ? (spec.scale / 1000) + 'km' : spec.scale + 'm');

    var lstCelsius = collection.median().clip(geom).rename('LST_C');
    STATE.lstRawImg = lstCelsius;

    var classified = ee.Image(1)
      .where(lstCelsius.gte(20).and(lstCelsius.lt(25)), 2)
      .where(lstCelsius.gte(25).and(lstCelsius.lt(30)), 3)
      .where(lstCelsius.gte(30).and(lstCelsius.lt(35)), 4)
      .where(lstCelsius.gte(35), 5)
      .updateMask(lstCelsius.mask())
      .rename('lst_class');

    STATE.classifiedImg = classified;
    renderMapLayer();

    if (!STATE.rightPanelShown) {
      STATE.rightPanelShown = true;
      rightPanel.style().set('shown', true);
      btnToggleResults.setLabel(TXT[LANG].btnToggleHide);
    }

    statusBox(
      (LANG === 'EN' ? 'Composite ready (' : 'Komposit siap (') + size +
        (LANG === 'EN' ? ' images). Computing stats...' : ' citra). Menghitung statistik...'),
      'info'
    );
    calculateAnalytics();
  });
}

// -----------------------------------------------------------------------------
// 10. THERMAL KPIs, ZONAL AREA BREAKDOWN & CHARTS
// -----------------------------------------------------------------------------
function calculateAnalytics() {
  if (!STATE.classifiedImg || !STATE.lstRawImg || !STATE.roi) return;

  var spec = SENSORS[STATE.selectedSensor] || SENSORS[CFG.defaultSensor];
  var scaleLabel = spec.scale >= 1000 ? (spec.scale / 1000) + 'km' : spec.scale + 'm';

  areaCard.clear();
  areaCard.add(lblD(
    LANG === 'EN'
      ? 'Computing ' + scaleLabel + ' zonal statistics...'
      : 'Menghitung statistik zona ' + scaleLabel + '...',
    '11px', THEME.textMuted, false, '0'
  ));
  kpiMean.valueLabel.setValue('...');
  kpiRange.valueLabel.setValue('...');
  lblAreaVal.setValue('...');

  var geom = STATE.roi.geometry();

  var tempReducer = ee.Reducer.mean()
    .combine({ reducer2: ee.Reducer.minMax(), sharedInputs: true });

  STATE.lstRawImg.reduceRegion({
    reducer: tempReducer,
    geometry: geom,
    scale: spec.statsScale,
    maxPixels: 1e13,
    tileScale: 16
  }).evaluate(function(res, err) {
    if (err || !res || res.LST_C_mean === null || res.LST_C_mean === undefined) {
      kpiMean.valueLabel.setValue('N/A');
      kpiRange.valueLabel.setValue('N/A');
      return;
    }
    kpiMean.valueLabel.setValue(Number(res.LST_C_mean).toFixed(1) + '°C');
    kpiRange.valueLabel.setValue(Number(res.LST_C_min).toFixed(1) + ' / ' + Number(res.LST_C_max).toFixed(1) + '°C');
  });

  var areaImg = ee.Image.pixelArea().addBands(STATE.classifiedImg);
  areaImg.reduceRegion({
    reducer: ee.Reducer.sum().group({ groupField: 1, groupName: 'class_value' }),
    geometry: geom,
    scale: spec.scale,
    maxPixels: 1e13,
    tileScale: 16
  }).evaluate(function(result, err) {
    areaCard.clear();
    if (err || !result) {
      areaCard.add(lblD(
        LANG === 'EN' ? 'Calculation timed out (AOI too large for 30m). Try MODIS/VIIRS 1km or a smaller AOI.' : 'Kalkulasi timeout (AOI terlalu luas untuk 30m). Coba MODIS/VIIRS 1km atau AOI lebih kecil.',
        '11px', THEME.dangerText, true, '0'
      ));
      statusBox(LANG === 'EN' ? 'Area calculation timed out.' : 'Kalkulasi luas timeout.', 'error');
      return;
    }

    var groups = result.groups || [];
    var areaDict = {};
    groups.forEach(function(g) { areaDict[g.class_value] = g.sum; });

    var totalHa = 0;
    var dt = {
      cols: [
        { id: 'zone', label: 'Zone', type: 'string' },
        { id: 'area', label: 'Area (Ha)', type: 'number' },
        { id: 'style', role: 'style', type: 'string' }
      ],
      rows: []
    };
    var pieColors = [];

    CFG.classes.forEach(function(cls) {
      var areaHa = (areaDict[cls.value] || 0) / 10000;
      totalHa += areaHa;
      if (areaHa > 0) {
        dt.rows.push({ c: [{ v: cls.shortLbl }, { v: Number(areaHa.toFixed(2)) }, { v: cls.color }] });
        pieColors.push(cls.color);
      }
    });

    lblAreaVal.setValue(totalHa >= 1000 ? (totalHa / 1000).toFixed(1) + 'k Ha' : totalHa.toFixed(1) + ' Ha');

    areaCard.add(lblD(TXT[LANG].secZones, '11.5px', THEME.textPrimary, true, '0 0 6px 0'));

    if (totalHa === 0) {
      areaCard.add(lblD(
        LANG === 'EN'
          ? 'All pixels were cloud-masked in this AOI. Try increasing cloud cover or switching to MODIS/VIIRS.'
          : 'Semua piksel tertutup awan di AOI ini. Naikkan batas awan atau pindah ke MODIS/VIIRS.',
        '10.5px', THEME.warnText, false, '0'
      ));
      statusBox(LANG === 'EN' ? 'No cloud-free pixels in AOI.' : 'Tidak ada piksel bebas awan di AOI.', 'warn');
      return;
    }

    CFG.classes.forEach(function(cls) {
      var areaHa = (areaDict[cls.value] || 0) / 10000;
      if (areaHa <= 0) return;
      var pct = totalHa > 0 ? (areaHa / totalHa) * 100 : 0;

      var swatch = ui.Label('', {
        backgroundColor: cls.color,
        width: '10px',
        height: '10px',
        borderRadius: '2px',
        margin: '4px 8px 0 0',
        padding: '0'
      });
      var nameLbl = lblD(cls.shortLbl, '11px', THEME.textPrimary, false, '1px 0');
      nameLbl.style().set('width', '74px');
      var valLbl = ui.Label(areaHa.toFixed(1) + ' Ha (' + pct.toFixed(1) + '%)', {
        fontSize: '11px',
        fontWeight: 'bold',
        color: THEME.textPrimary,
        stretch: 'horizontal',
        textAlign: 'right',
        margin: '1px 0',
        backgroundColor: '#00000000'
      });
      areaCard.add(ui.Panel([swatch, nameLbl, valLbl], ui.Panel.Layout.flow('horizontal'), {
        stretch: 'horizontal',
        margin: '2px 0',
        backgroundColor: '#00000000'
      }));
    });

    areaCard.add(sep('8px 0'));
    areaCard.add(lblD(TXT[LANG].secCharts, '11.5px', THEME.textPrimary, true, '0 0 6px 0'));

    var barChart = ui.Chart(dt, 'ColumnChart', {
      title: LANG === 'EN' ? 'Area by Temperature Zone (Ha)' : 'Luas per Zona Suhu (Ha)',
      titleTextStyle: { color: THEME.textPrimary, fontSize: 11, bold: true },
      legend: { position: 'none' },
      vAxis: {
        title: LANG === 'EN' ? 'Hectares' : 'Hektar',
        textStyle: { color: THEME.textSecondary, fontSize: 10 },
        titleTextStyle: { color: THEME.textSecondary, fontSize: 10 },
        gridlines: { color: THEME.border }
      },
      hAxis: {
        textStyle: { color: THEME.textSecondary, fontSize: 10 }
      },
      backgroundColor: THEME.cardBg,
      chartArea: { backgroundColor: THEME.cardBg, width: '76%', height: '66%' }
    });
    barChart.style().set({
      stretch: 'horizontal',
      height: '190px',
      margin: '0 0 8px 0',
      border: '1px solid ' + THEME.border,
      borderRadius: '6px'
    });

    var pieChart = ui.Chart(dt, 'PieChart', {
      title: LANG === 'EN' ? 'Zone Proportion (%)' : 'Proporsi Zona (%)',
      titleTextStyle: { color: THEME.textPrimary, fontSize: 11, bold: true },
      pieHole: 0.42,
      colors: pieColors,
      backgroundColor: THEME.cardBg,
      legend: { textStyle: { color: THEME.textPrimary, fontSize: 10 } },
      pieSliceTextStyle: { color: THEME.cardBg, fontSize: 10 },
      chartArea: { width: '90%', height: '74%' }
    });
    pieChart.style().set({
      stretch: 'horizontal',
      height: '190px',
      margin: '0',
      border: '1px solid ' + THEME.border,
      borderRadius: '6px'
    });

    areaCard.add(barChart);
    areaCard.add(pieChart);

    statusBox(
      spec.shortName + ' ' + STATE.selectedYear + (LANG === 'EN' ? ' ready (' : ' siap (') +
        STATE.sceneCount + (LANG === 'EN' ? ' images).' : ' citra).'),
      'success'
    );
  });
}

// -----------------------------------------------------------------------------
// 11. CLICK-TO-INSPECT EXACT PIXEL TEMPERATURE (°C)
// -----------------------------------------------------------------------------
mainMap.onClick(function(coords) {
  if (!STATE.lstRawImg) return;
  var pt = ee.Geometry.Point([coords.lon, coords.lat]);
  statusBox(LANG === 'EN' ? 'Sampling pixel °C...' : 'Membaca suhu piksel...', 'info');
  STATE.lstRawImg.reduceRegion({
    reducer: ee.Reducer.first(),
    geometry: pt,
    scale: STATE.activeScale
  }).evaluate(function(res, err) {
    if (err || !res || res.LST_C === null || res.LST_C === undefined) {
      statusBox(LANG === 'EN' ? 'No LST data at clicked point.' : 'Tidak ada data LST di titik klik.', 'warn');
      return;
    }
    var val = Number(res.LST_C).toFixed(2);
    statusBox(
      coords.lat.toFixed(4) + ', ' + coords.lon.toFixed(4) + '  |  LST: ' + val + ' °C (' +
        (STATE.activeScale >= 1000 ? '1km' : '30m') + ')',
      'success'
    );
  });
});

// -----------------------------------------------------------------------------
// 12. EXPORT CONTINUOUS CELSIUS GEOTIFF (NATIVE SENSOR SCALE)
// -----------------------------------------------------------------------------
function submitExportTask() {
  if (!STATE.lstRawImg || !STATE.roi) {
    statusBox(LANG === 'EN' ? 'Process an LST map before exporting.' : 'Proses peta LST sebelum ekspor.', 'warn');
    return;
  }

  var baseName = (inpTaskName.getValue() || 'Thermal_LST_Celsius').replace(/\s+/g, '_');
  var tName = baseName + '_' + STATE.activeSensorTag + '_' + STATE.selectedYear;
  var folder = inpExportFolder.getValue() || 'GEE_Exports';
  var region = STATE.roi.geometry().bounds();

  if (selExportDest.getValue() === 'Google Drive') {
    Export.image.toDrive({
      image: STATE.lstRawImg,
      description: tName,
      folder: folder,
      fileNamePrefix: tName,
      region: region,
      scale: STATE.activeScale,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
    statusBox(LANG === 'EN' ? 'Export queued to Drive (check Tasks tab).' : 'Ekspor Drive masuk antrean (buka tab Tasks).', 'success');
  } else {
    var assetPath = folder.replace(/\/$/, '') + '/' + tName;
    Export.image.toAsset({
      image: STATE.lstRawImg,
      description: tName,
      assetId: assetPath,
      region: region,
      scale: STATE.activeScale,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
    statusBox(LANG === 'EN' ? 'Export queued to Asset (check Tasks tab).' : 'Ekspor Asset masuk antrean (buka tab Tasks).', 'success');
  }
}

// Initialize UI
switchLang('EN');
