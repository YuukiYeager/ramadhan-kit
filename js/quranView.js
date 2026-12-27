/**
 * Al-Qur'an Digital Reader & Distraction-Free Qur'an Focus Mode.
 * Uses equran.id v2 public API (zero key, Indonesian translation + Latin + murottal audio)
 * with localStorage caching and built-in OFFLINE_SURAHS fallback.
 */

import { OFFLINE_SURAHS } from './data.js';
import {
  getCachedSurahList,
  setCachedSurahList,
  getCachedSurahDetail,
  setCachedSurahDetail,
  getQuranLastSurah,
  setQuranLastSurah,
  getReaderPrefs,
  setReaderPrefs,
} from './storage.js';
import {
  playChime,
  playSwitch,
  isAmbientPlaying,
  toggleAmbientRain,
} from './audio.js';

let surahList = [];
let currentSurah = null;
let murottalAudio = null;
let wakeLock = null;
let initialized = false;
let onAddPages = null;
let onBookmarkSync = null;
let el = {};

const SCALE_ORDER = ['sm', 'md', 'lg', 'xl'];

function q(id) {
  return document.getElementById(id);
}

function getFallbackSurahList() {
  return Object.values(OFFLINE_SURAHS).map((s) => ({
    nomor: s.nomor,
    nama: s.nama,
    namaLatin: s.namaLatin,
    arti: s.arti,
    jumlahAyat: s.jumlahAyat,
    tempatTurun: s.tempatTurun,
  }));
}

async function fetchSurahList() {
  const cached = getCachedSurahList();
  if (cached) return { list: cached, source: 'cache' };

  try {
    const controller = new AbortController();
    const tid = window.setTimeout(() => controller.abort(), 8000);
    const res = await fetch('https://equran.id/api/v2/surat', { signal: controller.signal });
    window.clearTimeout(tid);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!Array.isArray(json?.data) || json.data.length === 0) throw new Error('Empty list');
    setCachedSurahList(json.data);
    return { list: json.data, source: 'live' };
  } catch {
    return { list: getFallbackSurahList(), source: 'fallback' };
  }
}

async function fetchSurahDetail(nomor) {
  const cached = getCachedSurahDetail(nomor);
  if (cached) return { data: cached, source: 'cache' };

  try {
    const controller = new AbortController();
    const tid = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch(`https://equran.id/api/v2/surat/${nomor}`, { signal: controller.signal });
    window.clearTimeout(tid);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!json?.data?.ayat) throw new Error('Malformed surah');
    setCachedSurahDetail(nomor, json.data);
    return { data: json.data, source: 'live' };
  } catch {
    const fallback = OFFLINE_SURAHS[nomor] || null;
    return { data: fallback, source: 'fallback' };
  }
}

function stopMurottal() {
  if (murottalAudio) {
    murottalAudio.pause();
    murottalAudio.currentTime = 0;
  }
  if (el.murottalBtn) {
    el.murottalBtn.textContent = '▶ Putar Murottal';
    el.murottalBtn.setAttribute('aria-pressed', 'false');
  }
}

function renderLastReadBanner() {
  if (!el.lastReadBanner) return;
  const last = getQuranLastSurah();
  if (!last) {
    el.lastReadBanner.hidden = true;
    return;
  }
  el.lastReadBanner.hidden = false;
  el.lastReadLabel.textContent = `Terakhir baca: QS. ${last.name} · Ayat ${last.ayah}`;
}

function renderSurahList(query = '') {
  if (!el.surahList) return;
  const norm = query.trim().toLowerCase();
  const filtered = surahList.filter(
    (s) =>
      !norm ||
      s.namaLatin.toLowerCase().includes(norm) ||
      s.arti.toLowerCase().includes(norm) ||
      String(s.nomor) === norm
  );

  el.surahList.innerHTML = '';
  if (filtered.length === 0) {
    el.surahList.innerHTML = '<p class="empty-state">Surah tidak ditemukan.</p>';
    return;
  }

  filtered.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'surah-item';
    btn.innerHTML = `
      <span class="surah-num">${s.nomor}</span>
      <span class="surah-meta">
        <strong>${s.namaLatin}</strong>
        <span>${s.arti} · ${s.jumlahAyat} ayat</span>
      </span>
      <span class="surah-arab" lang="ar" dir="rtl">${s.nama}</span>
    `;
    btn.addEventListener('click', () => {
      playSwitch();
      openSurah(s.nomor);
    });
    el.surahList.appendChild(btn);
  });
}

function buildAyahElement(ayah, surahData, { focusMode = false } = {}) {
  const card = document.createElement('article');
  card.className = focusMode ? 'focus-ayah-item' : 'ayah-item';

  const top = document.createElement('div');
  top.className = 'ayah-top';

  const badge = document.createElement('span');
  badge.className = 'ayah-num';
  badge.textContent = `Ayat ${ayah.nomorAyat}`;
  top.appendChild(badge);

  if (!focusMode) {
    const markBtn = document.createElement('button');
    markBtn.type = 'button';
    markBtn.className = 'btn-ghost btn-compact ayah-mark-btn';
    markBtn.textContent = 'Tandai';
    markBtn.addEventListener('click', () => {
      setQuranLastSurah({
        number: surahData.nomor,
        name: surahData.namaLatin,
        ayah: ayah.nomorAyat,
      });
      renderLastReadBanner();
      if (typeof onBookmarkSync === 'function') {
        onBookmarkSync({ surah: surahData.namaLatin, page: surahData.nomor });
      }
      playChime();
      markBtn.textContent = 'Ditandai ✓';
      window.setTimeout(() => {
        markBtn.textContent = 'Tandai';
      }, 1500);
    });
    top.appendChild(markBtn);
  }

  const ar = document.createElement('p');
  ar.className = 'ayah-arabic arabic-scalable';
  ar.setAttribute('lang', 'ar');
  ar.setAttribute('dir', 'rtl');
  ar.textContent = ayah.teksArab;

  const latin = document.createElement('p');
  latin.className = 'dzikir-latin ayah-latin';
  latin.textContent = ayah.teksLatin || '';

  const tr = document.createElement('p');
  tr.className = 'dzikir-meaning ayah-translation';
  tr.textContent = ayah.teksIndonesia || '';

  card.append(top, ar, latin, tr);
  return card;
}

function renderSurahDetail(data, source) {
  currentSurah = data;
  el.listView.hidden = true;
  el.readerView.hidden = false;

  el.readerTitle.textContent = `${data.nomor}. ${data.namaLatin}`;
  el.readerSubtitle.textContent = `${data.arti} · ${data.jumlahAyat} ayat · ${data.tempatTurun || ''}`;
  el.readerArabicName.textContent = data.nama;

  // Bismillah except At-Taubah (9) & Al-Fatihah (1 already has it as ayah 1)
  el.readerBismillah.hidden = data.nomor === 9 || data.nomor === 1;

  if (el.readerNotice) {
    if (source === 'fallback') {
      el.readerNotice.textContent = 'Mode offline: surah ini dimuat dari cadangan perangkat.';
      el.readerNotice.hidden = false;
    } else {
      el.readerNotice.hidden = true;
    }
  }

  const audioUrl = data.audioFull?.['05'] || Object.values(data.audioFull || {})[0] || '';
  if (el.murottalBtn) {
    el.murottalBtn.hidden = !audioUrl;
    el.murottalBtn.dataset.audioUrl = audioUrl;
  }
  stopMurottal();

  el.ayahList.innerHTML = '';
  data.ayat.forEach((ayah) => {
    el.ayahList.appendChild(buildAyahElement(ayah, data, { focusMode: false }));
  });

  if (el.prevSurahBtn) el.prevSurahBtn.disabled = data.nomor <= 1;
  if (el.nextSurahBtn) el.nextSurahBtn.disabled = data.nomor >= 114;

  setQuranLastSurah({ number: data.nomor, name: data.namaLatin, ayah: 1 });
  renderLastReadBanner();
}

export async function openSurah(nomor) {
  if (!el.readerView) return;
  el.listView.hidden = true;
  el.readerView.hidden = false;
  el.ayahList.innerHTML = '<p class="empty-state">Memuat ayat…</p>';

  const { data, source } = await fetchSurahDetail(nomor);
  if (!data) {
    el.ayahList.innerHTML =
      '<p class="empty-state">Surah ini belum tersedia offline. Hubungkan internet sekali untuk menyimpannya di perangkat.</p>';
    return;
  }
  renderSurahDetail(data, source);
}

async function openFocusReader() {
  if (!currentSurah || !el.focusReaderOverlay) return;
  el.focusReaderTitle.textContent = `${currentSurah.namaLatin} (${currentSurah.jumlahAyat} ayat)`;
  el.focusReaderBismillah.hidden = currentSurah.nomor === 9 || currentSurah.nomor === 1;
  el.focusReaderBody.innerHTML = '';
  currentSurah.ayat.forEach((ayah) => {
    el.focusReaderBody.appendChild(buildAyahElement(ayah, currentSurah, { focusMode: true }));
  });

  syncAmbientBtnState();
  el.focusReaderOverlay.hidden = false;
  playSwitch();

  if ('wakeLock' in navigator) {
    try {
      wakeLock = await navigator.wakeLock.request('screen');
    } catch {
      wakeLock = null;
    }
  }
}

async function closeFocusReader() {
  if (!el.focusReaderOverlay) return;
  el.focusReaderOverlay.hidden = true;
  playSwitch();
  if (wakeLock) {
    try {
      await wakeLock.release();
    } catch {
      // Ignore release errors.
    }
    wakeLock = null;
  }
}

function adjustFontScale(delta) {
  const cur = getReaderPrefs().arabicScale || 'md';
  const idx = SCALE_ORDER.indexOf(cur);
  const nextIdx = Math.max(0, Math.min(SCALE_ORDER.length - 1, idx + delta));
  const nextScale = SCALE_ORDER[nextIdx];
  setReaderPrefs({ arabicScale: nextScale });
  document.body.dataset.arabicScale = nextScale;
  playSwitch();
}

function syncAmbientBtnState() {
  if (!el.focusReaderRainBtn) return;
  const active = isAmbientPlaying();
  el.focusReaderRainBtn.classList.toggle('is-active', active);
  el.focusReaderRainBtn.setAttribute('aria-pressed', String(active));
  el.focusReaderRainBtn.textContent = active ? '🌧 Hujan On' : '🌧 Hujan';
}

export async function initQuranView({ onTrackPages, onSyncBookmark } = {}) {
  onAddPages = onTrackPages || null;
  onBookmarkSync = onSyncBookmark || null;

  el = {
    listView: q('quranListView'),
    readerView: q('quranReaderView'),
    searchInput: q('quranSearchInput'),
    listNotice: q('quranListNotice'),
    surahList: q('quranSurahList'),
    lastReadBanner: q('quranLastReadBanner'),
    lastReadLabel: q('quranLastReadLabel'),
    resumeLastReadBtn: q('resumeLastReadBtn'),

    backBtn: q('quranBackBtn'),
    readerTitle: q('quranReaderTitle'),
    readerSubtitle: q('quranReaderSubtitle'),
    readerArabicName: q('quranReaderArabicName'),
    readerBismillah: q('quranReaderBismillah'),
    readerNotice: q('quranReaderNotice'),
    murottalBtn: q('quranMurottalBtn'),
    openFocusBtn: q('openQuranFocusBtn'),
    ayahList: q('quranAyahList'),
    addOneBtn: q('quranReaderAddOneBtn'),
    addFourBtn: q('quranReaderAddFourBtn'),
    prevSurahBtn: q('quranPrevSurahBtn'),
    nextSurahBtn: q('quranNextSurahBtn'),

    focusReaderOverlay: q('focusReaderOverlay'),
    closeFocusReaderBtn: q('closeFocusReaderBtn'),
    focusReaderTitle: q('focusReaderTitle'),
    focusReaderBismillah: q('focusReaderBismillah'),
    focusReaderBody: q('focusReaderBody'),
    focusFontDownBtn: q('focusQuranFontDownBtn'),
    focusFontUpBtn: q('focusQuranFontUpBtn'),
    focusReaderRainBtn: q('focusQuranRainBtn'),
  };

  if (!el.listView || !el.readerView) return;

  if (!initialized) {
    initialized = true;

    el.searchInput?.addEventListener('input', () => renderSurahList(el.searchInput.value));
    el.resumeLastReadBtn?.addEventListener('click', () => {
      const last = getQuranLastSurah();
      if (last) openSurah(last.number);
    });

    el.backBtn?.addEventListener('click', () => {
      stopMurottal();
      el.readerView.hidden = true;
      el.listView.hidden = false;
      playSwitch();
    });

    el.murottalBtn?.addEventListener('click', () => {
      const url = el.murottalBtn.dataset.audioUrl;
      if (!url) return;
      if (!murottalAudio) {
        murottalAudio = new Audio();
        murottalAudio.addEventListener('ended', stopMurottal);
      }
      if (!murottalAudio.paused && murottalAudio.src === url) {
        murottalAudio.pause();
        el.murottalBtn.textContent = '▶ Putar Murottal';
        el.murottalBtn.setAttribute('aria-pressed', 'false');
        return;
      }
      if (murottalAudio.src !== url) murottalAudio.src = url;
      murottalAudio.play().then(() => {
        el.murottalBtn.textContent = '❚❚ Jeda Murottal';
        el.murottalBtn.setAttribute('aria-pressed', 'true');
      }).catch(() => {
        if (el.readerNotice) {
          el.readerNotice.textContent = 'Audio murottal gagal diputar saat offline.';
          el.readerNotice.hidden = false;
        }
      });
    });

    el.openFocusBtn?.addEventListener('click', openFocusReader);
    el.closeFocusReaderBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeFocusReader();
    });
    el.focusFontDownBtn?.addEventListener('click', () => adjustFontScale(-1));
    el.focusFontUpBtn?.addEventListener('click', () => adjustFontScale(1));
    el.focusReaderRainBtn?.addEventListener('click', () => {
      toggleAmbientRain();
      syncAmbientBtnState();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.focusReaderOverlay && !el.focusReaderOverlay.hidden) {
        closeFocusReader();
      }
    });

    el.addOneBtn?.addEventListener('click', () => {
      if (typeof onAddPages === 'function') onAddPages(1);
      playChime();
    });
    el.addFourBtn?.addEventListener('click', () => {
      if (typeof onAddPages === 'function') onAddPages(4);
      playChime();
    });
    el.prevSurahBtn?.addEventListener('click', () => {
      if (currentSurah && currentSurah.nomor > 1) openSurah(currentSurah.nomor - 1);
    });
    el.nextSurahBtn?.addEventListener('click', () => {
      if (currentSurah && currentSurah.nomor < 114) openSurah(currentSurah.nomor + 1);
    });
  }

  renderLastReadBanner();
  const res = await fetchSurahList();
  surahList = res.list;
  if (el.listNotice) {
    if (res.source === 'fallback') {
      el.listNotice.textContent = 'Mode offline: menampilkan surah pilihan bawaan. Hubungkan internet sekali untuk daftar 114 surah lengkap.';
      el.listNotice.hidden = false;
    } else {
      el.listNotice.hidden = true;
    }
  }
  renderSurahList(el.searchInput?.value || '');
}
