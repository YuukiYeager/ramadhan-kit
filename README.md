# Ramadhan Kit

Pendamping ibadah harian Ramadhan yang **ringan, tenang, 100% bebas iklan, tanpa login, dan offline-first**. Dibangun dengan **Vanilla HTML5, CSS3, dan ES6 Modules** tanpa *framework*, tanpa *bundler*, dan tanpa dependensi `npm`.

## Fitur Utama

### 1. Hari Ini (`Worship Cockpit`)
- **Jadwal Salat & Hitung Mundur Live**: Mengambil data dari AlAdhan API (`method=20` Kemenag RI), di-cache harian, dilengkapi jadwal cadangan offline, tombol **Bagikan Jadwal ke WhatsApp**, serta banner hangat **Selamat Berbuka Puasa** saat Maghrib tiba.
- **Tema Otomatis (Siang / Senja / Malam)** & **Mode 10 Malam Terakhir**.
- **Mode Uzur / Haid**: mengganti checklist dengan amalan lembut (*dzikir, murattal, sedekah, doa*), menandai hari di Peta 30 Hari, dan otomatis terhubung ke Pelacak Qadha.
- **Mode Energi Rendah** & **Kustomisasi Micro-Habits** pribadi.
- **Khatam Al-Qur'an Cerdas**: target 1×/2×/kustom, bookmark *Terakhir Baca*, kalkulator kejar target otomatis, dan tombol **Salin Laporan Tadarus (ODOJ)**.
- **Hidrasi 2-4-2** (8 gelas), **Celengan Sedekah** (+ *Ide Kebaikan Acak*), **Muhasabah 1 Baris**, dan pratinjau cepat **Doa Pribadi** menjelang berbuka.

### 2. Al-Qur'an, Dzikir & Mode Fokus
- **Al-Qur'an Digital**: daftar 114 surah (`equran.id` v2 API + cache offline & 4 surah bawaan), pencarian, murottal audio, tandai ayat terakhir baca, tombol tambah halaman ke Tracker, dan **Mode Fokus Baca** bebas distraksi.
- **Tasbih Digital**: target `33 / 99 / 100`, **Mode Beruntun 33-33-33-1**, getar *haptic*, suara sintetis Web Audio API, *Wake Lock*, **Suara Hujan Lembut** sintetis (offline), dan **Mode Fokus / Khusyuk**.
- **Dzikir & Doa Lengkap**: kategori (*Puasa, Pagi & Petang, Malam, Mudik*) dengan mini-counter per kartu, tombol *Dengarkan* (Web Speech API), plus **Mode Fokus Terpandu** untuk **Dzikir Pagi & Petang** dan **Dzikir Setelah Salat**.
- **Brankas Doa Pribadi**: simpan daftar doa spesifik berdasarkan kategori.

### 3. Alat Ramadhan
- **Kalkulator Zakat Fitrah, Fidyah & Zakat Mal** (cek nisab 85 g emas otomatis).
- **Jadwal Imsakiyah 30 Hari** (tersimpan offline + **Cetak / PDF**).
- **Arah Kiblat** (*great-circle bearing* + kompas sensor & GPS).
- **Pelacak Qadha Puasa** (sinkron dengan Mode Uzur/Haid).
- **Persiapan Lebaran & Mudik**.
- **Panduan Kilat** (Tarawih/Witir, Salat Idul Fitri, I'tikaf) & **Kalkulator Jam Tidur / Bangun Sahur**.

### 4. Peta 30 Hari & Studio Kartu
- **Lantern Grid 30 Hari** (mendukung pengaturan **Tanggal 1 Ramadhan**, status **Uzur**, dan riwayat **Muhasabah** saat mengetuk hari).
- **Studio Kartu Siap Bagikan**: 4 template (*Progres 30 Hari*, *Kutipan Hari Ini*, *Ucapan Lebaran*, **Ramadhan Wrapped**), ukuran Feed (`1080×1350`) & Story (`1080×1920`), **Unduh PNG**, dan **Web Share API**.

### Pengaturan & Privasi
- 15 kota populer Indonesia, GPS, & **Kalibrasi Manual (−5 s.d. +5 mnt)**.
- Pengaturan **Ukuran Font Arab**, tampilkan/sembunyikan **Latin & Arti**.
- **PIN 4 Digit Lokal**, **Ekspor / Impor JSON**, pengingat browser, **PWA Offline (`sw.js` Stale-While-Revalidate)**.

## Menjalankan Secara Lokal

```bash
python -m http.server 8000
# atau
npx serve .
```

Lalu buka `http://localhost:8000`.
