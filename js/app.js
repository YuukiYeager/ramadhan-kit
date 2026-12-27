/**
 * Ramadhan Kit — Main application controller (ES6 module, zero dependencies).
 */

import {
  PRAYER_PILLS,
  QURAN_TARGETS,
  QURAN_TOTAL_PAGES,
  WORSHIP_PHASES,
  DZIKIR_CARDS,
  TASBIH_TARGETS,
  LAST_TEN_NIGHTS_HIGHLIGHTS,
} from './data.js';
import {
  getTodayKey,
  getCheckedHabits,
  setHabitChecked,
  getQuranPages,
  setQuranPages,
  getQuranTarget,
  setQuranTarget,
  getLocation,
  setLocation,
  getTheme,
  setTheme,
  getAudioMuted,
  setAudioMuted,
  getLastTenMode,
  setLastTenMode,
  getMuhasabah,
  setMuhasabah,
  getTasbihState,
  setTasbihState,
  getAllProgressSummary,
} from './storage.js';
import {
  fetchPrayerTimes,
  getCountdownState,
  getNextPrayerKey,
  detectActivePhaseId,
} from './prayerApi.js';
import {
  setMuted as setAudioMutedState,
  playBeadClick,
  playChime,
  playSwitch,
  speakArabic,
  stopArabicSpeech,
} from './audio.js';
import { downloadProgressCard } from './shareCard.js';

const state = {
  todayKey: getTodayKey(),
  location: getLocation(),
  prayerData: null,
  checkedHabits: getCheckedHabits(),
  quranPages: getQuranPages(),
  quranTarget: getQuranTarget(),
  activePhaseId: WORSHIP_PHASES[0].id,
  detectedPhaseId: WORSHIP_PHASES[0].id,
  countdownTimerId: null,
  activeTab: 'hari-ini',
  audioMuted: getAudioMuted(),
  lastTenMode: getLastTenMode(),
  muhasabahNote: getMuhasabah(),
  tasbih: getTasbihState(),
};

const el = {
  gregorianDate: document.getElementById('gregorianDate'),
  lastTenToggleBtn: document.getElementById('lastTenToggleBtn'),
  lastTenBanner: document.getElementById('lastTenBanner'),
  lastTenGrid: document.getElementById('lastTenGrid'),
  muteToggleBtn: document.getElementById('muteToggleBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  openLocationBtn: document.getElementById('openLocationBtn'),
  locationChip: document.getElementById('locationChip'),
  locationLabel: document.getElementById('locationLabel'),
  hijriDate: document.getElementById('hijriDate'),
  countdownSubtitle: document.getElementById('countdownSubtitle'),
  countdownTimer: document.getElementById('countdownTimer'),
  targetName: document.getElementById('targetName'),
  targetTime: document.getElementById('targetTime'),
  prayerPills: document.getElementById('prayerPills'),
  apiStatusNote: document.getElementById('apiStatusNote'),

  overallProgressPill: document.getElementById('overallProgressPill'),
  phasePills: document.getElementById('phasePills'),
  phaseTitle: document.getElementById('phaseTitle'),
  phaseTime: document.getElementById('phaseTime'),
  phaseArabic: document.getElementById('phaseArabic'),
  phaseSubtitle: document.getElementById('phaseSubtitle'),
  habitList: document.getElementById('habitList'),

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
  addFourPagesBtn: document.getElementById('addFourPagesBtn'),
  addOnePageBtn: document.getElementById('addOnePageBtn'),
  subtractOnePageBtn: document.getElementById('subtractOnePageBtn'),

  locationModal: document.getElementById('locationModal'),
  closeLocationBtn: document.getElementById('closeLocationBtn'),
  cancelLocationBtn: document.getElementById('cancelLocationBtn'),
  locationForm: document.getElementById('locationForm'),
  cityInput: document.getElementById('cityInput'),
  countryInput: document.getElementById('countryInput'),

  tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
  tabPanels: {
    'hari-ini': document.getElementById('tab-hari-ini'),
    dzikir: document.getElementById('tab-dzikir'),
    peta: document.getElementById('tab-peta'),
  },

  muhasabahInput: document.getElementById('muhasabahInput'),
  muhasabahSaved: document.getElementById('muhasabahSaved'),

  tasbihTargets: document.getElementById('tasbihTargets'),
  tasbihPad: document.getElementById('tasbihPad'),
  tasbihCount: document.getElementById('tasbihCount'),
  tasbihGoal: document.getElementById('tasbihGoal'),
  tasbihHint: document.getElementById('tasbihHint'),
  tasbihResetBtn: document.getElementById('tasbihResetBtn'),

  dzikirList: document.getElementById('dzikirList'),
  speechNotice: document.getElementById('speechNotice'),

  lanternGrid: document.getElementById('lanternGrid'),
  lanternActiveCount: document.getElementById('lanternActiveCount'),
  totalQuranPagesAll: document.getElementById('totalQuranPagesAll'),
  lanternTodayPct: document.getElementById('lanternTodayPct'),
  downloadShareCardBtn: document.getElementById('downloadShareCardBtn'),
};

/* ---- Theme ---- */

function applyTheme(theme) {
  const isNight = theme === 'night';
  document.body.classList.toggle('theme-night', isNight);
  el.themeToggleBtn.setAttribute(
    'aria-label',
    isNight ? 'Ganti ke tema siang' : 'Ganti ke tema malam'
  );
}

function toggleTheme() {
  const next = document.body.classList.contains('theme-night') ? 'day' : 'night';
  applyTheme(next);
  setTheme(next);
  if (next === 'day' && state.lastTenMode) {
    state.lastTenMode = false;
    setLastTenMode(false);
    renderLastTenMode();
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
    if (pill.key === nextKey) {
      item.classList.add('is-next');
    }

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

function renderCountdownTick() {
  if (!state.prayerData?.timings) return;

  // Roll over daily key cleanly if the app stays open past midnight.
  const currentKey = getTodayKey();
  if (currentKey !== state.todayKey) {
    state.todayKey = currentKey;
    state.checkedHabits = getCheckedHabits(currentKey);
    state.quranPages = getQuranPages(currentKey);
    renderGregorianDate();
    renderPhasePills();
    renderActivePhase();
    renderQuranTracker();
    loadPrayerTimes({ forceRefresh: false });
    return;
  }

  const cd = getCountdownState(state.prayerData.timings, new Date());
  el.countdownSubtitle.textContent = cd.targetSubtitle;
  el.countdownTimer.textContent = cd.formatted;
  el.targetName.textContent = cd.targetName;
  el.targetTime.textContent = cd.targetTimeStr;
}

function startCountdownTicker() {
  if (state.countdownTimerId) {
    window.clearInterval(state.countdownTimerId);
  }
  renderCountdownTick();
  state.countdownTimerId = window.setInterval(renderCountdownTick, 1000);
}

async function loadPrayerTimes({ forceRefresh = false } = {}) {
  renderLocationLabel();
  el.apiStatusNote.hidden = true;

  const data = await fetchPrayerTimes(state.location.city, state.location.country, {
    forceRefresh,
  });

  state.prayerData = data;

  const { hijri } = data;
  el.hijriDate.textContent = `${hijri.day} ${hijri.month} ${hijri.year} H`;

  if (data.source === 'fallback') {
    el.apiStatusNote.textContent = 'Mode offline: menampilkan jadwal cadangan.';
    el.apiStatusNote.hidden = false;
  } else {
    el.apiStatusNote.hidden = true;
  }

  state.detectedPhaseId = detectActivePhaseId(data.timings, new Date());
  state.activePhaseId = state.detectedPhaseId;

  renderPrayerPills();
  renderPhasePills();
  renderActivePhase();
  startCountdownTicker();
}

/* ---- Worship Cockpit ---- */

function getTotalHabitStats() {
  let total = 0;
  let done = 0;
  WORSHIP_PHASES.forEach((phase) => {
    phase.habits.forEach((habit) => {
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
    if (isActive) {
      btn.classList.add('is-active');
    }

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
  const phase =
    WORSHIP_PHASES.find((item) => item.id === state.activePhaseId) || WORSHIP_PHASES[0];

  el.phaseTitle.textContent = phase.label;
  el.phaseTime.textContent =
    phase.id === state.detectedPhaseId
      ? `${phase.timeRange} · Fase sekarang`
      : phase.timeRange;
  el.phaseArabic.textContent = phase.arabicCue;
  el.phaseSubtitle.textContent = phase.subtitle;

  el.habitList.innerHTML = '';

  phase.habits.forEach((habit) => {
    const li = document.createElement('li');
    li.className = 'habit-item';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'habit-toggle';
    const isDone = Boolean(state.checkedHabits[habit.id]);
    btn.setAttribute('aria-pressed', String(isDone));
    if (isDone) {
      btn.classList.add('is-done');
    }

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
      if (nextChecked) {
        playChime();
      } else {
        playSwitch();
      }
      renderActivePhase();
      const { done, total } = getTotalHabitStats();
      el.overallProgressPill.textContent = `${done} / ${total} selesai`;
      if (state.activeTab === 'peta') {
        renderLanternGrid();
      }
    });

    li.appendChild(btn);
    el.habitList.appendChild(li);
  });
}

/* ---- Khatam Al-Qur'an Micro-Tracker ---- */

function renderTargetSelector() {
  el.targetSelector.innerHTML = '';

  QURAN_TARGETS.forEach((target) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'target-btn';
    const isActive = state.quranTarget.mode === target.id;
    btn.setAttribute('aria-pressed', String(isActive));
    if (isActive) {
      btn.classList.add('is-active');
    }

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
      renderQuranTracker();
    });

    el.targetSelector.appendChild(btn);
  });

  el.customTargetRow.hidden = state.quranTarget.mode !== 'custom';
}

function renderQuranTracker() {
  renderTargetSelector();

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
    el.quranHint.textContent = `Sisa ${remaining} halaman hari ini (±${perPrayer} hal per salat fardhu).`;
  }

  el.subtractOnePageBtn.disabled = pagesRead <= 0;
}

function adjustQuranPages(delta) {
  const nextPages = Math.max(0, Math.min(QURAN_TOTAL_PAGES, state.quranPages + delta));
  state.quranPages = setQuranPages(nextPages, state.todayKey);
  renderQuranTracker();
  if (state.activeTab === 'peta') {
    renderLanternGrid();
  }
}

/* ---- Phase 2: Three-Tab Navigation ---- */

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

  if (!silent) {
    playSwitch();
  }
}

/* ---- Phase 2: Muhasabah 1-Line Note ---- */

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

/* ---- Phase 2: Dzikir & Tasbih ---- */

function showSpeechNotice(message) {
  if (!message) {
    el.speechNotice.hidden = true;
    el.speechNotice.textContent = '';
    return;
  }
  el.speechNotice.textContent = message;
  el.speechNotice.hidden = false;
}

function renderDzikirCards() {
  el.dzikirList.innerHTML = '';

  DZIKIR_CARDS.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'dzikir-card';

    const top = document.createElement('div');
    top.className = 'dzikir-card-top';

    const headingWrap = document.createElement('div');
    const tag = document.createElement('span');
    tag.className = 'dzikir-tag';
    tag.textContent = item.tag;

    const title = document.createElement('h3');
    title.className = 'dzikir-title';
    title.textContent = item.title;

    headingWrap.append(tag, title);

    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'speak-btn';
    speakBtn.setAttribute('aria-pressed', 'false');
    speakBtn.setAttribute('aria-label', `Dengarkan ${item.title}`);

    const speakLabel = document.createElement('span');
    speakLabel.className = 'speak-label';
    speakLabel.textContent = 'Dengarkan';
    speakBtn.appendChild(speakLabel);

    speakBtn.addEventListener('click', () => {
      showSpeechNotice('');
      const result = speakArabic(item.arabic, speakBtn, (errMsg) => {
        showSpeechNotice(errMsg);
      });
      if (!result.ok && result.message) {
        showSpeechNotice(result.message);
      }
    });

    top.append(headingWrap, speakBtn);

    const arabic = document.createElement('p');
    arabic.className = 'dzikir-arabic';
    arabic.setAttribute('lang', 'ar');
    arabic.setAttribute('dir', 'rtl');
    arabic.textContent = item.arabic;

    const latin = document.createElement('p');
    latin.className = 'dzikir-latin';
    latin.textContent = item.latin;

    const meaning = document.createElement('p');
    meaning.className = 'dzikir-meaning';
    meaning.textContent = item.meaning;

    card.append(top, arabic, latin, meaning);
    el.dzikirList.appendChild(card);
  });
}

function renderTasbih() {
  el.tasbihTargets.innerHTML = '';
  TASBIH_TARGETS.forEach((target) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'target-btn';
    const isActive = state.tasbih.target === target;
    btn.setAttribute('aria-pressed', String(isActive));
    if (isActive) btn.classList.add('is-active');

    const strong = document.createElement('strong');
    strong.textContent = `${target}×`;
    btn.appendChild(strong);

    btn.addEventListener('click', () => {
      state.tasbih = setTasbihState(state.tasbih.count, target);
      playSwitch();
      renderTasbih();
    });

    el.tasbihTargets.appendChild(btn);
  });

  el.tasbihCount.textContent = String(state.tasbih.count);
  el.tasbihGoal.textContent = String(state.tasbih.target);

  const reached = state.tasbih.count > 0 && state.tasbih.count % state.tasbih.target === 0;
  el.tasbihPad.classList.toggle('is-milestone', reached);
  el.tasbihHint.textContent = reached
    ? 'Alhamdulillah, putaran selesai!'
    : 'Ketuk di sini';
}

function spawnTasbihRipple(event) {
  const rect = el.tasbihPad.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 0.45;
  const ripple = document.createElement('span');
  ripple.className = 'tasbih-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;

  const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
  const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
  ripple.style.left = `${x - size / 2}px`;
  ripple.style.top = `${y - size / 2}px`;

  el.tasbihPad.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 550);
}

function handleTasbihTap(event) {
  const nextCount = state.tasbih.count + 1;
  state.tasbih = setTasbihState(nextCount, state.tasbih.target);
  spawnTasbihRipple(event);

  const isMilestone =
    nextCount === 33 ||
    nextCount === 99 ||
    nextCount === 100 ||
    nextCount % state.tasbih.target === 0;

  if (isMilestone) {
    playChime();
  } else {
    playBeadClick();
  }

  renderTasbih();
}

/* ---- Phase 2: 30-Day Ramadhan Lantern Grid ---- */

function computeDayScore(dateKey, summary, totalHabitsCount) {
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

function renderLanternGrid() {
  const summary = getAllProgressSummary();
  const { total: totalHabitsCount } = getTotalHabitStats();

  // Build 30-day window ending today so today's lantern always lights up immediately.
  const today = new Date();
  let activeDays = 0;
  el.lanternGrid.innerHTML = '';

  const allKeys = new Set([
    ...Object.keys(summary.habitsByDate),
    ...Object.keys(summary.quranByDate),
  ]);
  const sortedDates = Array.from(allKeys).sort();
  const firstKnownDate = sortedDates.length > 0 ? sortedDates[0] : state.todayKey;

  const startDate = new Date(`${firstKnownDate}T00:00:00`);
  const validStart = Number.isNaN(startDate.getTime()) ? today : startDate;

  for (let i = 0; i < 30; i += 1) {
    const d = new Date(validStart.getFullYear(), validStart.getMonth(), validStart.getDate() + i);
    const key = getTodayKey(d);
    const level = computeDayScore(key, summary, totalHabitsCount);
    if (level > 0) activeDays += 1;

    const cell = document.createElement('div');
    cell.className = `lantern-cell level-${level}`;
    cell.setAttribute('role', 'listitem');
    cell.setAttribute('title', `Hari ${i + 1} (${key})`);

    if (key === state.todayKey) {
      cell.classList.add('is-today');
    }

    const icon = document.createElement('span');
    icon.className = 'lantern-icon';
    icon.setAttribute('aria-hidden', 'true');

    const num = document.createElement('span');
    num.textContent = String(i + 1);

    cell.append(icon, num);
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
}

/* ---- Location Modal ---- */

function openLocationModal() {
  el.cityInput.value = state.location.city;
  el.countryInput.value = state.location.country;
  el.locationModal.hidden = false;
  window.setTimeout(() => el.cityInput.focus(), 20);
}

function closeLocationModal() {
  el.locationModal.hidden = true;
}

/* ---- Init ---- */

function bindEvents() {
  el.themeToggleBtn.addEventListener('click', toggleTheme);
  el.muteToggleBtn.addEventListener('click', () => {
    const nextMuted = !state.audioMuted;
    applyMuteState(nextMuted);
    setAudioMuted(nextMuted);
    if (!nextMuted) {
      playSwitch();
    }
  });
  el.lastTenToggleBtn.addEventListener('click', toggleLastTenMode);

  el.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  el.muhasabahInput.addEventListener('input', handleMuhasabahInput);

  el.tasbihPad.addEventListener('click', handleTasbihTap);
  el.tasbihResetBtn.addEventListener('click', () => {
    state.tasbih = setTasbihState(0, state.tasbih.target);
    playSwitch();
    renderTasbih();
  });

  if (el.downloadShareCardBtn) {
    el.downloadShareCardBtn.addEventListener('click', () => {
      const summary = getAllProgressSummary();
      const { total: totalHabitsCount } = getTotalHabitStats();
      const allKeys = new Set([
        ...Object.keys(summary.habitsByDate),
        ...Object.keys(summary.quranByDate),
      ]);
      let activeDays = 0;
      let totalHabitsCompleted = 0;

      Object.values(summary.habitsByDate).forEach((dayMap) => {
        if (dayMap && typeof dayMap === 'object') {
          totalHabitsCompleted += Object.keys(dayMap).length;
        }
      });

      allKeys.forEach((key) => {
        if (computeDayScore(key, summary, totalHabitsCount) > 0) {
          activeDays += 1;
        }
      });

      playChime();
      downloadProgressCard({
        activeDays,
        totalQuranPages: summary.totalQuranPages,
        totalHabitsCompleted,
        hijriLabel: el.hijriDate.textContent || 'Ramadhan 1448 H',
        isNightTheme: document.body.classList.contains('theme-night'),
      });
    });
  }

  el.openLocationBtn.addEventListener('click', openLocationModal);
  el.locationChip.addEventListener('click', openLocationModal);
  el.closeLocationBtn.addEventListener('click', closeLocationModal);
  el.cancelLocationBtn.addEventListener('click', closeLocationModal);

  el.locationModal.addEventListener('click', (event) => {
    if (event.target === el.locationModal) {
      closeLocationModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !el.locationModal.hidden) {
      closeLocationModal();
    }
  });

  el.locationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const city = el.cityInput.value.trim();
    const country = el.countryInput.value.trim();
    if (!city || !country) return;

    state.location = setLocation(city, country);
    closeLocationModal();
    await loadPrayerTimes({ forceRefresh: true });
  });

  el.addFourPagesBtn.addEventListener('click', () => adjustQuranPages(4));
  el.addOnePageBtn.addEventListener('click', () => adjustQuranPages(1));
  el.subtractOnePageBtn.addEventListener('click', () => adjustQuranPages(-1));

  el.saveCustomTargetBtn.addEventListener('click', () => {
    const val = Number(el.customPagesInput.value);
    if (!Number.isFinite(val) || val < 1) return;
    state.quranTarget = setQuranTarget('custom', Math.min(QURAN_TOTAL_PAGES, val));
    renderQuranTracker();
  });
}

function init() {
  applyMuteState(state.audioMuted);
  if (state.lastTenMode) {
    applyTheme('night');
  } else {
    applyTheme(getTheme());
  }
  renderLastTenMode();
  renderGregorianDate();
  renderLocationLabel();

  state.detectedPhaseId = detectActivePhaseId(null, new Date());
  state.activePhaseId = state.detectedPhaseId;

  renderPhasePills();
  renderActivePhase();
  renderQuranTracker();
  renderMuhasabah();
  renderDzikirCards();
  renderTasbih();
  renderLanternGrid();
  switchTab('hari-ini', { silent: true });
  bindEvents();
  loadPrayerTimes({ forceRefresh: false });
}

init();
