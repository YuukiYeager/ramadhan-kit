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

  const totalQuranPages = Object.values(allQuran || {}).reduce((sum, val) => {
    const num = Number(val);
    return Number.isFinite(num) && num > 0 ? sum + num : sum;
  }, 0);

  return {
    habitsByDate: allHabits && typeof allHabits === 'object' ? allHabits : {},
    quranByDate: allQuran && typeof allQuran === 'object' ? allQuran : {},
    muhasabahByDate: allMuhasabah && typeof allMuhasabah === 'object' ? allMuhasabah : {},
    totalQuranPages,
  };
}
