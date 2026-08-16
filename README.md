# 🌡️ Landsat 8 LST Explorer

Aplikasi Google Earth Engine (GEE) interaktif untuk menghitung, memvisualisasikan, dan mengekspor **Suhu Permukaan Daratan (Land Surface Temperature / LST)** dalam satuan Celsius menggunakan citra **Landsat 8 Collection 2 Level 2**, lengkap dengan statistik zona suhu dan grafik otomatis.

🔗 **Live App:** [Landsat 8 Lst Explorer](https://ee-rdhgstwnn18.projects.earthengine.app/view/landsat-8-lst-explorer)

---

## 📌 Latar Belakang

LST adalah salah satu parameter penting dalam analisis perubahan iklim mikro, urban heat island, dan pemantauan kondisi lingkungan. Aplikasi ini dikembangkan untuk mempermudah ekstraksi nilai suhu permukaan dari citra Landsat 8 tanpa perlu coding manual di GEE Code Editor — cukup gambar area, pilih tahun, dan proses.

---

## ✨ Fitur Utama

- 🗺️ **Area of Interest (AOI):** Dukungan Dual-Source AOI melalui pencarian otomatis batas administrasi global (FAO GAUL 2015 tingkat Negara, Provinsi, hingga Kabupaten/Kota), impor Shapefile langsung dari GEE Asset pribadi, serta fitur digitasi manual (gambar poligon/kotak) interaktif di peta.
- 📅 **Rentang Tahun:** analisis tersedia dari 2013 (awal operasional Landsat 8) hingga tahun berjalan.
- 🌡️ **Kalibrasi Suhu Otomatis:** konversi band termal `ST_B10` ke satuan Celsius menggunakan formula kalibrasi resmi Landsat Collection 2 Level 2.
- 📊 **Statistik & Grafik Otomatis:** luas area (Ha) per zona suhu (< 20°C hingga > 35°C), lengkap dengan bar chart dan pie chart.
- ⬇️ **Ekspor Raster:** ekspor hasil LST (nilai asli Celsius, bukan kelas) ke Google Drive atau GEE Asset, resolusi 30m.
- 🌐 **Bilingual:** antarmuka tersedia dalam Bahasa Inggris & Indonesia (tombol EN/ID di peta).

---

## 🛠️ Teknologi

- **Platform:** Google Earth Engine (GEE App / UI API)
- **Bahasa:** JavaScript (Earth Engine API)
- **Sumber Data:** `LANDSAT/LC08/C02/T1_L2` (USGS Landsat 8 Collection 2, Tier 1, Level 2)

---

## 🧭 Cara Penggunaan

1. Gambar AOI menggunakan tool poligon/kotak, atau muat dari GEE Asset.
2. Pilih tahun analisis.
3. Klik **PROCESS LST MAP** — peta suhu, statistik area, dan grafik akan otomatis muncul.
4. (Opsional) Atur nama file/folder ekspor, lalu klik **SUBMIT EXPORT** untuk mengunduh raster suhu ke Drive/Asset.

---

## 👤 Author

**Ridho Gustiawan** — GIS / Remote Sensing Analyst
[GitHub](https://github.com/rdhgstwn) · [LinkedIn](https://www.linkedin.com/in/rdhgstwn)