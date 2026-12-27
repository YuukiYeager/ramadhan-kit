/**
 * Settings Modal controller:
 * - Location picker (Indonesian city dropdown, custom city/country, GPS)
 * - Manual prayer minute calibration (-5..+5 min)
 * - Reader preferences (Arabic font scale, Latin, Meaning toggles)
 * - Browser reminder toggle (10 min before Imsak & Maghrib while open)
 * - PWA Install prompt (Android) & iOS Add-to-Home-Screen guide
 * - Privacy PIN lock (4-digit local hash) + JSON Export / Import backup
 */

import { INDONESIA_CITIES } from './data.js';
import {
  getLocation,
  setLocation,
  getPrayerOffsets,
  setPrayerOffsets,
  getReaderPrefs,
  setReaderPrefs,
  getNotificationsEnabled,
  setNotificationsEnabled,
  getThemeMode,
  setThemeMode,
  getRamadhanStartDate,
  setRamadhanStartDate,
  getPinHash,
  setPinHash,
  exportAllData,
  importAllData,
} from './storage.js';
import { playChime, playSwitch } from './audio.js';

let el = {};
let deferredInstallPrompt = null;
let callbacks = {};
let offsets = getPrayerOffsets();
let readerPrefs = getReaderPrefs();

function q(id) {
  return document.getElementById(id);
}

/**
 * Lightweight local deterministic hash for 4-digit PIN (zero dependency, works offline & non-HTTPS).
 */
function hashPin(pin) {
  const s = `rk-salt:${String(pin)}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function applyReaderPrefs(prefs = getReaderPrefs()) {
  readerPrefs = prefs;
  document.body.dataset.arabicScale = prefs.arabicScale || 'md';
  document.body.classList.toggle('hide-latin', prefs.showLatin === false);
  document.body.classList.toggle('hide-meaning', prefs.showMeaning === false);
}

function showSettingsToast(msg) {
  if (!el.settingsStatus) return;
  el.settingsStatus.textContent = msg;
  el.settingsStatus.hidden = !msg;
  if (msg) {
    window.setTimeout(() => {
      if (el.settingsStatus) el.settingsStatus.hidden = true;
    }, 3200);
  }
}

function renderOffsets() {
  if (!el.offsetGrid) return;
  const rows = [
    { key: 'Fajr', label: 'Subuh / Imsak' },
    { key: 'Dhuhr', label: 'Dzuhur' },
    { key: 'Asr', label: 'Ashar' },
    { key: 'Maghrib', label: 'Maghrib' },
    { key: 'Isha', label: 'Isya' },
  ];
  el.offsetGrid.innerHTML = '';

  rows.forEach(({ key, label }) => {
    const row = document.createElement('div');
    row.className = 'offset-row';

    const name = document.createElement('span');
    name.className = 'offset-label';
    name.textContent = label;

    const controls = document.createElement('div');
    controls.className = 'offset-controls';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.className = 'stepper-btn';
    minus.textContent = '−';
    minus.setAttribute('aria-label', `Kurangi 1 menit ${label}`);

    const val = document.createElement('span');
    val.className = 'offset-val';
    const current = Number(offsets[key]) || 0;
    val.textContent = `${current > 0 ? '+' : ''}${current} mnt`;

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.className = 'stepper-btn';
    plus.textContent = '+';
    plus.setAttribute('aria-label', `Tambah 1 menit ${label}`);

    const update = (delta) => {
      const nextVal = Math.max(-5, Math.min(5, (Number(offsets[key]) || 0) + delta));
      const patch = { ...offsets, [key]: nextVal };
      if (key === 'Fajr') patch.Imsak = nextVal;
      offsets = setPrayerOffsets(patch);
      playSwitch();
      renderOffsets();
      if (typeof callbacks.onOffsetsChanged === 'function') callbacks.onOffsetsChanged(offsets);
    };

    minus.addEventListener('click', () => update(-1));
    plus.addEventListener('click', () => update(1));

    controls.append(minus, val, plus);
    row.append(name, controls);
    el.offsetGrid.appendChild(row);
  });
}

function renderReaderControls() {
  el.themeModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = setThemeMode(btn.dataset.themeModeBtn);
      el.themeModeBtns.forEach((b) => {
        const active = b.dataset.themeModeBtn === next;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      playSwitch();
      if (typeof callbacks.onThemeModeChanged === 'function') callbacks.onThemeModeChanged(next);
    });
  });

  if (el.ramadhanStartInput) {
    el.ramadhanStartInput.addEventListener('change', () => {
      const val = setRamadhanStartDate(el.ramadhanStartInput.value);
      playSwitch();
      showSettingsToast(val ? `Hari 1 Ramadhan diatur ke ${val}.` : 'Tanggal 1 Ramadhan direset.');
      if (typeof callbacks.onRamadhanStartChanged === 'function') callbacks.onRamadhanStartChanged(val);
    });
  }

  if (el.resetRamadhanStartBtn) {
    el.resetRamadhanStartBtn.addEventListener('click', () => {
      setRamadhanStartDate(null);
      if (el.ramadhanStartInput) el.ramadhanStartInput.value = '';
      playSwitch();
      showSettingsToast('Tanggal 1 Ramadhan direset ke otomatis.');
      if (typeof callbacks.onRamadhanStartChanged === 'function') callbacks.onRamadhanStartChanged(null);
    });
  }

  el.scaleButtons.forEach((btn) => {
    const isActive = btn.dataset.arabicScaleBtn === readerPrefs.arabicScale;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
  if (el.toggleLatinBtn) {
    el.toggleLatinBtn.checked = readerPrefs.showLatin;
  }
  if (el.toggleMeaningBtn) {
    el.toggleMeaningBtn.checked = readerPrefs.showMeaning;
  }
}

function renderPinControls() {
  const hasPin = Boolean(getPinHash());
  if (el.pinStatusLabel) {
    el.pinStatusLabel.textContent = hasPin ? 'PIN aktif (4 digit)' : 'PIN belum diatur';
  }
  if (el.removePinBtn) {
    el.removePinBtn.hidden = !hasPin;
  }
}

function renderNotifToggle() {
  if (el.notifToggleBtn) {
    el.notifToggleBtn.checked = getNotificationsEnabled();
  }
}

function setupCitySelect() {
  if (!el.cityPresetSelect) return;
  el.cityPresetSelect.innerHTML = '<option value="">— Pilih kota populer Indonesia —</option>';
  INDONESIA_CITIES.forEach((item) => {
    const opt = document.createElement('option');
    opt.value = item.city;
    opt.textContent = item.city;
    el.cityPresetSelect.appendChild(opt);
  });
}

/* ---- PIN Lock Overlay ---- */

function initPinLockGate() {
  const stored = getPinHash();
  if (!stored || !el.pinLockOverlay) return;

  el.pinLockOverlay.hidden = false;
  if (el.pinUnlockInput) {
    el.pinUnlockInput.value = '';
    window.setTimeout(() => el.pinUnlockInput.focus(), 50);
  }
}

export function openSettingsModal() {
  const loc = getLocation();
  if (el.cityInput) el.cityInput.value = loc.city;
  if (el.countryInput) el.countryInput.value = loc.country;
  if (el.cityPresetSelect) el.cityPresetSelect.value = '';
  offsets = getPrayerOffsets();
  readerPrefs = getReaderPrefs();
  renderOffsets();
  renderReaderControls();
  renderPinControls();
  renderNotifToggle();
  if (el.themeModeBtns) {
    const mode = getThemeMode();
    el.themeModeBtns.forEach((btn) => {
      const active = btn.dataset.themeModeBtn === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  if (el.ramadhanStartInput) {
    el.ramadhanStartInput.value = getRamadhanStartDate() || '';
  }
  if (el.installPwaBtn) {
    el.installPwaBtn.hidden = !deferredInstallPrompt;
  }
  if (el.settingsModal) {
    el.settingsModal.hidden = false;
  }
}

export function closeSettingsModal() {
  if (el.settingsModal) {
    el.settingsModal.hidden = true;
  }
}

export function initSettingsModal(cbs = {}) {
  callbacks = cbs;

  el = {
    settingsModal: q('locationModal'),
    closeSettingsBtn: q('closeLocationBtn'),
    cancelSettingsBtn: q('cancelLocationBtn'),
    settingsStatus: q('settingsStatus'),
    locationForm: q('locationForm'),
    cityPresetSelect: q('cityPresetSelect'),
    cityInput: q('cityInput'),
    countryInput: q('countryInput'),
    useGpsLocationBtn: q('useGpsLocationBtn'),

    offsetGrid: q('prayerOffsetGrid'),

    scaleButtons: Array.from(document.querySelectorAll('[data-arabic-scale-btn]')),
    themeModeBtns: Array.from(document.querySelectorAll('[data-theme-mode-btn]')),
    ramadhanStartInput: q('ramadhanStartDateInput'),
    resetRamadhanStartBtn: q('resetRamadhanStartBtn'),
    toggleLatinBtn: q('toggleLatinCheckbox'),
    toggleMeaningBtn: q('toggleMeaningCheckbox'),

    notifToggleBtn: q('notifToggleCheckbox'),
    installPwaBtn: q('installPwaBtn'),

    pinInput: q('newPinInput'),
    savePinBtn: q('savePinBtn'),
    removePinBtn: q('removePinBtn'),
    pinStatusLabel: q('pinStatusLabel'),

    exportJsonBtn: q('exportJsonBtn'),
    importJsonInput: q('importJsonInput'),

    pinLockOverlay: q('pinLockOverlay'),
    pinUnlockForm: q('pinUnlockForm'),
    pinUnlockInput: q('pinUnlockInput'),
    pinUnlockError: q('pinUnlockError'),
  };

  applyReaderPrefs(readerPrefs);
  setupCitySelect();
  initPinLockGate();

  // PWA beforeinstallprompt capture
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (el.installPwaBtn) el.installPwaBtn.hidden = false;
  });

  if (el.closeSettingsBtn) el.closeSettingsBtn.addEventListener('click', closeSettingsModal);
  if (el.cancelSettingsBtn) el.cancelSettingsBtn.addEventListener('click', closeSettingsModal);

  if (el.settingsModal) {
    el.settingsModal.addEventListener('click', (event) => {
      if (event.target === el.settingsModal) closeSettingsModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && el.settingsModal && !el.settingsModal.hidden) {
      closeSettingsModal();
    }
  });

  if (el.cityPresetSelect) {
    el.cityPresetSelect.addEventListener('change', () => {
      const picked = INDONESIA_CITIES.find((c) => c.city === el.cityPresetSelect.value);
      if (picked) {
        el.cityInput.value = picked.city;
        el.countryInput.value = picked.country;
      }
    });
  }

  if (el.locationForm) {
    el.locationForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const city = el.cityInput.value.trim();
      const country = el.countryInput.value.trim();
      if (!city || !country) return;
      const next = setLocation(city, country);
      showSettingsToast(`Lokasi diperbarui ke ${next.city}, ${next.country}.`);
      playChime();
      if (typeof callbacks.onLocationChanged === 'function') {
        await callbacks.onLocationChanged(next, null);
      }
      closeSettingsModal();
    });
  }

  if (el.useGpsLocationBtn) {
    el.useGpsLocationBtn.addEventListener('click', () => {
      if (!('geolocation' in navigator)) {
        showSettingsToast('GPS tidak didukung di browser ini.');
        return;
      }
      showSettingsToast('Mencari koordinat GPS…');
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            label: 'Lokasi GPS',
          };
          const next = setLocation('Lokasi GPS', 'Indonesia');
          if (el.cityInput) el.cityInput.value = next.city;
          if (el.countryInput) el.countryInput.value = next.country;
          showSettingsToast('Jadwal diperbarui berdasarkan GPS lokal.');
          playChime();
          if (typeof callbacks.onLocationChanged === 'function') {
            await callbacks.onLocationChanged(next, coords);
          }
        },
        () => {
          showSettingsToast('Izin GPS ditolak. Silakan pilih kota secara manual.');
        },
        { timeout: 8000 }
      );
    });
  }

  el.themeModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = setThemeMode(btn.dataset.themeModeBtn);
      el.themeModeBtns.forEach((b) => {
        const active = b.dataset.themeModeBtn === next;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      playSwitch();
      if (typeof callbacks.onThemeModeChanged === 'function') callbacks.onThemeModeChanged(next);
    });
  });

  if (el.ramadhanStartInput) {
    el.ramadhanStartInput.addEventListener('change', () => {
      const val = setRamadhanStartDate(el.ramadhanStartInput.value);
      playSwitch();
      showSettingsToast(val ? `Hari 1 Ramadhan diatur ke ${val}.` : 'Tanggal 1 Ramadhan direset.');
      if (typeof callbacks.onRamadhanStartChanged === 'function') callbacks.onRamadhanStartChanged(val);
    });
  }

  if (el.resetRamadhanStartBtn) {
    el.resetRamadhanStartBtn.addEventListener('click', () => {
      setRamadhanStartDate(null);
      if (el.ramadhanStartInput) el.ramadhanStartInput.value = '';
      playSwitch();
      showSettingsToast('Tanggal 1 Ramadhan direset ke otomatis.');
      if (typeof callbacks.onRamadhanStartChanged === 'function') callbacks.onRamadhanStartChanged(null);
    });
  }

  el.scaleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      readerPrefs = setReaderPrefs({ arabicScale: btn.dataset.arabicScaleBtn });
      applyReaderPrefs(readerPrefs);
      renderReaderControls();
      playSwitch();
    });
  });

  if (el.toggleLatinBtn) {
    el.toggleLatinBtn.addEventListener('change', () => {
      readerPrefs = setReaderPrefs({ showLatin: el.toggleLatinBtn.checked });
      applyReaderPrefs(readerPrefs);
      playSwitch();
    });
  }

  if (el.toggleMeaningBtn) {
    el.toggleMeaningBtn.addEventListener('change', () => {
      readerPrefs = setReaderPrefs({ showMeaning: el.toggleMeaningBtn.checked });
      applyReaderPrefs(readerPrefs);
      playSwitch();
    });
  }

  if (el.notifToggleBtn) {
    el.notifToggleBtn.addEventListener('change', async () => {
      if (!el.notifToggleBtn.checked) {
        setNotificationsEnabled(false);
        showSettingsToast('Pengingat dimatikan.');
        return;
      }
      if (typeof Notification === 'undefined') {
        el.notifToggleBtn.checked = false;
        showSettingsToast('Browser ini belum mendukung notifikasi.');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setNotificationsEnabled(true);
        playChime();
        showSettingsToast('Pengingat 10 menit sebelum Imsak & Maghrib aktif (saat aplikasi terbuka).');
      } else {
        el.notifToggleBtn.checked = false;
        setNotificationsEnabled(false);
        showSettingsToast('Izin notifikasi tidak diberikan.');
      }
    });
  }

  if (el.installPwaBtn) {
    el.installPwaBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      el.installPwaBtn.hidden = true;
    });
  }

  if (el.savePinBtn && el.pinInput) {
    el.savePinBtn.addEventListener('click', () => {
      const val = el.pinInput.value.trim();
      if (!/^\d{4}$/.test(val)) {
        showSettingsToast('Masukkan tepat 4 angka untuk PIN.');
        return;
      }
      setPinHash(hashPin(val));
      el.pinInput.value = '';
      renderPinControls();
      playChime();
      showSettingsToast('PIN 4 digit lokal berhasil disimpan.');
    });
  }

  if (el.removePinBtn) {
    el.removePinBtn.addEventListener('click', () => {
      setPinHash(null);
      renderPinControls();
      playSwitch();
      showSettingsToast('PIN lokal dihapus.');
    });
  }

  if (el.pinUnlockForm && el.pinUnlockInput) {
    el.pinUnlockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = el.pinUnlockInput.value.trim();
      if (hashPin(entered) === getPinHash()) {
        el.pinLockOverlay.hidden = true;
        if (el.pinUnlockError) el.pinUnlockError.hidden = true;
        playChime();
      } else {
        if (el.pinUnlockError) el.pinUnlockError.hidden = false;
        el.pinUnlockInput.value = '';
        el.pinUnlockInput.focus();
      }
    });
  }

  if (el.exportJsonBtn) {
    el.exportJsonBtn.addEventListener('click', () => {
      const payload = exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ramadhan-kit-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      playChime();
      showSettingsToast('File cadangan JSON berhasil diunduh.');
    });
  }

  if (el.importJsonInput) {
    el.importJsonInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const res = importAllData(parsed);
        if (res.ok) {
          showSettingsToast(`Berhasil memulihkan ${res.count} data. Memuat ulang…`);
          playChime();
          window.setTimeout(() => window.location.reload(), 900);
        } else {
          showSettingsToast('Format file cadangan tidak valid.');
        }
      } catch {
        showSettingsToast('Gagal membaca file JSON.');
      } finally {
        el.importJsonInput.value = '';
      }
    });
  }
}
