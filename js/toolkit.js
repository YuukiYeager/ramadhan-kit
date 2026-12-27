/**
 * Tab 3 controller ("Alat"):
 * Zakat & Fidyah, Imsakiyah 30 Hari, Arah Kiblat, Pelacak Qadha, Persiapan Lebaran.
 */

import {
  INDONESIA_CITIES,
  EID_CHECKLIST_ITEMS,
  QADHA_NIAT,
  ZAKAT_FITRAH_NIAT,
  WORSHIP_GUIDES,
} from './data.js';
import {
  getLocation,
  getQadhaState,
  setQadhaState,
  getEidChecklist,
  setEidChecklistItem,
  getTodayKey,
} from './storage.js';
import { fetchMonthlyImsakiyah } from './prayerApi.js';
import { playChime, playSwitch } from './audio.js';

const KAABA = { lat: 21.4225, lng: 39.8262 };

let initialized = false;
let activeSubTab = 'zakat';
try {
  const savedTool = window.localStorage.getItem('rk_tool_subtab_v1');
  if (['zakat', 'imsakiyah', 'qibla', 'qadha', 'lebaran', 'panduan'].includes(savedTool)) {
    activeSubTab = savedTool;
  }
} catch {
  // Ignore storage errors.
}
let currentCoords = null;
let qiblaBearing = 295;
let orientationBound = false;
let qadha = getQadhaState();
let eidChecklist = getEidChecklist();
let getFallbackTimings = () => null;
let onOpenEidShareCard = null;
let el = {};

function q(id) {
  return document.getElementById(id);
}

function formatRupiah(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return `Rp ${num.toLocaleString('id-ID')}`;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

/**
 * Great-circle Qibla bearing from lat/lng to Ka'bah (0..360° clockwise from North).
 */
function calculateQiblaBearing(lat, lng) {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA.lat);
  const deltaLambda = toRad(KAABA.lng - lng);
  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function bearingToDirection(deg) {
  const dirs = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  return dirs[Math.round(deg / 45) % 8];
}

function resolveCoordsForLocation(city) {
  const match = INDONESIA_CITIES.find(
    (item) => item.city.toLowerCase() === String(city || '').toLowerCase()
  );
  if (match) return { lat: match.lat, lng: match.lng, label: match.city };
  return { lat: -6.2088, lng: 106.8456, label: city || 'Jakarta' };
}

function renderSubTabs() {
  el.subTabButtons.forEach((btn) => {
    const isActive = btn.dataset.toolTab === activeSubTab;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  Object.entries(el.subPanels).forEach(([key, panel]) => {
    if (!panel) return;
    panel.hidden = key !== activeSubTab;
  });

  if (activeSubTab === 'imsakiyah') {
    loadImsakiyahTable();
  }
  if (activeSubTab === 'qibla') {
    renderQibla();
  }
  if (activeSubTab === 'qadha') {
    qadha = getQadhaState();
    renderQadha();
  }
  if (activeSubTab === 'panduan') {
    renderGuidesAndSleep();
  }
}

function renderGuidesAndSleep() {
  if (el.sleepCycleResult) {
    const timings = getFallbackTimings();
    const imsakStr = timings?.Imsak || '04:32';
    const [h, m] = imsakStr.split(':').map(Number);
    const wakeMin = ((h * 60 + m - 45) + 1440) % 1440; // wake 45 min before Imsak
    const fmt = (mins) => {
      const mm = ((mins % 1440) + 1440) % 1440;
      return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
    };
    const beds = [
      { cycles: 4, label: '6 jam (4 siklus)', time: fmt(wakeMin - 375) },
      { cycles: 3, label: '4,5 jam (3 siklus)', time: fmt(wakeMin - 285) },
      { cycles: 5, label: '7,5 jam (5 siklus)', time: fmt(wakeMin - 465) },
    ];
    el.sleepCycleResult.innerHTML = '';
    if (el.sleepWakeLabel) {
      el.sleepWakeLabel.textContent = `Imsak ${imsakStr} · Target bangun sahur ${fmt(wakeMin)}`;
    }
    beds.forEach((b) => {
      const pill = document.createElement('div');
      pill.className = 'sleep-pill';
      pill.innerHTML = `<strong>${b.time}</strong><span>${b.label}</span>`;
      el.sleepCycleResult.appendChild(pill);
    });
  }

  if (el.worshipGuidesList && el.worshipGuidesList.children.length === 0) {
    WORSHIP_GUIDES.forEach((g) => {
      const details = document.createElement('details');
      details.className = 'guide-card';
      const summary = document.createElement('summary');
      summary.textContent = g.title;
      const desc = document.createElement('p');
      desc.className = 'micro-caption';
      desc.textContent = g.summary;
      const ul = document.createElement('ul');
      ul.className = 'guide-steps';
      g.steps.forEach((st) => {
        const li = document.createElement('li');
        li.textContent = st;
        ul.appendChild(li);
      });
      details.append(summary, desc, ul);
      el.worshipGuidesList.appendChild(details);
    });
  }
}

/* ---- Zakat & Fidyah ---- */

function renderZakatResults() {
  // Fitrah
  const people = Math.max(1, Math.floor(Number(el.fitrahPeople?.value) || 1));
  const ricePrice = Math.max(0, Number(el.fitrahRicePrice?.value) || 0);
  const fitrahKg = people * 2.5;
  const fitrahTotal = fitrahKg * ricePrice;
  if (el.fitrahResult) {
    el.fitrahResult.textContent = `${formatRupiah(fitrahTotal)} (${fitrahKg.toLocaleString('id-ID')} kg beras)`;
  }

  // Fidyah
  const fDays = Math.max(0, Math.floor(Number(el.fidyahDays?.value) || 0));
  const mealPrice = Math.max(0, Number(el.fidyahMealPrice?.value) || 0);
  if (el.fidyahResult) {
    el.fidyahResult.textContent = formatRupiah(fDays * mealPrice);
  }

  // Zakat Mal / Penghasilan
  const assets = Math.max(0, Number(el.malAssets?.value) || 0);
  const goldPrice = Math.max(0, Number(el.malGoldPrice?.value) || 1500000);
  const nisab = goldPrice * 85;
  if (el.malResult) {
    if (assets >= nisab && nisab > 0) {
      el.malResult.textContent = `Wajib Zakat: ${formatRupiah(assets * 0.025)}`;
      if (el.malStatus) {
        el.malStatus.textContent = `Melebihi nisab (${formatRupiah(nisab)}). Tunaikan 2,5% bila sudah mencapai haul 1 tahun.`;
      }
    } else {
      el.malResult.textContent = 'Belum mencapai nisab';
      if (el.malStatus) {
        el.malStatus.textContent = `Nisab saat ini ± ${formatRupiah(nisab)} (setara 85 gram emas).`;
      }
    }
  }
}

/* ---- Imsakiyah 30 Hari ---- */

async function loadImsakiyahTable() {
  if (!el.imsakiyahBody) return;
  const loc = getLocation();
  const now = new Date();
  if (el.imsakiyahTitle) {
    const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    el.imsakiyahTitle.textContent = `${loc.city} · ${monthName}`;
  }
  el.imsakiyahBody.innerHTML = '<tr><td colspan="7" class="table-empty">Memuat jadwal bulanan…</td></tr>';

  const result = await fetchMonthlyImsakiyah(
    loc.city,
    loc.country,
    now.getFullYear(),
    now.getMonth() + 1,
    getFallbackTimings()
  );

  if (el.imsakiyahNote) {
    el.imsakiyahNote.textContent =
      result.source === 'fallback'
        ? 'Mode offline: menampilkan perkiraan dari jadwal tersimpan.'
        : 'Data tersimpan lokal sehingga bisa dibuka offline.';
  }

  const todayDate = now.getDate();
  el.imsakiyahBody.innerHTML = '';

  result.rows.forEach((row) => {
    const tr = document.createElement('tr');
    if (row.day === todayDate) tr.classList.add('is-today-row');
    const cells = [
      String(row.day),
      row.timings.Imsak,
      row.timings.Fajr,
      row.timings.Dhuhr,
      row.timings.Asr,
      row.timings.Maghrib,
      row.timings.Isha,
    ];
    cells.forEach((val, idx) => {
      const td = document.createElement('td');
      td.textContent = val;
      if (idx === 0) td.className = 'col-day';
      tr.appendChild(td);
    });
    el.imsakiyahBody.appendChild(tr);
  });
}

/* ---- Qibla Compass ---- */

function renderQibla() {
  const loc = getLocation();
  if (!currentCoords) {
    currentCoords = resolveCoordsForLocation(loc.city);
  }
  qiblaBearing = calculateQiblaBearing(currentCoords.lat, currentCoords.lng);
  const rounded = Math.round(qiblaBearing);

  if (el.qiblaDegree) el.qiblaDegree.textContent = `${rounded}°`;
  if (el.qiblaDirection) el.qiblaDirection.textContent = bearingToDirection(rounded);
  if (el.qiblaCityNote) {
    el.qiblaCityNote.textContent = `Dari ${currentCoords.label} (${currentCoords.lat.toFixed(2)}, ${currentCoords.lng.toFixed(2)})`;
  }
  if (el.qiblaNeedle) {
    el.qiblaNeedle.style.transform = `rotate(${qiblaBearing}deg)`;
  }
}

function handleDeviceOrientation(event) {
  let heading = null;
  if (typeof event.webkitCompassHeading === 'number') {
    heading = event.webkitCompassHeading;
  } else if (event.alpha !== null && event.alpha !== undefined) {
    heading = 360 - event.alpha;
  }
  if (heading === null || !el.qiblaNeedle) return;

  const adjusted = qiblaBearing - heading;
  el.qiblaNeedle.style.transform = `rotate(${adjusted}deg)`;
  if (el.qiblaSensorStatus) {
    el.qiblaSensorStatus.textContent = 'Kompas aktif · gerakkan ponsel membentuk angka 8 bila jarum kurang stabil.';
  }
}

async function activateCompassSensor() {
  if (typeof DeviceOrientationEvent === 'undefined') {
    if (el.qiblaSensorStatus) {
      el.qiblaSensorStatus.textContent = 'Sensor kompas tidak tersedia di perangkat ini. Gunakan sudut derajat di atas.';
    }
    return;
  }

  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== 'granted') {
        if (el.qiblaSensorStatus) {
          el.qiblaSensorStatus.textContent = 'Izin sensor ditolak. Anda tetap dapat mengikuti sudut derajat di atas.';
        }
        return;
      }
    } catch {
      return;
    }
  }

  if (!orientationBound) {
    window.addEventListener('deviceorientation', handleDeviceOrientation, true);
    orientationBound = true;
    playSwitch();
  }
}

function useGpsForQibla() {
  if (!('geolocation' in navigator)) {
    if (el.qiblaSensorStatus) el.qiblaSensorStatus.textContent = 'GPS tidak tersedia di browser ini.';
    return;
  }
  if (el.qiblaSensorStatus) el.qiblaSensorStatus.textContent = 'Mengambil koordinat lokal…';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      currentCoords = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        label: 'Lokasi GPS',
      };
      renderQibla();
      if (el.qiblaSensorStatus) el.qiblaSensorStatus.textContent = 'Arah kiblat diperbarui dari GPS.';
      playChime();
    },
    () => {
      if (el.qiblaSensorStatus) el.qiblaSensorStatus.textContent = 'Izin lokasi tidak diberikan. Memakai koordinat kota.';
    },
    { timeout: 8000 }
  );
}

/* ---- Qadha Fasting Tracker ---- */

function renderQadha() {
  const remaining = Math.max(0, qadha.owed - qadha.paid);
  const totalBase = Math.max(1, qadha.owed);
  const pct = qadha.owed === 0 ? 100 : Math.min(100, Math.round((qadha.paid / totalBase) * 100));

  if (el.qadhaRemaining) el.qadhaRemaining.textContent = String(remaining);
  if (el.qadhaMeta) el.qadhaMeta.textContent = `Total utang: ${qadha.owed} · Sudah dilunasi: ${qadha.paid}`;
  if (el.qadhaBar) el.qadhaBar.style.width = `${pct}%`;
  if (el.qadhaPayBtn) el.qadhaPayBtn.disabled = remaining <= 0;
  if (el.qadhaSubOwedBtn) el.qadhaSubOwedBtn.disabled = qadha.owed <= 0;
}

/* ---- Eid / Mudik Checklist ---- */

function renderEidChecklist() {
  if (!el.eidChecklistList) return;
  el.eidChecklistList.innerHTML = '';
  let doneCount = 0;

  EID_CHECKLIST_ITEMS.forEach((item) => {
    const isDone = Boolean(eidChecklist[item.id]);
    if (isDone) doneCount += 1;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'habit-toggle';
    if (isDone) btn.classList.add('is-done');
    btn.setAttribute('aria-pressed', String(isDone));

    const check = document.createElement('span');
    check.className = 'habit-check';
    check.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const body = document.createElement('span');
    body.className = 'habit-body';
    const title = document.createElement('span');
    title.className = 'habit-title';
    title.textContent = item.title;
    body.appendChild(title);

    btn.append(check, body);
    btn.addEventListener('click', () => {
      eidChecklist = setEidChecklistItem(item.id, !isDone);
      if (!isDone) playChime();
      else playSwitch();
      renderEidChecklist();
    });

    el.eidChecklistList.appendChild(btn);
  });

  if (el.eidProgressPill) {
    el.eidProgressPill.textContent = `${doneCount} / ${EID_CHECKLIST_ITEMS.length}`;
  }
}

/* ---- Public API ---- */

export function initToolkit({ fallbackTimingsGetter, onRequestEidShare } = {}) {
  if (typeof fallbackTimingsGetter === 'function') {
    getFallbackTimings = fallbackTimingsGetter;
  }
  onOpenEidShareCard = onRequestEidShare || null;

  el = {
    subTabButtons: Array.from(document.querySelectorAll('[data-tool-tab]')),
    subPanels: {
      zakat: q('tool-panel-zakat'),
      imsakiyah: q('tool-panel-imsakiyah'),
      qibla: q('tool-panel-qibla'),
      qadha: q('tool-panel-qadha'),
      lebaran: q('tool-panel-lebaran'),
      panduan: q('tool-panel-panduan'),
    },

    sleepWakeLabel: q('sleepWakeLabel'),
    sleepCycleResult: q('sleepCycleResult'),
    worshipGuidesList: q('worshipGuidesList'),

    fitrahPeople: q('fitrahPeople'),
    fitrahRicePrice: q('fitrahRicePrice'),
    fitrahResult: q('fitrahResult'),
    fitrahNiatAr: q('fitrahNiatAr'),
    fitrahNiatLatin: q('fitrahNiatLatin'),

    fidyahDays: q('fidyahDays'),
    fidyahMealPrice: q('fidyahMealPrice'),
    fidyahResult: q('fidyahResult'),

    malAssets: q('malAssets'),
    malGoldPrice: q('malGoldPrice'),
    malResult: q('malResult'),
    malStatus: q('malStatus'),

    imsakiyahTitle: q('imsakiyahTitle'),
    imsakiyahNote: q('imsakiyahNote'),
    imsakiyahBody: q('imsakiyahBody'),
    printImsakiyahBtn: q('printImsakiyahBtn'),

    qiblaDegree: q('qiblaDegree'),
    qiblaDirection: q('qiblaDirection'),
    qiblaCityNote: q('qiblaCityNote'),
    qiblaNeedle: q('qiblaNeedle'),
    qiblaSensorStatus: q('qiblaSensorStatus'),
    enableCompassBtn: q('enableCompassBtn'),
    qiblaGpsBtn: q('qiblaGpsBtn'),

    qadhaRemaining: q('qadhaRemaining'),
    qadhaMeta: q('qadhaMeta'),
    qadhaBar: q('qadhaBar'),
    qadhaAddOwedBtn: q('qadhaAddOwedBtn'),
    qadhaSubOwedBtn: q('qadhaSubOwedBtn'),
    qadhaPayBtn: q('qadhaPayBtn'),
    qadhaNiatAr: q('qadhaNiatAr'),
    qadhaNiatLatin: q('qadhaNiatLatin'),

    eidChecklistList: q('eidChecklistList'),
    eidProgressPill: q('eidProgressPill'),
    openEidShareBtn: q('openEidShareBtn'),
  };

  if (el.fitrahNiatAr) el.fitrahNiatAr.textContent = ZAKAT_FITRAH_NIAT.arabic;
  if (el.fitrahNiatLatin) el.fitrahNiatLatin.textContent = ZAKAT_FITRAH_NIAT.latin;
  if (el.qadhaNiatAr) el.qadhaNiatAr.textContent = QADHA_NIAT.arabic;
  if (el.qadhaNiatLatin) el.qadhaNiatLatin.textContent = QADHA_NIAT.latin;

  if (!initialized) {
    initialized = true;

    el.subTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSubTab = btn.dataset.toolTab;
        try {
          window.localStorage.setItem('rk_tool_subtab_v1', activeSubTab);
        } catch {
          // Ignore storage errors.
        }
        playSwitch();
        renderSubTabs();
      });
    });

    [el.fitrahPeople, el.fitrahRicePrice, el.fidyahDays, el.fidyahMealPrice, el.malAssets, el.malGoldPrice]
      .filter(Boolean)
      .forEach((input) => input.addEventListener('input', renderZakatResults));

    if (el.printImsakiyahBtn) {
      el.printImsakiyahBtn.addEventListener('click', () => {
        window.print();
      });
    }

    if (el.enableCompassBtn) el.enableCompassBtn.addEventListener('click', activateCompassSensor);
    if (el.qiblaGpsBtn) el.qiblaGpsBtn.addEventListener('click', useGpsForQibla);

    if (el.qadhaAddOwedBtn) {
      el.qadhaAddOwedBtn.addEventListener('click', () => {
        qadha = setQadhaState({ ...qadha, owed: qadha.owed + 1 });
        playSwitch();
        renderQadha();
      });
    }

    if (el.qadhaSubOwedBtn) {
      el.qadhaSubOwedBtn.addEventListener('click', () => {
        const nextOwed = Math.max(0, qadha.owed - 1);
        qadha = setQadhaState({
          ...qadha,
          owed: nextOwed,
          paid: Math.min(qadha.paid, nextOwed),
        });
        playSwitch();
        renderQadha();
      });
    }

    if (el.qadhaPayBtn) {
      el.qadhaPayBtn.addEventListener('click', () => {
        if (qadha.paid < qadha.owed) {
          qadha = setQadhaState({ ...qadha, paid: qadha.paid + 1 });
          playChime();
          renderQadha();
        }
      });
    }

    if (el.openEidShareBtn) {
      el.openEidShareBtn.addEventListener('click', () => {
        if (typeof onOpenEidShareCard === 'function') onOpenEidShareCard();
      });
    }
  }

  renderSubTabs();
  renderZakatResults();
  renderQadha();
  renderEidChecklist();
}

export function syncToolkitLocation(coords = null) {
  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
    currentCoords = coords;
  } else {
    currentCoords = resolveCoordsForLocation(getLocation().city);
  }
  if (initialized) {
    renderQibla();
    if (activeSubTab === 'imsakiyah') {
      loadImsakiyahTable();
    }
  }
}

export function refreshQadhaView() {
  qadha = getQadhaState();
  if (initialized) renderQadha();
}

export function getTodayKeyForToolkit() {
  return getTodayKey();
}
