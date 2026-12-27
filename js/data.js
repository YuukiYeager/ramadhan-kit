/**
 * Static data & defaults for Ramadhan Kit.
 * Five time-anchored worship phases with 2-minute micro-habits.
 */

export const DEFAULT_LOCATION = {
  city: 'Jakarta',
  country: 'Indonesia',
};

export const FALLBACK_PRAYER_DATA = {
  timings: {
    Imsak: '04:32',
    Fajr: '04:42',
    Sunrise: '05:56',
    Dhuhr: '12:04',
    Asr: '15:18',
    Maghrib: '18:08',
    Isha: '19:18',
  },
  hijri: {
    day: '1',
    month: 'Ramadan',
    year: '1448',
    weekday: 'Al-Ahad',
  },
  isFallback: true,
};

export const PRAYER_PILLS = [
  { key: 'Fajr', label: 'Subuh' },
  { key: 'Dhuhr', label: 'Dzuhur' },
  { key: 'Asr', label: 'Ashar' },
  { key: 'Maghrib', label: 'Maghrib' },
  { key: 'Isha', label: 'Isya' },
];

export const QURAN_TOTAL_PAGES = 604;

export const QURAN_TARGETS = [
  { id: '1x', label: '1x Khatam', pagesPerDay: 20, note: '4 hal / salat' },
  { id: '2x', label: '2x Khatam', pagesPerDay: 40, note: '8 hal / salat' },
  { id: 'custom', label: 'Kustom', pagesPerDay: 10, note: 'Atur sendiri' },
];

export const WORSHIP_PHASES = [
  {
    id: 'sahur-subuh',
    label: 'Sahur & Subuh',
    shortLabel: 'Sahur',
    timeRange: '03:00 – 06:00',
    arabicCue: 'بَارَكَ اللهُ فِي سَحُورِكُمْ',
    subtitle: 'Mulai hari dengan tenang, niat lurus, dan keberkahan sahur.',
    habits: [
      {
        id: 'sahur-niat',
        title: 'Niat puasa & minum air hangat',
        detail: 'Awali sahur dengan basmalah dan hidrasi cukup.',
        duration: '1 mnt',
      },
      {
        id: 'sahur-istighfar',
        title: 'Istighfar 10× menjelang Subuh',
        detail: 'أَسْتَغْفِرُ اللهَ الْعَظِيمَ — waktu terbaik memohon ampun.',
        duration: '1 mnt',
      },
      {
        id: 'sahur-qabliyah',
        title: 'Salat sunnah Qabliyah Subuh',
        detail: 'Dua rakaat ringan sebelum Subuh.',
        duration: '2 mnt',
      },
      {
        id: 'sahur-tilawah',
        title: 'Tilawah pembuka (4 halaman)',
        detail: 'Setor porsi Al-Qur’an pertama selagi pikiran jernih.',
        duration: '5 mnt',
      },
    ],
  },
  {
    id: 'pagi-dhuha',
    label: 'Pagi & Dhuha',
    shortLabel: 'Pagi',
    timeRange: '06:00 – 11:30',
    arabicCue: 'أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلَامِ',
    subtitle: 'Jaga energi pagi dengan dzikir singkat dan langkah kebaikan.',
    habits: [
      {
        id: 'pagi-dzikir',
        title: 'Dzikir pagi ringkas',
        detail: 'Baca Ayat Kursi + Al-Ikhlas, Al-Falaq, An-Nas.',
        duration: '2 mnt',
      },
      {
        id: 'pagi-dhuha',
        title: 'Salat Dhuha 2 rakaat',
        detail: 'Jeda sejenak di sela aktivitas pagi.',
        duration: '3 mnt',
      },
      {
        id: 'pagi-sedekah',
        title: 'Sedekah ringan pagi ini',
        detail: 'Sisihkan receh, transfer kecil, atau berbagi makanan.',
        duration: '1 mnt',
      },
    ],
  },
  {
    id: 'siang-dzuhur-ashar',
    label: 'Siang & Dzuhur-Ashar',
    shortLabel: 'Siang',
    timeRange: '11:30 – 16:30',
    arabicCue: 'وَاذْكُرُوا اللهَ كَثِيرًا',
    subtitle: 'Tahan ritme, jaga lisan, dan segarkan hati di tengah hari.',
    habits: [
      {
        id: 'siang-rawatib',
        title: 'Salat tepat waktu + sunnah',
        detail: 'Luangkan 2 rakaat Qabliyah atau Ba’diyah Dzuhur.',
        duration: '4 mnt',
      },
      {
        id: 'siang-qailulah',
        title: 'Istirahat singkat (Qailulah)',
        detail: 'Pejamkan mata 10–15 menit agar tubuh kembali segar.',
        duration: '10 mnt',
      },
      {
        id: 'siang-shalawat',
        title: 'Shalawat 10× & jaga lisan',
        detail: 'Tarik napas sebelum membalas pesan atau ucapan.',
        duration: '1 mnt',
      },
      {
        id: 'siang-tilawah',
        title: 'Tilawah sela (4 halaman)',
        detail: 'Ambil porsi kecil seusai Dzuhur atau Ashar.',
        duration: '5 mnt',
      },
    ],
  },
  {
    id: 'menjelang-berbuka',
    label: 'Menjelang Berbuka',
    shortLabel: 'Berbuka',
    timeRange: '16:30 – 19:00',
    arabicCue: 'لِلصَّائِمِ فَرْحَتَانِ',
    subtitle: 'Waktu mustajab untuk doa, syukur, dan berbuka secukupnya.',
    habits: [
      {
        id: 'buka-dzikir-petang',
        title: 'Dzikir petang singkat',
        detail: 'Sayyidul istighfar & doa perlindungan sore.',
        duration: '2 mnt',
      },
      {
        id: 'buka-doa',
        title: 'Tulis & panjatkan 3 doa utama',
        detail: 'Doa orang berpuasa saat berbuka tidak tertolak.',
        duration: '2 mnt',
      },
      {
        id: 'buka-kurma-air',
        title: 'Berbuka dengan kurma & air',
        detail: 'Awali perlahan dan baca doa berbuka puasa.',
        duration: '1 mnt',
      },
    ],
  },
  {
    id: 'malam-tarawih',
    label: 'Malam & Tarawih',
    shortLabel: 'Malam',
    timeRange: '19:00 – 03:00',
    arabicCue: 'قِيَامُ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا',
    subtitle: 'Tutup hari dengan tenang, Tarawih, dan muhasabah lembut.',
    habits: [
      {
        id: 'malam-tarawih',
        title: 'Salat Tarawih & Witir',
        detail: 'Kerjakan sesuai kemampuan, utamakan khusyuk.',
        duration: '15+ mnt',
      },
      {
        id: 'malam-mulk',
        title: 'Baca Al-Mulk / 4 hal terakhir',
        detail: 'Lengkapi target Khatam harian sebelum tidur.',
        duration: '5 mnt',
      },
      {
        id: 'malam-muhasabah',
        title: 'Muhasabah & maafkan hati',
        detail: 'Syukuri 1 kebaikan hari ini, maafkan sesama.',
        duration: '1 mnt',
      },
      {
        id: 'malam-tidur',
        title: 'Pasang alarm sahur & wudhu',
        detail: 'Siapkan niat bangun sahur sebelum memejamkan mata.',
        duration: '1 mnt',
      },
    ],
  },
];

/* ---- Phase 2: Dzikir, Tasbih & 10 Malam Terakhir ---- */

export const TASBIH_TARGETS = [33, 99, 100];

export const DZIKIR_CARDS = [
  {
    id: 'doa-berbuka',
    tag: 'Berbuka Puasa',
    title: 'Doa Berbuka',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    latin: 'Dzahabazh-zhama’u wabtallatil-‘urūqu wa tsabatal-ajru in syā’allāh.',
    meaning:
      'Telah hilang dahaga, urat-urat telah basah, dan pahala telah tetap insyaAllah.',
  },
  {
    id: 'dzikir-pagi-petang',
    tag: 'Pagi & Petang',
    title: 'Dzikir Ringkas Harian',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    latin: 'Subḥānallāhi wa biḥamdihi, subḥānallāhil-‘aẓīm.',
    meaning:
      'Mahasuci Allah dan segala puji bagi-Nya, Mahasuci Allah Yang Maha Agung.',
  },
  {
    id: 'doa-lailatul-qadar',
    tag: '10 Malam Terakhir',
    title: 'Doa Lailatul Qadar',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuḥibbul-‘afwa fa‘fu ‘annī.',
    meaning:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan mencintai pemaafan, maka maafkanlah aku.',
  },
];

export const LAST_TEN_NIGHTS_HIGHLIGHTS = [
  {
    title: 'Qiyamul Lail',
    detail: 'Perpanjang doa & rakaat dengan tenang sesuai kemampuan.',
  },
  {
    title: 'Doa Lailatul Qadar',
    detail: 'Ulangi “Allahumma innaka ‘afuwwun...” di sela malam.',
  },
  {
    title: 'Sedekah Malam',
    detail: 'Sisihkan kebaikan rutin di setiap malam ganjil maupun genap.',
  },
];
