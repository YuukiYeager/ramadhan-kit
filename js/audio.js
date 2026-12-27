/**
 * Zero-dependency audio engine for Ramadhan Kit.
 * Uses native Web Audio API for tactile UI sounds and Web Speech API for Arabic TTS.
 * All audio is triggered strictly from user gestures to respect autoplay policies.
 */

let audioCtx = null;
let muted = false;
let currentUtterance = null;
let activeSpeakButton = null;
let ambientSource = null;
let ambientGain = null;
let ambientPlaying = false;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setMuted(isMuted) {
  muted = Boolean(isMuted);
  if (muted) {
    stopArabicSpeech();
    stopAmbientRain();
  }
}

export function isAmbientPlaying() {
  return ambientPlaying;
}

/**
 * Stop the synthesized ambient rain soundscape cleanly.
 */
export function stopAmbientRain() {
  if (ambientSource) {
    try {
      ambientSource.stop();
      ambientSource.disconnect();
    } catch {
      // Ignore already-stopped source errors.
    }
    ambientSource = null;
  }
  if (ambientGain) {
    try {
      ambientGain.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
    ambientGain = null;
  }
  ambientPlaying = false;
}

/**
 * Toggle soft synthesized pink/brown noise rain soundscape (100% offline, zero MP3).
 */
export function toggleAmbientRain() {
  if (ambientPlaying) {
    stopAmbientRain();
    return false;
  }
  if (muted) return false;

  const ctx = ensureAudioContext();
  if (!ctx) return false;

  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Soft brown-ish noise for warm rain sound
  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.03 * white) / 1.03;
    lastOut = data[i];
    data[i] *= 2.4;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 460;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.8);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  ambientSource = source;
  ambientGain = gain;
  ambientPlaying = true;
  return true;
}

export function isMuted() {
  return muted;
}

/**
 * Tactile haptic feedback (Android/supported browsers). Works even when muted.
 */
export function vibrateTap() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
  } catch {
    // Ignore unsupported vibrate errors.
  }
}

export function vibrateMilestone() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([25, 40, 25]);
    }
  } catch {
    // Ignore unsupported vibrate errors.
  }
}

/**
 * Soft, tactile wooden bead tap sound for tasbih.
 */
export function playBeadClick() {
  if (muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Short woody resonant body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);

  // Subtle crisp knock overtone
  const click = ctx.createOscillator();
  const clickGain = ctx.createGain();
  click.type = 'sine';
  click.frequency.setValueAtTime(1400, now);
  click.frequency.exponentialRampToValueAtTime(600, now + 0.015);

  clickGain.gain.setValueAtTime(0.001, now);
  clickGain.gain.linearRampToValueAtTime(0.06, now + 0.002);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

  click.connect(clickGain);
  clickGain.connect(ctx.destination);
  click.start(now);
  click.stop(now + 0.02);
}

/**
 * Warm two-note harmonic chime for habit completion or tasbih milestone (33/99/100).
 */
export function playChime() {
  if (muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 523.25, start: 0, dur: 0.42 }, // C5
    { freq: 659.25, start: 0.11, dur: 0.56 }, // E5
  ];

  notes.forEach(({ freq, start, dur }) => {
    const t = now + start;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, t);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.18, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    harmonic.start(t);
    osc.stop(t + dur + 0.02);
    harmonic.stop(t + dur + 0.02);
  });
}

/**
 * Subtle soft click for tab and phase switches.
 */
export function playSwitch() {
  if (muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.042);
}

/**
 * Stop any ongoing Arabic speech synthesis.
 */
export function stopArabicSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors gracefully.
    }
  }
  currentUtterance = null;
  if (activeSpeakButton) {
    activeSpeakButton.classList.remove('is-speaking');
    const label = activeSpeakButton.querySelector('.speak-label');
    if (label) label.textContent = 'Dengarkan';
    activeSpeakButton.setAttribute('aria-pressed', 'false');
    activeSpeakButton = null;
  }
}

/**
 * Speak Arabic text using native Web Speech API (lang = 'ar-SA').
 * Returns { ok: boolean, message?: string }.
 */
export function speakArabic(text, buttonEl = null, onStatus = null) {
  if (muted) {
    return { ok: false, message: 'Audio sedang dibisukan (mute).' };
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      ok: false,
      message: 'Fitur suara Arab tidak tersedia di browser ini.',
    };
  }

  // Toggle off if the same button is clicked while speaking.
  const wasSameButton = activeSpeakButton && buttonEl && activeSpeakButton === buttonEl;
  stopArabicSpeech();
  if (wasSameButton) {
    return { ok: true, stopped: true };
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    currentUtterance = utterance;
    if (buttonEl) {
      activeSpeakButton = buttonEl;
      buttonEl.classList.add('is-speaking');
      const label = buttonEl.querySelector('.speak-label');
      if (label) label.textContent = 'Berhenti';
      buttonEl.setAttribute('aria-pressed', 'true');
    }

    const cleanup = () => {
      if (currentUtterance === utterance) {
        stopArabicSpeech();
      }
    };

    utterance.onend = cleanup;
    utterance.onerror = () => {
      cleanup();
      if (typeof onStatus === 'function') {
        onStatus('Suara Arab gagal diputar di perangkat ini.');
      }
    };

    window.speechSynthesis.speak(utterance);
    return { ok: true };
  } catch {
    stopArabicSpeech();
    return {
      ok: false,
      message: 'Fitur suara Arab tidak dapat dijalankan di browser ini.',
    };
  }
}
