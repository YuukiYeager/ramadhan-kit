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
    id: 'niat-puasa',
    category: 'puasa',
    tag: 'Sahur',
    title: 'Niat Puasa Ramadhan',
    repeat: 1,
    arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
    latin: 'Nawaitu shauma ghadin ‘an adā’i fardhi syahri ramadhāna hādzihis-sanati lillāhi ta‘ālā.',
    meaning:
      'Aku berniat puasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
  },
  {
    id: 'doa-sahur',
    category: 'puasa',
    tag: 'Sahur',
    title: 'Doa Sebelum Makan Sahur',
    repeat: 1,
    arabic: 'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ',
    latin: 'Bismillāhi wa ‘alā barakatillāh.',
    meaning: 'Dengan menyebut nama Allah dan atas keberkahan Allah.',
  },
  {
    id: 'doa-berbuka',
    category: 'puasa',
    tag: 'Berbuka Puasa',
    title: 'Doa Berbuka (Shahih)',
    repeat: 1,
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    latin: 'Dzahabazh-zhama’u wabtallatil-‘urūqu wa tsabatal-ajru in syā’allāh.',
    meaning:
      'Telah hilang dahaga, urat-urat telah basah, dan pahala telah tetap insyaAllah.',
  },
  {
    id: 'doa-berbuka-alt',
    category: 'puasa',
    tag: 'Berbuka Puasa',
    title: 'Doa Berbuka (Masyhur)',
    repeat: 1,
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِينَ',
    latin: 'Allāhumma laka shumtu wa bika āmantu wa ‘alā rizqika afthartu biraḥmatika yā arḥamar-rāḥimīn.',
    meaning:
      'Ya Allah, kepada-Mu aku berpuasa, kepada-Mu aku beriman, dan dengan rezeki-Mu aku berbuka dengan rahmat-Mu.',
  },
  {
    id: 'ayat-kursi',
    category: 'pagi-petang',
    tag: 'Pagi & Petang',
    title: 'Ayat Kursi (QS. Al-Baqarah: 255)',
    repeat: 1,
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ',
    latin: 'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm, lā ta’khudzuhū sinatuw wa lā naum, lahū mā fis-samāwāti wa mā fil-ardh.',
    meaning:
      'Allah, tidak ada tuhan selain Dia, Yang Mahahidup lagi terus-menerus mengurus (makhluk-Nya). Tidak mengantuk dan tidak tidur.',
  },
  {
    id: 'tiga-qul',
    category: 'pagi-petang',
    tag: 'Pagi & Petang',
    title: 'Al-Ikhlas (Ringkas 3 Qul)',
    repeat: 3,
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    latin: 'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad.',
    meaning:
      'Katakanlah: Dialah Allah Yang Maha Esa. Lanjutkan dengan membaca Al-Falaq & An-Nas masing-masing 3×.',
  },
  {
    id: 'sayyidul-istighfar',
    category: 'pagi-petang',
    tag: 'Pagi & Petang',
    title: 'Sayyidul Istighfar',
    repeat: 1,
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَسْتَغْفِرُكَ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin: 'Allāhumma anta rabbī lā ilāha illā anta khalaqtanī wa ana ‘abduka wa ana ‘alā ‘ahdika wa wa‘dika mastatha‘tu, astaghfiruka fa innahū lā yaghfirudz-dzunūba illā ant.',
    meaning:
      'Ya Allah, Engkau Tuhanku, tiada tuhan selain Engkau. Ampunilah aku karena tiada yang mengampuni dosa selain Engkau.',
  },
  {
    id: 'dzikir-pagi-petang',
    category: 'pagi-petang',
    tag: 'Pagi & Petang',
    title: 'Tasbih & Tahmid Harian',
    repeat: 33,
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    latin: 'Subḥānallāhi wa biḥamdihi, subḥānallāhil-‘aẓīm.',
    meaning:
      'Mahasuci Allah dan segala puji bagi-Nya, Mahasuci Allah Yang Maha Agung.',
  },
  {
    id: 'doa-tarawih',
    category: 'malam',
    tag: 'Malam & Tarawih',
    title: 'Dzikir Setelah Witir',
    repeat: 3,
    arabic: 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ',
    latin: 'Subḥānal-malikil-quddūs.',
    meaning:
      'Mahasuci Allah Raja Yang Maha Suci. (Dibaca 3× seusai salat Witir, keraskan pada bacaan ketiga).',
  },
  {
    id: 'doa-lailatul-qadar',
    category: 'malam',
    tag: '10 Malam Terakhir',
    title: 'Doa Lailatul Qadar',
    repeat: 3,
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuḥibbul-‘afwa fa‘fu ‘annī.',
    meaning:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan mencintai pemaafan, maka maafkanlah aku.',
  },
  {
    id: 'doa-safar',
    category: 'mudik',
    tag: 'Mudik & Perjalanan',
    title: 'Doa Safar (Perjalanan)',
    repeat: 1,
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ',
    latin: 'Subḥānal-ladzī sakhkhara lanā hādzā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn.',
    meaning:
      'Mahasuci Allah yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya, dan kepada Tuhan kami-lah kami kembali.',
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

/* ---- Phase 3-5: Community-Driven Features ---- */

export const INDONESIA_CITIES = [
  { city: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456 },
  { city: 'Bandung', country: 'Indonesia', lat: -6.9175, lng: 107.6191 },
  { city: 'Surabaya', country: 'Indonesia', lat: -7.2575, lng: 112.7521 },
  { city: 'Yogyakarta', country: 'Indonesia', lat: -7.7956, lng: 110.3695 },
  { city: 'Semarang', country: 'Indonesia', lat: -6.9667, lng: 110.4167 },
  { city: 'Medan', country: 'Indonesia', lat: 3.5952, lng: 98.6722 },
  { city: 'Makassar', country: 'Indonesia', lat: -5.1477, lng: 119.4327 },
  { city: 'Palembang', country: 'Indonesia', lat: -2.9761, lng: 104.7754 },
  { city: 'Denpasar', country: 'Indonesia', lat: -8.6705, lng: 115.2126 },
  { city: 'Balikpapan', country: 'Indonesia', lat: -1.2379, lng: 116.8529 },
  { city: 'Banjarmasin', country: 'Indonesia', lat: -3.3186, lng: 114.5944 },
  { city: 'Malang', country: 'Indonesia', lat: -7.9666, lng: 112.6326 },
  { city: 'Pekanbaru', country: 'Indonesia', lat: 0.5071, lng: 101.4478 },
  { city: 'Padang', country: 'Indonesia', lat: -0.9471, lng: 100.4172 },
  { city: 'Banda Aceh', country: 'Indonesia', lat: 5.5483, lng: 95.3238 },
];

export const UZUR_HABITS = [
  {
    id: 'uzur-dzikir',
    title: 'Dzikir & istighfar 10×',
    detail: 'Hati tetap dekat dengan Allah di setiap waktu.',
    duration: '1 mnt',
  },
  {
    id: 'uzur-murattal',
    title: 'Dengarkan murattal 5 menit',
    detail: 'Menyimak Al-Qur’an tetap bernilai kebaikan & ketenangan.',
    duration: '5 mnt',
  },
  {
    id: 'uzur-sedekah',
    title: 'Sedekah atau berbagi takjil',
    detail: 'Menyiapkan buka puasa orang lain mendapat pahala serupa.',
    duration: '2 mnt',
  },
  {
    id: 'uzur-doa',
    title: 'Panjatkan doa & shalawat',
    detail: 'Isi waktu mustajab dengan doa untuk diri & keluarga.',
    duration: '2 mnt',
  },
];

export const LOW_ENERGY_IDS = [
  'sahur-niat',
  'sahur-istighfar',
  'pagi-dzikir',
  'pagi-sedekah',
  'siang-shalawat',
  'siang-qailulah',
  'buka-doa',
  'buka-kurma-air',
  'malam-muhasabah',
  'malam-tidur',
];

export const TASBIH_PRESETS = [
  { id: 'subhanallah', label: 'Subhanallah', arabic: 'سُبْحَانَ اللَّهِ' },
  { id: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ' },
  { id: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ' },
  { id: 'istighfar', label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ' },
  { id: 'shalawat', label: 'Shalawat', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ' },
];

export const TASBIH_SEQUENCE = [
  { label: 'Subhanallah', arabic: 'سُبْحَانَ اللَّهِ', target: 33 },
  { label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', target: 33 },
  { label: 'Tahlil', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', target: 1 },
];

export const DUA_VAULT_CATEGORIES = [
  'Diri Sendiri',
  'Keluarga',
  'Rezeki & Urusan',
  'Akhirat & Ummah',
];

export const SADAQAH_IDEAS = [
  'Senyum tulus dan sapa ramah orang di sekitar hari ini.',
  'Kirim doa diam-diam untuk satu teman atau kerabat.',
  'Bagikan segelas air atau sebutir kurma untuk orang berbuka.',
  'Bantu meringankan satu pekerjaan rumah orang tua / pasangan.',
  'Rapikan sandal di pintu masjid atau musala.',
  'Sisihkan Rp2.000–Rp10.000 ke kotak amal atau dompet digital sedekah.',
  'Kirim pesan singkat penuh kebaikan dan apresiasi ke sahabat.',
  'Tahan komentar negatif di media sosial seharian penuh.',
  'Berbagi tautan ilmu atau pengingat Ramadhan yang menenangkan.',
  'Beri makan hewan jalanan atau siram tanaman di sekitar rumah.',
  'Maafkan satu kesalahan kecil orang lain hari ini dengan ikhlas.',
];

export const EID_CHECKLIST_ITEMS = [
  { id: 'eid-zakat', title: 'Tunaikan Zakat Fitrah keluarga' },
  { id: 'eid-fidyah', title: 'Cek & selesaikan Fidyah bila ada' },
  { id: 'eid-thr', title: 'Siapkan amplop / THR secukupnya' },
  { id: 'eid-outfit', title: 'Siapkan pakaian & perlengkapan salat Id' },
  { id: 'eid-mudik', title: 'Cek rumah, listrik, air & kunci sebelum mudik' },
  { id: 'eid-ucapan', title: 'Kirim ucapan maaf & silaturahmi' },
];

export const DAILY_QUOTES = [
  {
    text: 'Amalan yang paling dicintai Allah adalah amalan yang kontinu walaupun sedikit.',
    source: 'HR. Bukhari & Muslim',
  },
  {
    text: 'Sungguh, bersama kesulitan ada kemudahan.',
    source: 'QS. Al-Insyirah: 6',
  },
  {
    text: 'Barangsiapa memberi makan orang yang berpuasa, baginya pahala seperti orang yang berpuasa itu.',
    source: 'HR. Tirmidzi',
  },
  {
    text: 'Malam Lailatul Qadar lebih baik daripada seribu bulan.',
    source: 'QS. Al-Qadr: 3',
  },
  {
    text: 'Cukuplah Allah menjadi penolong kami dan sebaik-baik pelindung.',
    source: 'QS. Ali Imran: 173',
  },
  {
    text: 'Senyummu di hadapan saudaramu adalah sedekah.',
    source: 'HR. Tirmidzi',
  },
  {
    text: 'Sesungguhnya doa orang yang berpuasa ketika berbuka tidak tertolak.',
    source: 'HR. Ibnu Majah',
  },
  {
    text: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
    source: 'QS. Ar-Ra’d: 28',
  },
  {
    text: 'Lanjutkan langkahmu dengan tenang; setiap huruf Al-Qur’an bernilai kebaikan.',
    source: 'Pengingat Harian',
  },
  {
    text: 'Jika harimu terasa berat, cukup mulai dari satu istighfar yang tulus.',
    source: 'Refleksi Ramadhan',
  },
];

export const QADHA_NIAT = {
  arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ قَضَاءِ فَرْضِ رَمَضَانَ لِلَّهِ تَعَالَى',
  latin: 'Nawaitu shauma ghadin ‘an qadhā’i fardhi ramadhāna lillāhi ta‘ālā.',
  meaning: 'Aku berniat puasa esok hari untuk mengganti kewajiban puasa Ramadhan karena Allah Ta’ala.',
};

export const ZAKAT_FITRAH_NIAT = {
  arabic: 'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِيْ فَرْضًا لِلَّهِ تَعَالَى',
  latin: 'Nawaitu an ukhrija zakātal-fithri ‘an nafsī fardhan lillāhi ta‘ālā.',
  meaning: 'Aku berniat mengeluarkan zakat fitrah untuk diriku sendiri fardhu karena Allah Ta’ala.',
};
