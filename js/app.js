/**
 * Ramadhan Kit — Main application controller (ES6 module, zero dependencies).
 * Orchestrates Hero countdown, Worship Cockpit, Khatam, Hydration 2-4-2,
 * Sadaqah Jar, Quick Dua Preview, 4-Tab Nav, Lantern Grid, Share Studio,
 * browser reminders, and offline Service Worker registration.
 */

import {
  PRAYER_PILLS,
  QURAN_TARGETS,
  QURAN_TOTAL_PAGES,
  WORSHIP_PHASES,
  UZUR_HABITS,
  LOW_ENERGY_IDS,
  LAST_TEN_NIGHTS_HIGHLIGHTS,
  SADAQAH_IDEAS,
  DAILY_QUOTES,
} from './data.js';
import {
  getTodayKey,
  getCheckedHabits,
  setHabitChecked,
  getQuranPages,
  setQuranPages,
  getQuranTarget,
  setQuranTarget,
  getQuranBookmark,
  setQuranBookmark,
  getLocation,
  getTheme,
  setTheme,
  getThemeMode,
  setThemeMode,
  getRamadhanStartDate,
  getAudioMuted,
  setAudioMuted,
  getLastTenMode,
  setLastTenMode,
  getMuhasabah,
  setMuhasabah,
  getUzurMode,
  setUzurMode,
  getLowEnergyMode,
  setLowEnergyMode,
  getCustomHabits,
  addCustomHabit,
  deleteCustomHabit,
  getHydration,
  setHydration,
  getSadaqah,
  setSadaqah,
  syncQadhaWithUzur,
  getPrayerOffsets,
  getNotificationsEnabled,
  getAllProgressSummary,
} from './storage.js';
import {
  fetchPrayerTimes,
  fetchPrayerTimesByCoords,
  applyMinuteOffsets,
  getCountdownState,
  getNextPrayerKey,
  detectActivePhaseId,
  timeToDate,
} from './prayerApi.js';
import {
  setMuted as setAudioMutedState,
  playChime,
  playSwitch,
  stopArabicSpeech,
} from './audio.js';
import { shareOrDownloadCard, downloadProgressCard } from './shareCard.js';
import {
  initDzikirView,
  refreshDzikirDay,
  getTopPersonalDuas,
  openDzikirSubTab,
} from './dzikirView.js';
import {
  initToolkit,
  syncToolkitLocation,
  refreshQadhaView,
} from './toolkit.js';
import {
  initSettingsModal,
  openSettingsModal,
} from './settingsModal.js';
import { initQuranView } from './quranView.js';

const state = {
  todayKey: getTodayKey(),
  location: getLocation(),
  prayerData: null,
  rawTimings: null,
  prayerOffsets: getPrayerOffsets(),
  checkedHabits: getCheckedHabits(),
  quranPages: getQuranPages(),
  quranTarget: getQuranTarget(),
  quranBookmark: getQuranBookmark(),
  activePhaseId: WORSHIP_PHASES[0].id,
  detectedPhaseId: WORSHIP_PHASES[0].id,
  countdownTimerId: null,
  activeTab: 'hari-ini',
  audioMuted: getAudioMuted(),
  lastTenMode: getLastTenMode(),
  uzurMode: getUzurMode(),
  lowEnergyMode: getLowEnergyMode(),
  hydration: getHydration(),
  sadaqah: getSadaqah(),
  muhasabahNote: getMuhasabah(),
  cardType: 'progress',
  cardAspect: 'feed',
  sentNotifKeys: new Set(),
  iftarChimeds: new Set(),
  themeMode: getThemeMode(),
};

const el = {
  gregorianDate: document.getElementById('gregorianDate'),
  lastTenToggleBtn: document.getElementById('lastTenToggleBtn'),
  lastTenBanner: document.getElementById('lastTenBanner'),
  lastTenGrid: document.getElementById('lastTenGrid'),
  muteToggleBtn: document.getElementById('muteToggleBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),

  locationChip: document.getElementById('locationChip'),
  locationLabel: document.getElementById('locationLabel'),
  hijriDate: document.getElementById('hijriDate'),
  countdownSubtitle: document.getElementById('countdownSubtitle'),
  countdownTimer: document.getElementById('countdownTimer'),
  targetName: document.getElementById('targetName'),
  targetTime: document.getElementById('targetTime'),
  prayerPills: document.getElementById('prayerPills'),
  shareScheduleWaBtn: document.getElementById('shareScheduleWaBtn'),
  iftarBanner: document.getElementById('iftarBanner'),
  apiStatusNote: document.getElementById('apiStatusNote'),

  uzurToggleBtn: document.getElementById('uzurToggleBtn'),
  lowEnergyToggleBtn: document.getElementById('lowEnergyToggleBtn'),
  uzurNoticeBanner: document.getElementById('uzurNoticeBanner'),

  quickDuaCard: document.getElementById('quickDuaCard'),
  quickDuaList: document.getElementById('quickDuaList'),
  openAllDuasBtn: document.getElementById('openAllDuasBtn'),

  overallProgressPill: document.getElementById('overallProgressPill'),
  phasePills: document.getElementById('phasePills'),
  phaseTitle: document.getElementById('phaseTitle'),
  phaseTime: document.getElementById('phaseTime'),
  phaseArabic: document.getElementById('phaseArabic'),
  phaseSubtitle: document.getElementById('phaseSubtitle'),
  habitList: document.getElementById('habitList'),
  addHabitForm: document.getElementById('addHabitForm'),
  newHabitTitleInput: document.getElementById('newHabitTitleInput'),
  newHabitDurationInput: document.getElementById('newHabitDurationInput'),

  targetSelector: document.getElementById('targetSelector'),
  customTargetRow: document.getElementById('customTargetRow'),
  customPagesInput: document.getElementById('customPagesInput'),
  saveCustomTargetBtn: document.getElementById('saveCustomTargetBtn'),
  quranPagesRead: document.getElementById('quranPagesRead'),
  quranPagesTarget: document.getElementById('quranPagesTarget'),
  quranPercent: document.getElementById('quranPercent'),
  quranProgressBarWrap: document.getElementById('quranProgressBarWrap'),
  quranProgressFill: document.getElementById('quranProgressFill'),
  quranHint: document.getElementById('quranHint'),
  quranCatchupNote: document.getElementById('quranCatchupNote'),
  addFourPagesBtn: document.getElementById('addFourPagesBtn'),
  addOnePageBtn: document.getElementById('addOnePageBtn'),
  subtractOnePageBtn: document.getElementById('subtractOnePageBtn'),
  copyOdojReportBtn: document.getElementById('copyOdojReportBtn'),
  odojCopiedNotice: document.getElementById('odojCopiedNotice'),
  bookmarkSummary: document.getElementById('bookmarkSummary'),
  bookmarkSurahInput: document.getElementById('bookmarkSurahInput'),
  bookmarkJuzInput: document.getElementById('bookmarkJuzInput'),
  bookmarkPageInput: document.getElementById('bookmarkPageInput'),
  saveBookmarkBtn: document.getElementById('saveBookmarkBtn'),

  hydrationCountLabel: document.getElementById('hydrationCountLabel'),
  hydrationGrid: document.getElementById('hydrationGrid'),

  sadaqahStatus: document.getElementById('sadaqahStatus'),
  sadaqahNoteInput: document.getElementById('sadaqahNoteInput'),
  sadaqahAmountInput: document.getElementById('sadaqahAmountInput'),
  saveSadaqahBtn: document.getElementById('saveSadaqahBtn'),
  randomKindnessBtn: document.getElementById('randomKindnessBtn'),
  kindnessIdeaText: document.getElementById('kindnessIdeaText'),

  muhasabahInput: document.getElementById('muhasabahInput'),
  muhasabahSaved: document.getElementById('muhasabahSaved'),

  tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
  tabPanels: {
    'hari-ini': document.getElementById('tab-hari-ini'),
    dzikir: document.getElementById('tab-dzikir'),
    alat: document.getElementById('tab-alat'),
    peta: document.getElementById('tab-peta'),
  },

  lanternGrid: document.getElementById('lanternGrid'),
  lanternActiveCount: document.getElementById('lanternActiveCount'),
  totalQuranPagesAll: document.getElementById('totalQuranPagesAll'),
  lanternTodayPct: document.getElementById('lanternTodayPct'),
  totalSadaqahDays: document.getElementById('totalSadaqahDays'),
  lanternDayDetail: document.getElementById('lanternDayDetail'),

  cardTypeBtns: Array.from(document.querySelectorAll('[data-card-type]')),
  cardAspectBtns: Array.from(document.querySelectorAll('[data-card-aspect]')),
  eidSenderRow: document.getElementById('eidSenderRow'),
  eidSenderInput: document.getElementById('eidSenderInput'),
  downloadShareCardBtn: document.getElementById('downloadShareCardBtn'),
  shareNativeCardBtn: document.getElementById('shareNativeCardBtn'),
  swUpdateToast: document.getElementById('swUpdateToast'),
  swReloadBtn: document.getElementById('swReloadBtn'),
};

/* ---- Theme, Mute & 10 Malam ---- */

function applyTheme(theme) {
  const isNight = theme === 'night';
  const isSenja = theme === 'senja';
  document.body.classList.toggle('theme-night', isNight);
  document.body.classList.toggle('theme-senja', isSenja);
  el.themeToggleBtn.setAttribute(
    'aria-label',
    isNight ? 'Ganti ke tema siang' : 'Ganti ke tema malam'
  );
}

function resolveAutoTheme(timings, now = new Date()) {
  if (!timings) {
    const hr = now.getHours();
    return hr >= 18 || hr < 5 ? 'night' : 'day';
  }
  const fajr = timeToDate(timings.Fajr, now, 0);
  const maghrib = timeToDate(timings.Maghrib, now, 0);
  const senjaStart = new Date(maghrib.getTime() - 60 * 60000);
  if (now >= maghrib || now < fajr) return 'night';
  if (now >= senjaStart) return 'senja';
  return 'day';
}

function applyEffectiveTheme(timings = state.prayerData?.timings) {
  if (state.lastTenMode) {
    applyTheme('night');
    return;
  }
  if (state.themeMode === 'auto') {
    applyTheme(resolveAutoTheme(timings, new Date()));
  } else {
    applyTheme(state.themeMode);
  }
}

function toggleTheme() {
  const next = document.body.classList.contains('theme-night') ? 'day' : 'night';
  state.themeMode = setThemeMode(next);
  applyTheme(next);
  setTheme(next);
  if (next === 'day' && state.lastTenMode) {
    state.lastTenMode = false;
    setLastTenMode(false);
    renderLastTenMode();
    renderQuickDuaPreview();
  }
  playSwitch();
}

function applyMuteState(isMuted) {
  state.audioMuted = Boolean(isMuted);
  setAudioMutedState(state.audioMuted);
  el.muteToggleBtn.classList.toggle('is-muted', state.audioMuted);
  el.muteToggleBtn.setAttribute('aria-pressed', String(state.audioMuted));
  el.muteToggleBtn.setAttribute(
    'aria-label',
    state.audioMuted ? 'Nyalakan suara' : 'Bisukan suara'
  );
}

function renderLastTenMode() {
  el.lastTenToggleBtn.classList.toggle('is-active', state.lastTenMode);
  el.lastTenToggleBtn.setAttribute('aria-pressed', String(state.lastTenMode));
  el.lastTenBanner.hidden = !state.lastTenMode;

  if (state.lastTenMode && el.lastTenGrid.children.length === 0) {
    LAST_TEN_NIGHTS_HIGHLIGHTS.forEach((item) => {
      const box = document.createElement('div');
      box.className = 'last-ten-item';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const detail = document.createElement('span');
      detail.textContent = item.detail;
      box.append(title, detail);
      el.lastTenGrid.appendChild(box);
    });
  }
}

function toggleLastTenMode() {
  state.lastTenMode = !state.lastTenMode;
  setLastTenMode(state.lastTenMode);
  if (state.lastTenMode) {
    applyTheme('night');
    setTheme('night');
  }
  renderLastTenMode();
  renderQuickDuaPreview();
  playSwitch();
}

/* ---- Dates & Prayer Times ---- */

function renderGregorianDate() {
  try {
    const formatter = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    el.gregorianDate.textContent = formatter.format(new Date());
  } catch {
    el.gregorianDate.textContent = state.todayKey;
  }
}

function renderLocationLabel() {
  el.locationLabel.textContent = `${state.location.city}, ${state.location.country}`;
}

function renderPrayerPills() {
  if (!state.prayerData?.timings) return;
  const { timings } = state.prayerData;
  const nextKey = getNextPrayerKey(timings, new Date());

  el.prayerPills.innerHTML = '';
  PRAYER_PILLS.forEach((pill) => {
    const item = document.createElement('div');
    item.className = 'prayer-pill';
    item.setAttribute('role', 'listitem');
    if (pill.key === nextKey) item.classList.add('is-next');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'prayer-pill-name';
    nameSpan.textContent = pill.label;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'prayer-pill-time';
    timeSpan.textContent = timings[pill.key] || '--:--';

    item.append(nameSpan, timeSpan);
    el.prayerPills.appendChild(item);
  });
}

function maybeTriggerReminder(timings, now) {
  if (!getNotificationsEnabled()) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

  const targets = [
    { key: 'Imsak', label: '10 menit lagi menuju waktu Imsak.' },
    { key: 'Maghrib', label: '10 menit lagi menuju waktu berbuka (Maghrib).' },
  ];

  targets.forEach(({ key, label }) => {
    const notifKey = `${state.todayKey}-${key}`;
    if (state.sentNotifKeys.has(notifKey)) return;
    const t = timeToDate(timings[key], now, 0);
    const diffMin = (t.getTime() - now.getTime()) / 60000;
    if (diffMin > 0 && diffMin <= 10) {
      state.sentNotifKeys.add(notifKey);
      try {
        new Notification('Ramadhan Kit', { body: label });
      } catch {
        // Ignore notification errors in restricted contexts.
      }
    }
  });
}

function renderCountdownTick() {
  if (!state.prayerData?.timings) return;

  const currentKey = getTodayKey();
  if (currentKey !== state.todayKey) {
    state.todayKey = currentKey;
    state.checkedHabits = getCheckedHabits(currentKey);
    state.quranPages = getQuranPages(currentKey);
    state.uzurMode = getUzurMode(currentKey);
    state.hydration = getHydration(currentKey);
    state.sadaqah = getSadaqah(currentKey);
    state.muhasabahNote = getMuhasabah(currentKey);
    renderGregorianDate();
    renderQuickModes();
    renderPhasePills();
    renderActivePhase();
    renderQuranTracker();
    renderHydration();
    renderSadaqah();
    renderMuhasabah();
    refreshDzikirDay();
    loadPrayerTimes({ forceRefresh: false });
    return;
  }

  const now = new Date();
  const cd = getCountdownState(state.prayerData.timings, now);
  el.countdownSubtitle.textContent = cd.targetSubtitle;
  el.countdownTimer.textContent = cd.formatted;
  el.targetName.textContent = cd.targetName;
  el.targetTime.textContent = cd.targetTimeStr;
  maybeTriggerReminder(state.prayerData.timings, now);

  // Gentle Iftar Banner (15 minutes after Maghrib)
  const maghribTime = timeToDate(state.prayerData.timings.Maghrib, now, 0);
  const sinceMaghribMin = (now.getTime() - maghribTime.getTime()) / 60000;
  const showIftar = sinceMaghribMin >= 0 && sinceMaghribMin <= 15;
  if (el.iftarBanner) el.iftarBanner.hidden = !showIftar;
  if (showIftar && !state.iftarChimeds.has(state.todayKey)) {
    state.iftarChimeds.add(state.todayKey);
    playChime();
  }

  // Keep auto theme synced smoothly at Maghrib / Senja / Fajr
  if (state.themeMode === 'auto' && !state.lastTenMode) {
    applyEffectiveTheme(state.prayerData.timings);
  }
}

function startCountdownTicker() {
  if (state.countdownTimerId) window.clearInterval(state.countdownTimerId);
  renderCountdownTick();
  state.countdownTimerId = window.setInterval(renderCountdownTick, 1000);
}

function applyOffsetsToLoadedTimings() {
  if (!state.rawTimings || !state.prayerData) return;
  state.prayerData = {
    ...state.prayerData,
    timings: applyMinuteOffsets(state.rawTimings, state.prayerOffsets),
  };
  state.detectedPhaseId = detectActivePhaseId(state.prayerData.timings, new Date());
  renderPrayerPills();
  renderPhasePills();
  renderActivePhase();
  renderQuickDuaPreview();
  startCountdownTicker();
}

async function loadPrayerTimes({ forceRefresh = false, coords = null } = {}) {
  renderLocationLabel();
  el.apiStatusNote.hidden = true;

  const data = coords
    ? await fetchPrayerTimesByCoords(coords.lat, coords.lng, state.location.city)
    : await fetchPrayerTimes(state.location.city, state.location.country, { forceRefresh });

  state.rawTimings = data.timings;
  state.prayerOffsets = getPrayerOffsets();
  state.prayerData = {
    ...data,
    timings: applyMinuteOffsets(data.timings, state.prayerOffsets),
  };

  const { hijri } = data;
  el.hijriDate.textContent = `${hijri.day} ${hijri.month} ${hijri.year} H`;

  if (data.source === 'fallback') {
    el.apiStatusNote.textContent = 'Mode offline: menampilkan jadwal cadangan.';
    el.apiStatusNote.hidden = false;
  } else {
    el.apiStatusNote.hidden = true;
  }

  state.detectedPhaseId = detectActivePhaseId(state.prayerData.timings, new Date());
  state.activePhaseId = state.detectedPhaseId;

  renderPrayerPills();
  renderPhasePills();
  renderActivePhase();
  renderQuickDuaPreview();
  renderQuranTracker();
  applyEffectiveTheme(state.prayerData.timings);
  startCountdownTicker();
  syncToolkitLocation(coords);
}

/* ---- Quick Modes (Uzur / Haid & Low Energy) ---- */

function renderQuickModes() {
  el.uzurToggleBtn.classList.toggle('is-active', state.uzurMode);
  el.uzurToggleBtn.setAttribute('aria-pressed', String(state.uzurMode));
  el.uzurNoticeBanner.hidden = !state.uzurMode;

  el.lowEnergyToggleBtn.classList.toggle('is-active', state.lowEnergyMode);
  el.lowEnergyToggleBtn.setAttribute('aria-pressed', String(state.lowEnergyMode));
}

/* ---- Quick Personal Dua Preview ---- */

function renderQuickDuaPreview() {
  const duas = getTopPersonalDuas(3);
  const showWindow = state.lastTenMode || state.detectedPhaseId === 'menjelang-berbuka';
  if (!showWindow || duas.length === 0) {
    el.quickDuaCard.hidden = true;
    return;
  }
  el.quickDuaCard.hidden = false;
  el.quickDuaList.innerHTML = '';
  duas.forEach((d) => {
    const li = document.createElement('li');
    li.textContent = d.text;
    el.quickDuaList.appendChild(li);
  });
}

/* ---- Worship Cockpit ---- */

function getVisibleHabitsForPhase(phase) {
  const custom = getCustomHabits(phase.id);
  if (state.uzurMode) {
    return [...UZUR_HABITS, ...custom];
  }
  let base = phase.habits;
  if (state.lowEnergyMode) {
    const filtered = phase.habits.filter((h) => LOW_ENERGY_IDS.includes(h.id));
    base = filtered.length > 0 ? filtered : phase.habits.slice(0, 2);
  }
  return [...base, ...custom];
}

function getTotalHabitStats() {
  if (state.uzurMode) {
    let total = UZUR_HABITS.length;
    let done = UZUR_HABITS.filter((h) => state.checkedHabits[h.id]).length;
    return { done, total };
  }
  let total = 0;
  let done = 0;
  WORSHIP_PHASES.forEach((phase) => {
    const habits = getVisibleHabitsForPhase(phase);
    habits.forEach((habit) => {
      total += 1;
      if (state.checkedHabits[habit.id]) done += 1;
    });
  });
  return { done, total };
}

function renderPhasePills() {
  el.phasePills.innerHTML = '';

  WORSHIP_PHASES.forEach((phase) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phase-pill';
    btn.setAttribute('role', 'tab');
    const isActive = phase.id === state.activePhaseId;
    btn.setAttribute('aria-selected', String(isActive));
    if (isActive) btn.classList.add('is-active');

    if (phase.id === state.detectedPhaseId) {
      const dot = document.createElement('span');
      dot.className = 'phase-dot';
      dot.setAttribute('title', 'Fase waktu saat ini');
      btn.appendChild(dot);
    }

    const label = document.createElement('span');
    label.textContent = phase.shortLabel;
    btn.appendChild(label);

    btn.addEventListener('click', () => {
      state.activePhaseId = phase.id;
      playSwitch();
      renderPhasePills();
      renderActivePhase();
    });

    el.phasePills.appendChild(btn);
  });

  const { done, total } = getTotalHabitStats();
  el.overallProgressPill.textContent = `${done} / ${total} selesai`;
}

function createCheckIcon() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '3');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNS, 'polyline');
  path.setAttribute('points', '20 6 9 17 4 12');
  svg.appendChild(path);
  return svg;
}

function renderActivePhase() {
  const phase = WORSHIP_PHASES.find((item) => item.id === state.activePhaseId) || WORSHIP_PHASES[0];

  el.phaseTitle.textContent = state.uzurMode ? `${phase.label} (Mode Uzur)` : phase.label;
  el.phaseTime.textContent =
    phase.id === state.detectedPhaseId ? `${phase.timeRange} · Fase sekarang` : phase.timeRange;
  el.phaseArabic.textContent = phase.arabicCue;
  el.phaseSubtitle.textContent = state.uzurMode
    ? 'Tetap dekat dengan Allah melalui dzikir, menyimak Qur’an, doa, dan sedekah.'
    : state.lowEnergyMode
      ? 'Versi paling ringan agar tetap konsisten meski sedang lelah atau sibuk.'
      : phase.subtitle;

  el.habitList.innerHTML = '';
  const habits = getVisibleHabitsForPhase(phase);

  habits.forEach((habit) => {
    const li = document.createElement('li');
    li.className = 'habit-item';

    const wrap = document.createElement('div');
    wrap.className = 'habit-row-wrap';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'habit-toggle';
    const isDone = Boolean(state.checkedHabits[habit.id]);
    btn.setAttribute('aria-pressed', String(isDone));
    if (isDone) btn.classList.add('is-done');

    const checkBox = document.createElement('span');
    checkBox.className = 'habit-check';
    checkBox.appendChild(createCheckIcon());

    const body = document.createElement('span');
    body.className = 'habit-body';

    const titleRow = document.createElement('span');
    titleRow.className = 'habit-title-row';

    const title = document.createElement('span');
    title.className = 'habit-title';
    title.textContent = habit.title;

    const duration = document.createElement('span');
    duration.className = 'habit-duration';
    duration.textContent = habit.duration;

    titleRow.append(title, duration);

    const detail = document.createElement('span');
    detail.className = 'habit-detail';
    detail.textContent = habit.detail;

    body.append(titleRow, detail);
    btn.append(checkBox, body);

    btn.addEventListener('click', () => {
      const nextChecked = !state.checkedHabits[habit.id];
      state.checkedHabits = setHabitChecked(habit.id, nextChecked, state.todayKey);
      if (nextChecked) playChime();
      else playSwitch();
      renderActivePhase();
      const { done, total } = getTotalHabitStats();
      el.overallProgressPill.textContent = `${done} / ${total} selesai`;
      if (state.activeTab === 'peta') renderLanternGrid();
    });

    wrap.appendChild(btn);

    if (habit.isCustom) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'habit-del-btn';
      delBtn.setAttribute('aria-label', `Hapus ${habit.title}`);
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => {
        deleteCustomHabit(phase.id, habit.id);
        playSwitch();
        renderPhasePills();
        renderActivePhase();
      });
      wrap.appendChild(delBtn);
    }

    li.appendChild(wrap);
    el.habitList.appendChild(li);
  });
}

/* ---- Khatam Al-Qur'an Micro-Tracker + Bookmark + Catch-up ---- */

function renderTargetSelector() {
  el.targetSelector.innerHTML = '';

  QURAN_TARGETS.forEach((target) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'target-btn';
    const isActive = state.quranTarget.mode === target.id;
    btn.setAttribute('aria-pressed', String(isActive));
    if (isActive) btn.classList.add('is-active');

    const strong = document.createElement('strong');
    strong.textContent = target.label;

    const span = document.createElement('span');
    span.textContent =
      target.id === 'custom' && isActive
        ? `${state.quranTarget.pagesPerDay} hal / hari`
        : target.note;

    btn.append(strong, span);

    btn.addEventListener('click', () => {
      if (target.id === 'custom') {
        state.quranTarget = setQuranTarget('custom', state.quranTarget.pagesPerDay);
        el.customPagesInput.value = String(state.quranTarget.pagesPerDay);
      } else {
        state.quranTarget = setQuranTarget(target.id, target.pagesPerDay);
      }
      playSwitch();
      renderQuranTracker();
    });

    el.targetSelector.appendChild(btn);
  });

  el.customTargetRow.hidden = state.quranTarget.mode !== 'custom';
}

function renderBookmark() {
  const b = state.quranBookmark;
  el.bookmarkSurahInput.value = b.surah;
  el.bookmarkJuzInput.value = String(b.juz);
  el.bookmarkPageInput.value = String(b.page);
  el.bookmarkSummary.textContent = b.surah
    ? `${b.surah} · Juz ${b.juz} · Hal. ${b.page}`
    : `Juz ${b.juz} · Hal. ${b.page}`;
}

function renderQuranTracker() {
  renderTargetSelector();
  renderBookmark();

  const targetPages = state.quranTarget.pagesPerDay;
  const pagesRead = state.quranPages;
  const pct = Math.min(100, Math.round((pagesRead / Math.max(1, targetPages)) * 100));

  el.quranPagesRead.textContent = String(pagesRead);
  el.quranPagesTarget.textContent = String(targetPages);
  el.quranPercent.textContent = `${pct}%`;
  el.quranProgressBarWrap.setAttribute('aria-valuenow', String(pct));
  el.quranProgressFill.style.width = `${pct}%`;

  const remaining = Math.max(0, targetPages - pagesRead);
  if (remaining === 0) {
    el.quranHint.textContent = 'Alhamdulillah, target tilawah hari ini tercapai!';
  } else {
    const perPrayer = Math.ceil(targetPages / 5);
    el.quranHint.textContent = `Sisa ${remaining} halaman hari ini (±${perPrayer} hal/salat). Minimum dose: 1 halaman tetap bermakna.`;
  }

  // Smart catch-up calculation
  const summary = getAllProgressSummary();
  const hijriDay = Number(state.prayerData?.hijri?.day) || 1;
  const daysLeft = Math.max(1, 30 - Math.min(29, hijriDay - 1));
  const pagesLeftTotal = Math.max(0, QURAN_TOTAL_PAGES - summary.totalQuranPages);
  const catchupPerDay = Math.ceil(pagesLeftTotal / daysLeft);
  el.quranCatchupNote.textContent =
    pagesLeftTotal === 0
      ? 'MasyaAllah, 604 halaman telah tuntas tercatat!'
      : `Estimasi khatam 1×: sisa ${pagesLeftTotal} hal ÷ ${daysLeft} hari ≈ ${catchupPerDay} hal/hari.`;

  el.subtractOnePageBtn.disabled = pagesRead <= 0;
}

function adjustQuranPages(delta) {
  const nextPages = Math.max(0, Math.min(QURAN_TOTAL_PAGES, state.quranPages + delta));
  state.quranPages = setQuranPages(nextPages, state.todayKey);
  if (delta > 0) playSwitch();
  renderQuranTracker();
  if (state.activeTab === 'peta') renderLanternGrid();
}

/* ---- Hydration 2-4-2 ---- */

function renderHydration() {
  const labels = ['Buka 1', 'Buka 2', 'Mlm 1', 'Mlm 2', 'Mlm 3', 'Mlm 4', 'Sahur 1', 'Sahur 2'];
  el.hydrationCountLabel.textContent = `${state.hydration} / 8 gelas`;
  el.hydrationGrid.innerHTML = '';

  labels.forEach((lbl, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'glass-btn';
    const filled = idx < state.hydration;
    if (filled) btn.classList.add('is-filled');
    btn.setAttribute('aria-pressed', String(filled));
    btn.innerHTML = `<span>💧</span><span>${lbl}</span>`;
    btn.addEventListener('click', () => {
      const next = filled && idx === state.hydration - 1 ? idx : idx + 1;
      state.hydration = setHydration(next, state.todayKey);
      if (next > idx) playSwitch();
      if (next === 8) playChime();
      renderHydration();
    });
    el.hydrationGrid.appendChild(btn);
  });
}

/* ---- Sadaqah Jar ---- */

function renderSadaqah() {
  el.sadaqahNoteInput.value = state.sadaqah.note || '';
  el.sadaqahAmountInput.value = state.sadaqah.amount > 0 ? String(state.sadaqah.amount) : '';
  const recorded = state.sadaqah.count > 0 || state.sadaqah.amount > 0 || Boolean(state.sadaqah.note);
  el.sadaqahStatus.textContent = recorded ? 'Tercatat ✓' : 'Belum dicatat';
}

/* ---- Muhasabah ---- */

let muhasabahTimer = null;

function renderMuhasabah() {
  el.muhasabahInput.value = state.muhasabahNote;
}

function handleMuhasabahInput() {
  state.muhasabahNote = setMuhasabah(el.muhasabahInput.value, state.todayKey);
  el.muhasabahSaved.classList.add('is-visible');
  if (muhasabahTimer) window.clearTimeout(muhasabahTimer);
  muhasabahTimer = window.setTimeout(() => {
    el.muhasabahSaved.classList.remove('is-visible');
  }, 1400);
}

/* ---- 4-Tab Navigation ---- */

function switchTab(tabId, { silent = false } = {}) {
  if (!el.tabPanels[tabId]) return;
  state.activeTab = tabId;

  el.tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  Object.entries(el.tabPanels).forEach(([id, panel]) => {
    const isActive = id === tabId;
    panel.hidden = !isActive;
    panel.classList.toggle('is-active', isActive);
  });

  if (tabId !== 'dzikir') {
    stopArabicSpeech();
  }
  if (tabId === 'peta') {
    renderLanternGrid();
  }
  if (tabId === 'hari-ini') {
    renderQuickDuaPreview();
  }
  if (!silent) playSwitch();
  try {
    window.localStorage.setItem('rk_active_tab_v1', tabId);
  } catch {
    // Ignore storage errors.
  }
}

/* ---- 30-Day Ramadhan Lantern Grid ---- */

function computeDayScore(dateKey, summary, totalHabitsCount) {
  if (summary.uzurByDate?.[dateKey]) return 'uzur';

  const dayHabits = summary.habitsByDate[dateKey];
  const habitsDone = dayHabits && typeof dayHabits === 'object' ? Object.keys(dayHabits).length : 0;
  const quranDone = Number(summary.quranByDate[dateKey]) || 0;
  const hasMuhasabah = Boolean((summary.muhasabahByDate[dateKey] || '').trim());

  const habitRatio = totalHabitsCount > 0 ? habitsDone / totalHabitsCount : 0;
  const quranRatio = Math.min(1, quranDone / Math.max(1, state.quranTarget.pagesPerDay));
  const noteBonus = hasMuhasabah ? 0.15 : 0;
  const score = Math.min(1, habitRatio * 0.6 + quranRatio * 0.4 + noteBonus);

  if (score <= 0) return 0;
  if (score < 0.35) return 1;
  if (score < 0.7) return 2;
  return 3;
}

function getSummaryCounts() {
  const summary = getAllProgressSummary();
  const { total: totalHabitsCount } = getTotalHabitStats();
  const allKeys = new Set([
    ...Object.keys(summary.habitsByDate),
    ...Object.keys(summary.quranByDate),
    ...Object.keys(summary.uzurByDate || {}),
  ]);
  let activeDays = 0;
  let totalHabitsCompleted = 0;

  Object.values(summary.habitsByDate).forEach((dayMap) => {
    if (dayMap && typeof dayMap === 'object') {
      totalHabitsCompleted += Object.keys(dayMap).length;
    }
  });
  allKeys.forEach((key) => {
    const score = computeDayScore(key, summary, totalHabitsCount);
    if (score !== 0) activeDays += 1;
  });

  return { summary, totalHabitsCount, activeDays, totalHabitsCompleted };
}

function renderLanternGrid() {
  const { summary, totalHabitsCount } = getSummaryCounts();
  const today = new Date();
  let activeDays = 0;
  el.lanternGrid.innerHTML = '';

  const allKeys = new Set([
    ...Object.keys(summary.habitsByDate),
    ...Object.keys(summary.quranByDate),
    ...Object.keys(summary.uzurByDate || {}),
  ]);
  const sortedDates = Array.from(allKeys).sort();
  const customStart = getRamadhanStartDate();
  const firstKnownDate = customStart || (sortedDates.length > 0 ? sortedDates[0] : state.todayKey);

  const startDate = new Date(`${firstKnownDate}T00:00:00`);
  const validStart = Number.isNaN(startDate.getTime()) ? today : startDate;

  for (let i = 0; i < 30; i += 1) {
    const d = new Date(validStart.getFullYear(), validStart.getMonth(), validStart.getDate() + i);
    const key = getTodayKey(d);
    const level = computeDayScore(key, summary, totalHabitsCount);
    if (level !== 0) activeDays += 1;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = `lantern-cell level-${level}`;
    cell.setAttribute('role', 'listitem');
    cell.setAttribute('title', `Hari ${i + 1} (${key})`);
    if (key === state.todayKey) cell.classList.add('is-today');

    const icon = document.createElement('span');
    icon.className = 'lantern-icon';
    icon.setAttribute('aria-hidden', 'true');

    const num = document.createElement('span');
    num.textContent = String(i + 1);

    cell.append(icon, num);
    cell.addEventListener('click', () => {
      const hCount = summary.habitsByDate[key] ? Object.keys(summary.habitsByDate[key]).length : 0;
      const qCount = Number(summary.quranByDate[key]) || 0;
      const isUzur = Boolean(summary.uzurByDate?.[key]);
      const note = String(summary.muhasabahByDate?.[key] || '').trim();
      el.lanternDayDetail.hidden = false;
      const baseText = isUzur
        ? `Hari ${i + 1} (${key}) · Mode Uzur / Haid (istirahat lembut) · ${qCount} hal Qur’an.`
        : `Hari ${i + 1} (${key}) · ${hCount} amalan selesai · ${qCount} hal Qur’an.`;
      el.lanternDayDetail.textContent = note ? `${baseText} Refleksi: “${note}”` : baseText;
      playSwitch();
    });

    el.lanternGrid.appendChild(cell);
  }

  const { done: todayDone, total: todayTotal } = getTotalHabitStats();
  const todayPct = Math.round(
    (todayTotal > 0 ? (todayDone / todayTotal) * 60 : 0) +
      Math.min(1, state.quranPages / Math.max(1, state.quranTarget.pagesPerDay)) * 40
  );

  el.lanternActiveCount.textContent = `${activeDays} hari terisi`;
  el.totalQuranPagesAll.textContent = String(summary.totalQuranPages);
  el.lanternTodayPct.textContent = `${Math.min(100, todayPct)}%`;
  el.totalSadaqahDays.textContent = String(summary.totalSadaqahDays || 0);
}

/* ---- Share Card Studio ---- */

function getShareOptions() {
  const { summary, activeDays, totalHabitsCompleted } = getSummaryCounts();
  const quote = DAILY_QUOTES[new Date().getDate() % DAILY_QUOTES.length];
  return {
    aspect: state.cardAspect,
    cardType: state.cardType,
    activeDays,
    totalQuranPages: summary.totalQuranPages,
    totalHabitsCompleted,
    hijriLabel: el.hijriDate.textContent || 'Ramadhan 1448 H',
    quoteText: quote.text,
    quoteSource: quote.source,
    senderName: el.eidSenderInput?.value || '',
    totalSadaqahDays: summary.totalSadaqahDays || 0,
    isNightTheme: document.body.classList.contains('theme-night'),
  };
}

function setCardType(type) {
  state.cardType = type;
  el.cardTypeBtns.forEach((btn) => {
    const isActive = btn.dataset.cardType === type;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
  el.eidSenderRow.hidden = type !== 'eid';
}

function setCardAspect(aspect) {
  state.cardAspect = aspect;
  el.cardAspectBtns.forEach((btn) => {
    const isActive = btn.dataset.cardAspect === aspect;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

/* ---- Event Wiring ---- */

function bindEvents() {
  el.themeToggleBtn.addEventListener('click', toggleTheme);
  el.muteToggleBtn.addEventListener('click', () => {
    const nextMuted = !state.audioMuted;
    applyMuteState(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) playSwitch();
  });
  el.lastTenToggleBtn.addEventListener('click', toggleLastTenMode);
  el.openSettingsBtn.addEventListener('click', openSettingsModal);
  el.locationChip.addEventListener('click', openSettingsModal);

  el.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  el.uzurToggleBtn.addEventListener('click', () => {
    state.uzurMode = setUzurMode(!state.uzurMode, state.todayKey);
    syncQadhaWithUzur(state.todayKey, state.uzurMode);
    refreshQadhaView();
    renderQuickModes();
    renderPhasePills();
    renderActivePhase();
    if (state.activeTab === 'peta') renderLanternGrid();
    playSwitch();
  });

  el.lowEnergyToggleBtn.addEventListener('click', () => {
    state.lowEnergyMode = setLowEnergyMode(!state.lowEnergyMode);
    renderQuickModes();
    renderPhasePills();
    renderActivePhase();
    playSwitch();
  });

  el.openAllDuasBtn.addEventListener('click', () => {
    switchTab('dzikir');
    openDzikirSubTab('doa');
  });

  el.addHabitForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el.newHabitTitleInput.value.trim();
    if (!title) return;
    addCustomHabit(state.activePhaseId, {
      title,
      duration: el.newHabitDurationInput.value.trim() || '2 mnt',
    });
    el.newHabitTitleInput.value = '';
    el.newHabitDurationInput.value = '';
    playChime();
    renderPhasePills();
    renderActivePhase();
  });

  el.muhasabahInput.addEventListener('input', handleMuhasabahInput);

  el.addFourPagesBtn.addEventListener('click', () => adjustQuranPages(4));
  el.addOnePageBtn.addEventListener('click', () => adjustQuranPages(1));
  el.subtractOnePageBtn.addEventListener('click', () => adjustQuranPages(-1));

  el.saveCustomTargetBtn.addEventListener('click', () => {
    const val = Number(el.customPagesInput.value);
    if (!Number.isFinite(val) || val < 1) return;
    state.quranTarget = setQuranTarget('custom', Math.min(QURAN_TOTAL_PAGES, val));
    playSwitch();
    renderQuranTracker();
  });

  el.saveBookmarkBtn.addEventListener('click', () => {
    state.quranBookmark = setQuranBookmark({
      surah: el.bookmarkSurahInput.value,
      juz: el.bookmarkJuzInput.value,
      page: el.bookmarkPageInput.value,
    });
    playChime();
    renderBookmark();
  });

  el.saveSadaqahBtn.addEventListener('click', () => {
    const note = el.sadaqahNoteInput.value.trim();
    const amount = Number(el.sadaqahAmountInput.value) || 0;
    state.sadaqah = setSadaqah(
      { count: state.sadaqah.count + 1, amount, note },
      state.todayKey
    );
    playChime();
    renderSadaqah();
    if (state.activeTab === 'peta') renderLanternGrid();
  });

  el.randomKindnessBtn.addEventListener('click', () => {
    const idea = SADAQAH_IDEAS[Math.floor(Math.random() * SADAQAH_IDEAS.length)];
    el.kindnessIdeaText.textContent = idea;
    el.sadaqahNoteInput.value = idea;
    playSwitch();
  });

  el.cardTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setCardType(btn.dataset.cardType);
      playSwitch();
    });
  });

  el.cardAspectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setCardAspect(btn.dataset.cardAspect);
      playSwitch();
    });
  });

  el.downloadShareCardBtn.addEventListener('click', () => {
    playChime();
    downloadProgressCard(getShareOptions());
  });

  el.shareNativeCardBtn.addEventListener('click', async () => {
    playChime();
    await shareOrDownloadCard(getShareOptions(), { preferShare: true });
  });

  if (el.shareScheduleWaBtn) {
    el.shareScheduleWaBtn.addEventListener('click', () => {
      const t = state.prayerData?.timings;
      if (!t) return;
      const msg = [
        `Jadwal Ibadah ${state.location.city} (${el.hijriDate.textContent || 'Ramadhan'})`,
        `• Imsak: ${t.Imsak}`,
        `• Subuh: ${t.Fajr}`,
        `• Dzuhur: ${t.Dhuhr}`,
        `• Ashar: ${t.Asr}`,
        `• Maghrib (Buka): ${t.Maghrib}`,
        `• Isya: ${t.Isha}`,
        '',
        'Dibagikan dari Ramadhan Kit',
      ].join('\n');
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      playSwitch();
    });
  }

  if (el.copyOdojReportBtn) {
    el.copyOdojReportBtn.addEventListener('click', async () => {
      const b = state.quranBookmark;
      const label = b.surah
        ? `QS. ${b.surah} · Juz ${b.juz} · Hal. ${b.page}`
        : `Juz ${b.juz} · Hal. ${b.page}`;
      const text = `Alhamdulillah, tilawah hari ini: ${state.quranPages} / ${state.quranTarget.pagesPerDay} hal (${label}). #RamadhanKit`;
      try {
        await navigator.clipboard.writeText(text);
        if (el.odojCopiedNotice) {
          el.odojCopiedNotice.textContent = 'Laporan disalin! Tinggal tempel di grup WhatsApp.';
          el.odojCopiedNotice.hidden = false;
          window.setTimeout(() => {
            el.odojCopiedNotice.hidden = true;
          }, 2600);
        }
        playChime();
      } catch {
        if (el.odojCopiedNotice) {
          el.odojCopiedNotice.textContent = text;
          el.odojCopiedNotice.hidden = false;
        }
      }
    });
  }
}

function registerServiceWorker() {
  if (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:')
  ) {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              if (el.swUpdateToast) el.swUpdateToast.hidden = false;
            }
          });
        });
      })
      .catch(() => {});

    if (el.swReloadBtn) {
      el.swReloadBtn.addEventListener('click', () => window.location.reload());
    }
  }
}

function init() {
  applyMuteState(state.audioMuted);
  applyEffectiveTheme(null);

  renderLastTenMode();
  renderGregorianDate();
  renderLocationLabel();
  renderQuickModes();

  state.detectedPhaseId = detectActivePhaseId(null, new Date());
  state.activePhaseId = state.detectedPhaseId;

  initDzikirView({ onDuaUpdated: renderQuickDuaPreview });
  initQuranView({
    onTrackPages: (delta) => adjustQuranPages(delta),
    onSyncBookmark: ({ surah, page }) => {
      state.quranBookmark = setQuranBookmark({
        surah,
        juz: state.quranBookmark.juz,
        page,
      });
      renderBookmark();
    },
  });
  initToolkit({
    fallbackTimingsGetter: () => state.prayerData?.timings || null,
    onRequestEidShare: () => {
      setCardType('eid');
      switchTab('peta');
    },
  });
  initSettingsModal({
    onLocationChanged: async (nextLoc, coords) => {
      state.location = nextLoc;
      await loadPrayerTimes({ forceRefresh: true, coords });
    },
    onOffsetsChanged: (nextOffsets) => {
      state.prayerOffsets = nextOffsets;
      applyOffsetsToLoadedTimings();
    },
    onThemeModeChanged: (mode) => {
      state.themeMode = mode;
      applyEffectiveTheme(state.prayerData?.timings);
    },
    onRamadhanStartChanged: () => {
      renderLanternGrid();
    },
  });

  renderPhasePills();
  renderActivePhase();
  renderQuickDuaPreview();
  renderQuranTracker();
  renderHydration();
  renderSadaqah();
  renderMuhasabah();
  renderLanternGrid();
  let savedTab = 'hari-ini';
  try {
    const rawTab = window.localStorage.getItem('rk_active_tab_v1');
    if (rawTab && el.tabPanels[rawTab]) savedTab = rawTab;
  } catch {
    // Ignore storage errors.
  }
  switchTab(savedTab, { silent: true });
  bindEvents();
  loadPrayerTimes({ forceRefresh: false });
  registerServiceWorker();
}

init();
