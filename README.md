# Ramadhan Kit

Pendamping ibadah harian Ramadhan yang ringan, tenang, dan *mobile-first*. Dibangun dengan **Vanilla HTML5, CSS3, dan ES6 Modules** tanpa *framework*, tanpa *bundler*, dan tanpa dependensi `npm`.

## Fitur Utama

- **Jadwal Salat & Hitung Mundur Live**: Mengambil jadwal salat harian dan tanggal Hijriah dari AlAdhan API (`method=20` Kemenag RI), di-cache harian di `localStorage`, lengkap dengan jadwal cadangan offline dan modal ubah kota/negara.
- **Worship Cockpit Berbasis Waktu**: Otomatis mendeteksi fase ibadah (*Sahur & Subuh*, *Pagi & Dhuha*, *Siang & Dzuhur-Ashar*, *Menjelang Berbuka*, *Malam & Tarawih*) dengan *micro-habits* 2 menit dan tracker Khatam Al-Qur'an (`+4 Hal`, `+1 Hal`, target 1×/2×/kustom).
- **Muhasabah 1 Baris**: Catatan refleksi harian singkat yang tersimpan otomatis di perangkat.
- **Dzikir & Tasbih Digital**: Kartu doa kontekstual (Arab RTL dengan `Amiri`, latin, arti, dan tombol *Dengarkan* via Web Speech API) serta tasbih digital dengan target `33 / 99 / 100`, efek ripple, dan suara sintetis Web Audio API.
- **Peta 30 Hari & Kartu Progres**: *Lantern grid* 30 hari dengan gradasi cahaya lembut berdasarkan progres di `localStorage`, plus tombol **Unduh Kartu Progres** (`1080×1350` PNG via HTML5 Canvas).
- **Tema Siang / Malam & Mode 10 Malam Terakhir**: Tema default *Warm Parchment* dan toggle malam (`theme-night`) dengan sorotan *Qiyamul Lail*, *Doa Lailatul Qadar*, dan *Sedekah Malam*.
- **Zero-Login & Siap PWA**: Seluruh data tersimpan lokal di browser berdasarkan tanggal `YYYY-MM-DD`, dilengkapi `manifest.json` dan favicon SVG inline.

## Stack

- HTML5
- CSS3 (CSS Custom Properties, Flexbox/Grid, tanpa framework)
- Vanilla ES6 Modules (tanpa `package.json` / `node_modules`)
- Web Audio API, Web Speech API, Canvas API, `localStorage`

## Menjalankan Secara Lokal

Karena menggunakan ES6 module (`<script type="module">`), disarankan membuka proyek lewat server statis lokal:

```bash
# Opsi 1: Python
python -m http.server 8000

# Opsi 2: Node.js (npx)
npx serve .
```

Lalu buka `http://localhost:8000` di browser. (Anda juga dapat menggunakan ekstensi **Live Server** di VS Code.)

## Deployment (Vercel)

Proyek ini adalah static web app *zero-config*:
1. Push repositori ke GitHub.
2. Impor repositori di Vercel (Framework Preset: **Other**, Build Command: kosong, Output Directory: `.`).
3. Klik **Deploy**.
