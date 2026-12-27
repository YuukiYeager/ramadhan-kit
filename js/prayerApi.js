/**
 * Prayer times API client (AlAdhan free REST API, method=20 Kemenag RI)
 * with daily localStorage caching and graceful offline fallback.
 */

import { FALLBACK_PRAYER_DATA } from './data.js';
import { getTodayKey, getCachedPrayerData, setCachedPrayerData } from './storage.js';

function cleanTimeString(raw) {
  if (typeof raw !== 'string') return '00:00';
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return '00:00';
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function normalizeTimings(rawTimings) {
  return {
    Imsak: cleanTimeString(rawTimings?.Imsak || FALLBACK_PRAYER_DATA.timings.Imsak),
    Fajr: cleanTimeString(rawTimings?.Fajr || FALLBACK_PRAYER_DATA.timings.Fajr),
    Sunrise: cleanTimeString(rawTimings?.Sunrise || FALLBACK_PRAYER_DATA.timings.Sunrise),
    Dhuhr: cleanTimeString(rawTimings?.Dhuhr || FALLBACK_PRAYER_DATA.timings.Dhuhr),
    Asr: cleanTimeString(rawTimings?.Asr || FALLBACK_PRAYER_DATA.timings.Asr),
    Maghrib: cleanTimeString(rawTimings?.Maghrib || FALLBACK_PRAYER_DATA.timings.Maghrib),
    Isha: cleanTimeString(rawTimings?.Isha || FALLBACK_PRAYER_DATA.timings.Isha),
  };
}

/**
 * Fetch today's prayer timings & Hijri date for a city/country.
 * Returns cached data if available unless forceRefresh is true.
 */
export async function fetchPrayerTimes(city, country, { forceRefresh = false } = {}) {
  const dateKey = getTodayKey();

  if (!forceRefresh) {
    const cached = getCachedPrayerData(dateKey, city, country);
    if (cached) {
      return { ...cached, source: 'cache' };
    }
  }

  const endpoint = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
    city
  )}&country=${encodeURIComponent(country)}&method=20`;

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    const response = await fetch(endpoint, { signal: controller.signal });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json();
    const apiData = json?.data;

    if (!apiData?.timings) {
      throw new Error('Malformed prayer times payload');
    }

    const normalized = {
      timings: normalizeTimings(apiData.timings),
      hijri: {
        day: apiData.date?.hijri?.day || FALLBACK_PRAYER_DATA.hijri.day,
        month: apiData.date?.hijri?.month?.en || FALLBACK_PRAYER_DATA.hijri.month,
        year: apiData.date?.hijri?.year || FALLBACK_PRAYER_DATA.hijri.year,
        weekday: apiData.date?.hijri?.weekday?.en || '',
      },
      isFallback: false,
      fetchedAt: Date.now(),
    };

    setCachedPrayerData(dateKey, city, country, normalized);
    return { ...normalized, source: 'live' };
  } catch {
    return {
      ...FALLBACK_PRAYER_DATA,
      source: 'fallback',
    };
  }
}

/**
 * Convert HH:MM string to a Date object on the given reference day + dayOffset.
 */
export function timeToDate(hhmm, reference = new Date(), dayOffset = 0) {
  const [h, m] = cleanTimeString(hhmm).split(':').map(Number);
  return new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate() + dayOffset,
    h,
    m,
    0,
    0
  );
}

/**
 * Determine countdown target:
 * - Daytime (after Fajr and before Maghrib): count down to Maghrib (Berbuka).
 * - Nighttime (after Maghrib or before Fajr): count down to Imsak (if before Imsak) or Fajr.
 */
export function getCountdownState(timings, now = new Date()) {
  const imsakToday = timeToDate(timings.Imsak, now, 0);
  const fajrToday = timeToDate(timings.Fajr, now, 0);
  const maghribToday = timeToDate(timings.Maghrib, now, 0);

  let targetName = 'Maghrib';
  let targetSubtitle = 'Menuju waktu berbuka';
  let targetTime = maghribToday;
  let targetTimeStr = timings.Maghrib;
  let isDaytime = true;

  if (now < imsakToday) {
    targetName = 'Imsak';
    targetSubtitle = 'Menuju waktu imsak';
    targetTime = imsakToday;
    targetTimeStr = timings.Imsak;
    isDaytime = false;
  } else if (now < fajrToday) {
    targetName = 'Subuh';
    targetSubtitle = 'Menuju waktu Subuh';
    targetTime = fajrToday;
    targetTimeStr = timings.Fajr;
    isDaytime = false;
  } else if (now < maghribToday) {
    targetName = 'Maghrib';
    targetSubtitle = 'Menuju waktu berbuka';
    targetTime = maghribToday;
    targetTimeStr = timings.Maghrib;
    isDaytime = true;
  } else {
    targetName = 'Imsak';
    targetSubtitle = 'Menuju waktu imsak besok';
    targetTime = timeToDate(timings.Imsak, now, 1);
    targetTimeStr = timings.Imsak;
    isDaytime = false;
  }

  const diffMs = Math.max(0, targetTime.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return {
    targetName,
    targetSubtitle,
    targetTimeStr,
    formatted: `${hours}:${minutes}:${seconds}`,
    isDaytime,
  };
}

/**
 * Determine which of the 5 fardhu prayers is the next upcoming prayer.
 */
export function getNextPrayerKey(timings, now = new Date()) {
  const ordered = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (const key of ordered) {
    if (now < timeToDate(timings[key], now, 0)) {
      return key;
    }
  }
  return 'Fajr';
}

/**
 * Automatically detect active worship phase from local time & prayer times.
 */
export function detectActivePhaseId(timings, now = new Date()) {
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  const toMinutes = (hhmm) => {
    const [h, m] = cleanTimeString(hhmm).split(':').map(Number);
    return h * 60 + m;
  };

  const sunrise = timings ? toMinutes(timings.Sunrise) : 6 * 60;
  const dhuhr = timings ? toMinutes(timings.Dhuhr) : 12 * 60;
  const asr = timings ? toMinutes(timings.Asr) : 15 * 60 + 15;
  const maghrib = timings ? toMinutes(timings.Maghrib) : 18 * 60 + 5;
  const isha = timings ? toMinutes(timings.Isha) : 19 * 60 + 15;

  if (minutesNow >= 3 * 60 && minutesNow < sunrise + 15) {
    return 'sahur-subuh';
  }
  if (minutesNow >= sunrise + 15 && minutesNow < dhuhr - 30) {
    return 'pagi-dhuha';
  }
  if (minutesNow >= dhuhr - 30 && minutesNow < asr + 75) {
    return 'siang-dzuhur-ashar';
  }
  if (minutesNow >= asr + 75 && minutesNow < isha - 10) {
    return 'menjelang-berbuka';
  }
  return 'malam-tarawih';
}
