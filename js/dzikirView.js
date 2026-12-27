/**
 * Tab 2 controller: Tasbih (normal + 33-33-33-1 sequence + Wake Lock + Focus Mode),
 * Dzikir & Doa (category filters + per-card mini counter + Arabic TTS),
 * and Personal Dua Vault (Brankas Doa Pribadi).
 */

import {
  DZIKIR_CARDS,
  TASBIH_TARGETS,
  TASBIH_PRESETS,
  TASBIH_SEQUENCE,
  DUA_VAULT_CATEGORIES,
  DZIKIR_AFTER_PRAYER,
  DZIKIR_MORNING_EVENING,
} from './data.js';
import {
  getTodayKey,
  getTasbihState,
  setTasbihState,
  getDzikirCounts,
  setDzikirCount,
  getDuaVault,
  addDuaVaultItem,
  toggleDuaPrayed,
  deleteDuaVaultItem,
} from './storage.js';
import {
  playBeadClick,
  playChime,
  playSwitch,
  speakArabic,
  stopArabicSpeech,
  vibrateTap,
  vibrateMilestone,
  isAmbientPlaying,
  toggleAmbientRain,
} from './audio.js';

let initialized = false;
let tasbih = getTasbihState();
let activeSubTab = 'quran';
try {
  const savedSub = window.localStorage.getItem('rk_dzikir_subtab_v1');
  if (['quran', 'tasbih', 'dzikir', 'doa'].includes(savedSub)) activeSubTab = savedSub;
} catch {
  // Ignore storage errors.
}
let guidedItems = [];
let guidedTitle = '';
let guidedStepIdx = 0;
let guidedStepCount = 0;
let guidedWakeLock = null;
let dzikirCategory = 'all';
let selectedPresetId = TASBIH_PRESETS[0].id;
let sequenceMode = false;
let sequenceStepIdx = 0;
let sequenceStepCount = 0;
let wakeLockSentinel = null;
let dzikirCounts = getDzikirCounts();
let duaVault = getDuaVault();

let el = {};
let onDuaChanged = null;

function q(id) {
  return document.getElementById(id);
}

export function getTopPersonalDuas(limit = 3) {
  return duaVault.slice(0, limit);
}

function getCurrentTasbihPrompt() {
  if (sequenceMode) {
    const step = TASBIH_SEQUENCE[sequenceStepIdx] || TASBIH_SEQUENCE[0];
    return { label: step.label, arabic: step.arabic, target: step.target };
  }
  const preset = TASBIH_PRESETS.find((p) => p.id === selectedPresetId) || TASBIH_PRESETS[0];
  return { label: preset.label, arabic: preset.arabic, target: tasbih.target };
}

function renderSubTabs() {
  el.subTabButtons.forEach((btn) => {
    const isActive = btn.dataset.dzikirTab === activeSubTab;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  Object.entries(el.subPanels).forEach(([key, panel]) => {
    if (!panel) return;
    panel.hidden = key !== activeSubTab;
  });
  if (activeSubTab !== 'dzikir') {
    stopArabicSpeech();
  }
}

/* ---- Tasbih ---- */

function renderTasbihPresets() {
  if (!el.tasbihPresets) return;
  el.tasbihPresets.innerHTML = '';
  TASBIH_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    const isActive = !sequenceMode && selectedPresetId === preset.id;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      sequenceMode = false;
      selectedPresetId = preset.id;
      playSwitch();
      renderTasbih();
    });
    el.tasbihPresets.appendChild(btn);
  });
}

function renderTasbih() {
  renderTasbihPresets();

  el.tasbihTargets.innerHTML = '';
  TASBIH_TARGETS.forEach((target) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'target-btn';
    const isActive = !sequenceMode && tasbih.target === target;
    btn.setAttribute('aria-pressed', String(isActive));
    if (isActive) btn.classList.add('is-active');

    const strong = document.createElement('strong');
    strong.textContent = `${target}×`;
    btn.appendChild(strong);

    btn.addEventListener('click', () => {
      sequenceMode = false;
      tasbih = setTasbihState(tasbih.count, target);
      playSwitch();
      renderTasbih();
    });
    el.tasbihTargets.appendChild(btn);
  });

  if (el.tasbihSequenceBtn) {
    el.tasbihSequenceBtn.classList.toggle('is-active', sequenceMode);
    el.tasbihSequenceBtn.setAttribute('aria-pressed', String(sequenceMode));
  }

  const prompt = getCurrentTasbihPrompt();
  const displayCount = sequenceMode ? sequenceStepCount : tasbih.count;
  const reached =
    sequenceMode
      ? sequenceStepIdx === TASBIH_SEQUENCE.length - 1 && sequenceStepCount >= prompt.target
      : tasbih.count > 0 && tasbih.count % tasbih.target === 0;

  if (el.tasbihArabicPrompt) el.tasbihArabicPrompt.textContent = prompt.arabic;
  if (el.tasbihLabelPrompt) el.tasbihLabelPrompt.textContent = prompt.label;

  el.tasbihCount.textContent = String(displayCount);
  el.tasbihGoal.textContent = String(prompt.target);
  el.tasbihPad.classList.toggle('is-milestone', reached);
  el.tasbihHint.textContent = reached
    ? sequenceMode
      ? 'Alhamdulillah, rangkaian 100× selesai!'
      : 'Alhamdulillah, putaran selesai!'
    : sequenceMode
      ? `Langkah ${sequenceStepIdx + 1}/${TASBIH_SEQUENCE.length} · Ketuk di sini`
      : 'Ketuk di sini';

  // Mirror inside Focus Mode overlay
  if (el.focusCount) el.focusCount.textContent = String(displayCount);
  if (el.focusGoal) el.focusGoal.textContent = `/ ${prompt.target}`;
  if (el.focusArabic) el.focusArabic.textContent = prompt.arabic;
  if (el.focusLabel) el.focusLabel.textContent = prompt.label;
}

function spawnTasbihRipple(event, container) {
  if (!container) return;
  const rect = container.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 0.45;
  const ripple = document.createElement('span');
  ripple.className = 'tasbih-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;

  const x = event?.clientX ? event.clientX - rect.left : rect.width / 2;
  const y = event?.clientY ? event.clientY - rect.top : rect.height / 2;
  ripple.style.left = `${x - size / 2}px`;
  ripple.style.top = `${y - size / 2}px`;

  container.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 550);
}

function handleTasbihTap(event, targetEl = el.tasbihPad) {
  spawnTasbihRipple(event, targetEl);

  if (sequenceMode) {
    const step = TASBIH_SEQUENCE[sequenceStepIdx];
    sequenceStepCount += 1;

    if (sequenceStepCount >= step.target) {
      playChime();
      vibrateMilestone();
      if (sequenceStepIdx < TASBIH_SEQUENCE.length - 1) {
        sequenceStepIdx += 1;
        sequenceStepCount = 0;
      } else {
        // Complete full 100 sequence and stay on final count until next tap resets
        sequenceStepCount = step.target;
      }
    } else {
      playBeadClick();
      vibrateTap();
    }
    renderTasbih();
    return;
  }

  const nextCount = tasbih.count + 1;
  tasbih = setTasbihState(nextCount, tasbih.target);

  const isMilestone =
    nextCount === 33 ||
    nextCount === 99 ||
    nextCount === 100 ||
    nextCount % tasbih.target === 0;

  if (isMilestone) {
    playChime();
    vibrateMilestone();
  } else {
    playBeadClick();
    vibrateTap();
  }
  renderTasbih();
}

function resetTasbih() {
  sequenceStepIdx = 0;
  sequenceStepCount = 0;
  tasbih = setTasbihState(0, tasbih.target);
  playSwitch();
  renderTasbih();
}

/* ---- Wake Lock ---- */

async function toggleWakeLock() {
  if (!el.wakeLockBtn) return;

  if (wakeLockSentinel) {
    try {
      await wakeLockSentinel.release();
    } catch {
      // Ignore release errors.
    }
    wakeLockSentinel = null;
    el.wakeLockBtn.classList.remove('is-active');
    el.wakeLockBtn.setAttribute('aria-pressed', 'false');
    el.wakeLockBtn.textContent = 'Layar Tetap Nyala';
    return;
  }

  if (!('wakeLock' in navigator)) {
    showSpeechNotice('Fitur layar tetap nyala tidak didukung browser ini.');
    return;
  }

  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    el.wakeLockBtn.classList.add('is-active');
    el.wakeLockBtn.setAttribute('aria-pressed', 'true');
    el.wakeLockBtn.textContent = 'Layar Menyala ✓';
    wakeLockSentinel.addEventListener('release', () => {
      wakeLockSentinel = null;
      if (el.wakeLockBtn) {
        el.wakeLockBtn.classList.remove('is-active');
        el.wakeLockBtn.setAttribute('aria-pressed', 'false');
        el.wakeLockBtn.textContent = 'Layar Tetap Nyala';
      }
    });
  } catch {
    showSpeechNotice('Tidak dapat menahan layar tetap menyala saat ini.');
  }
}

/* ---- Dzikir & Doa Cards with Mini Counters ---- */

function showSpeechNotice(message) {
  if (!el.speechNotice) return;
  if (!message) {
    el.speechNotice.hidden = true;
    el.speechNotice.textContent = '';
    return;
  }
  el.speechNotice.textContent = message;
  el.speechNotice.hidden = false;
}

function renderDzikirCategories() {
  if (!el.dzikirCategories) return;
  const cats = [
    { id: 'all', label: 'Semua' },
    { id: 'puasa', label: 'Puasa' },
    { id: 'pagi-petang', label: 'Pagi & Petang' },
    { id: 'malam', label: 'Malam' },
    { id: 'mudik', label: 'Mudik' },
  ];
  el.dzikirCategories.innerHTML = '';
  cats.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    const isActive = dzikirCategory === cat.id;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      dzikirCategory = cat.id;
      playSwitch();
      renderDzikirCategories();
      renderDzikirCards();
    });
    el.dzikirCategories.appendChild(btn);
  });
}

function renderDzikirCards() {
  el.dzikirList.innerHTML = '';
  const items =
    dzikirCategory === 'all'
      ? DZIKIR_CARDS
      : DZIKIR_CARDS.filter((c) => c.category === dzikirCategory);

  items.forEach((item) => {
    const repeat = item.repeat || 1;
    const count = Math.min(repeat, Number(dzikirCounts[item.id]) || 0);
    const isDone = count >= repeat;

    const card = document.createElement('article');
    card.className = 'dzikir-card';
    if (isDone) card.classList.add('is-done');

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
    arabic.className = 'dzikir-arabic arabic-scalable';
    arabic.setAttribute('lang', 'ar');
    arabic.setAttribute('dir', 'rtl');
    arabic.textContent = item.arabic;

    const latin = document.createElement('p');
    latin.className = 'dzikir-latin';
    latin.textContent = item.latin;

    const meaning = document.createElement('p');
    meaning.className = 'dzikir-meaning';
    meaning.textContent = item.meaning;

    const actions = document.createElement('div');
    actions.className = 'dzikir-card-actions';

    const countBtn = document.createElement('button');
    countBtn.type = 'button';
    countBtn.className = isDone ? 'btn-primary btn-compact' : 'btn-secondary btn-compact';
    countBtn.textContent = isDone ? `Selesai ✓ (${count}/${repeat})` : `Hitung ${count} / ${repeat}×`;
    countBtn.addEventListener('click', () => {
      if (isDone) {
        dzikirCounts = setDzikirCount(item.id, 0, getTodayKey());
        playSwitch();
      } else {
        const next = count + 1;
        dzikirCounts = setDzikirCount(item.id, next, getTodayKey());
        if (next >= repeat) {
          playChime();
          vibrateMilestone();
        } else {
          playBeadClick();
          vibrateTap();
        }
      }
      renderDzikirCards();
    });

    actions.appendChild(countBtn);
    card.append(top, arabic, latin, meaning, actions);
    el.dzikirList.appendChild(card);
  });
}

/* ---- Personal Dua Vault ---- */

function renderDuaCategories() {
  if (!el.duaCategorySelect) return;
  el.duaCategorySelect.innerHTML = '';
  DUA_VAULT_CATEGORIES.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    el.duaCategorySelect.appendChild(opt);
  });
}

function renderDuaVault() {
  if (!el.duaVaultList) return;
  el.duaVaultList.innerHTML = '';
  const today = getTodayKey();

  if (duaVault.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada doa pribadi tersimpan. Tulis hajatmu agar tidak lupa saat waktu mustajab.';
    el.duaVaultList.appendChild(empty);
    return;
  }

  duaVault.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'dua-item';
    const prayedToday = item.prayedDate === today;
    if (prayedToday) row.classList.add('is-done');

    const body = document.createElement('div');
    body.className = 'dua-item-body';

    const cat = document.createElement('span');
    cat.className = 'dzikir-tag';
    cat.textContent = item.category;

    const text = document.createElement('p');
    text.className = 'dua-item-text';
    text.textContent = item.text;

    body.append(cat, text);

    const controls = document.createElement('div');
    controls.className = 'dua-item-controls';

    const prayBtn = document.createElement('button');
    prayBtn.type = 'button';
    prayBtn.className = prayedToday ? 'btn-primary btn-compact' : 'btn-secondary btn-compact';
    prayBtn.textContent = prayedToday ? 'Dipanjatkan ✓' : 'Tandai Dibaca';
    prayBtn.addEventListener('click', () => {
      duaVault = toggleDuaPrayed(item.id, today);
      playChime();
      renderDuaVault();
      if (typeof onDuaChanged === 'function') onDuaChanged();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-ghost btn-compact';
    delBtn.setAttribute('aria-label', 'Hapus doa');
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => {
      duaVault = deleteDuaVaultItem(item.id);
      playSwitch();
      renderDuaVault();
      if (typeof onDuaChanged === 'function') onDuaChanged();
    });

    controls.append(prayBtn, delBtn);
    row.append(body, controls);
    el.duaVaultList.appendChild(row);
  });
}

/* ---- Public API ---- */

export function initDzikirView({ onDuaUpdated = null } = {}) {
  onDuaChanged = onDuaUpdated;

  el = {
    subTabButtons: Array.from(document.querySelectorAll('[data-dzikir-tab]')),
    subPanels: {
      quran: q('dzikir-panel-quran'),
      tasbih: q('dzikir-panel-tasbih'),
      dzikir: q('dzikir-panel-dzikir'),
      doa: q('dzikir-panel-doa'),
    },
    tasbihPresets: q('tasbihPresets'),
    tasbihTargets: q('tasbihTargets'),
    tasbihSequenceBtn: q('tasbihSequenceBtn'),
    tasbihArabicPrompt: q('tasbihArabicPrompt'),
    tasbihLabelPrompt: q('tasbihLabelPrompt'),
    tasbihPad: q('tasbihPad'),
    tasbihCount: q('tasbihCount'),
    tasbihGoal: q('tasbihGoal'),
    tasbihHint: q('tasbihHint'),
    tasbihResetBtn: q('tasbihResetBtn'),
    wakeLockBtn: q('wakeLockBtn'),
    openFocusTasbihBtn: q('openFocusTasbihBtn'),

    focusOverlay: q('focusTasbihOverlay'),
    closeFocusTasbihBtn: q('closeFocusTasbihBtn'),
    focusTasbihRainBtn: q('focusTasbihRainBtn'),
    focusTapPad: q('focusTapPad'),
    focusArabic: q('focusTasbihArabic'),
    focusLabel: q('focusTasbihLabel'),
    focusCount: q('focusTasbihCount'),
    focusGoal: q('focusTasbihGoal'),

    startAfterPrayerFocusBtn: q('startAfterPrayerFocusBtn'),
    startMorningDzikirFocusBtn: q('startMorningDzikirFocusBtn'),
    guidedOverlay: q('guidedFocusOverlay'),
    closeGuidedBtn: q('closeGuidedFocusBtn'),
    guidedRainBtn: q('guidedRainBtn'),
    guidedTitleEl: q('guidedFocusTitle'),
    guidedStepLabel: q('guidedFocusStepLabel'),
    guidedProgressBar: q('guidedFocusProgressBar'),
    guidedArabic: q('guidedFocusArabic'),
    guidedLatin: q('guidedFocusLatin'),
    guidedMeaning: q('guidedFocusMeaning'),
    guidedTapBtn: q('guidedFocusTapBtn'),
    guidedCountEl: q('guidedFocusCount'),
    guidedPrevBtn: q('guidedFocusPrevBtn'),
    guidedNextBtn: q('guidedFocusNextBtn'),

    dzikirCategories: q('dzikirCategories'),
    dzikirList: q('dzikirList'),
    speechNotice: q('speechNotice'),

    duaForm: q('duaVaultForm'),
    duaCategorySelect: q('duaCategorySelect'),
    duaTextInput: q('duaTextInput'),
    duaVaultList: q('duaVaultList'),
  };

  function syncAmbientButtons() {
    const active = isAmbientPlaying();
    [el.focusTasbihRainBtn, el.guidedRainBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.textContent = active ? '🌧 Hujan On' : '🌧 Hujan';
    });
  }

  function renderGuidedStep() {
    if (!guidedItems.length || !el.guidedOverlay) return;
    const item = guidedItems[guidedStepIdx];
    const total = guidedItems.length;
    const pct = Math.round(((guidedStepIdx + (guidedStepCount >= item.repeat ? 1 : 0)) / total) * 100);
    if (el.guidedTitleEl) el.guidedTitleEl.textContent = guidedTitle;
    if (el.guidedStepLabel) el.guidedStepLabel.textContent = `${item.title} · ${guidedStepIdx + 1} / ${total}`;
    if (el.guidedProgressBar) el.guidedProgressBar.style.width = `${Math.min(100, pct)}%`;
    if (el.guidedArabic) el.guidedArabic.textContent = item.arabic;
    if (el.guidedLatin) el.guidedLatin.textContent = item.latin || '';
    if (el.guidedMeaning) el.guidedMeaning.textContent = item.meaning || '';
    if (el.guidedCountEl) el.guidedCountEl.textContent = `${guidedStepCount} / ${item.repeat}×`;
    if (el.guidedPrevBtn) el.guidedPrevBtn.disabled = guidedStepIdx <= 0;
    if (el.guidedNextBtn) el.guidedNextBtn.disabled = guidedStepIdx >= total - 1;
    syncAmbientButtons();
  }

  async function openGuidedFocus(title, items) {
    if (!el.guidedOverlay || !items.length) return;
    stopArabicSpeech();
    guidedTitle = title;
    guidedItems = items;
    guidedStepIdx = 0;
    guidedStepCount = 0;
    el.guidedOverlay.hidden = false;
    renderGuidedStep();
    playSwitch();
    if ('wakeLock' in navigator) {
      try {
        guidedWakeLock = await navigator.wakeLock.request('screen');
      } catch {
        guidedWakeLock = null;
      }
    }
  }

  async function closeGuidedFocus() {
    if (!el.guidedOverlay) return;
    el.guidedOverlay.hidden = true;
    playSwitch();
    if (guidedWakeLock) {
      try {
        await guidedWakeLock.release();
      } catch {
        // Ignore release errors.
      }
      guidedWakeLock = null;
    }
  }

  if (!initialized) {
    initialized = true;

    el.subTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSubTab = btn.dataset.dzikirTab;
        try {
          window.localStorage.setItem('rk_dzikir_subtab_v1', activeSubTab);
        } catch {
          // Ignore storage errors.
        }
        playSwitch();
        renderSubTabs();
      });
    });

    el.tasbihPad.addEventListener('click', (e) => handleTasbihTap(e, el.tasbihPad));
    el.tasbihResetBtn.addEventListener('click', resetTasbih);

    if (el.tasbihSequenceBtn) {
      el.tasbihSequenceBtn.addEventListener('click', () => {
        sequenceMode = !sequenceMode;
        sequenceStepIdx = 0;
        sequenceStepCount = 0;
        playSwitch();
        renderTasbih();
      });
    }

    if (el.wakeLockBtn) {
      el.wakeLockBtn.addEventListener('click', toggleWakeLock);
    }

    if (el.openFocusTasbihBtn && el.focusOverlay) {
      el.openFocusTasbihBtn.addEventListener('click', () => {
        syncAmbientButtons();
        el.focusOverlay.hidden = false;
        playSwitch();
      });
    }

    if (el.focusTasbihRainBtn) {
      el.focusTasbihRainBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleAmbientRain();
        syncAmbientButtons();
      });
    }

    if (el.guidedRainBtn) {
      el.guidedRainBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleAmbientRain();
        syncAmbientButtons();
      });
    }

    if (el.startAfterPrayerFocusBtn) {
      el.startAfterPrayerFocusBtn.addEventListener('click', () => {
        openGuidedFocus('Dzikir Setelah Salat', DZIKIR_AFTER_PRAYER);
      });
    }

    if (el.startMorningDzikirFocusBtn) {
      el.startMorningDzikirFocusBtn.addEventListener('click', () => {
        openGuidedFocus('Dzikir Pagi & Petang', DZIKIR_MORNING_EVENING);
      });
    }

    if (el.closeGuidedBtn) {
      el.closeGuidedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeGuidedFocus();
      });
    }

    if (el.guidedTapBtn) {
      el.guidedTapBtn.addEventListener('click', (e) => {
        if (!guidedItems.length) return;
        const item = guidedItems[guidedStepIdx];
        spawnTasbihRipple(e, el.guidedTapBtn);
        guidedStepCount += 1;
        if (guidedStepCount >= item.repeat) {
          playChime();
          vibrateMilestone();
          if (guidedStepIdx < guidedItems.length - 1) {
            window.setTimeout(() => {
              guidedStepIdx += 1;
              guidedStepCount = 0;
              renderGuidedStep();
            }, 260);
          } else {
            guidedStepCount = item.repeat;
          }
        } else {
          playBeadClick();
          vibrateTap();
        }
        renderGuidedStep();
      });
    }

    if (el.guidedPrevBtn) {
      el.guidedPrevBtn.addEventListener('click', () => {
        if (guidedStepIdx > 0) {
          guidedStepIdx -= 1;
          guidedStepCount = 0;
          playSwitch();
          renderGuidedStep();
        }
      });
    }

    if (el.guidedNextBtn) {
      el.guidedNextBtn.addEventListener('click', () => {
        if (guidedStepIdx < guidedItems.length - 1) {
          guidedStepIdx += 1;
          guidedStepCount = 0;
          playSwitch();
          renderGuidedStep();
        }
      });
    }

    if (el.closeFocusTasbihBtn && el.focusOverlay) {
      el.closeFocusTasbihBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        el.focusOverlay.hidden = true;
        playSwitch();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (el.focusOverlay && !el.focusOverlay.hidden) {
          el.focusOverlay.hidden = true;
          playSwitch();
        }
        if (el.guidedOverlay && !el.guidedOverlay.hidden) {
          closeGuidedFocus();
        }
      }
    });

    if (el.focusTapPad) {
      el.focusTapPad.addEventListener('click', (e) => handleTasbihTap(e, el.focusTapPad));
    }

    if (el.duaForm) {
      el.duaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = el.duaTextInput.value.trim();
        if (!text) return;
        duaVault = addDuaVaultItem({
          category: el.duaCategorySelect.value,
          text,
        });
        el.duaTextInput.value = '';
        playChime();
        renderDuaVault();
        if (typeof onDuaChanged === 'function') onDuaChanged();
      });
    }
  }

  renderSubTabs();
  renderTasbih();
  renderDzikirCategories();
  renderDzikirCards();
  renderDuaCategories();
  renderDuaVault();
}

export function refreshDzikirDay() {
  dzikirCounts = getDzikirCounts(getTodayKey());
  duaVault = getDuaVault();
  renderDzikirCards();
  renderDuaVault();
}

export function openDzikirSubTab(subTab) {
  activeSubTab = subTab;
  renderSubTabs();
}
