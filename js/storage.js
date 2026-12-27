/**
 * Zero-login localStorage persistence for Ramadhan Kit.
 * Daily habits & Quran progress are keyed by local date (YYYY-MM-DD).
 */

import { DEFAULT_LOCATION } from './data.js';

const KEYS = {
  habits: 'rk_habits_v1',
  quran: 'rk_quran_v1',
  quranTarget: 'rk_quran_target_v1',
  location: 'rk_location_v1',
  theme: 'rk_theme_v1',
  prayerCache: 'rk_prayer_cache_v1',
  audioMuted: 'rk_audio_muted_v1',
  lastTenMode: 'rk_last_ten_mode_v1',
  muhasabah: 'rk_muhasabah_v1',
  tasbih: 'rk_tasbih_v1',
  uzur: 'rk_uzur_v1',
  lowEnergy: 'rk_low_energy_v1',
  customHabits: 'rk_custom_habits_v1',
  quranBookmark: 'rk_quran_bookmark_v1',
  hydration: 'rk_hydration_v1',
  sadaqah: 'rk_sadaqah_v1',
  duaVault: 'rk_dua_vault_v1',
  dzikirCounts: 'rk_dzikir_counts_v1',
  qadha: 'rk_qadha_v1',
  eidChecklist: 'rk_eid_checklist_v1',
  prayerOffsets: 'rk_prayer_offsets_v1',
  readerPrefs: 'rk_reader_prefs_v1',
  pinHash: 'rk_pin_hash_v1',
  notifications: 'rk_notifications_v1',
  imsakiyahCache: 'rk_imsakiyah_cache_v1',
  themeMode: 'rk_theme_mode_v1',
  ramadhanStartDate: 'rk_ramadhan_start_date_v1',
  quranSurahListCache: 'rk_quran_surah_list_v1',
  quranSurahDetailCache: 'rk_quran_surah_detail_v1',
  quranLastSurah: 'rk_quran_last_surah_v1',
};

/**
 * Returns local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully.
  }
}

/* ---- Habits (per date) ---- */

export function getCheckedHabits(dateKey = getTodayKey()) {
  const all = readJson(KEYS.habits, {});
  return all && typeof all[dateKey] === 'object' && all[dateKey] !== null
    ? all[dateKey]
    : {};
}

export function setHabitChecked(habitId, checked, dateKey = getTodayKey()) {
  const all = readJson(KEYS.habits, {});
  const dayMap = all[dateKey] && typeof all[dateKey] === 'object' ? { ...all[dateKey] } : {};

  if (checked) {
    dayMap[habitId] = true;
  } else {
    delete dayMap[habitId];
  }

  all[dateKey] = dayMap;
  writeJson(KEYS.habits, all);
  return dayMap;
}

/* ---- Quran Pages (per date) & Target ---- */

export function getQuranPages(dateKey = getTodayKey()) {
  const all = readJson(KEYS.quran, {});
  const val = Number(all?.[dateKey]);
  return Number.isFinite(val) && val >= 0 ? val : 0;
}

export function setQuranPages(pages, dateKey = getTodayKey()) {
  const safePages = Math.max(0, Math.round(Number(pages) || 0));
  const all = readJson(KEYS.quran, {});
  all[dateKey] = safePages;
  writeJson(KEYS.quran, all);
  return safePages;
}

export function getQuranTarget() {
  const saved = readJson(KEYS.quranTarget, null);
  if (saved && Number.isFinite(Number(saved.pagesPerDay)) && Number(saved.pagesPerDay) > 0) {
    return {
      mode: saved.mode || '1x',
      pagesPerDay: Math.max(1, Math.min(604, Math.round(Number(saved.pagesPerDay)))),
    };
  }
  return { mode: '1x', pagesPerDay: 20 };
}

export function setQuranTarget(mode, pagesPerDay) {
  const safeTarget = {
    mode: mode || '1x',
    pagesPerDay: Math.max(1, Math.min(604, Math.round(Number(pagesPerDay) || 20))),
  };
  writeJson(KEYS.quranTarget, safeTarget);
  return safeTarget;
}

/* ---- Location Preference ---- */

export function getLocation() {
  const saved = readJson(KEYS.location, null);
  if (saved && typeof saved.city === 'string' && typeof saved.country === 'string') {
    const city = saved.city.trim();
    const country = saved.country.trim();
    if (city && country) {
      return { city, country };
    }
  }
  return { ...DEFAULT_LOCATION };
}

export function setLocation(city, country) {
  const next = {
    city: String(city || '').trim() || DEFAULT_LOCATION.city,
    country: String(country || '').trim() || DEFAULT_LOCATION.country,
  };
  writeJson(KEYS.location, next);
  return next;
}

/* ---- Theme Preference ---- */

export function getTheme() {
  try {
    const saved = window.localStorage.getItem(KEYS.theme);
    return saved === 'night' ? 'night' : 'day';
  } catch {
    return 'day';
  }
}

export function setTheme(theme) {
  try {
    window.localStorage.setItem(KEYS.theme, theme === 'night' ? 'night' : 'day');
  } catch {
    // Ignore storage errors gracefully.
  }
}

/* ---- Prayer Times API Cache (per date + city + country) ---- */

function makeCacheKey(dateKey, city, country) {
  return `${dateKey}|${city.toLowerCase().trim()}|${country.toLowerCase().trim()}`;
}

export function getCachedPrayerData(dateKey, city, country) {
  const cache = readJson(KEYS.prayerCache, {});
  const entry = cache?.[makeCacheKey(dateKey, city, country)];
  return entry && entry.timings ? entry : null;
}

export function setCachedPrayerData(dateKey, city, country, data) {
  const cache = readJson(KEYS.prayerCache, {});
  const key = makeCacheKey(dateKey, city, country);
  // Keep only the latest 5 cache entries to stay lightweight.
  const keys = Object.keys(cache);
  if (keys.length >= 5) {
    keys.slice(0, keys.length - 4).forEach((oldKey) => {
      delete cache[oldKey];
    });
  }
  cache[key] = data;
  writeJson(KEYS.prayerCache, cache);
}

/* ---- Phase 2: Audio Mute, 10 Malam Terakhir, Muhasabah, Tasbih, Lantern Grid ---- */

export function getAudioMuted() {
  try {
    return window.localStorage.getItem(KEYS.audioMuted) === 'true';
  } catch {
    return false;
  }
}

export function setAudioMuted(isMuted) {
  try {
    window.localStorage.setItem(KEYS.audioMuted, isMuted ? 'true' : 'false');
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function getLastTenMode() {
  try {
    return window.localStorage.getItem(KEYS.lastTenMode) === 'true';
  } catch {
    return false;
  }
}

export function setLastTenMode(enabled) {
  try {
    window.localStorage.setItem(KEYS.lastTenMode, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function getMuhasabah(dateKey = getTodayKey()) {
  const all = readJson(KEYS.muhasabah, {});
  return typeof all?.[dateKey] === 'string' ? all[dateKey] : '';
}

export function setMuhasabah(note, dateKey = getTodayKey()) {
  const all = readJson(KEYS.muhasabah, {});
  const clean = String(note || '').slice(0, 180);
  all[dateKey] = clean;
  writeJson(KEYS.muhasabah, all);
  return clean;
}

export function getTasbihState() {
  const saved = readJson(KEYS.tasbih, null);
  const target = [33, 99, 100].includes(Number(saved?.target)) ? Number(saved.target) : 33;
  const count = Number.isFinite(Number(saved?.count)) && Number(saved.count) >= 0
    ? Math.floor(Number(saved.count))
    : 0;
  return { count, target };
}

export function setTasbihState(count, target) {
  const safeTarget = [33, 99, 100].includes(Number(target)) ? Number(target) : 33;
  const safeCount = Math.max(0, Math.floor(Number(count) || 0));
  const next = { count: safeCount, target: safeTarget };
  writeJson(KEYS.tasbih, next);
  return next;
}

/**
 * Returns daily completion map and total Quran pages across all stored dates.
 */
export function getAllProgressSummary() {
  const allHabits = readJson(KEYS.habits, {});
  const allQuran = readJson(KEYS.quran, {});
  const allMuhasabah = readJson(KEYS.muhasabah, {});
  const allUzur = readJson(KEYS.uzur, {});
  const allSadaqah = readJson(KEYS.sadaqah, {});

  const totalQuranPages = Object.values(allQuran || {}).reduce((sum, val) => {
    const num = Number(val);
    return Number.isFinite(num) && num > 0 ? sum + num : sum;
  }, 0);

  const totalSadaqahDays = Object.values(allSadaqah || {}).filter(
    (entry) => entry && (Number(entry.count) > 0 || Number(entry.amount) > 0 || String(entry.note || '').trim())
  ).length;

  return {
    habitsByDate: allHabits && typeof allHabits === 'object' ? allHabits : {},
    quranByDate: allQuran && typeof allQuran === 'object' ? allQuran : {},
    muhasabahByDate: allMuhasabah && typeof allMuhasabah === 'object' ? allMuhasabah : {},
    uzurByDate: allUzur && typeof allUzur === 'object' ? allUzur : {},
    sadaqahByDate: allSadaqah && typeof allSadaqah === 'object' ? allSadaqah : {},
    totalQuranPages,
    totalSadaqahDays,
  };
}

/* ---- Phase 3-5: Uzur/Haid, Low Energy, Custom Habits ---- */

export function getUzurMode(dateKey = getTodayKey()) {
  const all = readJson(KEYS.uzur, {});
  return Boolean(all?.[dateKey]);
}

export function setUzurMode(enabled, dateKey = getTodayKey()) {
  const all = readJson(KEYS.uzur, {});
  if (enabled) {
    all[dateKey] = true;
  } else {
    delete all[dateKey];
  }
  writeJson(KEYS.uzur, all);
  return Boolean(enabled);
}

export function getLowEnergyMode() {
  try {
    return window.localStorage.getItem(KEYS.lowEnergy) === 'true';
  } catch {
    return false;
  }
}

export function setLowEnergyMode(enabled) {
  try {
    window.localStorage.setItem(KEYS.lowEnergy, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors.
  }
  return Boolean(enabled);
}

export function getCustomHabits(phaseId = null) {
  const all = readJson(KEYS.customHabits, {});
  if (phaseId) {
    return Array.isArray(all?.[phaseId]) ? all[phaseId] : [];
  }
  return all && typeof all === 'object' ? all : {};
}

export function addCustomHabit(phaseId, { title, detail = '', duration = '2 mnt' }) {
  const cleanTitle = String(title || '').trim().slice(0, 80);
  if (!cleanTitle) return getCustomHabits(phaseId);
  const all = getCustomHabits();
  const list = Array.isArray(all[phaseId]) ? [...all[phaseId]] : [];
  list.push({
    id: `custom-${Date.now().toString(36)}`,
    title: cleanTitle,
    detail: String(detail || 'Kebiasaan pribadi pilihanmu.').trim().slice(0, 120),
    duration: String(duration || '2 mnt').trim().slice(0, 12),
    isCustom: true,
  });
  all[phaseId] = list;
  writeJson(KEYS.customHabits, all);
  return list;
}

export function deleteCustomHabit(phaseId, habitId) {
  const all = getCustomHabits();
  const list = Array.isArray(all[phaseId]) ? all[phaseId].filter((h) => h.id !== habitId) : [];
  all[phaseId] = list;
  writeJson(KEYS.customHabits, all);
  return list;
}

/* ---- Quran Bookmark ---- */

export function getQuranBookmark() {
  const saved = readJson(KEYS.quranBookmark, null);
  return saved && typeof saved === 'object'
    ? {
        surah: String(saved.surah || '').slice(0, 60),
        juz: Number(saved.juz) > 0 ? Math.min(30, Number(saved.juz)) : 1,
        page: Number(saved.page) > 0 ? Math.min(604, Number(saved.page)) : 1,
      }
    : { surah: '', juz: 1, page: 1 };
}

export function setQuranBookmark({ surah, juz, page }) {
  const next = {
    surah: String(surah || '').trim().slice(0, 60),
    juz: Math.max(1, Math.min(30, Math.round(Number(juz) || 1))),
    page: Math.max(1, Math.min(604, Math.round(Number(page) || 1))),
  };
  writeJson(KEYS.quranBookmark, next);
  return next;
}

/* ---- Hydration (2-4-2, 0..8 glasses per day) ---- */

export function getHydration(dateKey = getTodayKey()) {
  const all = readJson(KEYS.hydration, {});
  const val = Number(all?.[dateKey]);
  return Number.isFinite(val) ? Math.max(0, Math.min(8, Math.round(val))) : 0;
}

export function setHydration(count, dateKey = getTodayKey()) {
  const safe = Math.max(0, Math.min(8, Math.round(Number(count) || 0)));
  const all = readJson(KEYS.hydration, {});
  all[dateKey] = safe;
  writeJson(KEYS.hydration, all);
  return safe;
}

/* ---- Sadaqah Jar (per date) ---- */

export function getSadaqah(dateKey = getTodayKey()) {
  const all = readJson(KEYS.sadaqah, {});
  const entry = all?.[dateKey];
  if (entry && typeof entry === 'object') {
    return {
      count: Math.max(0, Math.floor(Number(entry.count) || 0)),
      amount: Math.max(0, Math.floor(Number(entry.amount) || 0)),
      note: String(entry.note || ''),
    };
  }
  return { count: 0, amount: 0, note: '' };
}

export function setSadaqah(entry, dateKey = getTodayKey()) {
  const all = readJson(KEYS.sadaqah, {});
  const next = {
    count: Math.max(0, Math.floor(Number(entry?.count) || 0)),
    amount: Math.max(0, Math.floor(Number(entry?.amount) || 0)),
    note: String(entry?.note || '').trim().slice(0, 120),
  };
  all[dateKey] = next;
  writeJson(KEYS.sadaqah, all);
  return next;
}

/* ---- Dzikir Mini-Counters (per date) ---- */

export function getDzikirCounts(dateKey = getTodayKey()) {
  const all = readJson(KEYS.dzikirCounts, {});
  return all?.[dateKey] && typeof all[dateKey] === 'object' ? all[dateKey] : {};
}

export function setDzikirCount(cardId, count, dateKey = getTodayKey()) {
  const all = readJson(KEYS.dzikirCounts, {});
  const day = all[dateKey] && typeof all[dateKey] === 'object' ? { ...all[dateKey] } : {};
  day[cardId] = Math.max(0, Math.floor(Number(count) || 0));
  all[dateKey] = day;
  writeJson(KEYS.dzikirCounts, all);
  return day;
}

/* ---- Personal Dua Vault ---- */

export function getDuaVault() {
  const saved = readJson(KEYS.duaVault, []);
  return Array.isArray(saved) ? saved : [];
}

export function addDuaVaultItem({ category, text }) {
  const cleanText = String(text || '').trim().slice(0, 260);
  if (!cleanText) return getDuaVault();
  const list = [...getDuaVault()];
  list.unshift({
    id: `dua-${Date.now().toString(36)}`,
    category: String(category || 'Diri Sendiri'),
    text: cleanText,
    prayedDate: null,
  });
  writeJson(KEYS.duaVault, list);
  return list;
}

export function toggleDuaPrayed(id, dateKey = getTodayKey()) {
  const list = getDuaVault().map((item) => {
    if (item.id !== id) return item;
    return { ...item, prayedDate: item.prayedDate === dateKey ? null : dateKey };
  });
  writeJson(KEYS.duaVault, list);
  return list;
}

export function deleteDuaVaultItem(id) {
  const list = getDuaVault().filter((item) => item.id !== id);
  writeJson(KEYS.duaVault, list);
  return list;
}

/* ---- Qadha Fasting Tracker ---- */

export function getQadhaState() {
  const saved = readJson(KEYS.qadha, null);
  return {
    owed: Math.max(0, Math.floor(Number(saved?.owed) || 0)),
    paid: Math.max(0, Math.floor(Number(saved?.paid) || 0)),
    autoSyncedDates: Array.isArray(saved?.autoSyncedDates) ? saved.autoSyncedDates : [],
  };
}

export function setQadhaState(next) {
  const safe = {
    owed: Math.max(0, Math.floor(Number(next?.owed) || 0)),
    paid: Math.max(0, Math.floor(Number(next?.paid) || 0)),
    autoSyncedDates: Array.isArray(next?.autoSyncedDates) ? next.autoSyncedDates : [],
  };
  writeJson(KEYS.qadha, safe);
  return safe;
}

export function syncQadhaWithUzur(dateKey, enabled) {
  const cur = getQadhaState();
  const set = new Set(cur.autoSyncedDates);
  if (enabled && !set.has(dateKey)) {
    set.add(dateKey);
    return setQadhaState({
      owed: cur.owed + 1,
      paid: cur.paid,
      autoSyncedDates: Array.from(set),
    });
  }
  if (!enabled && set.has(dateKey)) {
    set.delete(dateKey);
    return setQadhaState({
      owed: Math.max(0, cur.owed - 1),
      paid: cur.paid,
      autoSyncedDates: Array.from(set),
    });
  }
  return cur;
}

/* ---- Eid / Mudik Checklist ---- */

export function getEidChecklist() {
  const saved = readJson(KEYS.eidChecklist, {});
  return saved && typeof saved === 'object' ? saved : {};
}

export function setEidChecklistItem(itemId, checked) {
  const all = { ...getEidChecklist() };
  if (checked) {
    all[itemId] = true;
  } else {
    delete all[itemId];
  }
  writeJson(KEYS.eidChecklist, all);
  return all;
}

/* ---- Prayer Manual Offsets (-5..+5 mins) ---- */

export function getPrayerOffsets() {
  const saved = readJson(KEYS.prayerOffsets, {});
  const clamp = (v) => Math.max(-5, Math.min(5, Math.round(Number(v) || 0)));
  return {
    Imsak: clamp(saved?.Imsak ?? saved?.Fajr ?? 0),
    Fajr: clamp(saved?.Fajr),
    Dhuhr: clamp(saved?.Dhuhr),
    Asr: clamp(saved?.Asr),
    Maghrib: clamp(saved?.Maghrib),
    Isha: clamp(saved?.Isha),
  };
}

export function setPrayerOffsets(offsets) {
  const clamp = (v) => Math.max(-5, Math.min(5, Math.round(Number(v) || 0)));
  const fajrVal = clamp(offsets?.Fajr);
  const next = {
    Imsak: clamp(offsets?.Imsak ?? fajrVal),
    Fajr: fajrVal,
    Dhuhr: clamp(offsets?.Dhuhr),
    Asr: clamp(offsets?.Asr),
    Maghrib: clamp(offsets?.Maghrib),
    Isha: clamp(offsets?.Isha),
  };
  writeJson(KEYS.prayerOffsets, next);
  return next;
}

/* ---- Reader Preferences (Arabic font scale, Latin, Meaning) ---- */

export function getReaderPrefs() {
  const saved = readJson(KEYS.readerPrefs, {});
  const validScales = ['sm', 'md', 'lg', 'xl'];
  return {
    arabicScale: validScales.includes(saved?.arabicScale) ? saved.arabicScale : 'md',
    showLatin: saved?.showLatin !== false,
    showMeaning: saved?.showMeaning !== false,
  };
}

export function setReaderPrefs(prefs) {
  const cur = getReaderPrefs();
  const validScales = ['sm', 'md', 'lg', 'xl'];
  const next = {
    arabicScale: validScales.includes(prefs?.arabicScale) ? prefs.arabicScale : cur.arabicScale,
    showLatin: typeof prefs?.showLatin === 'boolean' ? prefs.showLatin : cur.showLatin,
    showMeaning: typeof prefs?.showMeaning === 'boolean' ? prefs.showMeaning : cur.showMeaning,
  };
  writeJson(KEYS.readerPrefs, next);
  return next;
}

/* ---- Privacy PIN & Notifications ---- */

export function getPinHash() {
  try {
    return window.localStorage.getItem(KEYS.pinHash) || null;
  } catch {
    return null;
  }
}

export function setPinHash(hash) {
  try {
    if (!hash) {
      window.localStorage.removeItem(KEYS.pinHash);
    } else {
      window.localStorage.setItem(KEYS.pinHash, String(hash));
    }
  } catch {
    // Ignore storage errors.
  }
}

export function getNotificationsEnabled() {
  try {
    return window.localStorage.getItem(KEYS.notifications) === 'true';
  } catch {
    return false;
  }
}

export function setNotificationsEnabled(enabled) {
  try {
    window.localStorage.setItem(KEYS.notifications, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors.
  }
}

/* ---- Monthly Imsakiyah Cache ---- */

export function getCachedImsakiyah(year, month, city, country) {
  const cache = readJson(KEYS.imsakiyahCache, {});
  const key = `${year}-${String(month).padStart(2, '0')}|${city.toLowerCase().trim()}|${country.toLowerCase().trim()}`;
  return Array.isArray(cache?.[key]) ? cache[key] : null;
}

export function setCachedImsakiyah(year, month, city, country, rows) {
  const cache = readJson(KEYS.imsakiyahCache, {});
  const key = `${year}-${String(month).padStart(2, '0')}|${city.toLowerCase().trim()}|${country.toLowerCase().trim()}`;
  const keys = Object.keys(cache);
  if (keys.length >= 3) {
    keys.slice(0, keys.length - 2).forEach((oldKey) => delete cache[oldKey]);
  }
  cache[key] = rows;
  writeJson(KEYS.imsakiyahCache, cache);
}

/* ---- Backup / Restore JSON ---- */

export function exportAllData() {
  const data = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('rk_')) {
        data[k] = window.localStorage.getItem(k);
      }
    }
  } catch {
    // Ignore storage errors.
  }
  return {
    app: 'ramadhan-kit',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function importAllData(payload) {
  const map = payload && typeof payload.data === 'object' ? payload.data : null;
  if (!map) return { ok: false, count: 0 };
  let count = 0;
  try {
    Object.entries(map).forEach(([key, val]) => {
      if (key.startsWith('rk_') && typeof val === 'string') {
        window.localStorage.setItem(key, val);
        count += 1;
      }
    });
  } catch {
    return { ok: false, count };
  }
  return { ok: count > 0, count };
}

/* ---- Phase 6: Theme Mode (auto/day/night), Ramadhan Start Date & Quran Cache ---- */

export function getThemeMode() {
  try {
    const saved = window.localStorage.getItem(KEYS.themeMode);
    if (saved === 'auto' || saved === 'day' || saved === 'night') return saved;
    const legacy = window.localStorage.getItem(KEYS.theme);
    return legacy === 'night' ? 'night' : 'auto';
  } catch {
    return 'auto';
  }
}

export function setThemeMode(mode) {
  const safe = ['auto', 'day', 'night'].includes(mode) ? mode : 'auto';
  try {
    window.localStorage.setItem(KEYS.themeMode, safe);
  } catch {
    // Ignore storage errors.
  }
  return safe;
}

export function getRamadhanStartDate() {
  try {
    const val = window.localStorage.getItem(KEYS.ramadhanStartDate);
    return val && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : null;
  } catch {
    return null;
  }
}

export function setRamadhanStartDate(dateStr) {
  try {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      window.localStorage.removeItem(KEYS.ramadhanStartDate);
      return null;
    }
    window.localStorage.setItem(KEYS.ramadhanStartDate, dateStr);
    return dateStr;
  } catch {
    return null;
  }
}

export function getCachedSurahList() {
  const list = readJson(KEYS.quranSurahListCache, null);
  return Array.isArray(list) && list.length > 0 ? list : null;
}

export function setCachedSurahList(list) {
  if (Array.isArray(list) && list.length > 0) {
    writeJson(KEYS.quranSurahListCache, list);
  }
}

export function getCachedSurahDetail(nomor) {
  const cache = readJson(KEYS.quranSurahDetailCache, {});
  return cache?.[String(nomor)] || null;
}

export function setCachedSurahDetail(nomor, data) {
  if (!data || !nomor) return;
  const cache = readJson(KEYS.quranSurahDetailCache, {});
  const keys = Object.keys(cache);
  if (keys.length >= 5 && !cache[String(nomor)]) {
    keys.slice(0, keys.length - 4).forEach((k) => delete cache[k]);
  }
  cache[String(nomor)] = data;
  writeJson(KEYS.quranSurahDetailCache, cache);
}

export function getQuranLastSurah() {
  const saved = readJson(KEYS.quranLastSurah, null);
  if (saved && Number(saved.number) > 0) {
    return {
      number: Math.min(114, Math.max(1, Number(saved.number))),
      name: String(saved.name || 'Al-Fatihah'),
      ayah: Math.max(1, Number(saved.ayah) || 1),
    };
  }
  return null;
}

export function setQuranLastSurah({ number, name, ayah = 1 }) {
  const next = {
    number: Math.min(114, Math.max(1, Number(number) || 1)),
    name: String(name || 'Al-Fatihah'),
    ayah: Math.max(1, Number(ayah) || 1),
  };
  writeJson(KEYS.quranLastSurah, next);
  return next;
}
